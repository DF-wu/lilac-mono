import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { createDictation, dictationMaxBytes, validateDictationEndpoint } from "../src/dictation";

const config = {
  endpoint: "https://asr.example.test/v1/audio/transcriptions",
  model: "whisper-1",
  token: "synthetic-test-token",
};
const original = Object.getOwnPropertyDescriptors(globalThis);
let stopped = 0;
let bytes = 12;
let failStart = false;
let supportsMp4 = false;
const stream = { getTracks: () => [{ stop: () => stopped++ }] } as unknown as MediaStream;
class FakeRecorder {
  state = "inactive";
  mimeType: string;
  ondataavailable?: (event: { data: Blob }) => void;
  onstop?: () => void;
  onerror?: () => void;
  static isTypeSupported(type: string) {
    return type === "audio/webm;codecs=opus" || (supportsMp4 && type === "audio/mp4");
  }
  constructor(_stream: MediaStream, options?: MediaRecorderOptions) {
    this.mimeType = options?.mimeType ?? "audio/webm";
  }
  start() {
    if (failStart) throw new Error("synthetic start failure");
    this.state = "recording";
  }
  stop() {
    this.state = "inactive";
    queueMicrotask(() => {
      this.ondataavailable?.({ data: new Blob([new Uint8Array(bytes)], { type: this.mimeType }) });
      this.onstop?.();
    });
  }
}
beforeEach(() => {
  stopped = 0;
  bytes = 12;
  failStart = false;
  supportsMp4 = false;
  Object.defineProperties(globalThis, {
    isSecureContext: { configurable: true, value: true },
    navigator: {
      configurable: true,
      value: { mediaDevices: { getUserMedia: async () => stream } },
    },
    MediaRecorder: { configurable: true, value: FakeRecorder },
  });
});
afterEach(() => {
  for (const key of [
    "navigator",
    "MediaRecorder",
    "OfflineAudioContext",
    "isSecureContext",
    "fetch",
  ]) {
    const descriptor = original[key];
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else Reflect.deleteProperty(globalThis, key);
  }
});
function harness() {
  const terminal = Promise.withResolvers<void>();
  const states: string[] = [],
    texts: string[] = [],
    errors: string[] = [];
  const take = createDictation({
    state: (state) => states.push(state),
    text: (text) => {
      texts.push(text);
      terminal.resolve();
    },
    error: (error) => {
      errors.push(error);
      terminal.resolve();
    },
  });
  return { take, states, texts, errors, terminal: terminal.promise };
}
test.each([
  ["/v1", "/v1/audio/transcriptions"],
  ["/v1/", "/v1/audio/transcriptions"],
  ["/v1/audio/transcriptions", "/v1/audio/transcriptions"],
  ["/custom/transcribe", "/custom/transcribe"],
  ["/", "/"],
  ["/prefix/v1", "/prefix/v1"],
  ["/prefix/v1/", "/prefix/v1/"],
  ["/v1/special", "/v1/special"],
])("uploads a stored endpoint %s to %s", async (path, expectedPath) => {
  const endpoint = `https://asr.example.test:8443${path}`;
  const fetcher = mock(async (_url: string) => Response.json({ text: "Synthetic speech" }));
  globalThis.fetch = fetcher as unknown as typeof fetch;
  const h = harness();
  await h.take.start({ ...config, endpoint });
  h.take.stop();
  await h.terminal;
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher.mock.calls[0]?.[0]).toBe(`https://asr.example.test:8443${expectedPath}`);
  expect(h.errors).toEqual([]);
  expect(h.texts).toEqual(["Synthetic speech"]);
});
test("rejects unsafe destinations before requesting a microphone", async () => {
  for (const endpoint of [
    "/v1/audio/transcriptions",
    "file:///test",
    "https://user:pass@example.test/asr",
    "https://example.test/asr?token=secret",
    "https://example.test/asr#key",
  ])
    expect(validateDictationEndpoint(endpoint)).toBeDefined();
  expect(
    validateDictationEndpoint("http://localhost:8000/v1/audio/transcriptions"),
  ).toBeUndefined();
  const h = harness();
  await h.take.start({ ...config, endpoint: "file:///test" });
  expect(h.errors).toHaveLength(1);
  expect(h.states).toEqual([]);
});
test.each([
  "http://asr.example.test/v1/audio/transcriptions",
  "http://localhost.example.test/asr",
  "http://127.0.0.1.example.test/asr",
  "http://127.0.0.2/asr",
  "http://[::ffff:127.0.0.1]/asr",
])("rejects non-loopback HTTP credentials before permission or upload: %s", async (endpoint) => {
  const microphone = mock(async () => stream);
  const fetcher = mock(async () => Response.json({ text: "Synthetic speech" }));
  navigator.mediaDevices.getUserMedia = microphone;
  globalThis.fetch = fetcher as unknown as typeof fetch;
  const h = harness();
  await h.take.start({ ...config, endpoint });
  expect(microphone).not.toHaveBeenCalled();
  expect(fetcher).not.toHaveBeenCalled();
  expect(h.states).toEqual([]);
  expect(h.errors).toHaveLength(1);
  expect(h.errors[0]).toContain("HTTPS");
  expect(h.errors[0]).not.toContain(config.token);
});
test.each([
  { endpoint: "https://asr.example.test/v1/audio/transcriptions", token: config.token },
  { endpoint: "http://localhost:6017/v1/audio/transcriptions", token: config.token },
  { endpoint: "http://127.0.0.1:6017/v1/audio/transcriptions", token: config.token },
  { endpoint: "http://[::1]:6017/v1/audio/transcriptions", token: config.token },
  { endpoint: "http://asr.example.test/v1/audio/transcriptions", token: "" },
])("preserves permitted credential and tokenless transports: %s", async ({ endpoint, token }) => {
  const microphone = mock(async () => stream);
  const fetcher = mock(async (url: string, options: RequestInit) => {
    expect(url).toBe(endpoint);
    expect(options.headers).toEqual(token ? { Authorization: `Bearer ${token}` } : {});
    expect(options.redirect).toBe("error");
    return Response.json({ text: "Synthetic speech" });
  });
  navigator.mediaDevices.getUserMedia = microphone;
  globalThis.fetch = fetcher as unknown as typeof fetch;
  const h = harness();
  await h.take.start({ ...config, endpoint, token });
  expect(microphone).toHaveBeenCalledTimes(1);
  h.take.stop();
  await h.terminal;
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(h.texts).toEqual(["Synthetic speech"]);
  expect(h.errors).toEqual([]);
});
test.each([false, true])(
  "uploads MP4 when supported alongside WebM (mp4=%s), otherwise uses WebM",
  async (hasMp4) => {
    supportsMp4 = hasMp4;
    let request: RequestInit | undefined;
    const fetcher = mock(async (url: string, options: RequestInit) => {
      expect(url).toBe(config.endpoint);
      request = options;
      return Response.json({ text: " Synthetic speech. ", otherProviderField: true });
    });
    globalThis.fetch = fetcher as unknown as typeof fetch;
    const h = harness();
    await h.take.start(config);
    expect(h.states).toEqual(["requesting", "recording"]);
    h.take.stop();
    await h.terminal;
    expect(h.texts).toEqual(["Synthetic speech."]);
    expect(stopped).toBeGreaterThan(0);
    expect(request).toMatchObject({
      method: "POST",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      headers: { Authorization: `Bearer ${config.token}` },
    });
    const body = request!.body as FormData;
    expect(body.get("model")).toBe("whisper-1");
    expect(body.get("response_format")).toBe("json");
    expect(["language", "prompt", "temperature"].filter((key) => body.has(key))).toEqual([]);
    const file = body.get("file") as File;
    expect(file.size).toBe(12);
    expect(file.name).toBe(hasMp4 ? "dictation.mp4" : "dictation.webm");
    expect(file.type).toBe(hasMp4 ? "audio/mp4" : "audio/webm;codecs=opus");
  },
);
test.each([
  { language: "中文" },
  { language: "zh-TW" },
  { temperature: "-0.1" },
  { temperature: "1.1" },
  { temperature: "nope" },
])("rejects invalid transcription options before requesting permission: %s", async (options) => {
  const microphone = mock(async () => stream);
  navigator.mediaDevices.getUserMedia = microphone;
  const h = harness();
  await h.take.start({ ...config, ...options });
  expect(h.errors).toHaveLength(1);
  expect(microphone).not.toHaveBeenCalled();
});
const durationError = {
  message:
    "error getting audio duration: webm duration parsing requires full EBML parser (consider using ffprobe for webm files) (request id: synthetic)",
  type: "new_api_error",
  code: "count_token_failed",
};
const decodedAudio = {
  numberOfChannels: 2,
  length: 3,
  sampleRate: 16_000,
  getChannelData: (channel: number) => Float32Array.from(channel ? [-1, -1, 1] : [-1, 1, 1]),
};
function installDecoder(decodeAudioData: (input: ArrayBuffer) => Promise<typeof decodedAudio>) {
  Object.defineProperty(globalThis, "OfflineAudioContext", {
    configurable: true,
    value: class {
      decodeAudioData = decodeAudioData;
    },
  });
}
test("retries the WebM duration error with a mono PCM WAV of the same take", async () => {
  const decode = mock(async (_input: ArrayBuffer) => decodedAudio);
  installDecoder(decode);
  const fetcher = mock(async (_url: string, options: RequestInit) => {
    const file = (options.body as FormData).get("file") as File;
    if (file.name === "dictation.webm")
      return Response.json({ error: durationError }, { status: 500 });
    return Response.json({ text: "Recovered speech" });
  });
  globalThis.fetch = fetcher as unknown as typeof fetch;
  const h = harness();
  await h.take.start({ ...config, language: " ZH ", prompt: " 使用繁體中文。 ", temperature: "0" });
  h.take.stop();
  await h.terminal;
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(decode).toHaveBeenCalledTimes(1);
  const [first, retry] = fetcher.mock.calls;
  for (const [, request] of fetcher.mock.calls) {
    const form = request.body as FormData;
    expect(form.get("language")).toBe("zh");
    expect(form.get("prompt")).toBe("使用繁體中文。");
    expect(form.get("temperature")).toBe("0");
  }
  const webm = (first![1].body as FormData).get("file") as File;
  expect(decode.mock.calls[0]![0]).toEqual(await webm.arrayBuffer());
  expect(retry![0]).toBe(config.endpoint);
  expect(retry![1]).toMatchObject({
    method: "POST",
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    headers: { Authorization: `Bearer ${config.token}` },
  });
  expect(retry![1].signal).toBe(first![1].signal);
  const body = retry![1].body as FormData;
  expect(body.get("model")).toBe(config.model);
  expect(body.get("response_format")).toBe("json");
  const file = body.get("file") as File;
  expect(file.name).toBe("dictation.wav");
  expect(file.type).toBe("audio/wav");
  const wav = Buffer.from(await file.arrayBuffer());
  expect(wav.toString("ascii", 0, 4)).toBe("RIFF");
  expect(wav.readUInt32LE(4)).toBe(wav.length - 8);
  expect(wav.toString("ascii", 8, 16)).toBe("WAVEfmt ");
  expect(wav.readUInt16LE(20)).toBe(1);
  expect(wav.readUInt16LE(22)).toBe(1);
  expect(wav.readUInt32LE(24)).toBe(16_000);
  expect(wav.readUInt32LE(28)).toBe(32_000);
  expect(wav.readUInt16LE(32)).toBe(2);
  expect(wav.readUInt16LE(34)).toBe(16);
  expect(wav.toString("ascii", 36, 40)).toBe("data");
  expect(wav.readUInt32LE(40)).toBe(6);
  expect([44, 46, 48].map((offset) => wav.readInt16LE(offset))).toEqual([-32768, 0, 32767]);
  expect(h.errors).toEqual([]);
  expect(h.texts).toEqual(["Recovered speech"]);
});
test.each([
  { label: "MP4 recording", mp4: true, status: 500, error: durationError },
  { label: "HTTP 401", mp4: false, status: 401, error: durationError },
  {
    label: "another error code",
    mp4: false,
    status: 500,
    error: { ...durationError, code: "upstream_error" },
  },
  {
    label: "another token-count failure",
    mp4: false,
    status: 500,
    error: { ...durationError, message: "error getting model tokens" },
  },
])("keeps a single request for $label", async ({ mp4, status, error }) => {
  supportsMp4 = mp4;
  const decode = mock(async () => decodedAudio);
  installDecoder(decode);
  const fetcher = mock(async () => Response.json({ error }, { status }));
  globalThis.fetch = fetcher as unknown as typeof fetch;
  const h = harness();
  await h.take.start(config);
  h.take.stop();
  await h.terminal;
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(decode).not.toHaveBeenCalled();
  expect(h.errors).toHaveLength(1);
  expect(h.errors[0]).toContain(`HTTP ${status}`);
});
test("a failed WAV retry surfaces one error and stops", async () => {
  installDecoder(async () => decodedAudio);
  const fetcher = mock(async () => Response.json({ error: durationError }, { status: 500 }));
  globalThis.fetch = fetcher as unknown as typeof fetch;
  const h = harness();
  await h.take.start(config);
  h.take.stop();
  await h.terminal;
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(h.errors).toHaveLength(1);
  expect(h.texts).toEqual([]);
});
test("cancel during WebM decoding prevents the WAV upload", async () => {
  const decoding = Promise.withResolvers<void>();
  const decoded = Promise.withResolvers<typeof decodedAudio>();
  installDecoder(() => {
    decoding.resolve();
    return decoded.promise;
  });
  const fetcher = mock(async () => Response.json({ error: durationError }, { status: 500 }));
  globalThis.fetch = fetcher as unknown as typeof fetch;
  const h = harness();
  await h.take.start(config);
  h.take.stop();
  await Promise.race([decoding.promise, h.terminal]);
  expect(h.errors).toEqual([]);
  h.take.cancel();
  decoded.resolve(decodedAudio);
  // Drain the resolved decoder's promise continuations before checking for a second request.
  await new Promise<void>((resolve) => setImmediate(resolve));
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(h.states.at(-1)).toBe("idle");
  expect(h.errors).toEqual([]);
  expect(h.texts).toEqual([]);
});
test("cancels late permission without recording or uploading", async () => {
  const permission = Promise.withResolvers<MediaStream>();
  navigator.mediaDevices.getUserMedia = () => permission.promise;
  const h = harness();
  const pending = h.take.start(config);
  h.take.cancel();
  permission.resolve(stream);
  await pending;
  expect(stopped).toBe(1);
  expect(h.states).toEqual(["requesting", "idle"]);
  expect(h.texts).toEqual([]);
});
test("captures the destination and personal token before microphone permission resolves", async () => {
  const permission = Promise.withResolvers<MediaStream>();
  navigator.mediaDevices.getUserMedia = () => permission.promise;
  const mutable = { ...config };
  globalThis.fetch = (async (url: string, options: RequestInit) => {
    expect(url).toBe(config.endpoint);
    expect(options.headers).toEqual({ Authorization: `Bearer ${config.token}` });
    return Response.json({ text: "Synthetic speech" });
  }) as unknown as typeof fetch;
  const h = harness();
  const starting = h.take.start(mutable);
  mutable.endpoint = "https://different.example.test/asr";
  mutable.token = "different-synthetic-token";
  permission.resolve(stream);
  await starting;
  h.take.stop();
  await h.terminal;
  expect(h.texts).toEqual(["Synthetic speech"]);
});
test("aborts an in-flight request and ignores its late transcript", async () => {
  const response = Promise.withResolvers<Response>();
  const requested = Promise.withResolvers<AbortSignal>();
  globalThis.fetch = (async (_url: string, options: RequestInit) => {
    requested.resolve(options.signal!);
    return response.promise;
  }) as unknown as typeof fetch;
  const h = harness();
  await h.take.start(config);
  h.take.stop();
  const signal = await requested.promise;
  h.take.cancel();
  expect(signal.aborted).toBe(true);
  response.resolve(Response.json({ text: "Late synthetic speech" }));
  await response.promise;
  await Promise.resolve();
  expect(h.texts).toEqual([]);
  expect(h.errors).toEqual([]);
});
test.each([
  Response.json({ text: "" }),
  Response.json({ text: 42 }),
  new Response("invalid"),
  new Response("private provider detail", { status: 401 }),
])("handles invalid or failed transcription without echoing provider bodies", async (response) => {
  globalThis.fetch = (async () => response) as unknown as typeof fetch;
  const h = harness();
  await h.take.start({ ...config, token: "" });
  h.take.stop();
  await h.terminal;
  expect(h.texts).toEqual([]);
  expect(h.errors).toHaveLength(1);
  expect(h.errors[0]).not.toContain("private provider detail");
  expect(h.states.at(-1)).toBe("idle");
});
test("cleans up when recording fails, is empty, or exceeds the byte cap", async () => {
  for (const mode of ["start", "empty", "oversize"]) {
    failStart = mode === "start";
    bytes = mode === "empty" ? 0 : dictationMaxBytes + 1;
    const h = harness();
    await h.take.start(config);
    if (!failStart) h.take.stop();
    await h.terminal;
    expect(h.errors).toHaveLength(1);
    expect(h.texts).toEqual([]);
    expect(stopped).toBeGreaterThan(0);
  }
});
test("microphone denial and missing browser support are actionable", async () => {
  navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("synthetic denial"));
  const h = harness();
  await h.take.start(config);
  expect(h.errors[0]).toContain("Allow access");
  Object.defineProperty(globalThis, "isSecureContext", { value: false });
  await h.take.start(config);
  expect(h.errors[1]).toContain("HTTPS");
});
