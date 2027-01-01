# 開發規範

這個專案是純靜態網頁，放在 GitHub Pages，沒有後端、資料庫與 Docker。原因見 `docs/adr/0001-static-site-on-github-pages.md`。

標 **[必須]** 的不能省略；沒標的是建議，有理由可以不照做，理由寫在 ADR。

---

## 驗收：需求句就是測試 [必須]

需求包的每一條需求句（故事的 `US-001-E1`、規則 `BR-01`、限制 `C-01`）都是一個驗收點，對照表在 `docs/TEST-PLAN.md`。

- 每一條第一批的需求句都有自動測試守著。各層比例照**測試金字塔**，而且**同一件事只測一次**：在證明得了它的最低一層測，上層不再重測。
  - 端對端：一個故事一個主流程，從驗證任務的開頭走到結果。例外與邊界值放在下面兩層。
  - 跨故事的規則（BR）與限制（C）各測一次，用到它的故事不重測；要在手機寬度完成的限制，用同一個主流程換寬度跑，不另外寫。
  - 寫新測試之前，先用需求句編號搜尋：已經有測試守著就改那一個。
  - 測**行為**，不測實作；框架、套件、沒有判斷的程式不用測。
- 測試名稱開頭是需求句編號（`-` 換成 `_`），後面接英文描述：`US_001_E2_shows_error_when_required_field_empty`、`BR_01_...`、`C_02_...`。一個測試涵蓋好幾條時，編號都寫進名稱：`US_001_E1_US_001_E3_submits_and_shows_status`。用編號就找得到「這句話被哪個測試守著」。需求包沒有的新改動用 issue 編號：`ISSUE_42_...`；改到原有需求句的行為時，改原來那個測試。
- `docs/TEST-PLAN.md` 的「測試層」是建議，實作時照上面的原則調整；寫「API 或單元」的都用單元測試。「驗在畫面」只代表 Lo-fi 時看得到結果，不代表要寫端對端測試。
- 測試的斷言照需求句的回應寫：需求句說顯示什麼文字、變成什麼狀態，就斷言那個文字、那個狀態。需求句看不出要斷言什麼時，停下來問，不要自己補。
- 一張票做完的條件：它負責的需求句都有測試守著、都通過，沒有重複的測試。

## 技術選型

已經定案，不再請使用者重新選。

| 項目 | 用什麼 |
|---|---|
| 前端 | Vue 3.5 以上 + TypeScript + Vite + Pinia；元件一律 `<script setup lang="ts">`；只用 Node.js 24 LTS 有的 API |
| UI 元件 | PrimeVue（styled mode，Aura 預設主題）。要的元件先找 PrimeVue，沒有才自己寫；不混用其他元件庫 |
| 換頁 | Vue Router，用 `createWebHashHistory`：GitHub Pages 沒有伺服器可以轉址，用 hash 重新整理才不會 404 |
| 內容 | `docs/content/` 的 JSON，建置時打包 |
| 保存 | localStorage |
| 執行環境 | 本機用 Node.js 24 以上，CI 用 24 LTS；套件只裝在專案裡，不裝全域 |

- 加套件前確認它支援上表的版本；版本以 lock 檔為準，lock 檔要提交。
- 前端的畫面設計，動手前用 modern-web-guidance 技能 review。

## 畫面

- `docs/screens/` 是 Lo-fi 畫面：正式畫面的底稿，排列、流程、文字照它，HTML 與 CSS 用 PrimeVue 重寫。元素上的 `data-ears` 指出它是哪一條需求句的結果，正式畫面的同一個元素也標上，給端對端測試用。
- 畫面用 PrimeVue 做，顏色只用 Aura 主題的 design token，不另外寫色碼。只做淺色模式。文字和背景的對比至少 4.5:1（大字 3:1）。
- Persona 用手機的畫面，手機寬度（375px）要能完成驗證任務；版面照 `docs/requirements/personas.md` 的使用情境。

## 內容與保存 [必須]

- `docs/content/` 是內容唯一的來源，不複製第二份。型別照 `docs/requirements/data-model.md` 的程式代號。
- 單元測試檢查正式內容：筆數、必填欄位、段落對得到題目、一題的配分合計 100。內容有錯就不能部署。
- 畫面不直接讀寫 localStorage，集中在一個模組。「已背熟」以 `question_id` 記錄；存的資料帶版本號，讀到壞掉或不認得的資料時當作還沒有紀錄，不讓畫面壞掉。
- `full_text` 是 Markdown，轉成 HTML 時不允許內嵌的原始 HTML。

## 測試工具 [必須]

| 層 | 工具 |
|---|---|
| 單元 | Vitest + Vue Test Utils |
| 端對端 | Playwright，對建置後的網頁（`vite preview`，含 GitHub Pages 的子路徑）執行 |

## 程式風格 [必須]

- ESLint（flat config + eslint-plugin-vue + typescript-eslint）、Prettier；型別檢查 vue-tsc。
- 風格、型別、測試都在 CI 跑，全部通過才能合入。

## 用詞

程式裡的名稱、測試描述、畫面文字，照 `docs/requirements/brief.md` 的用詞表與 `data-model.md` 的程式代號；用詞表「不要用的詞」不出現在畫面上。

## 分支 [必須]

短期功能分支從 `main` 開出，經 GitHub Pull Request 合入 `main`。分支名稱帶故事編號，例如 `feat/US-003-bulk-booking`；沒有故事的用 issue 編號，例如 `fix/42-export-error`。

## Secret [必須]

這個 repo 和網頁都是公開的。程式碼、設定、測試資料、commit 訊息裡不放 secret、公司內部資訊與個人資料。打包進前端的東西，任何人都看得到。

## 部署 [必須]

- GitHub Actions：PR 跑風格、型別、單元、建置、端對端；合入 `main` 後同樣的檢查全部通過，才部署到 GitHub Pages。
- Vite 的 `base` 設成 `/bjcp-written-mock-exam/`。
- workflow 的權限只開需要的：部署的 job 用 `pages: write` 與 `id-token: write`，其他用 `contents: read`。
- 部署後打開正式網址，確認首頁與正式內容都顯示，才算上線。
