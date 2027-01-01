# BJCP 筆試範本複習

準備 BJCP 啤酒筆試用的複習網頁，放在 GitHub Pages。由需求包 v0.4（畫面 v4）交接產生，日期 2027-01-01。

需求經過訪談、整理成追溯鏈（使用者 → 痛點 → 故事 → 需求句 → 畫面），由使用者以自己的身分在 Lo-fi 畫面上走過，第一批的需求句都通過，做決定的人也確認了。

## 怎麼開始

在這個資料夾打開 Claude Code，輸入 `/next-step`。它會看現在做到哪，告訴你下一個指令；完整步驟在 `docs/NEXT-STEPS.md`。

## 內容

| 位置 | 是什麼 |
|---|---|
| `CLAUDE.md` | 給 AI 的說明，Claude Code 每次對話都會讀 |
| `/next-step` | 專案技能：隨時問下一步，或說一件事，問該用哪個技能 |
| `docs/NEXT-STEPS.md` | 用 Matt Pocock 技能開發的步驟，和可以直接貼的第一句話；第一批做完之後，各種改動怎麼做 |
| `docs/TEST-PLAN.md` | 每條需求句 → 要寫的測試，以及 Lo-fi 驗證的結果 |
| `docs/CODING_STANDARDS.md` | 開發規範 |
| `docs/adr/` | 技術決定與理由，包含對需求的更動 |
| `docs/requirements/` | 需求包，第一批開發的依據 |
| `docs/content/` | 正式內容：124 題範本、關鍵字、124 題是非題，App 要載入這裡的 |
| `docs/screens/` | Lo-fi 畫面，正式畫面的底稿；打開 `index.html` 就能點 |
| `src/` | App 的程式碼；`src/content/` 載入並檢查正式內容 |
| `e2e/` | 端對端測試（`*.e2e.ts`）與冒煙測試（`*.smoke.ts`） |

## 開發指令

需要 Node.js 24 以上。第一次先執行 `npm ci` 和 `npx playwright install chromium`。

| 指令 | 做什麼 |
|---|---|
| `npm run dev` | 開發時打開網頁 |
| `npm run build`、`npm run preview` | 建置，再打開建置後的網頁：http://127.0.0.1:4173/bjcp-written-mock-exam/ |
| `npm run lint`、`npm run format:check`、`npm run typecheck` | 風格與型別檢查；`npm run format` 自動排版 |
| `npm run test:unit` | 單元測試 |
| `npm run test:e2e` | 端對端測試，先執行 `npm run build` |
| `npm run smoke` | 從乾淨狀態安裝、建置，確認網頁打得開、內容都在、重新整理不會 404 |

## 需求要改時

`docs/requirements/` 停在交接當下，不再更新。之後的改動直接在這裡用 Matt Pocock 技能做，寫成 issue 或規格。只有要服務新的使用者族群、或說不清楚痛點時，才回到需求專案，針對那一塊重新訪談、走查、交接。
