import { expect, test } from "bun:test";
import { createPreferences } from "../src/preferences";
import type { SpeechConfig } from "../src/speech";

test("paste threshold persists per account and installation and rejects invalid values", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  });
  try {
    const scope = { installationId: "one", principalId: "owner" };
    const store = createPreferences(scope);
    expect(store.getState().pasteThreshold).toBe(4096);
    expect(store.getState().setPasteThreshold("12")).toBe(true);
    expect(store.getState().pasteThreshold).toBe(12);
    expect(createPreferences(scope).getState().pasteThreshold).toBe(12);
    expect(createPreferences({ ...scope, principalId: "other" }).getState().pasteThreshold).toBe(
      4096,
    );
    expect(createPreferences({ ...scope, installationId: "other" }).getState().pasteThreshold).toBe(
      4096,
    );
    for (const invalid of ["", " ", "bad", "-1", "1.5", "1e2", "9007199254740992"]) {
      expect(store.getState().setPasteThreshold(invalid)).toBe(false);
      expect(store.getState().pasteThreshold).toBe(12);
      expect(createPreferences(scope).getState().pasteThreshold).toBe(12);
    }
    expect(store.getState().setPasteThreshold("0")).toBe(true);
    expect(createPreferences(scope).getState().pasteThreshold).toBe(0);
    for (const key of values.keys()) values.set(key, "corrupt");
    expect(createPreferences(scope).getState().pasteThreshold).toBe(4096);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("animation preferences persist on this device and remain scoped to account and installation", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  });
  try {
    const scope = { installationId: "one", principalId: "owner" };
    const store = createPreferences(scope);
    expect(store.getState().animation).toBe("fast");
    store.getState().setAnimation("slow");
    expect(createPreferences(scope).getState().animation).toBe("slow");
    expect(createPreferences({ ...scope, principalId: "participant" }).getState().animation).toBe(
      "fast",
    );
    expect(createPreferences({ ...scope, installationId: "two" }).getState().animation).toBe(
      "fast",
    );
    store.getState().setAnimation("off");
    expect(createPreferences(scope).getState().animation).toBe("off");
    for (const key of values.keys()) values.set(key, "invalid");
    expect(createPreferences(scope).getState().animation).toBe("fast");
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("dictation settings persist per account and installation", () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  });
  try {
    const scope = { installationId: "fixture", principalId: "one" };
    const first = createPreferences(scope).getState();
    first.setAsrEndpoint("https://asr.example.test/v1/audio/transcriptions");
    first.setAsrModel("custom-model");
    const reloaded = createPreferences(scope).getState();
    expect(reloaded.asrEndpoint).toBe("https://asr.example.test/v1/audio/transcriptions");
    expect(reloaded.asrModel).toBe("custom-model");
    expect(reloaded.asrToken).toBe("");
    const defaults = { language: "", prompt: "", temperature: "" };
    expect(reloaded.asrOptions).toEqual(defaults);
    reloaded.setAsrOption("language", "zh");
    reloaded.setAsrOption("prompt", "Catalina Mono");
    reloaded.setAsrOption("temperature", "0");
    for (const other of [
      { ...scope, principalId: "two" },
      { ...scope, installationId: "other" },
    ]) {
      const otherState = createPreferences(other).getState();
      expect(otherState.asrEndpoint).toBe("");
      expect(otherState.asrOptions).toEqual(defaults);
    }
    const store = createPreferences(scope);
    const configured = store.getState().asrOptions;
    expect(configured).toEqual({ language: "zh", prompt: "Catalina Mono", temperature: "0" });
    store.getState().setAsrOption("temperature", "0");
    expect(store.getState().asrOptions).toBe(configured);
    store.getState().setAsrOption("prompt", "");
    expect(createPreferences(scope).getState().asrOptions).toEqual({ ...configured, prompt: "" });
    store.getState().setAsrEndpoint("https://different.example.test/v1/audio/transcriptions");
    expect(store.getState().asrToken).toBe("");
    store.getState().setAsrEndpoint("https://user:synthetic-secret@example.test/asr");
    expect([...values.values()].join(" ")).not.toContain("synthetic-secret");
    expect(createPreferences(scope).getState().asrEndpoint).toBe("");
  } finally {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("dictation remembers and deletes a token for each account, installation and transcription URL", () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    },
  });
  try {
    const scope = { installationId: "fixture", principalId: "one" };
    const first = "https://asr.example.test/service-a";
    const second = "https://asr.example.test/service-b";
    const store = createPreferences(scope);
    const { setAsrEndpoint, setAsrToken } = store.getState();
    setAsrEndpoint(first);
    expect(createPreferences(scope).getState().asrToken).toBe("");
    const initialKeys = new Set(values.keys());
    setAsrToken("fixture-first");
    expect(createPreferences(scope).getState().asrToken).toBe("fixture-first");
    const savedKeys = [...values.keys()].filter((key) => !initialKeys.has(key));
    expect(savedKeys).toHaveLength(1);
    for (const other of [
      { ...scope, principalId: "two" },
      { ...scope, installationId: "other" },
    ]) {
      const otherStore = createPreferences(other);
      otherStore.getState().setAsrEndpoint(first);
      expect(otherStore.getState().asrToken).toBe("");
      otherStore.getState().setAsrToken("fixture-other");
    }
    setAsrEndpoint(second);
    expect(store.getState().asrToken).toBe("");
    setAsrToken("fixture-second");
    expect(createPreferences(scope).getState().asrToken).toBe("fixture-second");
    setAsrEndpoint(first);
    expect(store.getState().asrToken).toBe("fixture-first");
    setAsrToken("");
    expect(values.has(savedKeys[0]!)).toBe(false);
    expect(createPreferences(scope).getState().asrToken).toBe("");
    setAsrEndpoint(second);
    expect(store.getState().asrToken).toBe("fixture-second");
    expect(createPreferences({ ...scope, principalId: "two" }).getState().asrToken).toBe(
      "fixture-other",
    );
    for (const unsafe of ["", "https://user@example.test/asr", "http://asr.example.test/asr"]) {
      setAsrEndpoint(unsafe);
      setAsrToken("fixture-unsafe");
      expect(createPreferences(scope).getState().asrToken).toBe("");
      expect([...values.values()].join(" ")).not.toContain("fixture-unsafe");
    }
    setAsrEndpoint("http://localhost:8000/asr");
    setAsrToken("fixture-loopback");
    expect(createPreferences(scope).getState().asrToken).toBe("fixture-loopback");
  } finally {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("speech preferences persist for the same account and installation without the API key", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  });
  try {
    const scope = { installationId: "fixture", principalId: "owner" };
    const store = createPreferences(scope);
    const defaults: SpeechConfig = {
      endpoint: "",
      token: "",
      model: "",
      voice: "alloy",
      speed: "1",
      format: "mp3",
      instructions: "",
    };
    expect(store.getState().speech).toEqual(defaults);
    const options = {
      model: "provider/speech",
      voice: "narrator",
      speed: "1.25",
      format: "wav",
      instructions: "Speak clearly.",
    } as const;
    const endpoint = "https://speech.example.test/v1";
    const key = "synthetic-speech-key";
    store.getState().setSpeechEndpoint(endpoint);
    store.getState().setSpeechToken(key);
    store.getState().setSpeechOptions(options);
    expect(store.getState().speech).toEqual({ endpoint, token: key, ...options });
    const configured = store.getState().speech;
    store.getState().setAnimation("slow");
    store.getState().setSpeechEndpoint(endpoint);
    store.getState().setSpeechOptions(options);
    expect(store.getState().speech).toBe(configured);
    expect(createPreferences(scope).getState().speech).toEqual({ endpoint, token: "", ...options });
    expect(createPreferences({ ...scope, principalId: "participant" }).getState().speech).toEqual(
      defaults,
    );
    expect(createPreferences({ ...scope, installationId: "other" }).getState().speech).toEqual(
      defaults,
    );
    expect(store.getState().asrEndpoint).toBe("");
    expect(store.getState().asrToken).toBe("");

    store.getState().setSpeechEndpoint("https://another.example.test/custom/speech");
    expect(store.getState().speech.token).toBe("");
    store.getState().setSpeechEndpoint("https://user:synthetic-speech-key@example.test/v1");
    expect(createPreferences(scope).getState().speech.endpoint).toBe("");
    expect([...values.values()].join(" ")).not.toContain(key);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("token usage visibility defaults on and persists per account and installation", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  });
  try {
    const scope = { installationId: "one", principalId: "owner" };
    const store = createPreferences(scope);
    expect(store.getState().showTokenUsage).toBe(true);
    store.getState().setShowTokenUsage(false);
    expect(store.getState().showTokenUsage).toBe(false);
    expect(createPreferences(scope).getState().showTokenUsage).toBe(false);
    expect(createPreferences({ ...scope, principalId: "reader" }).getState().showTokenUsage).toBe(
      true,
    );
    expect(createPreferences({ ...scope, installationId: "two" }).getState().showTokenUsage).toBe(
      true,
    );
    createPreferences(scope).getState().setShowTokenUsage(true);
    expect(createPreferences(scope).getState().showTokenUsage).toBe(true);
    for (const key of values.keys()) values.set(key, "invalid");
    expect(createPreferences(scope).getState().showTokenUsage).toBe(true);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
