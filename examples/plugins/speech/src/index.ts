import {
  defineServerTool,
  type LilacToolPlugin,
  type ServerTool,
  type ServerToolCallable,
} from "@stanley2058/lilac-plugin-runtime";
import { synthesize, synthesizeInput, transcribe, transcribeInput } from "./operations";
import { speechConfigSchema, type SpeechConfig } from "./provider";

function speechTool({ asr, tts }: SpeechConfig): ServerTool {
  return defineServerTool({
    id: "speech",
    callables({ callable }) {
      const tools: Record<string, ServerToolCallable> = {};
      if (asr) {
        tools["speech.transcribe"] = callable({
          name: "Transcribe audio",
          description:
            "Transcribe a local audio file to text. For a conversation attachment, call resource.materialize first and pass its path.",
          inputSchema: transcribeInput,
          primaryPositional: "path",
          run: (input, options) => transcribe(input, asr, options),
        });
      }
      if (tts) {
        tools["speech.synthesize"] = callable({
          name: "Synthesize speech",
          description:
            "Create a spoken audio file from text in the request working directory. To send it in a reply, pass the returned path and MIME type to attachment.add_files.",
          inputSchema: synthesizeInput,
          primaryPositional: "text",
          run: (input, options) => synthesize(input, tts, options),
        });
      }
      return tools;
    },
  });
}

const plugin: LilacToolPlugin<unknown, never, ServerTool> = {
  meta: { id: "speech", name: "Speech", version: "1.0.0" },
  create(context) {
    const parsed = speechConfigSchema.safeParse(context.pluginConfig ?? {});
    if (!parsed.success) {
      throw new Error(
        "Invalid speech configuration. Check the ASR and TTS settings in plugins.config.speech.",
      );
    }
    return { level2: [speechTool(parsed.data)] };
  },
};

export default plugin;
