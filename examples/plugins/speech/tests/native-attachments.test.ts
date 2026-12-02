import { expect, test } from "bun:test";
import { unlink } from "node:fs/promises";
import { z } from "zod";
import {
  createNativeIntegrationFixture,
  nativeFixtureTextResponse,
} from "../../../../apps/core/tests/surface/native/integration-fixture";
import {
  MockLanguageModelV4,
  waitForStore,
} from "../../../../apps/core/tests/surface/native/turn-fixture";
import { Resource } from "../../../../apps/core/src/tool-server/tools/resource";
import { Attachment } from "../../../../apps/core/src/tool-server/tools/attachment";
import { loadToolPluginModule } from "../../../../packages/plugin-runtime";
import { installPlugin, wave } from "./fixture";

test("a Native recording becomes a transcript and the spoken reply survives deletion of its local file", async () => {
  const spoken = Buffer.from(wave);
  spoken.writeInt16LE(123, spoken.length - 2);
  using provider = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    routes: {
      "/v1/audio/transcriptions": async (request) => {
        const file = (await request.formData()).get("file");
        if (!(file instanceof File)) throw new Error("Missing recording");
        expect(file.name).toBe("recording.wav");
        expect(Buffer.from(await file.arrayBuffer())).toEqual(wave);
        return Response.json({ text: "What time is it?" });
      },
      "/v1/audio/speech": async (request) => {
        expect(await request.json()).toMatchObject({
          input: "It is three.",
          response_format: "wav",
        });
        return new Response(spoken, { headers: { "content-type": "audio/wav" } });
      },
    },
  });
  // Keep the request active while its Level 2 tools run.
  const active = Promise.withResolvers<void>();
  const reply = Promise.withResolvers<void>();
  const model = new MockLanguageModelV4({
    doStream: async () => {
      active.resolve();
      await reply.promise;
      return nativeFixtureTextResponse("Here is the time.");
    },
  });
  const fixture = await createNativeIntegrationFixture({ model });
  await using cleanup = { [Symbol.asyncDispose]: () => fixture.close() };
  using release = { [Symbol.dispose]: () => reply.resolve() };
  const { client } = fixture.connect();
  const { viewer } = await client.bootstrap.get({});
  const thread = await client.threads.create({
    commandId: crypto.randomUUID(),
    title: "Spoken reply",
  });
  const entrypointPath = await installPlugin(fixture.dataDir);
  const plugin = (
    await loadToolPluginModule({ entrypointPath, cacheBustKey: crypto.randomUUID() })
  ).unwrap();
  const service = { baseUrl: new URL("v1", provider.url).href, model: "fixture" };
  const instance = await plugin.create({
    dataDir: fixture.dataDir,
    runtime: {},
    source: "external",
    pluginConfig: { asr: service, tts: { ...service, voice: "fixture" } },
  });
  const speech = instance.level2![0]!;

  const recording = fixture.runtime.resources
    .reserve(viewer.id, {
      threadId: thread.id,
      filename: "recording.wav",
      mediaType: "audio/wav",
      size: wave.length,
    })
    .unwrap();
  const upload = (
    await fixture.runtime.resources.upload(viewer.id, recording.id, new Response(wave).body!)
  ).unwrap();
  const receipt = await client.inputs.submit({
    threadId: thread.id,
    text: "Listen and answer out loud.",
    mode: "prompt",
    commandId: crypto.randomUUID(),
    historyGeneration: 0,
    attachmentIds: [upload.id],
    skillIds: [],
  });
  await active.promise;
  const context = {
    requestId: fixture.store.getInput(receipt.inputId).unwrap().requestId,
    requestClient: "native",
    sessionId: `native:${thread.id}`,
    serverOwnedRequest: true,
    safetyMode: "trusted" as const,
    requestInitiator: { platform: "native" as const, userId: viewer.id },
    requestInitiatorSessionId: thread.id,
    cwd: fixture.workspaceRoot,
  };
  const resource = new Resource({
    access: fixture.runtime.resources.scopedAccess(viewer.id),
    accessForContext: (ctx) => fixture.runtime.resourceAccessForContext(ctx),
  });
  const materialized = (
    await resource.call("resource.materialize", { uris: [upload.resourceUri] }, { context })
  ).unwrap();
  const [file] = z
    .object({ results: z.array(z.object({ status: z.literal("ok"), path: z.string() })) })
    .parse(materialized).results;
  const transcript = (
    await speech.call("speech.transcribe", { path: file!.path }, { context })
  ).unwrap();
  expect(transcript).toEqual({ text: "What time is it?" });
  const output = z
    .object({ path: z.string(), mimeType: z.literal("audio/wav") })
    .parse(
      (
        await speech.call("speech.synthesize", { text: "It is three.", format: "wav" }, { context })
      ).unwrap(),
    );
  const attachment = new Attachment({
    bus: fixture.bus,
    blobStore: fixture.blobs,
    nativeOutput: fixture.runtime.attachmentOutput,
    outputLifecycle: {
      registerOutputHandle: () => {
        throw new Error("Expected a Native attachment");
      },
    },
  });
  (
    await attachment.call(
      "attachment.add_files",
      { paths: [output.path], mimeTypes: [output.mimeType] },
      { context },
    )
  ).unwrap();
  await unlink(output.path);
  reply.resolve();
  await waitForStore(fixture.store, () => {
    const view = fixture.store.sync(viewer.id, thread.id).unwrap();
    return (
      view.kind === "window" &&
      view.slots.some((slot) => slot.kind === "ready" && slot.state === "complete")
    );
  });
  const view = await client.threads.sync({ threadId: thread.id });
  if (view.kind !== "window") throw new Error("Expected the completed Native turn");
  const part = view.slots
    .flatMap((slot) => (slot.kind === "ready" ? slot.messages : []))
    .filter((message) => message.role === "assistant")
    .flatMap((message) => message.parts)
    .find((part) => part.type === "data-resource");
  if (!part) throw new Error("Expected an audio attachment on the assistant reply");
  expect(part.data.name).toMatch(/^speech-.*\.wav$/u);
  const download = await fetch(new URL(`api/resources/${part.data.resourceId}`, fixture.url), {
    headers: { authorization: `Bearer ${fixture.token}` },
  });
  expect(download.status).toBe(200);
  expect(download.headers.get("content-type")).toBe("audio/wav");
  expect(Buffer.from(await download.arrayBuffer())).toEqual(spoken);
}, 15_000);
