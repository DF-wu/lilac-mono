import { expect, spyOn, test } from "bun:test";
import { requestSpeech, speechConfigSchema } from "../src/provider";

test("ASR and TTS can each be configured alone with strict provider settings", () => {
  const service = { baseUrl: "http://private-asr:8000/proxy/v1/", model: "asr" };
  expect(speechConfigSchema.safeParse({ asr: service }).success).toBe(true);
  expect(speechConfigSchema.safeParse({ tts: { ...service, voice: "voice" } }).success).toBe(true);
  expect(speechConfigSchema.safeParse({ tts: service }).success).toBe(false);
  expect(speechConfigSchema.safeParse({ asr: { ...service, apiKey: "literal" } }).success).toBe(
    false,
  );
  for (const baseUrl of [
    "relative",
    "ftp://example.org/",
    "https://user@example.org/",
    "https://example.org/?",
    "https://example.org/#",
  ]) {
    expect(speechConfigSchema.safeParse({ asr: { ...service, baseUrl } }).success).toBe(false);
  }
});

test("follows the configured prefix and returns the response content type and bytes", async () => {
  using server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(req) {
      expect(new URL(req.url).pathname).toBe("/service/v1/audio/speech");
      expect(req.method).toBe("POST");
      expect(req.headers.get("content-type")).toBe("application/json");
      expect(req.headers.get("authorization")).toBe(null);
      expect(await req.json()).toEqual({ input: "example" });
      return new Response(Uint8Array.of(1, 2), { headers: { "content-type": "audio/mpeg" } });
    },
  });
  const result = await requestSpeech(
    { baseUrl: server.url + "service/v1/", model: "tts" },
    "speech",
    JSON.stringify({ input: "example" }),
  );
  expect(result.unwrap().contentType).toBe("audio/mpeg");
  expect(Array.from(result.unwrap().bytes)).toEqual([1, 2]);
});

test("does not follow redirects, retry 429, or expose provider-generated diagnostics", async () => {
  const paths: string[] = [];
  using server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const path = new URL(req.url).pathname;
      paths.push(path);
      if (path.startsWith("/redirect/")) return Response.redirect(new URL("/other", req.url), 307);
      return new Response("synthetic diagnostic", { status: 429 });
    },
  });
  for (const [path, retryable] of [
    ["redirect", false],
    ["busy", true],
  ] as const) {
    const result = await requestSpeech(
      { baseUrl: server.url + path, model: "test" },
      "speech",
      "{}",
    );
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("speech_http_error");
      expect(result.error.retryable).toBe(retryable);
      expect(result.error.message).not.toContain("synthetic diagnostic");
    }
  }
  expect(paths).toEqual(["/redirect/audio/speech", "/busy/audio/speech"]);
});

test("bounds chunked ASR responses even without a declared length", async () => {
  using server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(new Uint8Array(1024 * 1024));
            controller.enqueue(Uint8Array.of(1));
            controller.close();
          },
        }),
      ),
  });
  const result = await requestSpeech(
    { baseUrl: server.url.href, model: "asr" },
    "transcriptions",
    new FormData(),
  );
  expect(result.isErr() && result.error.code).toBe("speech_response_too_large");
});

test("missing configured credentials and pre-cancelled calls never contact the provider", async () => {
  let calls = 0;
  using server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch() {
      calls++;
      return new Response();
    },
  });
  const service = {
    baseUrl: server.url.href,
    model: "test",
    apiKeyEnv: "LILAC_SPEECH_TEST_ABSENT_" + crypto.randomUUID().replaceAll("-", ""),
  };
  const missing = await requestSpeech(service, "speech", "{}");
  expect(missing.isErr() && missing.error.code).toBe("speech_missing_key");
  const cancelled = await requestSpeech(service, "speech", "{}", AbortSignal.abort());
  expect(cancelled.isErr() && cancelled.error.kind).toBe("cancelled");
  expect(calls).toBe(0);
});

test("bounds chunked synthesized audio to 25 MiB", async () => {
  const chunk = new Uint8Array(1024 * 1024);
  using server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () =>
      new Response(
        new ReadableStream({
          start(controller) {
            for (let i = 0; i < 25; i++) controller.enqueue(chunk);
            controller.enqueue(Uint8Array.of(1));
            controller.close();
          },
        }),
      ),
  });
  const result = await requestSpeech({ baseUrl: server.url.href, model: "tts" }, "speech", "{}");
  expect(result).toMatchObject({ status: "error", error: { code: "speech_response_too_large" } });
});

test("deadline and caller cancellation abort an in-flight response body", async () => {
  for (const kind of ["timeout", "cancelled"] as const) {
    const deadline = new AbortController();
    const caller = new AbortController();
    using clock = spyOn(AbortSignal, "timeout").mockReturnValue(deadline.signal);
    const gotResponseHeaders = Promise.withResolvers<void>();
    const readHeader = Headers.prototype.get;
    using _headers = spyOn(Headers.prototype, "get").mockImplementation(function (
      this: Headers,
      name: string,
    ) {
      if (name === "content-length") gotResponseHeaders.resolve();
      return readHeader.call(this, name);
    });
    using server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch() {
        return new Response(
          new ReadableStream({
            start(controller) {
              controller.enqueue(Uint8Array.of(1));
            },
          }),
        );
      },
    });
    const pending = requestSpeech(
      { baseUrl: server.url.href, model: "tts" },
      "speech",
      "{}",
      caller.signal,
    );
    await gotResponseHeaders.promise;
    if (kind === "timeout") deadline.abort();
    else caller.abort();
    const result = await pending;
    expect(result.isErr() && result.error.kind).toBe(kind);
    expect(clock).toHaveBeenCalledWith(120_000);
  }
});
