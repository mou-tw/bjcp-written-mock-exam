@docs/CODING_STANDARDS.md

# BJCP 筆試範本複習

這個 repo 由需求包 v0.4（畫面 v4）交接產生，日期 2027-01-01。用 Matt Pocock 技能開發，步驟在 `docs/NEXT-STEPS.md`；使用者問下一步做什麼時，請他輸入 `/next-step`。

## 開始任何工作之前

- 技術選型已經在 `docs/CODING_STANDARDS.md` 定案，不再請使用者選；ADR 只記規範沒寫到的決定。這個專案是放在 GitHub Pages 的純靜態網頁，沒有後端、資料庫與 Docker，見 `docs/adr/0001-static-site-on-github-pages.md`；它也改了 C-06 與 C-09。
- 規劃、提問、寫 ADR 之前，先讀 `docs/CODING_STANDARDS.md`、`docs/requirements/brief.md` 和已經有的 ADR，列出已經定下的事，只問還沒定的。

## 需求

`docs/requirements/` 是交接當下、使用者走查確認過的需求，第一批照它做。之後的改動寫在 issue、規格與 ADR。兩邊不一樣時，以使用者確認過的、比較新的為準；看不出哪個比較新就問。

需求包是一條追溯鏈：Persona → 痛點 → 故事 → 需求句 → 畫面 → 驗證結果。

| 檔案 | 看什麼 |
|---|---|
| `brief.md` | 為什麼做、目標、明確不做、技術與環境限制（`C-01`…）、用詞表 |
| `personas.md` | 誰在用、用什麼裝置、在什麼情境、熟不熟、一次處理多少 |
| `stories.md` | 故事、操作步驟、需求句（`US-001-E1`…）、驗證任務、批次 |
| `rules.md` | 跨故事的規則（`BR-01`…）、權限 |
| `data-model.md` | 資料物件、欄位、程式代號、選項 |
| `screens.md` | 畫面、按鈕、訊息全文、狀態 |
| `seed-data.json` | 範例資料，可以複製成測試資料或種子資料 |
| `open-questions.md` | 決定紀錄：每個決定和理由 |

- **需求句**用固定的句型寫（EARS）：「當〔事件〕時，系統應〔回應〕」「若〔不想要的情況〕，則系統應〔回應〕」…。「應」後面的回應就是要測的結果。
- 需求句是驗收點：每一條對應的測試在 `docs/TEST-PLAN.md`，寫法照規範「驗收」一節。
- `docs/requirements/` 保持交接當下的樣子。發現缺口、矛盾、寫得不清楚，停下來問使用者，不要自己補；確認後的決定記在 issue 或 ADR。
- 程式裡的名稱、測試描述、畫面文字照用詞表與 `data-model.md` 的程式代號。
- issue、commit、分支、測試名稱引用需求包的編號（US、BR、C、SCR…），追得回需求。需求包沒有的新改動，引用 issue 編號。

## 正式內容

App 顯示的題目、範本、關鍵字、是非題都來自 `docs/content/`，先讀那裡的 `README.md`。`seed-data.json` 只當測試資料。

## 畫面

- `docs/screens/` 是 Lo-fi 畫面，用瀏覽器打開 `index.html` 就能點。使用者就是照這個樣子走查通過的，所以**以它為底稿逐頁轉換**：區塊排列、欄位順序、按鈕位置、換頁流程、訊息文字、狀態都照它，要改先問使用者。HTML、CSS、`app.js` 是 Lo-fi 專用的，換成 PrimeVue 元件重寫。
- 元素上的 `data-ears="US-001-E2"` 代表這個元素顯示的是那條需求句的結果；正式畫面的同一個元素也標上，端對端測試用 `[data-ears~="US-001-E2"]` 找它。
- 左下角的「情境」切換可以看查無資料、錯誤等狀態。
- 畫面上的人名、時間、資料都是範例資料，不是寫死的值。

## 回報狀態

- 說「完成」「已推送」「PR 可以 review」「測試通過」之前，先用指令確認，並附上結果：PR 網址、遠端分支最新的 commit、測試摘要那一行。指令失敗就照實說失敗。
- 換了做法才完成時，說明換了什麼、為什麼。
- 收尾前確認派出去的 subagent 都結束了，列出還在跑的背景程序，不需要的關掉。

## 執行環境

- 說 App 可以用之前，先建置並用 `vite preview` 打開，確認首頁和正式內容（124 題申論、124 題是非題）都顯示。測試通過不代表 App 能用。
- 說已經上線之前，確認 GitHub Actions 的部署成功，並打開正式網址看過。
- repo 和網頁都是公開的：不提交公司內部資訊、secret 與個人資料。

## 語言

- 使用者寫中文就回中文。
- 程式碼、識別名稱、commit 訊息用英文，除非使用者另有要求。

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues (`mou-tw/bjcp-written-mock-exam`), managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` at the repo root plus `docs/adr/`. See `docs/agents/domain.md`.
