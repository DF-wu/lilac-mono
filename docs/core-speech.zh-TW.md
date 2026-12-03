# 在 Core 對話中使用語音

[English guide and operator reference](./core-speech.md)

你可以把錄音交給 Catalina 轉成文字，也可以請它用音檔回答。管理者須先安裝 `speech` 外掛，設定轉錄（ASR）、合成（TTS）或兩者。在有權使用外掛的受信任對話裡，直接說明想收到文字還是音檔即可。

## 三種可以直接試的對話

| 想做的事 | 怎麼問 | 會收到什麼 |
| --- | --- | --- |
| 把錄音轉成文字 | 在 Native Web 或 Discord 附上一段 `meeting.wav`，寫「請逐字轉寫這段錄音。裡面提到的專案叫 Catalina Mono。」 | 文字回覆，內容依辨識結果而定。如果回覆說沒有辨識到語音，先播放原檔確認有人聲，截取聽得清楚的片段後重新附上。 |
| 用錄音提問，聽語音回答 | 錄一段「六乘七是多少？」在 Native Web 或 Discord 附上檔案，寫「請回答錄音裡的問題，用一句話，並把答案附成音檔。」 | 助理先辨識問題，再合成語音，例如「六乘七是四十二。」點開回覆的音訊附件就能聽。下一輪再送一段錄音。 |
| 把打好的字念給我聽 | 在 Native Web、Discord 或 Telegram 寫「請念出『會議下午三點開始』，並把音檔附在回覆裡。」 | Native 可用播放器開啟瀏覽器支援的格式，Discord 收到檔案附件，Telegram 收到可開啟的文件。如果只收到 `speech-…` 的本機路徑，可接著說「請把剛才那個路徑的檔案附在這則回覆裡。」 |

Telegram 傳入的語音訊息、音樂檔和作為文件上傳的音檔，目前只會讓助理看見附件資訊。要轉寫其中的內容，先將錄音存到裝置，再附到受信任的 Native Web 或 Discord 對話。[Telegram 附件支援](./telegram-feature-parity.zh-TW.md)

如果想把口述內容放進 Native Web 的輸入框，先修改再送出，請使用瀏覽器的聽寫按鈕。要聽已經出現在畫面上的某一則訊息，可使用朗讀按鈕。兩者的語音服務都在 Native Web 裡設定。[瀏覽器聽寫](./native-surface.md#microphone-dictation) · [訊息朗讀](./native-surface.md#read-aloud)

## 管理者安裝與設定

在原始碼目錄最上層執行以下指令。`speech_data_dir` 要填入**執行複製指令的主機所見的 Core 資料目錄**。預設 Compose 設定會將主機的 `./data` 掛載為容器裡的 `/data`。

```bash
set -e
bun install --frozen-lockfile && bun run build:speech
speech_data_dir=./data
mkdir -p "$speech_data_dir/plugins/speech/dist"
cp examples/plugins/speech/package.json "$speech_data_dir/plugins/speech/"
cp examples/plugins/speech/dist/index.js "$speech_data_dir/plugins/speech/dist/"
```

將需要的服務合併到 `DATA_DIR/core-config.yaml` 的 `plugins.config.speech`。範例中的模型和聲音要換成你的服務支援的名稱。兩個服務可以使用同一個 API 基底網址，也可以各設不同網址、模型與金鑰。只需要其中一項時，保留對應的 `asr` 或 `tts` 區段，工具清單就只會出現那一項。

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

`baseUrl` 需能從 Core 或其容器連線。外掛會接上 `/audio/transcriptions` 或 `/audio/speech`，服務若使用 `/v1`，請一併填在 `baseUrl` 裡。`apiKeyEnv` 要填入環境變數名稱。請把實際金鑰提供給執行 Core 的程序。允許匿名請求的服務可省略 `apiKeyEnv`。用 Compose 新增金鑰變數後，請重建容器以載入新環境。

複製套件後，在受信任的 Core 工具工作階段重新載入外掛，查閱已設定的工具。若設定中只有 ASR，只需查第一個語音工具的說明。

```bash
tools onboarding.reload_tools --input='{}'
tools --list
tools --help speech.transcribe
tools --help speech.synthesize
```

## 用 CLI 驗證

將下方 `path` 換成 Core 程序可讀取的實際音檔路徑。`language` 可提示錄音語言，`prompt` 可提供專有名詞的拼法。成功時會得到 `{"text":"…"}`。沒有辨識到字詞時，服務可以回傳 `{"text":""}`。

```bash
tools speech.transcribe --stdin <<'JSON'
{"path":"/data/workspace/recording.wav","language":"zh","prompt":"Catalina Mono, Lilac Core"}
JSON
```

要測合成，可送入一段短句。預設使用 `tts.voice` 及 MP3 格式。也可用 `--voice=名稱` 指定服務支援的另一個聲音。

```bash
tools speech.synthesize --stdin <<'JSON'
{"text":"會議下午三點開始。","format":"mp3"}
JSON
```

若服務固定回傳 WAV，請明確指定格式。外掛會驗證音檔內容，收到的音檔和要求的格式相符才會存檔。

```bash
tools speech.synthesize '會議下午三點開始。' --format=wav
```

成功時會得到音檔的絕對路徑 `path`、媒體類型 `mimeType` 和檔案大小 `bytes`。要在目前回覆送出音檔，將回傳值交給 `attachment.add_files`。輸入若是 `resource://` 附件，先用 `resource.materialize` 取得這個請求可讀取的檔案，再把回傳的絕對路徑交給 `speech.transcribe`。兩條可直接執行的 Bash 管線收在英文版。[讀取對話附件](./core-speech.md#transcribe-a-recording) · [附上合成音檔](./core-speech.md#speak-and-attach-a-reply)

| 遇到的情況 | 可以怎麼處理 |
| --- | --- |
| 工具清單找不到 ASR 或 TTS | 檢查安裝目錄是否叫 `speech`、對應服務是否填妥、外掛是否已載入，以及子代理的 Level 2 權限。受限對話無法呼叫這兩個工具。 |
| 找不到錄音 | 確認路徑在 Core 程序或容器內可讀取。在 CLI 的 JSON 輸入使用絕對路徑，可以避免 Shell 子目錄與 Core 工作目錄不同。 |
| 太大、逾時或回應格式錯誤 | 轉錄單檔上限 25 MiB。合成文字去除頭尾空白後上限 4,096 個 UTF-16 碼元，合成結果上限 25 MiB。單次服務請求限時兩分鐘。可縮短錄音或文字，並指定服務實際輸出的格式。 |
| 已合成，卻無法附檔 | `attachment.add_files` 需要正在進行的回覆。每個附件上限 8 MiB，一次合計 16 MiB。可以縮短要朗讀的內容，或選擇服務支援的壓縮格式後重新合成。 |

錄音及語言提示會送到 ASR 服務，要朗讀的文字會送到 TTS 服務。附檔完成後，合成音檔仍留在 Core 的工作目錄，依部署端的檔案保留方式管理。[完整操作參考](./core-speech.md) · [開發指南](./core-speech-development.md) · [驗收紀錄](./core-speech-verification.md) · [研究與參考專案](./research/core-speech-tools.md)
