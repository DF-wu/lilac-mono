import { randomUUID } from "node:crypto";
import { constants } from "node:fs";
import { open, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import type {
  ServerToolCallOptions,
  ServerToolFailure,
  ServerToolResult,
} from "@stanley2058/lilac-plugin-runtime";
import { Result } from "better-result";
import { z } from "zod";
import { audioFiles, audioUpload, matchesSpeechFormat, speechFormats } from "./audio-formats";
import { requestSpeech, type SpeechConfig, type SpeechService } from "./provider";

export const transcribeInput = z.strictObject({
  path: z.string().min(1).describe("File path on the Core host"),
  language: z.string().trim().min(1).optional().describe("Language hint, e.g. zh"),
  prompt: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe("Transcription hint sent to the ASR provider"),
});
export const synthesizeInput = z.strictObject({
  text: z.string().trim().min(1).max(4096),
  voice: z.string().trim().min(1).optional().describe("Override the configured voice"),
  format: z.enum(speechFormats).optional().describe("Output encoding (default: mp3)"),
});

const maxInputBytes = 25 * 1024 * 1024;
const transcript = z.object({ text: z.string() });

function failure(
  kind: ServerToolFailure["kind"],
  code: string,
  message: string,
): ServerToolFailure {
  return { kind, code, message, retryable: false };
}
const cancelled = failure("cancelled", "speech_cancelled", "Speech request cancelled.");
const invalidFile = failure(
  "usage",
  "speech_input_file",
  "Provide a readable, nonempty, regular audio file of at most 25 MiB.",
);
const invalidTranscript = failure(
  "unavailable",
  "speech_invalid_transcript",
  "The speech service returned an invalid transcript.",
);
const writeFailed = failure(
  "unavailable",
  "speech_write_failed",
  "Could not save synthesized audio in the working directory.",
);

function requestDirectory(options?: ServerToolCallOptions): ServerToolResult<string> {
  if (options?.context?.safetyMode === "restricted")
    return Result.err(
      failure("denied", "speech_restricted", "Speech tools require a trusted request."),
    );
  if (options?.signal?.aborted) return Result.err(cancelled);
  return Result.ok(options?.context?.cwd ?? process.cwd());
}

async function readAudio(path: string, signal?: AbortSignal): Promise<ServerToolResult<File>> {
  const captured = await Result.tryPromise({
    try: async (): Promise<ServerToolResult<File>> => {
      // Nonblocking open lets fstat reject FIFOs even when no writer is present.
      await using file = await open(
        path,
        constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOCTTY,
      );
      const stat = await file.stat();
      if (!stat.isFile() || stat.size < 1 || stat.size > maxInputBytes)
        return Result.err(invalidFile);
      // The extra byte detects growth after fstat without reading an unbounded file.
      const bytes = new Uint8Array(stat.size + 1);
      let offset = 0;
      while (offset < bytes.length) {
        if (signal?.aborted) return Result.err(cancelled);
        const { bytesRead } = await file.read(bytes, offset, bytes.length - offset, offset);
        if (!bytesRead) break;
        offset += bytesRead;
      }
      if (signal?.aborted) return Result.err(cancelled);
      if (offset !== stat.size) return Result.err(invalidFile);
      const upload = audioUpload(path, bytes.subarray(0, offset));
      if (!upload)
        return Result.err(
          failure(
            "usage",
            "speech_input_format",
            "Provide an audio file with a recognizable format.",
          ),
        );
      return Result.ok(upload);
    },
    catch: () => invalidFile,
  });
  return captured.andThen((result) => result);
}

export function transcribe(
  input: z.infer<typeof transcribeInput>,
  service: SpeechService,
  options?: ServerToolCallOptions,
): Promise<ServerToolResult<{ text: string }>> {
  return Result.gen(async function* () {
    const cwd = yield* requestDirectory(options);
    if (
      !input.path.trim() ||
      input.path.includes("\0") ||
      /^[a-z][a-z\d+.-]*:\/\//iu.test(input.path)
    )
      return Result.err(
        failure(
          "usage",
          "speech_local_path",
          "Provide a local audio path. Use resource.materialize for a resource URI.",
        ),
      );
    const file = yield* Result.await(readAudio(resolve(cwd, input.path), options?.signal));
    const form = new FormData();
    form.set("file", file);
    form.set("model", service.model);
    form.set("response_format", "json");
    if (input.language) form.set("language", input.language);
    if (input.prompt) form.set("prompt", input.prompt);
    const response = yield* Result.await(
      requestSpeech(service, "transcriptions", form, options?.signal),
    );
    const decoded = yield* Result.try({
      try: (): unknown =>
        JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(response.bytes)),
      catch: () => invalidTranscript,
    });
    const parsed = transcript.safeParse(decoded);
    if (!parsed.success) return Result.err(invalidTranscript);
    return Result.ok(parsed.data);
  });
}

async function writeAudio(
  path: string,
  bytes: Uint8Array,
  signal?: AbortSignal,
): Promise<ServerToolResult<void>> {
  if (signal?.aborted) return Result.err(cancelled);
  const opened = await Result.tryPromise({
    try: () => open(path, "wx", 0o600),
    catch: () => writeFailed,
  });
  if (opened.isErr()) return Result.err(opened.error);
  // Only unlink a path after this call has acquired it exclusively.
  const written = await Result.tryPromise({
    try: async () => {
      await using file = opened.value;
      await file.writeFile(bytes, { signal });
    },
    catch: () => writeFailed,
  });
  const error = written.match({ err: (cause) => cause, ok: () => undefined });
  if (!error && !signal?.aborted) return Result.ok(undefined);
  const removed = await Result.tryPromise({ try: () => unlink(path), catch: () => writeFailed });
  if (removed.isErr()) return Result.err(removed.error);
  return Result.err(signal?.aborted ? cancelled : writeFailed);
}

export function synthesize(
  input: z.infer<typeof synthesizeInput>,
  service: NonNullable<SpeechConfig["tts"]>,
  options?: ServerToolCallOptions,
): Promise<ServerToolResult<{ path: string; mimeType: string; bytes: number }>> {
  return Result.gen(async function* () {
    const cwd = yield* requestDirectory(options);
    const format = input.format ?? "mp3";
    const body = JSON.stringify({
      model: service.model,
      input: input.text,
      voice: input.voice ?? service.voice,
      response_format: format,
    });
    const response = yield* Result.await(requestSpeech(service, "speech", body, options?.signal));
    if (!matchesSpeechFormat(response.bytes, response.contentType, format))
      return Result.err(
        failure(
          "unavailable",
          "speech_invalid_audio",
          "The speech service did not return audio in the requested format.",
        ),
      );
    const file = audioFiles[format];
    const path = resolve(cwd, `speech-${randomUUID()}.${file.ext}`);
    yield* Result.await(writeAudio(path, response.bytes, options?.signal));
    return Result.ok({ path, mimeType: file.mime, bytes: response.bytes.byteLength });
  });
}
