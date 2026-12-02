import { expect, test } from "bun:test";
import fs from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { createToolServer } from "../../../../apps/core/src/tool-server/create-tool-server";
import { RequestControlAuthority } from "../../../../apps/core/src/tool-server/request-control-authority";
import { ToolPluginManager } from "../../../../packages/plugin-runtime";
import plugin from "../src/index";

// One signed 16-bit PCM sample at 8 kHz.
const wave = Buffer.from(
  "UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==",
  "base64",
);
const principal = { platform: "native", userId: "fixture-user" } as const;
const sessionRef = { platform: principal.platform, channelId: "fixture-thread" };
const origin = { ...principal, sessionRef };

function requestHeaders(
  authority: RequestControlAuthority,
  cwd: string,
  safetyMode: "trusted" | "restricted",
) {
  const requestId = "fixture-" + safetyMode;
  const capability = authority.issue({
    kind: "primary",
    profile: "primary",
    requestId,
    sessionId: "native:fixture-thread",
    platform: "native",
    principal,
    authenticatedOrigin: origin,
    safetyMode,
    allowedCallables: null,
    canonicalCwd: cwd,
    expiresAt: Date.now() + 60_000,
  });
  return {
    "x-lilac-request-id": requestId,
    "x-lilac-session-id": "native:fixture-thread",
    "x-lilac-request-client": "native",
    "x-lilac-control-capability": capability,
    "x-lilac-cwd": cwd,
  };
}

async function installPlugin(dataDir: string) {
  const install = path.join(dataDir, "plugins", "speech");
  await fs.mkdir(path.join(install, "dist"), { recursive: true });
  for (const file of ["package.json", "dist/index.js"]) {
    await fs.copyFile(new URL("../" + file, import.meta.url), path.join(install, file));
  }
}

function call(
  server: ReturnType<typeof createToolServer>,
  callableId: string,
  input: Record<string, unknown>,
  headers: Record<string, string>,
) {
  return server.app
    .handle(
      new Request("http://localhost/call", {
        method: "POST",
        headers: { ...headers, "content-type": "application/json" },
        body: JSON.stringify({ callableId, input }),
      }),
    )
    .then((response) => response.json());
}

