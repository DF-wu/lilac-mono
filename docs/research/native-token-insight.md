# Native Web Token Insight

首版採方案二。從助理回覆的操作列開啟 **Token usage**，查看該輪用量、快取命中情形，以及等到首段文字的時間和整輪輸出速度。

## 介面

- 每個有用量資料的已結束回合，在最後一則助理回覆的操作列顯示小型 `ⓘ`。點擊、觸控或鍵盤皆可打開共用 Popover。取消或失敗且已有部分用量時，如果沒有助理訊息，入口放在回合狀態旁。
- 面板將明細放在各自的輸入與輸出總量下方。快取比例由同一批呼叫的完整數值計算。舊回合若沒有統計，操作列維持原有按鈕。
- 網頁的 **Show token usage** 可在設定中開關，預設顯示，依目前瀏覽器中的安裝與帳號保存。
- 用量隨回合完成事件更新，面板在浮層內顯示。入口沿用現有回合的讀取權限，唯讀對話也能查看。

介面沿用現有回覆操作列與 Popover 元件。[回覆時間軸](../../apps/web/src/components/TimelineTurn.tsx) · [Popover 按鈕範例](../../apps/web/src/components/MessageReactions.tsx)

### 面板示意

以下是示例數字，輸入與輸出皆以 token 為單位。

| 欄位 | 示例 |
| --- | ---: |
| **輸入** | **24,818** |
| └ 快取命中 | 19,456（78.4%） |
| └ 新寫入快取 | 1,024 |
| └ 一般輸入 | 4,338 |
| **輸出** | **1,182** |
| └ 其中推理 | 384 |
| **合計** | **26,000** |
| 首段文字 | 1.2 秒 |
| 整輪耗時 | 18.8 秒 |
| 整輪平均輸出速度 | 62.9 token/s |

## 指標口徑

- **範圍。** 回合涵蓋主 Agent 的多次模型呼叫，包括工具執行前後的呼叫及同輪追加指令。用量採供應商已回報的數字，所以同一段歷史可能在多次呼叫中被計入。回合結束且有可核對的部分用量時，可顯示為「部分用量」。恢復執行、取消、失敗和模型切換時，只顯示仍能確定涵蓋範圍的指標。個別欄位顯示 `0` 需要有已知的零值，缺少資料顯示 `—`。
- **輸入。** 快取命中代表從既有快取讀取。快取寫入代表本次首次處理並建立快取的部分。一般輸入採供應商能確認的其餘輸入。若供應商只確認「未命中」且未拆出寫入量，合併顯示為「未命中」。各列為輸入的組成，不重複算入總量。供應商一般只提供聚合數字，無法將命中定位到哪則訊息或哪段提示詞。Discord verbose 模式的輸入組成來自字元占比估算，若後續要顯示，適合以另一組明確標示為估算的明細呈現。[OpenAI Prompt Caching](https://developers.openai.com/api/docs/guides/prompt-caching/) · [Claude Prompt Caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching#tracking-cache-performance) · [Discord 輸入組成估算法](../../apps/core/src/surface/bridge/bus-agent-runner/stats.ts)
- **輸出。** 顯示供應商回報的輸出總量與可確認的文字／推理明細。把工具呼叫參數與其他未分類的輸出保留在總量內，避免將所有非推理 token 當成畫面上的文字。
- **時間。** 首段文字以 Core 開始執行到收到第一個文字增量計算。整輪平均 TPS 採整輪已知輸出 token 除以 Core 開始執行到本輪模型與工具工作結束的秒數。這段時間包含模型等待和工具時間。時間或輸出用量不完整時省略 TPS。純模型生成速度需要供應商的生成時間或等效量測。[Lilac 整輪計時](../../apps/core/src/surface/bridge/bus-agent-runner.ts) · [LM Studio API 指標](https://lmstudio.ai/docs/developer/rest/chat)

## 資料與相容性

Core 已取得結構化模型用量與時間。新增一個小型、可選的回合統計物件，由 Core 在既有 Native terminal 事件送出，使用同一個回合投影交易寫入 turn 並發送 `turn-state` 更新。重載、重連與往前載入歷史共用該 turn 資料。採用現有的世代檢查、事件去重、讀取權限與保留期，所需資料只是數值及完整性標記。[Runner 結束流程](../../apps/core/src/surface/bridge/bus-agent-runner.ts) · [Native terminal schema](../../packages/event-bus/native-output.ts) · [Native 投影](../../apps/core/src/surface/native/output-projection.ts) · [Client replay](../../packages/client-protocol/src/replay.ts)

同一回合在子任務回報後可能重新啟動執行迴圈。Native 透過 `model_usage` 收集各模型呼叫一次，執行迴圈重開後繼續計入同一個回合。若 Core 在回合中重啟，先前的計數無法從 checkpoint 還原，面板只呈現可確認的部分。[Runner](../../apps/core/src/surface/bridge/bus-agent-runner.ts) · [用量匯總](../../apps/core/src/surface/bridge/bus-agent-runner/native-turn-usage.ts)

方案二沿用已選定的 Native 事件、回放和 turn 記錄可選欄位。舊紀錄讀取時可缺少該欄位，部署時依現有嚴格 schema 的版本規則一起更新 Core 與 Native 用戶端。[Native 協定](../native-surface.md#diagnostics-and-compatibility) · [遷移說明](../../MIGRATIONS.md#native-deployment-upgrade)

只在頁面當下顯示可少一個持久化欄位，但重新整理後便失去數字。獨立統計查詢則會增加一條資料讀取路徑。回合資料本身已經具備歷史、重播和權限，適合一起保存這份摘要。

## 研究對照

| 來源 | 對 Lilac 的設計影響 |
| --- | --- |
| [Open WebUI](https://github.com/open-webui/open-webui/blob/926f826eaef6179c092a936eede6c7363e425975/src/lib/components/chat/Messages/ResponseMessage.svelte#L1304-L1336) | 小型 Info 放在助理回覆的操作列。Lilac 用可點開的面板支援鍵盤與手機。 |
| [LM Studio](https://lmstudio.ai/blog/lmstudio-v0.3.3) | 輸入框下方能容納緊湊的資訊入口，和主要輸入操作有清楚的位置區隔。 |
| [LibreChat](https://www.librechat.ai/docs/configuration/token_usage#viewing-context-usage-and-cost) | 摘要先顯示、明細按需展開。每輪累積用量和單次模型上下文視窗分開閱讀。 |
| [YouTube](https://support.google.com/youtube/answer/7519898?co=GENIE.Platform%3DDesktop&hl=en) | 診斷資訊可隨目前內容打開，平時維持低干擾。 |
| [Ollama](https://docs.ollama.com/api/generate) | 分開回報總耗時和生成耗時，兩者對應不同速度定義。 |

## 驗收

- 單輪、含工具的多次模型呼叫與續跑都能對應正確的回合。快取命中零值、漏報欄位、部分用量及舊紀錄各自有正確的顯示。
- 重新整理、斷線重接、載入舊訊息後，同一輪顯示同一份摘要。重複事件、回捲或重試後，畫面上每輪仍只有一份對應的統計。
- 用 Native 瀏覽器 fixture 驗證桌面與窄螢幕、鍵盤開關與焦點還原、唯讀、兩輪的個別用量、串流完成才新增入口，以及輸入和捲動位置。將同一個面板放入 Design System 展示。[瀏覽器 fixture](../native-surface-verification.md)
