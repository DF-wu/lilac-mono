import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { useStore } from "zustand";
import { Mic, Square, X } from "lucide-react";
import {
  createDictation,
  dictationSupport,
  validateDictationEndpoint,
  validateDictationOptions,
  type DictationState,
} from "../dictation";
import type { createPreferences } from "../preferences";
import { IconButton } from "./ui";
import { toast } from "./ui/toast";
import { useEventCallback } from "../use-event-callback";
import { useOptionalWorkspace } from "../workspace-context";
import {
  bindingReleased,
  editingConflict,
  previewKeybindings,
  recordedBinding,
  sameBinding,
} from "../keybindings";
import { shortcutOverlayOpen } from "../shortcuts";

const statusText: Record<DictationState, string> = {
  idle: "",
  requesting: "Allow microphone…",
  recording: "Recording…",
  transcribing: "Transcribing…",
};

export function DictationButton({
  ref,
  preferences,
  documentKey,
  disabled,
  replacement,
  onText,
}: {
  ref?: Ref<{ cancel: () => void }>;
  preferences: ReturnType<typeof createPreferences>;
  documentKey?: string;
  disabled: boolean;
  replacement?: object;
  onText: (text: string) => void;
}) {
  const endpoint = useStore(preferences, (state) => state.asrEndpoint);
  const model = useStore(preferences, (state) => state.asrModel);
  const token = useStore(preferences, (state) => state.asrToken);
  const options = useStore(preferences, (state) => state.asrOptions);
  const settingsError =
    validateDictationEndpoint(endpoint, !!token) ?? validateDictationOptions(options);
  const workspace = useOptionalWorkspace();
  const binding = useStore(
    workspace?.keybindings ?? previewKeybindings,
    (state) => state.bindings.holdToDictate,
  );
  const controls = useRef<HTMLSpanElement>(null);
  const held = useRef(false);
  const keyboardTake = useRef(false);
  const currentState = useRef<DictationState>("idle");
  const [state, setState] = useState<DictationState>("idle");
  const receive = useEventCallback(onText);
  const updateState = useEventCallback((next: DictationState) => {
    currentState.current = next;
    if (next === "idle") keyboardTake.current = false;
    setState(next);
  });
  const [dictation] = useState(() =>
    createDictation({
      state: updateState,
      text: receive,
      error: (title) => toast.add({ title, type: "error" }),
    }),
  );
  useImperativeHandle(ref, () => ({ cancel: dictation.cancel }), [dictation]);
  useLayoutEffect(
    () => () => dictation.cancel(),
    [dictation, preferences, documentKey, disabled, replacement, endpoint, model, token, options],
  );
  useLayoutEffect(() => {
    const cancel = () => {
      held.current = false;
      dictation.cancel();
    };
    const hidden = () => {
      if (document.hidden) cancel();
    };
    window.addEventListener("pagehide", cancel);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("pagehide", cancel);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [dictation]);
  useLayoutEffect(() => {
    if (!workspace || !binding || disabled || !endpoint) return;
    function eligible(target: EventTarget | null = document.activeElement) {
      if (disabled || !endpoint || settingsError) return false;
      if (
        document.hidden ||
        shortcutOverlayOpen() ||
        document.querySelector('[data-ui="cite-selection"], [role="listbox"]')
      )
        return false;
      const composer = controls.current?.closest(".composer");
      if (
        !composer?.closest("#chat") ||
        !composer.querySelector('[data-ui="composer-input"][contenteditable="true"]')
      )
        return false;
      if (!(target instanceof Element)) return false;
      const editor = target.closest(
        'input, textarea, select, [contenteditable="true"], [role="textbox"]',
      );
      if (editor && (!composer.contains(editor) || editingConflict(binding))) return false;
      return (
        target === document.body || target === document.documentElement || !!target.closest("#chat")
      );
    }
    function cancelKeyboard() {
      if (keyboardTake.current) dictation.cancel();
    }
    const down = (event: KeyboardEvent) => {
      if (held.current) {
        if (event.isComposing || event.getModifierState("AltGraph")) {
          cancelKeyboard();
          return;
        }
        if (event.code === "Escape") {
          event.preventDefault();
          cancelKeyboard();
          return;
        }
        if (event.repeat && binding && event.code === binding.code) event.preventDefault();
        return;
      }
      if (event.code === "Escape") {
        cancelKeyboard();
        return;
      }
      if (!binding || event.defaultPrevented || !eligible(event.target) || dictationSupport())
        return;
      if (!sameBinding(binding, recordedBinding(event) ?? null) || currentState.current !== "idle")
        return;
      event.preventDefault();
      held.current = true;
      keyboardTake.current = true;
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["contenteditable"],
      });
      void dictation.start({ endpoint, model, token, ...options });
    };
    const up = (event: KeyboardEvent) => {
      if (!held.current || !binding || !bindingReleased(event.code, binding)) return;
      held.current = false;
      if (!keyboardTake.current) return;
      if (!eligible() || currentState.current === "requesting") {
        cancelKeyboard();
        return;
      }
      // The recording limit may already have started transcription; stop() then does nothing.
      dictation.stop();
    };
    const blur = () => {
      cancelKeyboard();
      held.current = false;
    };
    const check = () => {
      if (!keyboardTake.current) {
        observer.disconnect();
        return;
      }
      if (!eligible()) cancelKeyboard();
    };
    const observer = new MutationObserver(check);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("compositionstart", cancelKeyboard);
    window.addEventListener("focusin", check);
    return () => {
      observer.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("compositionstart", cancelKeyboard);
      window.removeEventListener("focusin", check);
      blur();
    };
  }, [
    dictation,
    workspace,
    binding,
    disabled,
    preferences,
    documentKey,
    replacement,
    endpoint,
    model,
    token,
    options,
    settingsError,
  ]);
  if (!endpoint) return null;
  const unavailable = settingsError ?? dictationSupport();
  const recording = state === "recording";
  const busy = state !== "idle";
  const label = recording ? "Stop dictation" : "Start dictation";
  return (
    <span ref={controls} className="contents">
      {busy ? (
        <>
          <span role="status" className="truncate text-xs text-muted-foreground">
            {statusText[state]}
          </span>
          <IconButton
            label="Cancel dictation"
            className="rounded-full"
            onClick={() => dictation.cancel()}
          >
            <X />
          </IconButton>
        </>
      ) : null}
      <IconButton
        label={label}
        shortcut="holdToDictate"
        tooltip={unavailable ?? label}
        className="rounded-full"
        disabled={disabled || !!unavailable || (busy && !recording)}
        aria-pressed={recording}
        onClick={() => {
          if (held.current) return;
          if (recording) {
            dictation.stop();
            return;
          }
          void dictation.start({ endpoint, model, token, ...options });
        }}
      >
        {recording ? <Square className="text-destructive" /> : <Mic />}
      </IconButton>
    </span>
  );
}
