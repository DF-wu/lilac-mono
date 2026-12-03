import { expect, test } from "bun:test";
import { coreConfigInputSchemaV3 } from "../../../../packages/utils/core-config/v3";
import { synthesizeInput, transcribeInput } from "../src/operations";
import { speechConfigSchema } from "../src/provider";

const guides = ["core-speech.md", "core-speech.zh-TW.md"];

test.each(guides)("%s contains usable configuration and stdin examples", async (filename) => {
  const guide = await Bun.file(new URL(`../../../../docs/${filename}`, import.meta.url)).text();
  const yaml = guide.match(/^```ya?ml\s*\n([\s\S]*?)^```/m);
  if (!yaml?.[1]) throw new Error("Missing Core configuration example");
  const { plugins } = coreConfigInputSchemaV3
    .pick({ plugins: true })
    .parse(Bun.YAML.parse(yaml[1]));
  const config = speechConfigSchema.parse(plugins.config.speech);
  expect(config.asr).toBeDefined();
  expect(config.tts).toBeDefined();

  for (const [command, schema] of Object.entries({
    transcribe: transcribeInput,
    synthesize: synthesizeInput,
  })) {
    const heredoc = new RegExp(
      `^tools speech\\.${command} --stdin <<'JSON'\\r?\\n([\\s\\S]*?)^JSON\\r?$`,
      "gm",
    );
    const examples = [...guide.matchAll(heredoc)];
    if (!examples.length) throw new Error(`Missing stdin example for speech.${command}`);
    for (const [, json] of examples) schema.parse(JSON.parse(json!));
  }
});
