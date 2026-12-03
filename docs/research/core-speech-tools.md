# Catalina Mono 的 Core 語音工具

代理程式可以將一段錄好的語音轉成文字，也可以把文字合成音檔交給使用者。建議 Catalina fork 的外掛取名 `speech`，兩個 Level 2 callable 分別取名 `speech.transcribe` 與 `speech.synthesize`。共用的名稱方便代理程式發現兩者，完整的 callable ID 則可分別用於查閱說明和授權。需要語音回覆時，代理程式可以依序轉錄、產生回答，再合成語音。 [Core 外掛契約][plugin]

## 兩個可互通的 HTTP 請求

| 呼叫 | 傳給服務的資料 | 成功後取用的資料 |
| --- | --- | --- |
| 語音轉文字（ASR） | 對 `/v1/audio/transcriptions` 發送 multipart POST。`file` 是有檔名的音訊內容，另送 `model` 與 `response_format=json`。檔名應保留副檔名，並附上相符的媒體類型，由 multipart 編碼器產生 boundary。 | 讀取 JSON 的 `text`。語言提示、專有名詞提示、逐字時間戳與說話者標記的支援程度依模型而異。OpenAI 公開服務的檔案上限是 25 MB。 [OpenAI 轉錄 API][openai-stt]、[檔案轉錄指南][openai-file] |
| 文字轉語音（TTS） | 對 `/v1/audio/speech` 發送 JSON POST，指定 `model`、`input`、`voice`，並可用 `response_format` 選擇音檔格式。OpenAI 此端點的 `input` 上限是 4,096 個字元。 | 一般回應的 body 就是音訊位元組，預設格式為 MP3。HTTP 可以分塊傳送，接收端可在讀完整份 body 後關檔。MP3 適合附件傳送，WAV 方便後續處理。若選原始 PCM，播放端還需要取樣率等資訊。 [OpenAI 合成 API][openai-tts]、[語音格式與串流][openai-formats] |

這兩種請求都可以由 Core 在伺服器端完成。部署者在 `plugins.config.speech` 下分別設定 `asr` 與 `tts`。每一端有自己的 `baseUrl` 與 `model`，TTS 另設預設 `voice`。需要金鑰時，Core 從 `apiKeyEnv` 指定的環境變數取得 Bearer 憑證。設定中的 API 基底網址應包含服務使用的前綴，例如 `https://asr.example.com/v1`，供應端程式會在其後接上 `/audio/transcriptions` 或 `/audio/speech`。只提供其中一項服務的部署可以省略另一段設定。 [外掛供應端設定與 HTTP 請求][provider]

## 自架服務的相容範圍

| 實作 | 部署時需要知道的差異 |
| --- | --- |
| CapsWriter-Offline-Container | 這個 fork 提供可選的 HTTP 轉錄端點。請求的模型 ID 必須是 `whisper-1`，實際的離線辨識引擎由伺服器設定。它接受單一音檔與選填的語言提示，並可用 JSON 回傳辨識文字。`stream=true` 和說話者分離會回傳 400。`temperature` 雖會通過驗證並出現在詳細結果中，實際辨識引擎不會據此調整取樣。 [CapsWriter 相容性說明][caps-doc]、[請求驗證原始碼][caps-code] |
| Speaches | 同一服務可提供兩個端點，但要各自安裝對應模型。官方範例使用 `Systran/faster-distil-whisper-small.en` 轉錄英文，使用 `speaches-ai/Kokoro-82M-v1.0-ONNX` 搭配 `af_heart` 合成語音。TTS 的一般回應可分塊傳送編碼後的音訊，指定 SSE 則會得到另一種事件格式。官方自架範例也可直接用 HTTP 請求而省略金鑰。 [Speaches 轉錄範例][speaches-asr]、[合成範例][speaches-tts]、[合成端點][speaches-route] |
| Kokoro-FastAPI | 合成端點接受 `kokoro`，並驗證部署所支援的模型名稱與聲音。可從該服務的 `GET /v1/audio/voices` 查詢可用聲音。其請求結構支援 MP3、WAV 等格式，預設以分塊方式回傳音訊。`return_download_link` 則是此實作自行提供的選項。 [Kokoro 路由][kokoro-route]、[請求結構][kokoro-schema] |

因此，可以把 CapsWriter 與 Kokoro-FastAPI 配成一組，也可以讓兩個工具共用一套 Speaches。以上是依公開契約推得的部署組合。實際可用的模型、聲音、語言與上傳限制，要以部署端為準。例如 CapsWriter 的上傳大小設定預設為 100 MB，Catalina 外掛本身會在上傳前攔下大於 25 MiB 的檔案，呼叫端必須同時滿足兩端限制。 [CapsWriter 資源限制][caps-limits]、[外掛輸入檢查][speech-ops]

