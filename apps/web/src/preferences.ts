import { Result } from "better-result";
import { createStore } from "zustand/vanilla";
import type { CacheScope } from "@stanley2058/lilac-client";
import { validateDictationEndpoint, type DictationOptions } from "./dictation";
import { PASTED_TEXT_ATTACHMENT_MIN_LENGTH } from "./pasted-file";
import { speechDefaults, speechFormats, validateSpeechEndpoint, type SpeechConfig } from "./speech";

export type AnimationSpeed = "off" | "fast" | "slow";

type SpeechOptions = Omit<SpeechConfig, "endpoint" | "token">;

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
  const speechKey = `lilac-speech-v1:${scopeKey}`;
  const tokenUsageKey = `lilac-show-token-usage-v1:${scopeKey}`;
  const read = (key: string, fallback: string) =>
    Result.try({
      try: () => localStorage.getItem(key),
      catch: () => "Storage unavailable",
    }).match({ ok: (value) => value ?? fallback, err: () => fallback });
  const save = (key: string, value: string | null) =>
    Result.try({
      try: () => (value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value)),
      catch: () => "Storage unavailable",
    }).match({ ok: () => {}, err: () => {} });
  const tokenKeyFor = (endpoint: string) =>
    validateDictationEndpoint(endpoint, true) ? undefined : `${asrKey}:token:${endpoint}`;
  const readAsrToken = (endpoint: string) => {
    const key = tokenKeyFor(endpoint);
    return key ? read(key, "") : "";
  };
  const asrEndpoint = read(`${asrKey}:endpoint`, "");
  const readSpeech = (field: keyof SpeechOptions | "endpoint", fallback: string) =>
    read(`${speechKey}:${field}`, fallback);
  const speechEndpoint = readSpeech("endpoint", "");
  const speechFormat = readSpeech("format", speechDefaults.format);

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
    asrOptions: DictationOptions;
    setAsrEndpoint: (value: string) => void;
    setAsrModel: (value: string) => void;
    setAsrToken: (value: string) => void;
    setAsrOption: (key: keyof DictationOptions, value: string) => void;
    speech: SpeechConfig;
    setSpeechEndpoint: (value: string) => void;
    setSpeechToken: (value: string) => void;
    setSpeechOptions: (patch: Partial<SpeechOptions>) => void;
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
    asrEndpoint,
    asrModel: read(`${asrKey}:model`, "whisper-1"),
    asrToken: readAsrToken(asrEndpoint),
    asrOptions: {
      language: read(`${asrKey}:language`, ""),
      prompt: read(`${asrKey}:prompt`, ""),
      temperature: read(`${asrKey}:temperature`, ""),
    },
    setAsrEndpoint(value) {
      if (value === get().asrEndpoint) return;
      set({ asrEndpoint: value, asrToken: readAsrToken(value) });
      save(`${asrKey}:endpoint`, value && !validateDictationEndpoint(value) ? value : "");
    },
    setAsrModel(value) {
      set({ asrModel: value });
      save(`${asrKey}:model`, value);
    },
    setAsrToken(value) {
      const key = tokenKeyFor(get().asrEndpoint);
      if (key) save(key, value || null);
      set({ asrToken: value });
    },
    setAsrOption(key, value) {
      const { asrOptions } = get();
      if (asrOptions[key] === value) return;
      set({ asrOptions: { ...asrOptions, [key]: value } });
      save(`${asrKey}:${key}`, value);
    },
    speech: {
      endpoint: speechEndpoint && !validateSpeechEndpoint(speechEndpoint) ? speechEndpoint : "",
      token: "",
      model: readSpeech("model", speechDefaults.model),
      voice: readSpeech("voice", speechDefaults.voice),
      speed: readSpeech("speed", speechDefaults.speed),
      format: speechFormats.find((format) => format === speechFormat) ?? speechDefaults.format,
      instructions: readSpeech("instructions", speechDefaults.instructions),
    },
    setSpeechEndpoint(value) {
      const { speech } = get();
      if (value === speech.endpoint) return;
      set({ speech: { ...speech, endpoint: value, token: "" } });
      save(`${speechKey}:endpoint`, value && !validateSpeechEndpoint(value) ? value : "");
    },
    setSpeechToken(value) {
      const { speech } = get();
      if (value === speech.token) return;
      set({ speech: { ...speech, token: value } });
    },
    setSpeechOptions(patch) {
      const { speech } = get();
      const next = {
        ...speech,
        model: patch.model ?? speech.model,
        voice: patch.voice ?? speech.voice,
        speed: patch.speed ?? speech.speed,
        format: patch.format ?? speech.format,
        instructions: patch.instructions ?? speech.instructions,
      };
      const changed = (["model", "voice", "speed", "format", "instructions"] as const).filter(
        (field) => next[field] !== speech[field],
      );
      if (changed.length === 0) return;
      for (const field of changed) save(`${speechKey}:${field}`, next[field]);
      set({ speech: next });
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
