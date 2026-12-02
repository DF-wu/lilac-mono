import { Result } from "better-result";
import { z } from "zod";
import { dictationWav } from "./dictation-wav";

export type DictationOptions = { language: string; prompt: string; temperature: string };
export type DictationConfig = {
  endpoint: string;
  model: string;
  token: string;
} & Partial<DictationOptions>;
export type DictationState = "idle" | "requesting" | "recording" | "transcribing";
export const dictationMaxBytes = 10 * 1024 * 1024;
const transcriptSchema = z.object({ text: z.string().trim().min(1).max(32_000) });

export function decodeDictationText(value: unknown): Result<string, string> {
  const decoded = transcriptSchema.safeParse(value);
  if (!decoded.success)
    return Result.err("The service returned empty or invalid transcription text.");
  return Result.ok(decoded.data.text);
}

export function validateDictationEndpoint(value: string, withToken = false): string | undefined {
  const parsed = Result.try({ try: () => new URL(value), catch: () => "Invalid URL" });
  if (parsed.isErr()) return "Enter a full HTTP(S) transcription URL.";
  const url = parsed.value;
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.hash ||
    url.search
  )
    return "Use an HTTP(S) URL without credentials, query, or fragment.";
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (withToken && url.protocol === "http:" && !loopback)
    return "Service API tokens require HTTPS outside localhost, 127.0.0.1, or [::1].";
  return undefined;
}

export function validateDictationOptions(options: Partial<DictationOptions>): string | undefined {
  const language = options.language?.trim();
  if (language && !/^[a-z]{2}$/i.test(language))
    return "Enter a two-letter language code, such as zh or en.";
  const temperature = options.temperature?.trim();
  if (temperature && (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(temperature) || Number(temperature) > 1))
    return "Enter a temperature between 0 and 1.";
  return undefined;
}

export function dictationSupport(): string | undefined {
  if (!globalThis.isSecureContext) return "Microphone access needs HTTPS or localhost.";
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined")
    return "This browser does not support microphone recording.";
  return undefined;
}

/** Called only after endpoint validation; all other explicit paths stay unchanged. */
function resolveDictationEndpoint(endpoint: string): string {
  const url = new URL(endpoint);
  if (url.pathname === "/v1" || url.pathname === "/v1/") {
    url.pathname = "/v1/audio/transcriptions";
    return url.href;
  }
  return endpoint;
}

function recordingFormat() {
  return ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((type) =>
    MediaRecorder.isTypeSupported(type),
  );
}

function uploadRecording(
  audio: Blob,
  extension: "mp4" | "webm" | "wav",
  config: DictationConfig,
  signal: AbortSignal,
) {
  const body = new FormData();
  body.append("file", audio, `dictation.${extension}`);
  body.append("model", config.model.trim() || "whisper-1");
  body.append("response_format", "json");
  const language = config.language?.trim().toLowerCase();
  const prompt = config.prompt?.trim();
  const temperature = config.temperature?.trim();
  if (language) body.append("language", language);
  if (prompt) body.append("prompt", prompt);
  if (temperature) body.append("temperature", String(Number(temperature)));
  return Result.tryPromise({
    try: () =>
      fetch(config.endpoint, {
        method: "POST",
        body,
        signal,
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
        headers: config.token ? { Authorization: `Bearer ${config.token}` } : {},
      }),
    catch: () =>
      "Transcription failed. Check the service URL, CORS, and browser network permissions.",
  });
}

const webmDurationError = z.object({
  error: z.object({
    code: z.literal("count_token_failed"),
    message: z.string().regex(/webm duration parsing requires full EBML parser/i),
  }),
});

function isWebmDurationError(value: unknown): boolean {
  return webmDurationError.safeParse(value).success;
}

async function rejectsWebmDuration(response: Response): Promise<boolean> {
  if (response.status !== 500) return false;
  const body = await Result.tryPromise({ try: () => response.json(), catch: () => "Invalid JSON" });
  return body.match({ ok: isWebmDurationError, err: () => false });
}

async function readTranscription(response: Response): Promise<Result<string, string>> {
  if (!response.ok)
    return Result.err(
      `Transcription failed (HTTP ${response.status}). Check the service and token.`,
    );
  const json = await Result.tryPromise({
    try: () => response.json(),
    catch: () => "The service returned invalid JSON.",
  });
  if (json.isErr()) return json;
  return decodeDictationText(json.value);
}