## 代理程式如何取得和交付音訊

- **n8n** 的 OpenAI 轉錄節點從工作流程的 binary 欄位取出內容、檔名與 MIME type，組成 multipart 請求，再把 JSON 結果交給下一個節點。合成節點把音訊回應放入 binary 輸出欄位，並讓後續節點從 JSON 讀取檔案資訊。該轉錄節點將模型固定為 `whisper-1`，若照搬到 Speaches 就無法指定部署者已安裝的模型 ID。 [n8n 轉錄節點][n8n-asr]、[n8n 合成節點][n8n-tts]
- **ElevenLabs MCP** 的 `speech_to_text` 從伺服器可讀的路徑開啟音檔，可選擇直接回傳逐字稿。`text_to_speech` 可將成品存成檔案，或依伺服器設定交給 MCP 客戶端。其嵌入式二進位資源包含 Base64 與 MIME type。採用這種回傳方式的前提是客戶端理解 MCP 的媒體契約。 [ElevenLabs 工具實作][eleven-tools]、[檔案與嵌入式資源實作][eleven-media]
- **Home Assistant Assist** 讓管線分別選擇 STT 引擎、TTS 引擎與聲音。`stt-end` 事件提供辨識文字，`tts-end` 事件提供音訊 URL、媒體類型和媒體識別碼。用戶端可以用文字推進對話，再用媒體參照播放回答。 [Assist 管線事件][assist]、[引擎選擇原始碼][assist-engines]

在 Catalina 的受信任請求中，`speech.transcribe` 接受一個本機檔案路徑 `path`，並傳回 `{ text }`。例如，針對工作目錄中的會議錄音，可以提交 `{"path":"meeting.wav","language":"zh","prompt":"Catalina Mono"}`。`prompt` 會隨音檔送給辨識服務，作為專有名詞或拼寫提示。對話附件若是 `resource://`，Core 已提供 `resource.materialize`，會依請求權限把資源寫入這次 CLI 呼叫的工作目錄。呼叫端要檢查各筆 `results` 的 `status`，取成功項目的 `path` 再轉錄。即使外層呼叫成功，個別項目仍可能讀取失敗，暫存資源亦受所在工作階段約束。這條路徑多一次檔案寫入，換得沿用既有的資源授權、大小限制與工作目錄規則。語音外掛本身會拒絕 restricted 請求。 [語音工具實作][speech-ops]、[Core 資源架構][core-tools]、[資源落地實作][materialize]

`speech.synthesize` 接受 `text`，呼叫時可選填 `voice` 和 `format`。外掛核對回應的媒體類型與音訊檔頭，在工作目錄寫出獨立檔案，回傳 `{ path, mimeType, bytes }`。需要回到聊天介面時，將成品路徑交給 `attachment.add_files`，由該工具依請求來源傳送附件。這也是重新交付同一檔案時可以省下一次合成的方法。目前附件工具上限是每檔 8 MiB，每次合計 16 MiB。一份合成成功的 WAV 仍可能超過交付上限。 [語音工具實作][speech-ops]、[音訊格式驗證][speech-formats]、[附件交付實作][attachments]

## 即時語音對話的邊界

已錄完的檔案可以一次上傳，合成工具也可以接收分塊傳送的回應，兩者都能在單次 Level 2 呼叫結束時交付結果。若使用者一邊說話就要看到轉錄，或在代理程式朗讀時插話，系統就要維持音訊工作階段。OpenAI Realtime transcription 以 WebSocket 或 WebRTC 持續接收語音。LiveKit Agents 還分別處理語意上的發言結束與播放中斷，以免將短暫附和誤判成要求停止。這些行為需要麥克風、播放端和工作階段共同協調。 [OpenAI 即時轉錄][realtime]、[LiveKit 發言輪替與中斷][livekit]

Catalina Native 已有兩個瀏覽器端操作。聽寫會將轉錄文字接到可編輯草稿，朗讀會把目前訊息送到瀏覽器設定的服務並播放。Core 的 Level 2 工作則從代理程式取得完整輸入，使用部署者設定的服務產生可供下一步取用的文字或音檔。這讓同一套 Core 工具也適用於已有音檔、沒有麥克風的工作流程。 [Native 聽寫與朗讀][native]、[Core Level 2][core-tools]

## 實作驗證

