# Core 語音工具需求

使用者傳來一段錄音時，Core 代理程式可以取得逐字稿，回答其中的問題，再將回答合成音檔附在當次回覆。只需要逐字稿，或已經有文字要配音時，也可以單獨使用其中一項能力。

| 編號 | 需求 | 可觀察的結果 |
| --- | --- | --- |
| R1 | 管理者可選裝 `speech` Level 2 外掛，在 `plugins.config.speech` 分別設定 ASR 與 TTS 的 API 基底網址、模型和選用的金鑰環境變數。TTS 另有預設聲音。 | 只設定 ASR 時，工具目錄只列出 `speech.transcribe`。只設定 TTS 時，只列出 `speech.synthesize`。兩者皆設定時可分別呼叫，皆省略時沒有語音工具。直接呼叫未設定的功能會得到 `unknown_callable`。 |
| R2 | 代理程式能轉錄 Core 可讀的本機音檔，可附語言與辨識提示。 | `speech.transcribe` 接受非空、最大 25 MiB 的一般檔案，回傳 `{ text }`。供應端回傳空字串代表未辨識出詞句，也是成功結果。 |
| R3 | 代理程式能指定要朗讀的文字，並為單次回覆選擇聲音和格式。 | `speech.synthesize` 接受去除首尾空白後長度為 1 至 4,096 個 UTF-16 碼元的文字。預設產生 MP3，也可指定 WAV、Ogg Opus、AAC 或 FLAC。成功結果帶有成品的絕對路徑、MIME type 和位元組數，並行呼叫各自保有成品。 |
| R4 | 語音工具能接上既有的對話附件流程。 | 從 `resource.materialize` 的成功項目取得錄音路徑即可轉錄。代理程式把合成結果的路徑與 MIME type 交給 `attachment.add_files`，由當次回覆所屬的介面交付音檔。Native Web 使用者仍可直接在瀏覽器聽寫或朗讀。[附件操作範例](./core-speech.md#speak-and-attach-a-reply) · [Native Web 語音操作](./native-surface.md#microphone-dictation) |
| R5 | 語音服務的選擇和憑證由部署者控制，呼叫權限由 Core 判定。呼叫端能區分輸入錯誤、權限不足、服務失敗、逾時與取消。 | 受限請求在存取錄音或連線前遭拒。每次服務請求有 120 秒期限。ASR 回應上限為 1 MiB，TTS 為 25 MiB。錯誤資訊可用來判斷是否值得重試，供應端回傳的錯誤內文與金鑰不進入工具診斷訊息。 |
| R6 | 開發者能從原始碼重建外掛，並在 CI 使用本機測試服務驗證可安裝的成品。 | `bun run build:speech` 生成入口檔。執行環境只需安裝 `package.json` 與 `dist/index.js`。共用的 CI 測試清單執行 `test:speech`，涵蓋型別檢查、服務契約及已安裝外掛的 Core 呼叫流程。 |

設計文件說明每項需求的實作位置，開發與驗收文件分別列出建置步驟及檢查方式。[軟體設計](./core-speech-design.md) · [開發與建置](./core-speech-development.md) · [需求驗收](./core-speech-verification.md)