function transcribe(audio: Blob, config: DictationConfig, signal: AbortSignal) {
  return Result.gen(async function* () {
    const extension = audio.type.startsWith("audio/mp4") ? "mp4" : "webm";
    const response = yield* Result.await(uploadRecording(audio, extension, config, signal));
    if (extension !== "webm" || !(await rejectsWebmDuration(response)) || signal.aborted)
      return readTranscription(response);

    const wav = yield* Result.await(dictationWav(audio, signal, dictationMaxBytes));
    if (signal.aborted) return Result.err("Dictation cancelled.");
    const retry = yield* Result.await(uploadRecording(wav, "wav", config, signal));
    return readTranscription(retry);
  });
}

/** One composer take. Cancellation invalidates even late permission and response callbacks. */
export function createDictation(callbacks: {
  state: (state: DictationState) => void;
  text: (text: string) => void;
  error: (message: string) => void;
}) {
  type Take = {
    stream?: MediaStream;
    recorder?: MediaRecorder;
    controller: AbortController;
    timer?: ReturnType<typeof setTimeout>;
    chunks: Blob[];
    bytes: number;
  };
  let take: Take | undefined;

  function release(current: Take) {
    clearTimeout(current.timer);
    current.stream?.getTracks().forEach((track) => track.stop());
  }
  function cancel() {
    const current = take;
    take = undefined;
    if (!current) return;
    current.controller.abort();
    release(current);
    if (current.recorder?.state === "recording") current.recorder.stop();
    current.chunks.length = 0;
    callbacks.state("idle");
  }
  function fail(message: string) {
    cancel();
    callbacks.error(message);
  }
  async function start(config: DictationConfig) {
    if (take) return;
    const invalid =
      validateDictationEndpoint(config.endpoint, !!config.token) ??
      validateDictationOptions(config) ??
      dictationSupport();
    if (invalid) {
      callbacks.error(invalid);
      return;
    }
    // Copy the destination and personal token before requesting permission.
    const destination = { ...config, endpoint: resolveDictationEndpoint(config.endpoint) };
    const current: Take = { controller: new AbortController(), chunks: [], bytes: 0 };
    take = current;
    callbacks.state("requesting");
    const permission = await Result.tryPromise({
      try: () => navigator.mediaDevices.getUserMedia({ audio: true }),
      catch: () => "Microphone unavailable. Allow access in browser site settings and try again.",
    });
    if (permission.isErr()) {
      if (take === current) fail(permission.error);
      return;
    }
    current.stream = permission.value;
    if (take !== current) {
      release(current);
      return;
    }
    const recorderResult = Result.try({
      try: () => {
        const mimeType = recordingFormat();
        return new MediaRecorder(permission.value, mimeType ? { mimeType } : undefined);
      },
      catch: () => "Cannot record audio in this browser. Try another browser.",
    });
    function recordingFailed(message: string) {
      fail(message);
      return undefined;
    }
    const recorder = recorderResult.match({ ok: (value) => value, err: recordingFailed });
    if (!recorder) return;
    const mimeType = recorder.mimeType;
    current.recorder = recorder;
    recorder.ondataavailable = (event) => {
      if (take !== current) return;
      current.bytes += event.data.size;
      if (current.bytes > dictationMaxBytes) {
        fail("Recording is too large. Try a shorter take.");
        return;
      }
      if (event.data.size) current.chunks.push(event.data);
    };
    recorder.onerror = () => {
      if (take === current) fail("Recording failed. Try again.");
    };
    recorder.onstop = () => {
      void finish();
    };
    async function finish() {
      release(current);
      if (take !== current) return;
      const audio = new Blob(current.chunks, { type: mimeType });
      current.chunks.length = 0;
      if (!audio.size) {
        fail("No audio recorded. Try again.");
        return;
      }
      callbacks.state("transcribing");
      current.timer = setTimeout(() => {
        if (take === current) fail("Transcription timed out. Try a shorter take.");
      }, 30_000);
      const result = await transcribe(audio, destination, current.controller.signal);
      if (take !== current) return;
      clearTimeout(current.timer);
      take = undefined;
      callbacks.state("idle");
      result.match({ ok: callbacks.text, err: callbacks.error });
    }
    const started = Result.try({
      try: () => recorder.start(1000),
      catch: () => "Cannot start recording. Try again.",
    });
    if (started.isErr()) {
      fail(started.error);
      return;
    }
    callbacks.state("recording");
    current.timer = setTimeout(stop, 120_000);
  }
  function stop() {
    const current = take;
    if (!current?.recorder || current.recorder.state !== "recording") return;
    clearTimeout(current.timer);
    current.recorder.stop();
    release(current);
    callbacks.state("transcribing");
  }
  return { start, stop, cancel };
}
