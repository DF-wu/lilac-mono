# Core 語音外掛驗收測試

本頁對應 [R1–R6 需求](./core-speech-requirements.md)，以受信任的 Core 請求為主要入口。自動化測試可以在沒有服務金鑰的 checkout 重跑。正式部署的播放、中文辨識和服務權限另外用下方的錄音驗收。[製作指南](./core-speech-development.md) · [操作指南](./core-speech.zh-TW.md)

## 自動驗收

從專案根目錄執行。第一個測試指令重建可安裝的套件，第二個執行專案要求的完整檢查。

```sh
bun install --frozen-lockfile
bun run test:speech
bun run check
bun run fork:footprint --strict
```

| 需求 | 測試操作 | 通過條件與證據 |
| --- | --- | --- |
| R1 安裝與目錄 | 安裝打包產物，再分別提供兩個端點、單一端點、空設定及無效設定。 | Core 可取得已設定項目的說明並執行呼叫。未啟用項目不能直接呼叫。無效設定回傳固定診斷。[安裝與目錄測試](../examples/plugins/speech/tests/integration.test.ts) |
| R2 轉錄 | 送出 WAV、語言和提示，檢查 provider 收到的 multipart 內容與位元組。另測空逐字稿、格式錯誤的回應、過大或不能讀取的輸入。 | 回傳原逐字稿，保留「沒有辨識到字詞」的空字串。輸入不合法時不發出上傳請求。[服務呼叫](../examples/plugins/speech/tests/integration.test.ts) · [檔案與逐字稿](../examples/plugins/speech/tests/operations.test.ts) |
| R3 合成 | 測試五種編碼、聲音覆寫、錯誤 MIME、格式不符、同時寫檔以及中途取消。 | 成功回傳可讀的音檔路徑、MIME 與實際大小。並行產物各自存在且權限為 0600。寫入失敗或取消會清理當次的檔案。[合成測試](../examples/plugins/speech/tests/operations.test.ts) |
| R4 附件來回 | 在 Native 請求上傳 WAV，將 materialize 的音檔轉錄，合成回覆後用附件工具交付。刪除合成工作檔，再從該對話讀回附件。 | 轉錄端收到原錄音位元組，助理訊息有可取回的音訊附件，讀回的 MIME 與內容符合合成結果。[Native 附件驗收](../examples/plugins/speech/tests/native-attachments.test.ts) |
| R5 權限與服務失敗 | 使用受限的 Native 請求，另測缺少金鑰、重新導向、429、無長度標示的大型回應，以及接收途中取消或逾時。 | 受限請求在接觸服務前遭拒。錯誤保留類別與狀態碼，省略服務回應本文。逾時與主動取消可以區分。[Core 權限測試](../examples/plugins/speech/tests/integration.test.ts) · [HTTP 行為](../examples/plugins/speech/tests/provider.test.ts) |
| R6 交付與文件 | 執行外掛建置、型別檢查和測試，並以程式讀取中英文指南的設定與工具輸入範例。 | 兩份指南的範例都通過實作用的 schema，外掛測試已註冊在本機與 CI 共用的檢查群組。[文件範例](../examples/plugins/speech/tests/documentation.test.ts) · [CI 註冊測試](../__tests__/run-gates.test.ts) |

## 正式服務與對話介面驗收

管理者先安裝外掛、設定服務與聲音，並確認受信任工作階段能列出工具。以下使用自製錄音，可用同一份素材跨版本比較。若只啟用其中一個工具，執行該工具的項目，記下另一項未啟用。[安裝步驟](./core-speech.md#install-and-configure)

| 步驟 | 操作 | 通過條件 |
| --- | --- | --- |
| 1. 中文錄音 | 錄一段「明天下午三點，在台北車站見面」的短 WAV，於受信任 Native 對話附上音檔，要求「請逐字轉錄這個音檔」。 | 收到文字，能辨識時間與地點，可忽略繁簡、標點與「台／臺」差異。記下漏字、同音誤辨或服務錯誤。 |
| 2. 語音回覆 | 在同一對話要求「請用語音回答我在哪裡、幾點見面，並附上音檔」。只支援 WAV 的服務指定 WAV。 | 回覆有音訊附件。可播放或下載後解碼，聽得到完整的地點與時間，聲音符合管理者設定。 |
| 3. 再次開啟 | 重新載入對話，打開同一個助理附件。 | 音檔仍能取回。記下瀏覽器種類、實際編碼及播放結果。 |
| 4. 單項診斷 | 若第 1 或 2 步失敗，依操作指南，分別在受信任工作階段執行 `speech.transcribe` 或 `speech.synthesize`。 | 可區分服務認證、提供者不支援的格式、工作檔大小、附件交付和用戶端播放等問題。修正後重跑失敗步驟。 |

驗收紀錄填寫測試版本、日期、ASR 與 TTS 的模型名稱、使用的格式、各步驟的通過或失敗和必要的錯誤碼。正式金鑰或私人錄音不屬於驗收紀錄。

## 本次交付的實測範圍

- 外掛建置、型別檢查及 **28 項測試、127 個斷言**通過，包含兩份使用指南與 Native 附件驗收。另單獨重跑 Native 既有的整合測試，19 項全數通過。嚴格 fork footprint 檢查回報 0 筆未登錄、0 筆過時項目。
- 已用本機 Flite 和 PocketSphinx 引擎，透過暫時的相容 HTTP 服務，完成兩句英文的合成與轉錄。兩句辨識的字詞均與輸入相符。另用 FFprobe 確認五種編碼的實際音檔可解碼。[研究與實測](./research/core-speech-tools.md)
- 2026-12-03（台北時間）用版本 `2312a873` 驗證了遠端 `qwen_asr`。在暫存 Core 資料目錄安裝打包成品，以受信任的 Native 測試請求呼叫 `speech.transcribe`。外掛用 `language=zh` 上傳兩段由本機 Piper Huayan 產生的 16 kHz、單聲道、16-bit PCM WAV，未傳辨識提示。兩句都保留了預期的詞句。下表保留供應端的原始用字與標點。

  | 合成錄音的參考句 | 音檔時長 | `qwen_asr` 實際回傳 |
  | --- | --- | --- |
  | 明天下午三點，在台北車站見面。 | 3.065 秒 | 明天下午三点在台北车站见面。 |
  | 星期五早上九點開會。 | 2.461 秒 | 星期五早上九点开会。 |

- 上述結果驗證了外掛的中文 WAV 上傳、服務認證與逐字稿回傳。真人錄音、正式 TTS 與瀏覽器播放仍待部署環境驗收。CI 繼續使用本機固定回應，執行時不需要遠端服務金鑰。
- [PR #154](https://github.com/DF-wu/catalina-mono/pull/154) 的 Verification 段落記錄該版本的本機測試數與檢查結果。GitHub Actions 的各項工作狀態可在同一個 PR 的 Checks 頁查看。
