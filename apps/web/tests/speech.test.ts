import { afterEach, beforeEach, expect, mock, spyOn, test } from "bun:test";
import {
  createSpeechPlayer,
  speechDefaults,
  validateSpeechConfig,
  validateSpeechEndpoint,
  type SpeechConfig,
  type SpeechPlayback,
} from "../src/speech";

const config: SpeechConfig = {
  ...speechDefaults,
  endpoint: "https://speech.example.test/v1",
  model: "compatible-tts",
  token: "example-key",
};

class AudioDouble {
  static last: AudioDouble;
  static play: () => Promise<void>;
  src = "";
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  pause = mock(() => {});
  load() {}
  play = mock(() => AudioDouble.play());
  removeAttribute(name: string) {
    if (name === "src") this.src = "";
  }
  constructor() {
    AudioDouble.last = this;
  }
}

const audioDescriptor = Object.getOwnPropertyDescriptor(globalThis, "Audio");
let player: ReturnType<typeof createSpeechPlayer>;
const audioResponse = () =>
  new Response("audio bytes", { headers: { "Content-Type": "audio/mpeg" } });

function setFetch(implementation: (url: string, init: RequestInit) => Promise<Response>) {
  const fetcher = mock(implementation);
  globalThis.fetch = fetcher as unknown as typeof fetch;
  return fetcher;
}

function whenPhase(phase: SpeechPlayback["phase"]) {
  const { promise, resolve } = Promise.withResolvers<SpeechPlayback>();
  const unsubscribe = player.subscribe((state) => {
    if (state?.phase !== phase) return;
    unsubscribe();
    resolve(state);
  });
  return promise;
}

function spokenText(init: RequestInit) {
  if (typeof init.body !== "string") throw new Error("Expected JSON body");
  return JSON.parse(init.body).input as string;
}

const originalFetch = globalThis.fetch;
beforeEach(() => {
  player = createSpeechPlayer();
  AudioDouble.play = async () => {};
  Object.defineProperty(globalThis, "Audio", { configurable: true, value: AudioDouble });
});

afterEach(() => {
  player.stop();
  globalThis.fetch = originalFetch;
  if (audioDescriptor) Object.defineProperty(globalThis, "Audio", audioDescriptor);
  else Reflect.deleteProperty(globalThis, "Audio");
  mock.restore();
});

test("sends standard speech options and only the speech service key", async () => {
  const fetcher = setFetch(async () => audioResponse());
  await player.toggle("reply-one", "明天帶一把傘。", {
    ...config,
    endpoint: "https://speech.example.test/v1/",
    format: "wav",
    voice: "custom-voice",
    speed: "1.2",
    instructions: "Speak naturally.",
  });
  expect(player.getState()).toEqual({ messageId: "reply-one", phase: "playing" });
  const [url, options] = fetcher.mock.calls[0]!;
  expect(url).toBe("https://speech.example.test/v1/audio/speech");
  expect(options).toMatchObject({
    method: "POST",
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Authorization: "Bearer example-key" },
  });
  expect(JSON.parse(String(options.body))).toEqual({
    input: "明天帶一把傘。",
    model: "compatible-tts",
    voice: "custom-voice",
    response_format: "wav",
    speed: 1.2,
    instructions: "Speak naturally.",
  });
});

test("preserves explicit custom paths and omits default optional values", async () => {
  const fetcher = setFetch(async () => audioResponse());
  await player.toggle("reply", "Hello", {
    ...config,
    endpoint: "http://localhost:9080/prefix/v1/audio/speech",
    token: "",
  });
  const [url, options] = fetcher.mock.calls[0]!;
  expect(url).toBe("http://localhost:9080/prefix/v1/audio/speech");
  expect(options.headers).toEqual({ "Content-Type": "application/json" });
  expect(JSON.parse(String(options.body))).toEqual({
    input: "Hello",
    model: "compatible-tts",
    voice: "alloy",
    response_format: "mp3",
  });
});

test("fetches the same absolute speech destination that was validated", async () => {
  const fetcher = setFetch(async () => audioResponse());
  await player.toggle("reply", "Hello", {
    ...config,
    endpoint: "https:speech.example.test/custom",
  });
  expect(fetcher.mock.calls[0]?.[0]).toBe("https://speech.example.test/custom");
});

test("rejects unsafe destinations and accepts local development with a service key", async () => {
  for (const endpoint of [
    "http://speech.example.test/v1",
    "http://127.0.0.1.example.test/v1",
    "file:///v1",
    "https://user:password@example.test/v1",
    "https://speech.example.test/v1?access=secret",
    "https://speech.example.test/v1#secret",
  ]) {
    expect(validateSpeechEndpoint(endpoint, config.token)).toBeDefined();
  }
  for (const host of ["localhost", "127.0.0.1", "[::1]"]) {
    expect(validateSpeechEndpoint("http://" + host + ":8000/v1", config.token)).toBeUndefined();
  }
  const fetcher = setFetch(async () => audioResponse());
  await player.toggle("reply", "Hello", { ...config, endpoint: "http://speech.example.test/v1" });
  expect(fetcher).not.toHaveBeenCalled();
  expect(player.getState()?.error).toContain("HTTPS");
});

