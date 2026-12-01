import { Result } from "better-result";
import { createStore } from "zustand/vanilla";
import type { CacheScope } from "@stanley2058/lilac-client";
import { validateDictationEndpoint } from "./dictation";
import { PASTED_TEXT_ATTACHMENT_MIN_LENGTH } from "./pasted-file";

export type AnimationSpeed = "off" | "fast" | "slow";

function parsePasteThreshold(value: string): number | undefined {
  if (!/^\d+$/.test(value)) return undefined;
  const threshold = Number(value);
  return Number.isSafeInteger(threshold) ? threshold : undefined;
}

export function createPreferences(scope: Pick<CacheScope, "installationId" | "principalId">) {
  const scopeKey = JSON.stringify([scope.installationId, scope.principalId]);
  const key = `lilac-animation-v1:${scopeKey}`;
  const animation = Result.try({
    try: () => localStorage.getItem(key),
    catch: () => "Storage unavailable",
  }).match({
    ok: (value): AnimationSpeed => (value === "off" || value === "slow" ? value : "fast"),
    err: (): AnimationSpeed => "fast",
  });
  const asrKey = `lilac-dictation-v1:${scopeKey}`;
  const pasteKey = `lilac-paste-threshold-v1:${scopeKey}`;
  const tokenUsageKey = `lilac-show-token-usage-v1:${scopeKey}`;
  const read = (key: string, fallback: string) =>
    Result.try({
      try: () => localStorage.getItem(key),
      catch: () => "Storage unavailable",
    }).match({ ok: (value) => value ?? fallback, err: () => fallback });
  const save = (key: string, value: string) =>
    Result.try({
      try: () => localStorage.setItem(key, value),
      catch: () => "Storage unavailable",
    }).match({ ok: () => {}, err: () => {} });
  return createStore<{
    animation: AnimationSpeed;
    setAnimation: (animation: AnimationSpeed) => void;
    pasteThreshold: number;
    setPasteThreshold: (value: string) => boolean;
    showTokenUsage: boolean;
    setShowTokenUsage: (visible: boolean) => void;
    asrEndpoint: string;
    asrModel: string;
    asrToken: string;
    setAsrEndpoint: (value: string) => void;
    setAsrModel: (value: string) => void;
    setAsrToken: (value: string) => void;
  }>((set, get) => ({
    animation,
    pasteThreshold: parsePasteThreshold(read(pasteKey, "")) ?? PASTED_TEXT_ATTACHMENT_MIN_LENGTH,
    setPasteThreshold(value) {
      const threshold = parsePasteThreshold(value);
      if (threshold === undefined) return false;
      if (threshold === get().pasteThreshold) return true;
      set({ pasteThreshold: threshold });
      save(pasteKey, String(threshold));
      return true;
    },
    showTokenUsage: read(tokenUsageKey, "true") !== "false",
    setShowTokenUsage(value) {
      set({ showTokenUsage: value });
      save(tokenUsageKey, String(value));
    },
    asrEndpoint: read(`${asrKey}:endpoint`, ""),
    asrModel: read(`${asrKey}:model`, "whisper-1"),
    asrToken: "",
    setAsrEndpoint(value) {
      set({ asrEndpoint: value, asrToken: "" });
      save(`${asrKey}:endpoint`, value && !validateDictationEndpoint(value) ? value : "");
    },
    setAsrModel(value) {
      set({ asrModel: value });
      save(`${asrKey}:model`, value);
    },
    setAsrToken(value) {
      set({ asrToken: value });
    },
    setAnimation(value) {
      set({ animation: value });
      save(key, value);
    },
  }));
}

export const previewPreferences = createPreferences({
  installationId: "design-system",
  principalId: "preview",
});
