# 接下來

用 Matt Pocock 技能開發。不記得做到哪、或有一件事不知道該用哪個技能時，在這個資料夾打開 Claude Code，輸入 `/next-step`：它會看 repo 的現況，告訴你下一個指令。

```
只做一次 → 最小可運行骨架 → 做第一批（一次 2～3 個故事）→ 第一批做完之後
```

## 只做一次

1. **確認工具**，缺一樣都做不下去：

   | 工具 | 怎麼確認 | 沒有時 |
   |---|---|---|
   | Matt Pocock 技能 | 輸入 `/ask-matt` 有反應 | 照官方說明裝在使用者層級，每個資料夾都能用：https://github.com/mattpocock/skills |
   | `gh`（操作 GitHub） | `gh auth status` 顯示已登入 | `winget install GitHub.cli`，再 `gh auth login` |
   | Node.js 24 以上 | `node --version` | `winget install OpenJS.NodeJS.LTS` |

2. **推上 GitHub**：把交接檔案（包含隱藏的 `.claude` 資料夾）commit，推到 https://github.com/mou-tw/bjcp-written-mock-exam 的 `main`。repo 是公開的。之後的改動都走分支與 PR，規則照 `docs/CODING_STANDARDS.md`「分支」。
3. **裝規範要求的 modern-web-guidance**（前端設計前用它 review），在 Claude Code 輸入：

   ```
   /plugin marketplace add GoogleChrome/modern-web-guidance
   /plugin install modern-web-guidance@googlechrome
   ```

   指令以官方說明為準：https://github.com/GoogleChrome/modern-web-guidance 。
4. **設定 Matt 技能**：`/setup-matt-pocock-skills`，issue tracker 選 GitHub。
5. **打開 GitHub Pages**：repo 的 Settings → Pages，Source 選「GitHub Actions」。

## 最小可運行骨架

合入後才開始第一批故事。輸入 `/implement`，貼上：

> 照 `docs/CODING_STANDARDS.md` 的技術選型，建立最小可運行骨架：Vue + TypeScript + Vite + PrimeVue，三個畫面的路由與上方選單，載入 `docs/content/` 的正式內容，首頁顯示申論題與是非題各有幾題；風格檢查、型別檢查、單元測試、端對端測試的執行方式照規範建好。
>
> 用 GitHub Actions 在 PR 跑全部檢查，合入 `main` 後部署到 GitHub Pages。
>
> 另外寫 `npm run smoke`：從乾淨狀態（`npm ci`）建置，用 `vite preview` 在 GitHub Pages 的子路徑打開，確認首頁打得開、正式內容（124 題申論、384 段範本、124 題是非題）已經載入、重新整理每個畫面都不會 404。結束時不留下執行中的程序。CI 也跑它。部署後打開正式網址確認看得到，才算完成。

一個對話做不完，就照「做第一批」的步驟走一輪，把骨架當成第 0 批。

之後由 CI 在每個 PR 跑冒煙測試，沒通過不能合入：測試通過但 App 打不開，不算完成。

## 做第一批

- **US-001 照範本背一題**（P-01）：看一題的英文範本，在完整版和關鍵字提示之間切換著背。需求句 8 條
- **US-002 隨機抽一題，不看提示寫**（P-01）：任意抽一題，不看提示寫寫看，寫完再對照範本。需求句 4 條
- **US-003 學高分的人怎麼寫**（P-01）：看每種題型的寫法模板與高分考生的作答方式。需求句 5 條
- **US-004 知道現在該準備哪些題**（P-01）：看到題目的準備順序，以及每一組占多少分、完成多少範本、還剩幾題沒背熟。需求句 4 條
- **US-005 練是非題**（P-01）：從 124 題是非題抽 20 題來練，也可以一次練全部 124 題。需求句 7 條

每個故事的需求句、要寫的測試、Lo-fi 驗證結果，在 `docs/TEST-PLAN.md`。

一次做 2～3 個故事，做完再開下一輪。每一輪：

1. `/grill-with-docs`，貼上：

   > 讀 `CLAUDE.md`、`docs/requirements/`、`docs/TEST-PLAN.md`，這一輪做〔故事編號與名稱〕。要做什麼已經由使用者走查確認，只問還沒定的技術問題：資料結構、要測的 seam、和現有程式怎麼接。需求句有矛盾或缺口時才問需求。`GLOSSARY.md` 照 `brief.md` 的用詞表與 `data-model.md` 建立，「不要用的詞」放進 _Avoid_。

2. `/to-spec`，貼上：

   > User Stories 直接列這一輪的故事與需求句編號，附一句摘要，全文以 `docs/requirements/stories.md` 為準。篇幅留給實作與測試的決定。

3. `/to-tickets`，貼上：

   > 每張票的 Acceptance criteria 列出它負責的需求句編號；這一輪的每條需求句都要有一張票負責。有畫面的票，寫上底稿的檔案（例如 `docs/screens/SCR-001.html`），Acceptance criteria 加一條：排列、流程、文字和底稿一致，要改先問我。

4. `/clear` 之後實作：`/implement-spec <規格>` 一次做完整批；想一張一張看就用 `/implement <票>`，每張之間 `/clear`。
5. `/retro`：在剛做完的那個對話裡輸入，把學到的改進寫回規範、檢查或 `CLAUDE.md`。

第 1～3 步留在同一個對話，中間不要 `/clear`。

## 第一批做完之後

上線前後都一樣。需求包停在交接當下，之後的改動寫成 issue 或規格，不回頭改 `docs/requirements/`。

| 情況 | 怎麼做 |
|---|---|
| 東西壞了、變慢，原因不明 | `/diagnosing-bugs`，貼上看到的現象 |
| 別人提的問題或需求 | 先開成 issue → `/triage` → `/implement <票>` |
| 一次對話做得完的小改 | `/grill-with-docs` → `/implement` |
| 新功能、比較大的改動 | 和「做第一批」一樣走一輪 |
| 第二批與之後的故事 | 和「做第一批」一樣走一輪；這些故事沒有經過使用者走查，操作方式有疑問時先 `/prototype` 給使用者看 |
| 畫面或流程不確定怎麼做才好 | `/prototype`，確定後回到原本的流程 |
| 要改已經上線的欄位、選項、狀態 | 照改動大小選上面一列，並在 `/grill-with-docs` 先決定瀏覽器裡已經存的「已背熟」怎麼處理 |
| 新的使用者族群，或說不清楚使用者的痛點 | 回到需求專案（資料夾「bjcp_written_practice」），輸入 `/aic-cook-vibe:requirements`，附上這一塊的訪談說「整理」，還沒訪談就說「從構想開始」；做到交接後照下面「再次交接」。原有使用者只是多一個需求時，用「別人提的問題或需求」那一列 |
| 其他 | `/ask-matt` |

### 再次交接

從新的交接資料夾，只把 `docs/requirements/`、`docs/screens/`、`docs/TEST-PLAN.md` 複製到新分支 `docs/handoff-<需求包版本>`，開一個 PR，用 diff 看改了什麼。其他檔案開發時已經改過，保留這個 repo 的。之後和「做第一批」一樣走一輪。
