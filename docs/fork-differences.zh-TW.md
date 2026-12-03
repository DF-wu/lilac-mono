# Fork Differences

語言：[`English（主要／規範版本）`](./fork-differences.md) · [`繁體中文（翻譯）`](./fork-differences.zh-TW.md)

本文件描述 [Catalina Mono](https://github.com/DF-wu/catalina-mono) 相對於上游 [Lilac Mono](https://github.com/stanley2058/lilac-mono) 的現行差異。

2026 年 11 月 30 日的盤點以 Catalina [`7106f5d0`](https://github.com/DF-wu/catalina-mono/commit/7106f5d0) 與 Lilac [`3098c944`](https://github.com/stanley2058/lilac-mono/commit/3098c944) 為基準。後者已透過 [同步 #140](https://github.com/DF-wu/catalina-mono/pull/140) 納入 Catalina。[Issue #141](https://github.com/DF-wu/catalina-mono/issues/141) 記錄功能歸屬、程式碼依據與待討論項目。前一輪整併已在 [PR #133](https://github.com/DF-wu/catalina-mono/pull/133) 完成。

[11 月 11 日整合紀錄](./fork-integration-20261111/README.md) 保存 PR #101 基準、F01–F23 功能處置、程式碼歸屬與離線遷移支援。

> [!IMPORTANT]
> 這是維護文件，不是永久相容性承諾。Upstream sync 後，已被上游接收或不再存在的差異必須從本表移除或重新分類。

[2026-10-22 維護審查](./fork-review-2026-10-22.md) 記錄仍需保留的擴充、對照此基準修正的整合缺陷，
以及已移除的 watchdog 補丁。較後的 v3 遷移與驗證見 [PR #95 整合紀錄](./fork-integration-pr95.md)。

## 繼承的設定、媒體與 Native 更新

PR #127 納入上游的 Core 與 MCP 設定表單，以及引導式 MCP OAuth 設定。Fork 的 Telegram 與 OpenAI 搜尋仍由版本化的 Core 設定 schema 管理，可在 YAML 編輯器修改。詳見 [Core 設定](./core-config.md)。

[同步 #132](https://github.com/DF-wu/catalina-mono/pull/132) 納入具名 OpenAI-compatible 伺服器與各 worker 的記憶體 watchdog。Fork 的 Responses 搜尋共用具名端點選擇，工具圖片轉換同時涵蓋舊版及具名聊天端點。[同步 #136](https://github.com/DF-wu/catalina-mono/pull/136) 納入模型端的能力判斷，模型能力未知時會保留媒體。[同步 #140](https://github.com/DF-wu/catalina-mono/pull/140) 納入 subagent 讀取父層 Native 對話資源的支援，以及 iOS 輸入框的游標重繪。Catalina 保留既有的草稿選取範圍與跨 surface 權限規則。

[PR #120 驗證紀錄](./pr120-sync-20261126.md) 保存當時的提交與衝突處理。繼承的遙測預設為 `errors: false` 與 `usage: false`。設定 `LILAC_TELEMETRY_DISABLED=1` 或 `DO_NOT_TRACK=1` 均可覆蓋啟用設定。

Catalina 採用上游的 Core 記憶體 watchdog 政策。行程 RSS 達 1500 MiB 時會記錄警告事件。主 isolate 的
`heapUsed` 連續三次達 768 MiB 時會重啟 Core，取樣間隔為五秒。各 worker 有獨立的記憶體
watchdog。詳見[容器診斷](./docker-deployment.md#core-memory-diagnostics)。

## 繼承的原生 Runner 與預覽更新

PR #119 採用上游的 Rust SSH runner，移除 JavaScript runners 與原本發布的 runner package。
受支援的遠端主機不再需要 JavaScript runtime 或 registry 存取。SSH 透過關閉 stdin 取消工作，
保留 fork PR #118 的有限輸出收尾，stdin 等待與程序清理也有時限。
建置及清理行為見 [DEVELOPMENT.md](../DEVELOPMENT.md#remote-runner)，升級與回滾見 [MIGRATIONS.md](../MIGRATIONS.md#native-ssh-remote-runner)。

HTML 預覽以寫入該回覆的 run 權限讀取指定的單一檔案；本機資產須先內嵌，內建 visualize helper
可協助處理。詳見 [native 預覽](./native-surface.md#rich-content-and-previews)。Discord 唯讀 thread control、
subagent 對話上下文、網頁連線恢復與更新的 Result 規則，也都是繼承的上游能力，不列為 fork-only 功能。

## 繼承的 Native 聊天與 Heartbeat 更新

PR #92 將上游的 native 永久私訊、背景推播與依裝置投遞的通知、依對話間隔切分的私訊上下文，
以及以檔案維護的主動 heartbeat 整合進本 fork。這些功能屬於繼承的上游能力。
操作方式見 [native 文件](./native-surface.md) 與 [heartbeat 設定及驗證](./heartbeat.md)。

Heartbeat 的預設目的地支援 Discord、GitHub 與 native；此設定欄位不接受 Telegram。
現有的客製工作流程檔與舊 inbox/archive 筆記會保留，但依賴新工作流程前，須先透過 heartbeat
skill 遷移未完成事項。Native 工具送訊息預設排隊投遞，不啟動目標對話的執行；heartbeat
維持純通知。Core 與網頁須一起部署，並先閱讀[遷移及回滾要求](../MIGRATIONS.md)。

## 現行 Fork-only 功能

| 領域 | 差異 | 使用入口 | 限制或注意事項 |
| --- | --- | --- | --- |
| Native 回覆用量 | 在助理回覆下顯示模型回報的輸入、輸出、快取用量與時間。網頁設定可依帳號開關顯示 | [回覆用量](./native-surface.md#reply-token-usage) | 舊回合保留原有資料。新增事件與回放欄位需同步更新 Core 和 Native 用戶端 |
| Native 麥克風聽寫 | 瀏覽器直接呼叫設定的 OpenAI-compatible 轉錄服務，將文字附加到草稿。可指定輸入語言、轉錄提示詞與溫度，也可指派「按住聽寫」快捷鍵。 | [聽寫設定](./native-surface.md#microphone-dictation) | 依裝置上的 Native 安裝與帳號啟用。瀏覽器會為每個轉錄網址分別記住選填的 API 金鑰。需要麥克風權限、可連線的服務與 CORS 許可 |
| Native 訊息朗讀 | 在對話工具列選取訊息後，由瀏覽器直接呼叫使用者設定的 OpenAI-compatible 語音服務並播放音訊 | [朗讀設定](./native-surface.md#read-aloud) | 依瀏覽器中的安裝與帳號啟用。服務須允許 Native 網頁的來源。選填的 API 金鑰僅存於分頁記憶體 |
| Core 語音外掛 | `speech.transcribe` 將 Core 可讀取的錄音轉成文字，`speech.synthesize` 產生可附在當前回覆的音檔 | [安裝與操作](./core-speech.md) | 需安裝 Level 2 外掛，並在受信任的請求中使用。Core 須能連到設定的語音服務 |
| Native 對話錄製 | 將已提交的 Native 使用者訊息、可見的助理文字或已就緒的附件傳到管理者設定的 Discord webhook。Threaded 模式會為每段 Native 對話使用獨立的 Discord 子討論串 | [設定與投遞保證](./native-discord-mirror.md)、fork PR [#96](https://github.com/DF-wu/lilac-mono/pull/96) 與 [#103](https://github.com/DF-wu/lilac-mono/pull/103) | 預設停用。盡力投遞，只處理新訊息 |
| Telegram surface | 新增 DM、group、forum topic ingress；streamed HTML output；cancel、reaction、command menu、inbound/outbound attachments、workflow cards/actions、same-surface tools，並參與跨 surface 的 conversation memory（每個 chat 或 topic 一個 indexed thread，受 `allowedChatIds` 管制） | [`telegram-surface.md`](./telegram-surface.md)、fork PR [#45](https://github.com/DF-wu/lilac-mono/pull/45)、[#75](https://github.com/DF-wu/lilac-mono/pull/75) | 預設停用；僅 long polling；history 來自 local SQLite index |
| OpenAI-compatible image provider | `generate.image` 跟隨 upstream 的 script runner（commit [`05115838`](https://github.com/stanley2058/lilac-mono/commit/05115838)）；設定 `OPENAI_COMPATIBLE_BASE_URL` 時，本 fork 會把 operator 的 OpenAI-compatible endpoint 以 `openaiCompatible` 加入 script 的 `providers` global，並在 `image-generation` skill 加上 `openai-compatible.md` recipe（列出 models、處理 `b64_json` 或 `url` 結果的生成、帶檔名 multipart 的編輯，以及 new-api 注意事項）。先前的結構化工具與 `tools.generate.image` 路由已移除 | [`generate-image-openai-compatible.md`](./generate-image-openai-compatible.md) | 適用 upstream 的 script contract：restricted callers 會被拒絕、由 provider 驗證請求，provider 之間不會 fallback |
| OpenAI `web.search` provider | Core 設定 v2 與 v3 的 `tools.web.extract.providers` 可填 `openai`。`web.search` 呼叫 OpenAI Responses 的 `web_search` 工具，先回傳答案引用的網址，再附上未引用的搜尋來源。`tools.web.openai` 可指定 `provider/model` 與搜尋 context 大小；v3 的 `openai-compatible/<server>/<model>` 共用已設定的具名聊天端點 | [搜尋設定與備援](./web-search-openai.md)、[設定遷移](./core-config-migrations.md) | 每次 OpenAI Responses 嘗試上限 30 秒，相容閘道亦同。端點需實作 `web_search`，日期限制透過提示詞傳達給模型，`web.extract` 會略過此供應商 |
| GitHub final-publication policy | Issue 與 PR review 的 prompt 告知 agent 由 Lilac 自行發布最終回覆：agent 不得再透過 `gh`、GitHub API 或 `surface.messages.send` 重複發布；若已直接發布，或 `gh pr review` 送出成功，則回傳 `NO_REPLY` | `apps/core/src/github/webhook/github-webhook-server.ts`、fork PR [#56](https://github.com/DF-wu/lilac-mono/pull/56) | 只是 prompt 指引；模型若忽略仍可能重複發文 |
| Custom media plugin example | 提供 external Level 2 image/video plugin，使用 OpenAI-compatible image API 與 QuantumNous/new-api-compatible video flow | [`custom-media/README.md`](../examples/plugins/custom-media/README.md)、fork PR [#30](https://github.com/DF-wu/lilac-mono/pull/30) | Plugin 是 trusted in-process code；restricted callers 目前不能直接使用 external callables |
| 本次輸入的壓縮保護 | Core 在 threshold 檢查前驗證本次輸入邊界；沒有舊歷史時略過軟性壓縮，摘要舊歷史時保留本次輸入原文。未提供保護邊界的呼叫端維持上游的作用中請求壓縮行為 | `packages/agent/auto-compaction.ts`、`apps/core/src/surface/bridge/bus-agent-runner.ts`、fork PR [#82](https://github.com/DF-wu/lilac-mono/pull/82) | 真正 overflow 仍走既有恢復／失敗路徑；略過軟性壓縮不保證下一次請求能放入 context |
| Compatible-provider tool calls | Compatible provider 即使回傳 `other` 等非標準 finish reason，只要已解析出 local tool calls 仍會執行並保存結果 | Commit [`1c58e532`](https://github.com/DF-wu/lilac-mono/commit/1c58e532201ee51782c98c1d8b16086f6bf45c34) | 只信任已通過 parser 的 local tool calls；不會把任意 provider text 當成 tool invocation |
| Compatible-provider tool images | 舊版及具名相容聊天端點均會把 tool results 的圖片移至完整平行 tool-result group 後方，成為附有來源標籤的 user image message，讓通用 Chat Completions 接收視覺輸入而非序列化圖片資料 | `packages/utils/openai-compatible-tool-images.ts`、`packages/utils/tests/openai-compatible-tool-images.test.ts` | 僅轉換 provider view，canonical history 不變；endpoint 與模型仍須支援 user image inputs；官方 OpenAI Responses 路徑不使用此 shim |
| Catalina 品牌 | 網頁字標與 PWA 圖示採用 Catalina Mono，儲存庫連結使用 `DF-wu/catalina-mono` | [更名與相容性說明](./catalina-mono.md) | 部署沿用既有 GHCR package、Core 設定名稱與 runtime 識別字 |
| Container delivery | Build workflow 發布經驗證的 `catalina`、`claudia` 與 SHA tags，`latest` 指向 `catalina`；每個 variant 都有各自的帳號與 home directory，image 另加入 `rsync` | [`build-image.yml`](../.github/workflows/build-image.yml)、[`Dockerfile`](../Dockerfile) | 兩個發布 variant 都使用 UID/GID 3000；host bind mounts 必須允許該數字身分存取 |
| Upstream maintenance | 每 6 小時檢查 upstream；乾淨候選合併通過完整 CI 後更新 `main` 並發布映像；Git 衝突開 PR，由 Claude 唯讀分析並要求 `Catalina-df` review | [`sync-upstream.yml`](../.github/workflows/sync-upstream.yml)、[設定說明](./upstream-sync.md) | CI 失敗停止更新；衝突解決與整合驗證由人工負責 |
| Worker isolate 記憶體診斷 | Thread search、materializer 與 summarization workers 透過 `BroadcastChannel` 回報各自的 heap 計數。記憶體事件在 `isolates` 下顯示這些數值。Core 每 10 分鐘記錄一筆 `runtime.memory.sample`，包含 RSS、isolate 計數，以及每 30 秒取樣的 RSS 與主 isolate `heapTotal` 高點 | [容器診斷](./docker-deployment.md#core-memory-diagnostics)、fork PR [#131](https://github.com/DF-wu/lilac-mono/pull/131) | 各 isolate 的 `heapUsed` 為上次 GC 後的值，RSS 涵蓋整個行程。曾回報的 worker 超過一秒未回應時可能列為未回應 |

## 保留的修正與整合行為

| 領域 | Fork 保留的行為 | 程式碼或驗證 |
| --- | --- | --- |
| 不明確的附件拒絕 | 一般 HTTP 400/413/415/422 錯誤不會觸發自動移除媒體的重試；canonical 圖片與檔案維持原樣。Codex 的 PDF 預先相容處理仍獨立保留 | `apps/core/src/surface/bridge/bus-agent-runner.ts`、一般 runner 的媒體保留迴歸測試 |
| HEIF 模型輸入 | 將驗證過的 HEIC/HEIF 附件轉成有大小上限的 JPEG，供模型與對話摘要使用。已存為資源的原檔仍可透過資源工具取得 | [附件處理](./native-surface.md#heif-attachments)、fork [#126](https://github.com/DF-wu/lilac-mono/pull/126)、`apps/core/src/resource/heif-model-image.ts` |
| Native 瀏覽器快取 | 由 IndexedDB 交易決定討論串的存取順序，確保多分頁與時間戳相同時仍能按順序淘汰 | `apps/web/src/cache.ts`、`apps/web/tests/cache.test.ts`、fork [#114](https://github.com/DF-wu/lilac-mono/pull/114) |
| 原始 session 權限 | 為受限的工具呼叫與 surface 操作保留請求發起者的 session | `request-control-authority.ts`、[PR #101 執行階段盤點](./fork-integration-20261111/runtime.md) |
| Subagent 重試與延後送達的控制指令 | 持久化接受後，重試沿用同一個子執行識別碼。帶 key 的 follow-up 會去除重複投遞，符合條件但錯過目標回合的自動 steer 可改為 follow-up | `workflow-subagent-dispatcher.ts`、`subagent-follow-up.ts`、`orchestrate.ts`、`workflow-subagent-convergence.test.ts` |
| Redis 訂閱清理 | 並行清理共用同一次操作，失敗後可以重試 | `packages/event-bus/redis-streams-bus.ts`、`packages/event-bus/tests/redis-streams-bus.test.ts` |
| GitHub 審查替換 | 新審查 prompt 持久化發布後，保留尚未完成的中斷操作，交由 webhook 重送時重試 | `apps/core/src/github/github-state.ts`、`apps/core/tests/github/github-webhook-durable-delivery.test.ts` |
| SSH 輸出收尾與檔案一致性 | 終止後若 SSH ControlMaster 仍持有輸出串流，限制等待時間。遠端工作目錄與 glob 維持與本機相同的行為 | [Remote runner](../DEVELOPMENT.md#remote-runner)、fork [#118](https://github.com/DF-wu/lilac-mono/pull/118) 與 [#119](https://github.com/DF-wu/lilac-mono/pull/119) |
| 安裝程式的映像帳號 | 依選定映像的執行帳號準備 bind mount 中的私有資料。CI 驗證預設映像、Catalina 與 Claudia | [安裝資料與映像選擇](./installation.md)、`apps/installer/src/data-files.ts` |

## Telegram 現況

Telegram 是目前最大的 fork-only product delta。已實作的主要路徑包括：

- DMs、groups、supergroups 與 forum topics。
- Mention/active routing 由一個對齊 upstream Discord router 的 router 處理（debounce 批次、共用的 LLM gate、steer/interrupt/follow-up、`!model:`/`!continue`/`!interrupt` 指令），加上 streamed edits、HTML rendering 與 4096-character chunking。
- Reply context、cancel、typing indicators、reactions、custom commands 與 menu aliases。
- Inbound photos/documents、outbound attachments、workflow progress/actions、`waitForReply` 與 allowlist-bound surface tools。
- 對話記憶：Telegram 聊天透過共用的跨 surface thread store 被索引、摘要、搜尋與自動召回，並以 `allowedChatIds` 把關（見 [`telegram-surface.md`](./telegram-surface.md#conversation-memory)）。

仍未實作或受平台限制的項目：

- 只有 long polling，沒有 webhook ingress。
- 對話記憶以每個聊天或 topic 為一個 thread（長聊天室不分段）、沒有 run-in-progress 訊號、附件只保留 metadata；尚未辨識 Lilac 的 `/?ref=telegram:` 參照。
- 沒有 inline queries、business accounts 或 voice/video transcription。
- Message history 只包含 bot 實際觀察或送出的內容，不是 Telegram 既有完整歷史。
- 向使用者提問的 question port、session divider、`/model` 與 `/context` 指令、reasoning 文字、略過輸出的清理，以及數個 Level 2 tool 操作仍是 Discord 專屬。

面向操作者的 feature matrix 以 [`telegram-surface.md`](./telegram-surface.md#10-what-works-and-what-does-not) 為準；與 Discord 逐項對照的能力比較、每個差異的原因與所需改動，見 [`telegram-feature-parity.zh-TW.md`](./telegram-feature-parity.zh-TW.md)。

## 回饋上游的貢獻

下表記錄已送出的上游貢獻。已接收的變更若有 fork 專屬後續修正，會列在上方的現行清單。

### 已被上游接收的貢獻

| 原始貢獻 | Upstream 狀態 | 分類方式 |
| --- | --- | --- |
| Configurable Exa web search provider | Upstream PR [#1](https://github.com/stanley2058/lilac-mono/pull/1) 於 2026-02-19 merge | 視為 inherited upstream capability |
| `TAVILY_API_BASE_URL` 與相關 normalization/docs | Upstream PR [#4](https://github.com/stanley2058/lilac-mono/pull/4)、[#5](https://github.com/stanley2058/lilac-mono/pull/5) 於 2026-02-20、2026-02-21 merge | 視為 inherited upstream capability |
| GitHub agent-comment marker、safe trigger parsing 與 self-trigger loop prevention | Upstream PR [#13](https://github.com/stanley2058/lilac-mono/pull/13) 於 2026-06-08 merge | 不列入 fork-only GitHub 差異 |
| GitHub reply permalinks：`In reply to` 連結指向被引用的 issue/PR body 或 comment anchor，並使用設定的 GitHub host（支援 GHES）；agent 回覆與 workflow progress 訊息都適用（[`github-reply-permalinks.md`](./github-reply-permalinks.md)） | Upstream PR [#35](https://github.com/stanley2058/lilac-mono/pull/35) 於 2026-10-05 merge，源自 fork PR [#49](https://github.com/DF-wu/lilac-mono/pull/49) 與 [#78](https://github.com/DF-wu/lilac-mono/pull/78)；已於 [`ca808ccb`](https://github.com/DF-wu/lilac-mono/commit/ca808ccb) sync 回來 | 視為 inherited upstream capability；fork 的六個 permalink 接縫與兩個測試已與 upstream 相同，並已移出 footprint allowlist |
| GitHub webhook 與 workflow 取消的投遞 UUID | 上游 PR [#36](https://github.com/stanley2058/lilac-mono/pull/36) 於 2026-11-11 合併 | 兩邊都在發布時建立或正規化 UUID。詳見[既有投遞識別碼相容性](../MIGRATIONS.md#uuid-request-delivery-identities) |

### 未 merge 即關閉

| Pull request | 結果 | Fork 現況 |
| --- | --- | --- |
| Upstream PR [#22](https://github.com/stanley2058/lilac-mono/pull/22)，GitHub reply comment links | 作者於 2026-07-30 自行關閉，先在 fork 重做（原本寫死 `github.com` host） | 已由 upstream PR [#35](https://github.com/stanley2058/lilac-mono/pull/35) 取代 |
| Upstream PR [#15](https://github.com/stanley2058/lilac-mono/pull/15)，`generate.image` 的 custom image generation providers | 2026-07-12 未 merge 即關閉；upstream 之後把 `generate.image` 改成 script runner（commit [`05115838`](https://github.com/stanley2058/lilac-mono/commit/05115838)） | 本 fork 現已改用 upstream 的 script runner，只保留上方的 OpenAI-compatible script provider |
| Upstream PR [#14](https://github.com/stanley2058/lilac-mono/pull/14)，Discord plain preview final reply 的 stats-for-nerds | 誤開的 draft；維護者提出設計意見後於 2026-06-15 關閉 | Fork 未保留 |
| Upstream PR [#6](https://github.com/stanley2058/lilac-mono/pull/6)，README 改寫 | 誤開後關閉 | 不適用 |

### 尚未送出

- **OpenAI `web.search` provider**：準備回饋 upstream；其接縫在 footprint allowlist 中集中一組，被接收後即可移除。
- **Origin-session authority**：第一個應回饋 upstream 的候選，因為它沒有 fork 自有模組，改動全在 upstream 檔案裡。

## 不應列為現行差異

- **Core runtime、Discord、GitHub webhook 基礎、event bus、workflows、tools 與 plugins**：它們主要來自 upstream。README 可以正常介紹，但不能歸功於本 fork。
- **Architecture Atlas**：相關 workspace 與功能已完整 revert。
- **Fork-specific Discord working-indicator defaults**：已回復 upstream defaults。
- **舊 empty-reply feature flag**：已 revert 或由後續 upstream 行為取代。
- **`smart-search` 基礎 runtime**：相關實作目前不存在於 tree，屬於 reverted/superseded 行為，不是現行 container capability。
- **Native 搜尋的查詢範圍及索引**採用上游 [`5720b6b1`](https://github.com/stanley2058/lilac-mono/commit/5720b6b12bd5c69caea6450c09689c945244ce9e) 的實作。Fork 保留 [#121](https://github.com/DF-wu/lilac-mono/pull/121) 與 [#122](https://github.com/DF-wu/lilac-mono/pull/122) 的討論串隔離、訊息順序與穩定分頁測試。

## 相容性與安全邊界

本 fork 沿用上游的設定遷移政策。Telegram 與 OpenAI 搜尋支援 Core 設定 v2 與 v3，v1 欄位定義維持凍結。升級前請閱讀 [遷移文件](../MIGRATIONS.md)。

下列機制是 guardrails 或 trusted execution，不是 hostile-code sandbox：

- Core 的 Bash/filesystem checks。
- Programmatic workflow policy。
- External plugins 與 MCP stdio processes。
- Tool server request capabilities。
- Docker 內同 UID process 之間的 filesystem access。

部署時請同時閱讀 [`docker-deployment.md`](./docker-deployment.md) 與 [`../PROJECT.md`](../PROJECT.md)。

## Fork 程式碼配置

優先將 fork 行為集中在自有模組，共用檔案保留註冊與組裝需要的接點。Footprint 也記錄共享路徑上的 Catalina 專用行為與迴歸測試。

| 功能 | Fork 自有模組 | Upstream 接縫 |
| --- | --- | --- |
| Native 麥克風聽寫 | `apps/web/src/dictation.ts`、`components/DictationButton.tsx`、`components/DictationSettings.tsx`、`tests/dictation.test.ts`、`tests/dictation-shortcut.browser.cjs` | Keybindings 管理按住聽寫與舊設定相容性；Chat 與 Composer 管理取消和送出，編輯器插入文字，Preferences 依安裝與帳號分開保存設定，並為各轉錄網址保存 API 金鑰 |
| Native 訊息朗讀 | `apps/web/src/speech.ts` 負責語音請求與播放，`components/SpeechSettings.tsx` 顯示帳號設定 | 對話工具列提供朗讀按鈕，Chat 管理播放的起訖，Preferences 依安裝與帳號儲存網址與選項，並把 API 金鑰留在分頁記憶體 |
| Core 語音工具 | `examples/plugins/speech` 負責兩個 callable、服務設定與打包 | 透過現有 Level 2 外掛載入機制註冊，用 `resource.materialize` 取得輸入附件，以 `attachment.add_files` 送出語音回覆 |
| Native 對話錄製 | `apps/core/src/surface/native/discord-mirror*.ts` 處理觀察、webhook 投遞、子討論串路由和附件選擇 | Native runtime 啟用 recorder。`NativeStore` 管理已提交的顯示事件與持久化的子討論串保留紀錄 |
| HEIF 模型輸入 | `apps/core/src/resource/heif-model-image.ts` 負責有限制的轉換 | Resource service、既有訊息與對話摘要的載入流程保留原檔，並準備模型用的圖片 |
| Native 瀏覽器快取 | `apps/web/src/cache.ts` 與相關測試 | IndexedDB 寫入交易控制存取順序與淘汰 |
| Telegram surface | `apps/core/src/surface/telegram/`（adapter、ingress、output、store、protocol，以及拆成 `telegram-request-router.ts`、`telegram-request-router-composition.ts` 與 `telegram-request-router-publish.ts` 的 router；router 使用 `surface/discord/discord-request-router/` 下的共用 helpers 與共用的 `formatSurfaceMetadataLine`，見 [`telegram-feature-parity.zh-TW.md`](./telegram-feature-parity.zh-TW.md)）。`telegram-surface-runtime.ts` 負責啟動時的 adapter 解析、descriptor 初始化與監督、config hot-reload 與 workflow target 授權；`TelegramAdapter` 將初始化與 ingress 啟動分開 | `runtime/create-core-runtime.ts`（啟動時的 adapter 解析、runtime descriptor input、Telegram 初始化與 ingress 順序、config hot-reload 與 workflow target authorizer）、`runtime/compose-builtin-surface-runtimes.ts`（一個 descriptor entry）、`surface/types.ts` 的 closed platform unions、`builtin-surface-protocols.ts`、`bridge/request-ids.ts`、`surface/adapter.ts` 的 attachment-resolver capability、`surface/bridge/` 下 platform-aware 的 composition 與 relay refs、`transcript/transcript-store.ts` 與 legacy snapshot decoders 的 Telegram platform filters，以及 `workflow/` 下的 domain 型別、engine、waits、operation policy、progress projector 與 view、trigger scheduler 與 durable store（Telegram targets、`waitForReply`、progress cards 與 target 重新驗證） |
| Telegram conversation memory | `apps/core/src/surface/telegram/telegram-conversation-source.ts`（覆蓋 `telegram-surface.db` 的 SQL views、projection decoders、attachment metadata）以及 `telegram-surface-runtime.ts` 裡的 `telegramConversationMemoryInput` / `hydrateTelegramConversationAttachments` | `conversation/thread-store.ts`（第三個 source 分支、`telegram_thread` kind、allowlist 子句）、`thread-service.ts`（surface 標籤與 allowlist 檢查）、summarization worker、其 protocol 與 `thread-worker.ts`、`runtime/create-core-runtime.ts`（掛上 source、hydrate Telegram refs、傳入 worker 路徑，並把 `surface.telegram.botName` 加入 thread store 的 main-agent user names）、`bus-agent-runner.ts`（recall 的 surface 標籤）、`tool-server/tools/conversation-thread.ts`（enum）、`packages/utils/prompt-templates/TOOLS.md`（Telegram `t.me` 連結） |
| Telegram 設定 | `packages/utils/core-config/telegram-surface.ts`（型別、預設值、v2 schema）與 `telegram-runtime.ts`（token 與 database path helpers） | `core-config/types.ts`、`v1.ts`、`v2.ts`（各一個欄位）與 `core-config.ts` 的 re-export |
| OpenAI 搜尋設定 | `packages/utils/core-config/openai-web-search.ts`（v2 provider 擴充、tuning schema 與推導型別） | `core-config/types.ts` 與 `v2.ts` import fork 定義；editor schema generator 依選定版本的 provider items 產生舊版單數 alias |
| OpenAI-compatible image provider | `apps/core/src/tool-server/tools/image-script-openai-compatible.ts`、`packages/utils/builtin-skills/image-generation/references/openai-compatible.md` 與 `apps/core/tests/tool-server/image-script-openai-compatible.test.ts` | `tool-server/tools/image-script.ts`（在 `configuredImageProviders` 加入 provider）、`image-generation` `SKILL.md` 的 catalog 列，以及 `tests/tool-server-image-generation.test.ts`（讓 provider 不受環境影響） |
| OpenAI `web.search` provider | `apps/core/src/tool-server/tools/web-search/openai-web-search-provider.ts`（Responses 請求、citation 解碼、摘要標示）、`openai-web-search-model.ts`（`tools.web.openai.model` 的端點解析）與 `apps/core/tests/tools/web-search-openai*.test.ts` | `tools/web-search.ts`（export）、`web-search/default-web-search-providers.ts`（註冊）、`resolve-provider.ts`（缺少 key 的訊息）、`web-search/types.ts`（provider id）、`tools/web.ts` 與 `web/provider-page-extraction.ts`（環境變數與 search-only 略過）、`core-config/types.ts` 與 `v2.ts`（`openai` provider id 與 `tools.web.openai`） |
| Command menu aliases | `packages/utils/custom-commands-menu.ts`（alias 文法、會檢查 `@target` 的 token parsing）與 `apps/core/src/custom-commands/menu-aliases.ts`（確定性的 alias 指派） | `custom-commands/manager.ts`（alias index 與 parse options）與 `packages/utils/index.ts` |
| Origin-session authority | 尚無；改動仍在 upstream 檔案裡 | `tool-server/create-tool-server.ts`、`request-control-authority.ts`、`tools/surface.ts`、`tools/bash-impl.ts`、`apps/tool-bridge/client.ts`、`packages/plugin-runtime/types.ts`。這是第一個應回饋 upstream 的候選 |
| GitHub final-publication policy | 尚無；改動仍在 upstream 檔案裡 | `github/webhook/github-webhook-server.ts`（issue 與 PR review prompt 的發布政策）。Reply permalinks 已改由 upstream PR #35 提供，不再占用任何接縫 |
| Agent 與 event bus 修正 | 尚無；改動仍在 upstream 檔案裡 | `packages/agent/adapters/ai-sdk/adapter.ts`（非標準 finish reason 下的 tool calls）、`packages/agent/auto-compaction.ts`（本次輸入保護）、`packages/event-bus/redis-streams-bus.ts`（single-flight subscription cleanup）。Idle watchdog 現在與 upstream 相同，已移除無使用者的 timer-injection 補丁 |
| Compatible-provider tool images | `packages/utils/openai-compatible-tool-images.ts` | `packages/utils/model-provider.ts` 僅包裝 `openai-compatible` chat provider |
| Legacy blob cutover | Historical upstream offline tool at `f2c90667ac5616796c992602ca5fb5be726cf40d` | Automatic startup migration and backups are retired. Follow the [current offline support and rollback procedure](./fork-integration-20261111/migration.md). |
| Core 啟動 Result 邊界 | `apps/core/src/runtime/start-core-runtime.ts` | `runtime/main.ts` 委派此 helper 處理 Core 建立與啟動的 Result；它不會執行自動 blob migration |
| Worker isolate memory telemetry | `apps/core/src/shared/isolate-memory.ts`（channel 協定、worker 回應端、collector）與 `apps/core/src/runtime/memory-sampler.ts` | `conversation/thread-search-worker.ts`、`thread-materializer-worker-isolate.ts`、`thread-summarization-worker.ts` 各一行 `installIsolateMemoryResponder`；`runtime/create-core-runtime.ts`（collector、`isolates` 記憶體診斷、sampler 啟停）；`scripts/architecture/manifest.ts` 與 `core-final-boundary-identities.ts` 的 decoder 登錄 |
| Architecture gate | 無 | `scripts/architecture/manifest.ts`、`precise-exception-identities.ts` 與 `core-final-boundary-identities.ts` 註冊 fork 模組；`architecture.test.ts` 預期 Telegram request router 的 event consumer |

`bun run fork:footprint` 會列出所有相對於 `upstream/main` merge base 有差異的 upstream 檔案，遇到不在 [`scripts/fork/upstream-footprint.txt`](../scripts/fork/upstream-footprint.txt) 裡的檔案就失敗；清單中每一筆都記錄該接縫存在的理由。它也會回報檔案已不再有差異的過期項目，讓清單隨著 upstream 接收改動而縮小。CI 在每次 push 到 `main` 與每個 pull request 都會執行。

## Branch 政策

以 [開發生命週期與收尾規則](../DEVELOPMENT.md#change-lifecycle-and-closeout) 為準，統一規範
changelog 更新、正式文件歸檔、tag，以及 branch/worktree 的安全清理。

`main` 是唯一的長期分支：upstream `main` 加上本 fork 的功能，且永遠保持綠燈。其他分支都是短命的，透過 pull request 合入。乾淨的自動 upstream 候選分支是例外：完整 CI（含 upstream-footprint job）先跑過，再將 `main` 快轉至已存在的候選 commit；只有 Git 衝突才開同步 PR。

| 前綴 | 用途 | 生命週期 |
| --- | --- | --- |
| `chore/sync-upstream-<run-id>-<attempt>` | 乾淨 upstream 合併候選，通過驗證才更新 `main` | `main` 快轉後、映像發布前刪除。CI 失敗或 `main` 已變動時保留 |
| `automation/sync-upstream` | Upstream 衝突 PR，由人工解決與 review | 後續衝突流程會在沒有開啟中的 review PR 且分支 tip 已合入基線時回收 |
| `feat/`、`fix/`、`refactor/`、`docs/`、`test/` | 一個分支一件事，以改動內容命名（`feat/telegram-forum-topics`） | PR 合併後刪除 |
| `archive/<舊分支名>`（tag，不是 branch） | 已退役、commits 不在 `main` 但日後可能要查閱的工作 | 永久保留；不再從它開新工作 |
| `milestone/YYYY-MM-DD-short-name`（tag，不是 branch） | `main` 上經驗證的重要里程碑，annotation 記錄成果與 PR | 永久保留；一般 PR 不必打 tag |

規則：

- 不再使用 `backup/`、`dep/`、`pr/`、`review-*` 分支。rebase 前的安全點用 tag 或 stash。Upstream PR 關閉後，先確認 fork 已保留需要的成果，或將已 commit 的 tip 封存成 tag，再退役分支。
- PR 合併後通過收尾檢查才刪除分支；`git branch --merged origin/main` 只是初步檢查，不能單獨判定 squash/rebase merge 或已有後續改動的分支可否刪除。 自動分支的生命週期見[上游同步說明](./upstream-sync.md)。
- Worktree 比照辦理：一個進行中的分支對應一個 worktree；退役時只移除沒有 session 使用且乾淨的 worktree。
- 2026-09-26 的整理將 22 個分支（其中一個是未 commit 的 worktree）封存為 `archive/*` tags，並刪除了 79 個本地與遠端分支；最後只留下 `main`。

## Upstream Sync Policy

```mermaid
flowchart TD
    Check[Scheduled or manual sync] --> Fetch[Fetch upstream main]
    Fetch --> Behind{Fork behind upstream?}
    Behind -->|No| Stop[No change]
    Behind -->|Yes| Merge[Merge upstream main]
    Merge --> Clean{Git conflicts?}
    Clean -->|No| CI[Full CI on candidate SHA]
    CI --> Passed{All gates pass?}
    Passed -->|No| Hold[Keep candidate; stop update]
    Passed -->|Yes| Push[Fast-forward unchanged fork main]
    Push --> Build[Trigger image build]
    Clean -->|Yes| PR[Open PR; request Catalina-df review]
    PR --> AI[Read-only Claude conflict analysis]
    AI --> Manual[Human resolution and validation]
```

同步原則：

1. 保留 upstream commit history，以 merge 方式整合。
2. Fork-only features 必須有獨立 tests 與文件，避免 sync 時只能依賴 commit message 猜測行為。
3. Upstream 接收同等功能後，先比較 contract，再移除重複 patch 與本文件中的 fork-only claim。
4. 發生 conflict 時不以忽略 tests 或直接覆蓋 fork behavior 的方式換取綠色 sync。
5. 每次 sync 與每次 fork 改動後都執行 `bun run fork:footprint`。移除過期項目；新的外溢先搬進 fork 自有模組，再考慮新增項目。

## 更新本文件

每次新增 fork-only feature 或完成大型 upstream sync 時，至少核對：

```bash
git fetch origin
git fetch upstream
git log --no-merges upstream/main..origin/main
gh pr list -R stanley2058/lilac-mono --author DF-wu --state all
git diff --stat upstream/main..origin/main
bun run fork:footprint
```

分類時要區分：

- **Fork-only**：目前 upstream 沒有同等 contract。
- **Inherited**：直接來自 upstream。
- **Upstream-accepted**：最初由 fork 貢獻，但現在兩邊都具備。
- **Reverted/superseded**：不再存在，不應出現在 README feature list。
