# Core speech tools

[繁體中文使用指南](./core-speech.zh-TW.md)

Ask a Core agent to transcribe an audio attachment, send a spoken reply, or do both in the same turn. The operator must install the `speech` plugin and enable the services you want to use. The examples below assume your conversation has access to the tools.

## Try it in a conversation

| What you want | What to send | What to expect |
| --- | --- | --- |
| A transcript | Attach `meeting.wav` in Native Web or Discord and write “Please transcribe this recording. Keep the names as spoken.” | A text reply with the words the ASR service recognized. If you get an empty transcript, play the original, select a clip with audible speech, and attach it again. |
| A spoken answer to a recording | Attach a clip asking “What is six times seven?” in Native Web or Discord and write “Answer my question in one sentence and attach the answer as audio.” | The agent reads the transcript and synthesizes its answer, for example “Six times seven is forty-two.” Open the returned audio attachment to hear it. Send a new clip for the next turn. |
| Audio from typed text | In Native Web, Discord or Telegram, type “Please read ‘The meeting starts at three’ and attach the recording.” | Native Web offers a player for browser-supported audio, Discord receives a file attachment, and Telegram receives a document you can open. If the agent gives you only a workspace path, ask it to attach the file from that path in its reply. |

Telegram voice notes, audio messages and audio files uploaded as documents reach the agent as metadata. To transcribe one, save the recording and attach it in a trusted Native Web or Discord conversation. If your goal in Native Web is to dictate into an editable draft or listen to a message already on screen, use the browser's dictation or read-aloud control. [Browser dictation](./native-surface.md#microphone-dictation) · [Read aloud](./native-surface.md#read-aloud)

## Install and configure

From a source checkout, build the bundle and copy the two runtime files into the `speech` plugin directory. Set `speech_data_dir` to the Core data directory **as seen by the machine running these commands**. The default Compose bind mount uses `./data` on the host and `/data` inside Core.

```bash
set -e
bun install --frozen-lockfile && bun run build:speech
speech_data_dir=./data
mkdir -p "$speech_data_dir/plugins/speech/dist"
cp examples/plugins/speech/package.json "$speech_data_dir/plugins/speech/"
cp examples/plugins/speech/dist/index.js "$speech_data_dir/plugins/speech/dist/"
```

Merge the services you use into `plugins.config.speech` in `DATA_DIR/core-config.yaml`. Replace the example API bases, models and voice with values accepted by your providers. A single server can serve both routes, or ASR and TTS can have separate URLs and credentials. Omit either section to expose only the configured callable in `tools`.

```yaml
plugins:
  config:
    speech:
      asr:
        baseUrl: https://asr.example.org/v1
        model: whisper-1
        apiKeyEnv: SPEECH_ASR_KEY
      tts:
        baseUrl: https://tts.example.org/v1
        model: tts-1
        voice: alloy
        apiKeyEnv: SPEECH_TTS_KEY
```