test("Core discovers the installed bundle and routes trusted speech calls to independent providers", async () => {
  await using directory = await fs.mkdtempDisposable(path.join(tmpdir(), "speech-integration-"));
  const cwd = path.join(directory.path, "workspace");
  await fs.mkdir(cwd);
  await fs.writeFile(path.join(cwd, "sample.wav"), wave);
  await installPlugin(directory.path);

  const asrCalls: FormData[] = [];
  const ttsCalls: unknown[] = [];
  const transcript = "今天有什麼安排？";
  const keyEnv = "LILAC_SPEECH_TEST_KEY_" + crypto.randomUUID().replaceAll("-", "");
  process.env[keyEnv] = "fixture-asr";
  using _credentials = {
    [Symbol.dispose]: () => {
      delete process.env[keyEnv];
    },
  };
  using asr = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(req) {
      expect(req.method).toBe("POST");
      expect(new URL(req.url).pathname).toBe("/asr/v1/audio/transcriptions");
      expect(req.headers.get("authorization")).toBe("Bearer fixture-asr");
      asrCalls.push(await req.formData());
      return Response.json({ text: transcript });
    },
  });
  using tts = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(req) {
      expect(req.method).toBe("POST");
      expect(new URL(req.url).pathname).toBe("/tts/v1/audio/speech");
      expect(req.headers.get("authorization")).toBeNull();
      ttsCalls.push(await req.json());
      return new Response(wave, { headers: { "content-type": "audio/wav" } });
    },
  });
  const config = {
    asr: { baseUrl: asr.url.href + "asr/v1/", model: "fixture-asr", apiKeyEnv: keyEnv },
    tts: { baseUrl: tts.url.href + "tts/v1", model: "fixture-tts", voice: "default" },
  };
  const manager = new ToolPluginManager({
    dataDir: directory.path,
    runtime: {},
    getPluginConfig: (pluginId) => (pluginId === "speech" ? config : undefined),
    adaptLevel1Item: (item) => item,
    adaptLevel2Item: (item) => item,
  });
  const authority = new RequestControlAuthority();
  const trusted = requestHeaders(authority, cwd, "trusted");
  const restricted = requestHeaders(authority, cwd, "restricted");
  const server = createToolServer({
    pluginManager: Object.assign(manager, { getLevel2Tools: () => manager.getLevel2Items() }),
    authorizeControlRequest: (request) => authority.authorize(request),
    requestMessageCache: {
      get: () => [],
      getOrigin: (requestId) => ({
        requestId,
        requestClient: "native",
        sessionId: "native:fixture-thread",
        source: "external",
        authenticatedActor: principal,
        authenticatedOrigin: origin,
        authenticationMetadataKind: "actor-origin",
        verifiedIngress: true,
      }),
    },
  });
  await using _core = { [Symbol.asyncDispose]: () => server.stop() };
  await server.init();
  expect(manager.getStatuses()).toMatchObject([
    { pluginId: "speech", source: "external", state: "loaded", level1Names: [] },
  ]);
  const list = await server.app.handle(new Request("http://localhost/list", { headers: trusted }));
  expect(await list.json()).toEqual({
    tools: expect.arrayContaining([
      expect.objectContaining({ callableId: "speech.transcribe" }),
      expect.objectContaining({ callableId: "speech.synthesize" }),
    ]),
  });
  const help = await server.app.handle(
    new Request("http://localhost/help/speech.transcribe", { headers: trusted }),
  );
  expect(await help.json()).toMatchObject({
    callableId: "speech.transcribe",
    input: expect.any(Array),
  });

  const input = { path: "sample.wav", language: "zh", prompt: "Lilac" };
  expect(
    await call(
      server,
      "speech.transcribe",
      { ...input, baseUrl: "https://ignored.invalid" },
      trusted,
    ),
  ).toMatchObject({
    status: "error",
    error: { kind: "usage" },
  });
  expect(await call(server, "speech.transcribe", input, restricted)).toMatchObject({
    status: "error",
    error: { kind: "denied", code: "restricted_mode_denied" },
  });
  expect(asrCalls).toHaveLength(0);
  const written = await call(server, "speech.transcribe", input, trusted);
  expect(written).toEqual({ status: "ok", value: { text: transcript } });
  expect(asrCalls).toHaveLength(1);
  const form = asrCalls[0]!;
  expect(Object.fromEntries(form)).toMatchObject({
    model: "fixture-asr",
    response_format: "json",
    language: "zh",
    prompt: "Lilac",
  });
  const file = form.get("file");
  if (!(file instanceof File)) throw new Error("Expected the audio file in the multipart request");
  expect(file.name).toBe("sample.wav");
  expect(Buffer.from(await file.arrayBuffer())).toEqual(wave);

  const spoken = await call(
    server,
    "speech.synthesize",
    {
      text: written.value.text,
      voice: "override",
      format: "wav",
    },
    trusted,
  );
  expect(ttsCalls).toEqual([
    { model: "fixture-tts", input: transcript, voice: "override", response_format: "wav" },
  ]);
  expect(spoken).toMatchObject({
    status: "ok",
    value: { mimeType: "audio/wav", bytes: wave.length },
  });
  const output = path.resolve(cwd, spoken.value.path);
  expect(path.relative(cwd, output).split(path.sep)).not.toContain("..");
  expect(path.extname(output)).toBe(".wav");
  expect(await fs.readFile(output)).toEqual(wave);
});

const service = { baseUrl: "http://127.0.0.1", model: "fixture" };
const pluginContext = { runtime: {}, dataDir: ".", source: "external" } as const;
test.each([
  ["ASR only", { asr: service }, ["speech.transcribe"]],
  ["TTS only", { tts: { ...service, voice: "fixture" } }, ["speech.synthesize"]],
  ["no providers", undefined, []],
] as const)(
  "%s exposes exactly its configured speech calls",
  async (_name, pluginConfig, expected) => {
    const instance = await plugin.create({ ...pluginContext, pluginConfig });
    const tool = instance.level2![0]!;
    expect((await tool.list()).map(({ callableId }) => callableId)).toEqual([...expected]);
    for (const id of ["speech.transcribe", "speech.synthesize"]) {
      const enabled = expected.some((callable) => callable === id);
      const result = await tool.call(id, {});
      expect(result).toMatchObject({
        status: "error",
        error: enabled
          ? { kind: "usage", code: "invalid_input" }
          : { kind: "not_found", code: "unknown_callable" },
      });
    }
  },
);

test("invalid settings fail plugin creation with a static diagnostic", async () => {
  const pluginConfig = {
    asr: { ...service, baseUrl: "invalid-fixture-value", "private-fixture-key": "example" },
  };
  const create = async () => plugin.create({ ...pluginContext, pluginConfig });
  await expect(create()).rejects.toThrow(
    /^Invalid speech configuration\. Check the ASR and TTS settings in plugins\.config\.speech\.$/u,
  );
});