從暫存安裝目錄載入打包後的外掛，透過 Core 的工具目錄、說明和呼叫端點驗證完整流程。測試使用受信任的 Native 請求將 WAV 轉成中文測試逐字稿，再將文字送到另一個模擬服務合成 WAV。受限請求在連線前就被拒絕。只設定 ASR 或 TTS 時，目錄和直接呼叫都只提供已設定的工具。可在專案根目錄執行 `bun run test:speech` 重跑。[整合測試](../../examples/plugins/speech/tests/integration.test.ts)

另以暫時的本機 HTTP 服務串接 Flite 2.2 和 PocketSphinx 5.1.1，由外掛合成兩句英文，再轉錄剛產生的 WAV。兩句的辨識字詞皆與輸入相符。中文另以遠端 `qwen_asr` 實測，打包後的外掛成功轉錄兩段普通話 WAV。正式 TTS 與對話中的實際播放仍待部署驗收。[中文驗收結果](../core-speech-verification.md#本次交付的實測範圍) · [安裝、轉錄與語音回覆](../core-speech.md)

[plugin]: ../../PLUGIN_AUTHORING.md
[core-tools]: ../../PROJECT.md#level-2-core-tool-server
[native]: ../native-surface.md#microphone-dictation
[provider]: ../../examples/plugins/speech/src/provider.ts
[materialize]: ../../apps/core/src/tool-server/tools/resource.ts
[attachments]: ../../apps/core/src/tool-server/tools/attachment.ts
[speech-ops]: ../../examples/plugins/speech/src/operations.ts
[speech-formats]: ../../examples/plugins/speech/src/audio-formats.ts
[openai-stt]: https://developers.openai.com/api/reference/resources/audio/subresources/transcriptions/methods/create
[openai-file]: https://developers.openai.com/api/docs/guides/speech-to-text
[openai-tts]: https://developers.openai.com/api/reference/resources/audio/subresources/speech/methods/create
[openai-formats]: https://developers.openai.com/api/docs/guides/text-to-speech#supported-output-formats
[realtime]: https://developers.openai.com/api/docs/guides/realtime-transcription
[caps-doc]: https://github.com/DF-wu/CapsWriter-Offline-Container/blob/26fab796839553a4e10bcbe88738902e59666bbd/docs/en/openai-api.md#request-fields
[caps-code]: https://github.com/DF-wu/CapsWriter-Offline-Container/blob/26fab796839553a4e10bcbe88738902e59666bbd/fork_server/http_api/api.py#L319-L370
[caps-limits]: https://github.com/DF-wu/CapsWriter-Offline-Container/blob/26fab796839553a4e10bcbe88738902e59666bbd/docs/en/openai-api.md#resource-and-security-controls
[speaches-asr]: https://speaches.ai/usage/speech-to-text/
[speaches-tts]: https://github.com/speaches-ai/speaches/blob/993994f7984bf3fe9655b267448328cf66fccb42/docs/usage/text-to-speech.md
[speaches-route]: https://github.com/speaches-ai/speaches/blob/993994f7984bf3fe9655b267448328cf66fccb42/src/speaches/routers/speech.py#L85-L118
[kokoro-route]: https://github.com/remsky/Kokoro-FastAPI/blob/b59f648ba180460f7768c523d277d3c3c9c5a3a9/api/src/routers/openai_compatible.py
[kokoro-schema]: https://github.com/remsky/Kokoro-FastAPI/blob/b59f648ba180460f7768c523d277d3c3c9c5a3a9/api/src/structures/schemas.py#L211-L243
[n8n-asr]: https://github.com/n8n-io/n8n/blob/95dfa3df4be61d4f00fb388344df10249bb0097f/packages/%40n8n/nodes-langchain/nodes/vendors/OpenAi/v2/actions/audio/transcribe.operation.ts#L58-L97
[n8n-tts]: https://github.com/n8n-io/n8n/blob/95dfa3df4be61d4f00fb388344df10249bb0097f/packages/%40n8n/nodes-langchain/nodes/vendors/OpenAi/v2/actions/audio/generate.operation.ts#L134-L190
[eleven-tools]: https://github.com/elevenlabs/elevenlabs-mcp/blob/c6dc1688ead5e0e67cdcaa5e336bed647019340c/elevenlabs_mcp/server.py#L255-L390
[eleven-media]: https://github.com/elevenlabs/elevenlabs-mcp/blob/c6dc1688ead5e0e67cdcaa5e336bed647019340c/elevenlabs_mcp/utils.py
[assist]: https://contributors.home-assistant.io/core/internals/assist-pipelines/
[assist-engines]: https://github.com/home-assistant/core/blob/1d67ac1a0eb195e54ad8ae5efee4f88c7e471153/homeassistant/components/assist_pipeline/pipeline.py#L92-L173
[livekit]: https://docs.livekit.io/agents/logic/turns/tuning/
