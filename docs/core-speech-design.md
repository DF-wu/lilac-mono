# Core 語音工具設計

Core 將語音能力做成外部 Level 2 外掛 `speech`。名稱描述兩個工具處理的資料，動詞則說明用途。`speech.transcribe` 把完整錄音轉成文字，`speech.synthesize` 把代理程式選好的文字合成音檔。代理程式掌握何時回答、回答什麼，以及要用文字或語音交付。[需求 R1–R6](./core-speech-requirements.md)

Home Assistant Assist 將語音辨識、意圖處理與語音合成設為獨立階段。Catalina 採用這個分工，把中間的問答交給既有代理程式，讓部署者能搭配不同的辨識與合成引擎。對供應端使用 OpenAI 相容 HTTP 請求，讓既有的自架服務能直接接入。各專案對模型、聲音與格式的差異見研究紀錄。[Assist 管線](https://contributors.home-assistant.io/core/internals/assist-pipelines/) · [OpenAI 語音 API](https://developers.openai.com/api/reference/resources/audio/subresources/speech/methods/create) · [專案比較與設計依據](./research/core-speech-tools.md)

## 載入與工具目錄（R1）

Core 從 `DATA_DIR/plugins/speech/package.json` 的 `lilac.plugin` 找到已打包的入口。外掛的 `create(context)` 驗證 `pluginConfig`，按已設定的服務建立 callable 對照表。`defineServerTool` 依同一張表產生說明、列出工具及分派呼叫。省略服務會直接省略對應的 callable。設定格式錯誤會使外掛建立失敗，診斷訊息指向設定位置。[外掛入口](../examples/plugins/speech/src/index.ts) · [Level 2 契約](../PLUGIN_AUTHORING.md#entrypoint-contract)

Core 載入或重新載入時會重新執行 `create`。更換 Level 2 目錄前，Core 先等進行中的呼叫結束，再發布新一代工具。網址、模型與預設聲音取自該代設定，Bearer 金鑰則在每次請求時由各服務的 `apiKeyEnv` 讀取。兩個服務可共用一個部署，也可各自使用不同來源的憑證。[外掛生命週期](../PLUGIN_AUTHORING.md#lifecycle) · [服務設定與傳輸](../examples/plugins/speech/src/provider.ts)

## 一個語音回合的資料流（R2–R4）

```mermaid
flowchart LR
    A["對話錄音附件"] --> B["resource.materialize"]
    B -->|成功項目的 path| C["speech.transcribe"]
    F["Core 可讀的錄音檔"] --> C
    C -->|text| D["代理程式產生回答"]
    D -->|要朗讀的文字| E["speech.synthesize"]
    E -->|path、mimeType| G["attachment.add_files"]
    G --> H["當次回覆的附件"]
```

| 步驟 | 呼叫與傳輸 | 結果 |
| --- | --- | --- |
| R2 轉錄 | 輸入為 `{ path, language?, prompt? }`，相對路徑以 Core 已授權的請求工作目錄解析。將有檔名的 `file`、設定的 `model`、`response_format=json` 及選填欄位組成 multipart，POST 到 API 基底後的 `/audio/transcriptions`。 | 解碼 UTF-8 JSON，取字串 `text` 回傳。ASR 的 `prompt` 是給辨識引擎的詞彙提示。檔案已有支援的副檔名時採用對應的 MIME type，其餘檔名可透過可辨識的檔頭補上副檔名。 |
| R3 合成 | 輸入為 `{ text, voice?, format? }`。POST JSON 到 `/audio/speech`，將文字放入 `input`，一併傳入設定的 `model`、選定的 `voice` 與 `response_format`。省略覆寫值時使用部署者的聲音與預設 MP3 格式。 | 收齊二進位回應，核對檔頭與所要求的格式。若服務宣告具體的媒體類型，也需符合格式。於工作目錄以 `wx`、`0600` 建立 `speech-<uuid>.<ext>`，成功回傳 `{ path, mimeType, bytes }`。Ogg Opus 的副檔名為 `.ogg`、媒體類型為 `audio/ogg`。 |

讀檔、轉錄解碼及寫檔由 `operations.ts` 負責。檔案開啟後先檢查類型和大小，再有限度地讀取並比對長度，讓過程中長度改變的檔案也會遭拒。合成檔案寫入中斷或取消時，外掛會嘗試移除該次呼叫已取得的檔案。格式名稱、副檔名、MIME 別名和檔頭辨識統一在 `audio-formats.ts`。服務實際能辨識的語言和解碼的音訊仍由部署的模型決定。[轉錄與合成](../examples/plugins/speech/src/operations.ts) · [音訊格式](../examples/plugins/speech/src/audio-formats.ts)

交付附件是獨立操作。輸入端沿用 `resource.materialize` 的請求授權和逐項結果，輸出端在回覆仍有效時把 `paths` 和 `mimeTypes` 交給 `attachment.add_files`。附件工具的上限為每檔 8 MiB、每次合計 16 MiB，所以產生成功的音檔仍可能超過交付上限。交付失敗時可用已產生的檔案再送一次。完成的工作檔由工作區既有的清理政策管理。Native、Discord 與 Telegram 如何呈現附件見操作指南。[資源落地](../apps/core/src/tool-server/tools/resource.ts) · [附件交付](../apps/core/src/tool-server/tools/attachment.ts) · [各介面的交付方式](./core-speech.md#speak-and-attach-a-reply)

## 權限與失敗處理（R5）

Core 查核請求授權、執行者可用的 Level 2 工具，以及伺服器認定的安全模式。受限請求在分派語音工具前遭拒，外掛也檢查呼叫情境的 `safetyMode`。外掛與 Core 在同一程序執行，受信任呼叫可讀取 Core 服務帳號有權讀取的本機路徑。工具參數的嚴格 schema 只接受已列出的欄位。目的網址、模型及金鑰來源由管理者設定。[Core 工具伺服器](../apps/core/src/tool-server/create-tool-server.ts) · [外掛部署權限](../PLUGIN_AUTHORING.md)

`provider.ts` 保留管理者設定的 API 前綴，接上固定的語音路徑，對服務送出一次 POST。重新導向會以 HTTP 失敗結束。外掛把呼叫端的取消訊號與 120 秒期限合併，讀取時累計實際回應大小，ASR 上限為 1 MiB，TTS 為 25 MiB。網路連線失敗、逾時、HTTP 408、429 與 5xx 會標記為可重試，讓呼叫端決定下一步。HTTP 診斷只包含狀態碼。少了指定的金鑰、輸入格式有誤、轉錄回應缺少文字欄位、合成的檔頭不符或寫檔失敗時，工具會回傳對應的結構化錯誤。[服務傳輸與錯誤分類](../examples/plugins/speech/src/provider.ts) · [操作錯誤](../examples/plugins/speech/src/operations.ts)

外掛透過 `Result.ok` 或 `Result.err` 完成一次呼叫。Core 負責將結果編碼為 `{ status: "ok", value }` 或 `{ status: "error", error }`。錯誤含 `kind`、`code`、`message` 與 `retryable`。語音內容經由受設定的供應端與既有附件流程傳遞。[工具回傳契約](../PLUGIN_AUTHORING.md#entrypoint-contract)

## 建置與驗收（R6）

Bun 將入口及依賴打包為單一 ESM 檔案。整合測試把套件清單與該檔案複製到獨立的暫存安裝目錄，用 Core 的外掛載入器與工具 HTTP 路由執行一次轉錄及合成。測試以 Core 簽發的 Native 請求授權執行，ASR 與 TTS 各有本機 HTTP 測試服務。CI 的 `tests` 群組會執行同一個 `test:speech`。建置與逐項驗收步驟見配套文件。[整合測試](../examples/plugins/speech/tests/integration.test.ts) · [CI 測試清單](../scripts/run-gates.ts) · [開發與建置](./core-speech-development.md) · [需求驗收](./core-speech-verification.md)
