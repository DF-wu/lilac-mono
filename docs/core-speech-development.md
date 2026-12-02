# Core 語音外掛製作指南

維護者從本頁建置 `speech`、測試安裝包，並將同一份產物交給管理者。產品行為、技術選擇與驗收結果各有對應紀錄。[需求規格](./core-speech-requirements.md) · [軟體設計](./core-speech-design.md) · [驗收測試](./core-speech-verification.md) · [使用者與管理者指南](./core-speech.zh-TW.md)

## 建置

在 fork 的原始碼根目錄使用 [package.json](../package.json) 指定的 Bun 版本。建置需要本專案的 plugin runtime。編譯完成的外掛可以安裝到另一個使用同版 Core 的環境。

```sh
bun install --frozen-lockfile
bun run build:speech
```

根目錄安裝指令會準備 workspace 與 TypeScript。第二個指令依外掛自己的 `bun.lock` 安裝套件，再將公開 SDK 和執行時相依套件打包為 Bun ESM。交付下列兩個檔案，保留相對目錄結構。每次修改原始碼、SDK 或相依版本後，都要重新建置再複製。[套件與建置指令](../examples/plugins/speech/package.json) · [外掛入口契約](../PLUGIN_AUTHORING.md#package-layout)

```text
speech/
  package.json       # lilac.plugin 指向 ./dist/index.js
  dist/index.js      # 本次建置產物
```

## 修改與測試

| 修改部位 | 對應原始碼與應重跑的測試 |
| --- | --- |
| 註冊工具、更改輸入或變更目錄的顯示條件 | 修改 [index.ts](../examples/plugins/speech/src/index.ts) 或 [operations.ts](../examples/plugins/speech/src/operations.ts)。以安裝後的套件驗證目錄、說明、權限與實際呼叫。 |
| 更改服務設定、憑證、逾時或讀取上限 | 修改 [provider.ts](../examples/plugins/speech/src/provider.ts)，重跑 [HTTP 測試](../examples/plugins/speech/tests/provider.test.ts)。 |
| 更改格式、檔案處理或取消行為 | 修改 [audio-formats.ts](../examples/plugins/speech/src/audio-formats.ts) 或 operations。重跑 [檔案操作測試](../examples/plugins/speech/tests/operations.test.ts)，並用支援該格式的解碼器確認輸出。 |
| 更改使用者能輸入的欄位、指令或取得附件的方式 | 同步更新中英文指南、需求對照與驗收案例，再執行下列完整的外掛測試。 |

```sh
bun run test:speech
```

這個根目錄指令依序建置、型別檢查並執行外掛的全部測試。安裝測試只將 `package.json` 與 `dist/index.js` 放進暫存的 Core 外掛目錄，從 Core 工具服務進入。來源檔能執行、打包入口遺失或工具路由未註冊時，這條安裝測試仍能抓到問題。[測試入口](../examples/plugins/speech/tests/integration.test.ts)

## 安裝、升級與回復

將建置的兩個檔案裝入目標 Core 的 `DATA_DIR/plugins/speech/`。初次安裝要設定至少一項服務，並使憑證環境變數對 Core 行程可見。升級時保留原有服務設定與上一版的兩個檔案，複製完成後再重新載入工具。在受信任的工具工作階段用 `tools --list` 與 `tools --help speech.transcribe` 或 `tools --help speech.synthesize` 確認已啟用的項目。設定範例與可直接複製的指令見[安裝與設定](./core-speech.md#install-and-configure)。

若升級後無法完成驗收，還原上一版套件與相容設定，再重新載入並重跑同一個案例。若要停用整個外掛，將 `speech` 加入既有的 `plugins.disabled`。合成完成的音檔屬於原工作目錄，已交付的附件依所屬介面的儲存規則保留。[外掛生命週期](../PLUGIN_AUTHORING.md#lifecycle)

## 提交與 CI

提交前在專案根目錄執行以下檢查。完整工具鏈、Redis 與 CI 服務的需求依專案開發指南準備。單獨執行語音測試只會連到測試建立的本機服務。[開發環境](../DEVELOPMENT.md#set-up-the-workspace)

```sh
bun run check
bun run fork:footprint --strict
git diff --check
```

GitHub Actions 的 **Workspace tests** 會執行 `bun scripts/run-gates.ts ci --group=tests`。其中的 `test speech` 與本機執行同一個 `test:speech`。CI 每次重新執行測試，所需設定與測試資料由測試自行建立。交付 PR 時，更新變更紀錄、文件索引及受影響的驗收紀錄，在 PR 內分別列出本機結果、遠端 CI 結果和正式部署的實測狀態。[CI 工作流程](../.github/workflows/ci.yml) · [檢查項目](../scripts/run-gates.ts) · [PR 交付規則](../DEVELOPMENT.md#change-lifecycle-and-closeout)