test("validates required fields and compatible speed bounds", () => {
  expect(validateSpeechConfig({ ...config, model: " " })).toContain("model");
  expect(validateSpeechConfig({ ...config, voice: "" })).toContain("voice");
  expect(validateSpeechConfig({ ...config, speed: "0.24" })).toBeDefined();
  expect(validateSpeechConfig({ ...config, speed: "4.1" })).toBeDefined();
  expect(validateSpeechConfig({ ...config, speed: "0.25" })).toBeUndefined();
  expect(validateSpeechConfig({ ...config, speed: "4" })).toBeUndefined();
});

test("plays long speech in order and cuts at a recent sentence when possible", async () => {
  const fetcher = setFetch(async () => audioResponse());
  const revoke = spyOn(URL, "revokeObjectURL");
  const first = "字".repeat(2_201) + "。";
  const second = "語".repeat(2_100);
  await player.toggle("reply", first + second, config);
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(spokenText(fetcher.mock.calls[0]![1])).toBe(first);
  const audio = AudioDouble.last;
  const url = audio.src;
  const nextPlaying = whenPhase("playing");
  audio.onended?.();
  await nextPlaying;
  expect(AudioDouble.last).toBe(audio);
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(spokenText(fetcher.mock.calls[1]![1])).toBe(second);
  expect(revoke).toHaveBeenCalledWith(url);
  const nextUrl = audio.src;
  audio.onended?.();
  expect(player.getState()).toBeUndefined();
  expect(revoke).toHaveBeenCalledWith(nextUrl);
});

test("keeps astral characters intact when a long uninterrupted input needs a hard split", async () => {
  const fetcher = setFetch(async () => audioResponse());
  const first = "語".repeat(4_095);
  const second = "😀" + "語".repeat(20);
  await player.toggle("reply", first + second, config);
  expect(spokenText(fetcher.mock.calls[0]![1])).toBe(first);
  const nextPlaying = whenPhase("playing");
  AudioDouble.last.onended?.();
  await nextPlaying;
  expect(spokenText(fetcher.mock.calls[1]![1])).toBe(second);
});

test("switching rows aborts the previous request and ignores its late completion", async () => {
  const slow = Promise.withResolvers<Response>();
  const fetcher = setFetch(async (_url, options) => {
    if (spokenText(options) === "first") return slow.promise;
    return audioResponse();
  });
  const previous = player.toggle("old", "first", config);
  expect(player.getState()).toEqual({ messageId: "old", phase: "loading" });
  await player.toggle("new", "second", config);
  expect(fetcher.mock.calls[0]![1].signal?.aborted).toBe(true);
  slow.resolve(audioResponse());
  await previous;
  expect(player.getState()).toEqual({ messageId: "new", phase: "playing" });
  expect(AudioDouble.last.play).toHaveBeenCalledTimes(1);
});

test("a second click cancels loading or stops active playback", async () => {
  const slow = Promise.withResolvers<Response>();
  const fetcher = setFetch(async () => slow.promise);
  const pending = player.toggle("reply", "Hello", config);
  await player.toggle("reply", "Hello", config);
  expect(fetcher.mock.calls[0]![1].signal?.aborted).toBe(true);
  expect(player.getState()).toBeUndefined();
  slow.resolve(audioResponse());
  await pending;

  setFetch(async () => audioResponse());
  await player.toggle("reply", "Hello", config);
  const audio = AudioDouble.last;
  const revoke = spyOn(URL, "revokeObjectURL");
  const url = audio.src;
  await player.toggle("reply", "Hello", config);
  expect(audio.pause).toHaveBeenCalledTimes(1);
  expect(revoke).toHaveBeenCalledWith(url);
  expect(player.getState()).toBeUndefined();
});

test("a browser autoplay block keeps the audio available for a second click", async () => {
  const fetcher = setFetch(async () => audioResponse());
  AudioDouble.play = async () => {
    throw new DOMException("user gesture needed", "NotAllowedError");
  };
  await player.toggle("reply", "Hello", config);
  expect(player.getState()).toEqual({ messageId: "reply", phase: "ready" });
  AudioDouble.play = async () => {};
  await player.toggle("reply", "Hello", config);
  expect(player.getState()).toEqual({ messageId: "reply", phase: "playing" });
  expect(fetcher).toHaveBeenCalledTimes(1);
});

test("reports only sanitized service errors and permits retry", async () => {
  setFetch(async () => new Response("sensitive provider text", { status: 401 }));
  await player.toggle("reply", "private message", config);
  expect(player.getState()?.phase).toBe("error");
  expect(player.getState()?.error).toContain("401");
  expect(player.getState()?.error).not.toContain("sensitive provider text");
  expect(player.getState()?.error).not.toContain(config.token);
  expect(player.getState()?.error).not.toContain("private message");

  setFetch(async () => audioResponse());
  await player.toggle("reply", "private message", config);
  expect(player.getState()?.phase).toBe("playing");
});

test.each([
  new Response("sensitive provider text", { headers: { "Content-Type": "application/json" } }),
  new Response(null, { headers: { "Content-Type": "audio/mpeg" } }),
])("surfaces invalid or empty successful audio responses as errors", async (response) => {
  setFetch(async () => response);
  await player.toggle("reply", "Hello", config);
  expect(player.getState()?.phase).toBe("error");
  expect(player.getState()?.error).toContain("audio");
});
