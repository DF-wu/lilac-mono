# Catalina Mono 改名紀錄

Catalina Mono 是 DF-wu 獨立維護的 downstream fork。上游專案使用 **Lilac Mono**，repository 為 `stanley2058/lilac-mono`。討論、文件與發行標題用 **Catalina Mono** 指本 fork，用 **Lilac Mono** 指上游。原始著作權、MIT 授權、Git 歷史和 `upstream` remote 繼續沿用。[上游 repository](https://github.com/stanley2058/lilac-mono) · [MIT LICENSE](../LICENSE)

## 改名盤點

以 fork `main` 的 `c29dbf52` 盤點 tracked files，並核對 GitHub 的 fork 關係及 workflows。GitHub repository 已改名為 [`DF-wu/catalina-mono`](https://github.com/DF-wu/catalina-mono)，repository ID 為 `1156960791`。

| 範圍 | 這次的處理 |
| --- | --- |
| 專案入口 | 中英文 README、文件索引、架構、開發與安裝文件、fork 差異說明使用 Catalina Mono。兩份 README 使用 Catalina Mono 標誌，並標明上游來源。 |
| 開發工具 | 根 workspace 私有名稱與 Bun lockfile、Serena 專案名稱使用 `catalina-mono`。內部、已發布的套件及 import 繼續使用 `@stanley2058/lilac-*`。 |
| GitHub 維運 | 上游同步、Core `latest` tag 歸屬與 fork 發行標題以 repository ID 選擇行為。現行專案入口使用新 GitHub URL，歷史 PR／commit 連結可透過 GitHub 轉址查閱。 |
| 映像與部署 | Catalina／Claudia 變體繼續發布至 `ghcr.io/df-wu/lilac-mono`，包括 `catalina`、`claudia`、`latest` 及版本 tags。排程發行仍建立相同路徑的映像 digests，且由變體 workflow 擁有 Core `latest` tag。其他映像、Compose service、容器名稱和 UID 沿用既有值。 |
| 執行期與資料 | Web／PWA 使用 Catalina Mono 品牌。TUI、安裝器與助理顯示名稱沿用既有名稱。安裝器 binary、`LILAC_*`／`LL_*` 環境變數、HTTP headers、Redis／SQLite／瀏覽器資料、wire 和 plugin 識別碼沿用既有契約。現有環境可沿用部署和設定，無需資料遷移。 |
| 上游與歷史 | 上游 release installer 預設、已發布套件的 source metadata、上游 commit 與 PR 連結、vendor notices 和歷史紀錄保留各自的來源名稱。 |

## 品牌資產

標誌採用海岸輪廓形狀的 C 和琥珀色信號點。海軍藍底色在明暗介面上都能呈現相同配色，海平線則在大尺寸保留細節。

中英文 README、Web 字標與瀏覽器頁籤共用 [SVG 原稿](../apps/web/src/assets/logo.svg)。登入畫面、側欄與設計系統共用同一份字標。由 SVG 匯出的 180 px PNG 用於 Apple 主畫面，192 與 512 px PNG 供 [Web App manifest](../apps/web/public/manifest.webmanifest) 使用。Manifest 的 `id`、`start_url` 和 `scope` 沿用 `/`。

更新原稿後，可從 repo 根目錄用 `rsvg-convert` 重新匯出各尺寸。

```sh
rsvg-convert -b '#133248' -w 180 -h 180 apps/web/src/assets/logo.svg -o apps/web/public/apple-touch-icon.png
rsvg-convert -w 192 -h 192 apps/web/src/assets/logo.svg -o apps/web/public/catalina-192.png
rsvg-convert -w 512 -h 512 apps/web/src/assets/logo.svg -o apps/web/public/catalina-512.png
```

## GitHub 切換順序

1. 先透過 [#135](https://github.com/DF-wu/catalina-mono/pull/135) 將上游同步與發布條件改為 repository ID，並在變體映像 workflow 指定既有 GHCR package。
2. 將 `DF-wu/lilac-mono` 改名為 `DF-wu/catalina-mono`，同步更新 GitHub About。已核對新位置的 repository ID、fork 關係、原 repo 與既有 PR 的轉址。GitHub 會保留舊網頁與 Git URL 的轉址，直到舊 slug 被重新使用。外部 workflow 若透過舊 slug 引用 GitHub Action，需更新該引用。此 repo 內的 reusable workflows 使用相對路徑。 [GitHub repository 改名文件](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository)
3. 已更新本機 checkout 共用的 `origin`。其他 clone 可執行以下指令，並沿用原 checkout 目錄與 Compose project name，以免 Compose 選到另一個 Redis volume。

   ```sh
   git remote set-url origin https://github.com/DF-wu/catalina-mono.git
   git remote -v
   git ls-remote origin refs/heads/main
   ```
4. 中英文 README、安裝文件、fork 差異索引與上游同步指南使用新網址。已核對 CI 徽章和 raw installer 可從新網址取得。
5. 既有 GHCR 套件的 `catalina`、`claudia`、`latest` 可讀取。下一次正常發布後，可核對新 repository 下的 Actions 執行紀錄和原路徑 tags 是否更新。 [GHCR package 權限文件](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility#ensuring-workflow-access-to-your-package)
