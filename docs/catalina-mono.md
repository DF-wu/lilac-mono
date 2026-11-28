# Catalina Mono 改名紀錄

Catalina Mono 是 DF-wu 獨立維護的 downstream fork。上游專案使用 **Lilac Mono**，repository 為 `stanley2058/lilac-mono`。討論、文件與發行標題用 **Catalina Mono** 指本 fork，用 **Lilac Mono** 指上游。原始著作權、MIT 授權、Git 歷史和 `upstream` remote 繼續沿用。[上游 repository](https://github.com/stanley2058/lilac-mono) · [MIT LICENSE](../LICENSE)

## 改名盤點

以 fork `main` 的 `c29dbf52` 盤點 tracked files，並核對 GitHub 的 fork 關係及 workflows。現行 GitHub slug 為 `DF-wu/lilac-mono`，預定切換為 `DF-wu/catalina-mono`，repository ID 為 `1156960791`。

| 範圍 | 這次的處理 |
| --- | --- |
| 專案入口 | 中英文 README、文件索引、架構、開發與安裝文件、fork 差異說明使用 Catalina Mono。英文 README 移除上游 Lilac 標誌，並在兩份 README 標明上游來源。 |
| 開發工具 | 根 workspace 私有名稱與 Bun lockfile、Serena 專案名稱使用 `catalina-mono`。內部、已發布的套件及 import 繼續使用 `@stanley2058/lilac-*`。 |
| GitHub 維運 | 上游同步、Core `latest` tag 歸屬與 fork 發行標題以 repository ID 選擇行為。既有 GitHub URL 在 slug 切換前繼續使用，歷史 PR／commit 連結依 GitHub 的轉址保留。 |
| 映像與部署 | Catalina／Claudia 變體繼續發布至 `ghcr.io/df-wu/lilac-mono`，包括 `catalina`、`claudia`、`latest` 及版本 tags。排程發行仍建立相同路徑的映像 digests，且由變體 workflow 擁有 Core `latest` tag。其他映像、Compose service、容器名稱和 UID 沿用既有值。 |
| 執行期與資料 | Web／PWA、TUI、安裝器與助理顯示名稱沿用現有 Lilac 字樣與圖示。安裝器 binary、`LILAC_*`／`LL_*` 環境變數、HTTP headers、Redis／SQLite／瀏覽器資料、wire 和 plugin 識別碼沿用既有契約。現有環境可沿用部署和設定，無需資料遷移。 |
| 上游與歷史 | 上游 release installer 預設、已發布套件的 source metadata、上游 commit 與 PR 連結、vendor notices 和歷史紀錄保留各自的來源名稱。 |

## GitHub 切換順序

1. 先在 fork 合併名稱變更 PR。確認 fork 的 `main` 已經使用 repository ID 作為同步與發布條件，且變體映像 workflow 明確指定既有 GHCR package。
2. 在 fork 的 **Settings → General** 將 repository name 改為 `catalina-mono`，About 描述可用 `Catalina Mono — independently maintained fork of Lilac Mono`。確認新的 slug 仍對應 repository ID `1156960791`，上游仍為 `stanley2058/lilac-mono`。GitHub 會將舊的網頁與 Git 操作轉址到新位置。若重新使用舊 slug，會失去轉址。外部 workflow 經由舊 slug 引用的 GitHub Action 需要更新。此 repo 內的 reusable workflows 使用相對路徑。[GitHub repository 改名文件](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository)
3. 更新現有 clone 的 `origin`，並確認 fetch 和 push URL。沿用已部署 checkout 的目錄與 Compose project name，因為改目錄可能使 Compose 選到另一個 Redis volume。

   ```sh
   git remote set-url origin https://github.com/DF-wu/catalina-mono.git
   git remote -v
   git ls-remote origin refs/heads/main
   ```
4. 更新兩份 README 的 clone URL 與目錄範例、CI badge、issue 與 Star History 入口，以及安裝文件的 fork release／raw installer URL。同步文件中的 token 與 `gh -R` 範例也換成新 slug。確認 raw installer 和徽章可從新 URL 取得，並檢查 repo 外部的 GitHub 整合是否以舊 slug 篩選。
5. 切換後核對下一次上游同步與映像發布的 Actions 結果。確認原 GHCR package 的 **Manage Actions access** 仍允許此 repository，並核對原路徑的變體 tags 及 Core `latest` 維持正常更新。[GHCR package 權限文件](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility#ensuring-workflow-access-to-your-package)

這次 PR 涵蓋專案名稱與 GitHub 切換準備。GitHub 改名、改名後的網址更新、Actions 實際發布和 GHCR 核對需要在切換時完成。
