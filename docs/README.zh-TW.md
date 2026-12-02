# Catalina Mono 文件

這裡收錄 root README 以外的操作與設計文件。`README.md` 是本 repository 的規範入口與 canonical 文件；首次使用請先閱讀 [`../README.md`](../README.md)。繁體中文翻譯請見 [`../README.zh-TW.md`](../README.zh-TW.md)，再依需求進入下列主題。

語言入口：[`English README (canonical)`](../README.md) · [`繁體中文翻譯`](../README.zh-TW.md) · [`English documentation index`](./README.md)

## Fork 與架構

| 文件 | 內容 |
| --- | --- |
| [`fork-differences.zh-TW.md`](./fork-differences.zh-TW.md) | 本 fork 與 upstream 的現行差異、限制、同步政策與已 upstreamed 貢獻 |
| [`catalina-mono.md`](./catalina-mono.md) | 專案名稱、改名盤點、相容性與 GitHub 切換步驟 |
| [`upstream-sync.md`](./upstream-sync.md) | 上游同步流程、衝突審查與映像發布 |
| [`fork-review-2026-10-22.md`](./fork-review-2026-10-22.md) | 對照 upstream `4f7eedb8` 的 fork 維護審查：保留的擴充、移除的補丁、修正與驗證限制 |
| [`../PROJECT.md`](../PROJECT.md) | Core 的持久架構、名詞、workspace 擁有權、信任邊界與持久化指南 |
| [`../MIGRATIONS.md`](../MIGRATIONS.md) | Core config 與儲存格式的 migration contract |
| [`core-config-migrations.md`](./core-config-migrations.md) | 跨 config 版本的手動 `core-config.yaml` 升級，含本 fork 的 v2 keys |
| [`architecture-blob-publication-design.md`](./architecture-blob-publication-design.md) | 可恢復的 workflow artifact publication 設計紀錄：擁有權與並行決策 |

## Deployment 與 Surfaces

| 文件 | 內容 |
| --- | --- |
| [`docker-deployment.md`](./docker-deployment.md) | Docker/Compose、operator token、持久化、UID、安全邊界與診斷 |
| [`native-surface.md`](./native-surface.md) | Native Web surface：認證、設定、操作與臨時 operator console |
| [`native-discord-mirror.md`](./native-discord-mirror.md) | 選用的 Native 對話錄製、Discord 子討論串路由與投遞限制 |
| [`heartbeat.md`](./heartbeat.md) | 主動追蹤：設定、舊 inbox 遷移、支援的通知目的地、實際投遞驗證與排程限制 |
| [`native-surface-verification.md`](./native-surface-verification.md) | 舊版獨立 native client 的驗證紀錄（歷史文件）；目前的 console 設定見 `native-surface.md` |
| [`telegram-surface.md`](./telegram-surface.md) | BotFather、allowlists、群組、forum topics、workflow、對話記憶、驗證與限制 |
| [`telegram-feature-parity.zh-TW.md`](./telegram-feature-parity.zh-TW.md) | Telegram 與 Discord 的能力對照：router 重寫對齊了什麼、每個剩餘差異的原因與所需改動，以及 Telegram 獨有的優勢 |
| [`github-reply-permalinks.md`](./github-reply-permalinks.md) | GitHub issue/PR body 與 comment reply permalink contract（已於 upstream PR #35 被接收） |

## Generation 與 Extensions

| 文件 | 內容 |
| --- | --- |
| [`generate-image-openai-compatible.md`](./generate-image-openai-compatible.md) | `generate.image` script runner、其 providers，以及本 fork 的 OpenAI-compatible provider 與 recipe |
| [`web-search-openai.md`](./web-search-openai.md) | 以 OpenAI Responses `web_search` 工具執行 `web.search`：中介模型拿到什麼、對話模型收到什麼、設定與限制 |
| [`../PLUGIN_AUTHORING.md`](../PLUGIN_AUTHORING.md) | Level 1/Level 2 external plugin contract、lifecycle 與權限 |
| [`../examples/plugins/custom-media/README.md`](../examples/plugins/custom-media/README.md) | 可部署的 OpenAI-compatible image/video plugin 範例 |
| [Core 語音使用指南](./core-speech.zh-TW.md) · [英文版](./core-speech.md) | 用錄音提問、請助理回傳音檔，以及管理者如何安裝與設定 ASR 和 TTS |
| [需求](./core-speech-requirements.md) · [設計](./core-speech-design.md) · [開發](./core-speech-development.md) · [驗收](./core-speech-verification.md) | Core 語音外掛的使用情境、架構取捨、建置步驟與驗收證據 |
| [Core 語音工具設計研究](./research/core-speech-tools.md) | 參考專案的一手資料，以及 Level 2 語音外掛的架構決策 |
| [`skill-authoring.md`](./skill-authoring.md) | Skill 格式、discovery 與撰寫指引 |
| [`claude-code.md`](./claude-code.md) | Claude Code provider：認證歸屬、模型選擇、執行檔解析、native continuation 與儲存 |

## Applications

| 文件 | 內容 |
| --- | --- |
| [`installation.md`](./installation.md) | 引導式安裝程式：系統需求、setup、provider 認證、重新設定與 release overrides |
| [`computer-use.md`](./computer-use.md) | 可選的 computer-use desktop gateway 與 runner：建置、Core 設定、agent 使用與驗證 |

## Contributors

| 文件 | 內容 |
| --- | --- |
| [`../DEVELOPMENT.md`](../DEVELOPMENT.md) | 開發指令與 PR 收尾規則：更新文件、清理 branch/worktree、保留里程碑 tag |
| [`../CHANGELOG.md`](../CHANGELOG.md) | 做過哪些改動、既有功能基線、PR/commit 依據，以及正式文件的入口 |
| [`repository-maintenance-2026-12-02.md`](./repository-maintenance-2026-12-02.md) | 完整 PR 索引、歷史 report 最終狀態、里程碑與封存 tag，以及已驗證的分支清理紀錄 |
| [`../AGENTS.md`](../AGENTS.md) | Repo commands、測試規則與 TypeScript conventions |
| [`../DEVELOPMENT.md#remote-runner`](../DEVELOPMENT.md#remote-runner) | Core SSH tools 使用的原生 Rust runner：建置、工具鏈與一致性測試 |
| [`agents/issue-tracker.md`](./agents/issue-tracker.md) | 以本地 Markdown 追蹤開放與延後工作的方式，以及何時移除 issue 文件 |

> [!NOTE]
> `plan/` 是設計與執行紀錄，`ref/` 是 read-only reference repositories。兩者都不是一般操作文件的入口。