- Specify the HTTP(S) API base, including `/v1` if the service needs it. The plugin appends `/audio/transcriptions` or `/audio/speech` to that exact prefix. Point directly to the final service URL. It must be reachable **from Core**, including inside its container.
- `apiKeyEnv` names an environment variable that Core reads for the bearer token. Omit it for an endpoint that accepts unauthenticated requests. Make the named variables available to the Core service, for example through the container's `environment` or `env_file`. Recreate the container after changing its environment. URL credentials, query strings, fragments and literal key fields are rejected.
- A valid Core config change reloads plugins. After copying a new bundle, run the reload explicitly in a trusted Core tool session, then inspect the catalog. To turn the plugin off, add `speech` to the existing `plugins.disabled` list. [Plugin loading and permissions](../PLUGIN_AUTHORING.md#config)

```bash
tools onboarding.reload_tools --input='{}'
tools --list
tools --help speech.transcribe
tools --help speech.synthesize
```

## Transcribe a recording

In a trusted tool session, supply the path of a recording readable by the Core process. In a JSON request, a relative `path` resolves against Core's authenticated workspace directory. If you `cd` into a subdirectory before calling `tools`, use an absolute path as seen by Core. The optional `language` and `prompt` are ASR hints, such as the language code `zh` and the spelling of a name.

```bash
tools speech.transcribe --stdin <<'JSON'
{"path":"/data/workspace/recording.wav","language":"zh","prompt":"Catalina Mono, Lilac Core"}
JSON
```

The CLI prints `{"text":"…"}`. A provider that detects no words can return `{"text":""}`. The plugin uploads the recording as a named multipart `file` with the configured `model` and requests a JSON transcript. It accepts a nonempty regular file up to 25 MiB. Recognized extensions include `.mp3`, `.wav`, `.mp4`, `.m4a`, `.webm`, `.ogg`, `.oga`, `.opus`, `.aac`, `.flac`, `.mpeg` and `.mpga`. It can infer the container of a materialized file whose name lacks a recognized extension. The ASR provider determines which containers and codecs it can decode.

For an incoming `resource://` attachment, ask Core to materialize the URI inside the authorized request. Use the successful item's returned `path`. The following Bash example uses `jq` and reads the URI from `audio_uri`, which you set to the attachment URI shown in the request.

```bash
set -euo pipefail
materialized=$(tools resource.materialize "$audio_uri")
input_path=$(jq -er '.results[0] | select(.status == "ok") | .path' <<<"$materialized")
jq -n --arg path "$input_path" '{path: $path}' | tools speech.transcribe --stdin
```

## Speak and attach a reply

```bash
tools speech.synthesize --stdin <<'JSON'
{"text":"明天下午三點開會。","format":"mp3"}
JSON
```

For a service that always produces WAV, request WAV explicitly. The plugin checks the actual audio container. A WAV response to the default MP3 request fails that check.

```bash
tools speech.synthesize '明天下午三點開會。' --format=wav
```

The call uses `tts.voice` by default. Supply a provider-supported `voice` in the request to override it for that reply. Text must contain 1–4,096 UTF-16 code units after trimming. The plugin posts JSON with `model`, `input`, `voice` and `response_format`. The CLI prints the absolute `path`, `mimeType` and `bytes`. Each completed file has a unique `speech-<uuid>` name and owner-only read/write permissions in Core's request working directory. The file remains there after delivery, subject to your workspace's cleanup policy.

| `format` | File | Returned MIME type |
| --- | --- | --- |
| `mp3` (default) | `.mp3` | `audio/mpeg` |
| `wav` | `.wav` | `audio/wav` |
| `opus` | `.ogg` (Ogg Opus) | `audio/ogg` |
| `aac` | `.aac` | `audio/aac` |
| `flac` | `.flac` | `audio/flac` |

To deliver the audio, send the result to `attachment.add_files` **during the active reply**. This Bash example generates one file and attaches that same file. It requires `jq`.

```bash
set -euo pipefail
audio=$(tools speech.synthesize --text='明天下午三點開會。')
jq -e '{paths: [.path], mimeTypes: [.mimeType]}' <<<"$audio" | tools attachment.add_files --stdin
```

Native stores a delivered file as a managed attachment. The Telegram reply relay uses document delivery. [Telegram media support](./telegram-feature-parity.md)

## Limits and diagnosis

| Symptom | What to check |
| --- | --- |
| A callable is missing | Verify the deployed directory name and the two files, service configuration, `plugins.disabled`, reload, and the subagent's Level 2 plugin and callable selections. Core denies external speech tools to restricted callers. |
| Missing key or HTTP error | Check the named variable in the running Core process. Check the API prefix, model, voice and permissions against the configured service. The plugin reports the HTTP status and omits the provider's error body. |
| Timeout or oversized response | Each provider request has a two-minute deadline. ASR JSON responses are bounded to 1 MiB and synthesized audio to 25 MiB. The plugin honors caller cancellation. |
| Synthesis succeeded but attachment failed | `attachment.add_files` needs an active request. It permits at most 8 MiB per file and 16 MiB total per call. Shorten the text or use a compressed format when the generated file exceeds the attachment limit. |

The configured ASR provider receives the recording and optional hints. The TTS provider receives the text to speak. Core and the receiving surface handle tool arguments, transcripts and delivered attachments using their existing request and logging policies.

For contributor setup, acceptance checks, and the studies behind this interface, see the [development guide](./core-speech-development.md), [verification record](./core-speech-verification.md), and [design research](./research/core-speech-tools.md).
