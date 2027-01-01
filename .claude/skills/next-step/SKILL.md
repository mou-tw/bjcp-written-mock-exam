---
name: next-step
description: 不知道下一步做什麼，或有一件事不知道該用哪個技能時，輸入 /next-step
disable-model-invocation: true
---

# 下一步

看這個 repo 現在做到哪，告訴使用者接下來輸入哪一個指令。只查、只指路：檔案、issue、分支都維持原樣，指令由使用者自己輸入。

步驟與每個指令的第一句話都在 `docs/NEXT-STEPS.md`，先讀它；下面的「節」都是指它的章節。

## 使用者說了是什麼事

例如「/next-step 使用者說匯出的檔案打不開」：對照「第一批做完之後」一節的表，選一列。分不出是哪一列時，問一題。第一批還沒做完時一樣照表選，再多說一句：建議先做完手上這一輪，或這件事急到要先做。接著照「回報格式」回答。

## 沒有說：看現在在哪

用唯讀指令查：git 狀態、分支與遠端；`docs/agents/issue-tracker.md` 寫的 issue 位置（照它的方式列出 issue；也列出 PR）；測試只搜尋名稱，不用執行。由上往下對，第一個符合的就是下一步：

| # | 現況 | 下一步 |
|---|---|---|
| 1 | 「只做一次」的工具有缺：`git --version`、`gh auth status`、`node --version`（要 24 以上）有一個失敗，或 `~/.claude/skills/` 與這個 repo 都找不到 `to-spec` 技能 | 「確認工具」，一次列出所有缺的和各自怎麼裝 |
| 2 | 還不是 git repo、沒有遠端、遠端的 `main` 上沒有 `CLAUDE.md`、`docs/agents/issue-tracker.md` 不存在，或 GitHub Pages 還沒打開（`gh api repos/{owner}/{repo}/pages` 回 404） | 「只做一次」一節，還沒做的第一項 |
| 3 | 有沒 commit 的改動、沒合入的功能分支，或開著的 PR | 先把那一件做完：說明是哪一件、還差什麼 |
| 4 | `package.json` 不存在或沒有 `smoke` 指令，或 `.github/workflows/` 沒有部署 GitHub Pages 的 workflow | 「最小可運行骨架」一節 |
| 5 | 有規格 issue，還沒切成票 | `/to-tickets <規格>` |
| 6 | 有 `ready-for-agent` 而且沒被擋住的票 | 同一份規格還有好幾張 → `/implement-spec <規格>`；只有一張 → `/implement <票>` |
| 7 | 有沒分類或 `needs-triage` 的 issue | `/triage` |
| 8 | 第一批還有沒做的故事 | 「做第一批」一節，挑接下來的 2～3 個故事（依 `docs/requirements/stories.md` 的「依賴」） |
| 9 | 以上都沒有 | 第一批做完了：列出「第一批做完之後」一節的表，問使用者接下來是哪一種 |

- **故事做完了** = 它在 `docs/TEST-PLAN.md` 的每條需求句，都找得到以那個編號命名的測試（`US-001-E1` → `US_001_E1`），而且相關的票都關了。
- 工具都有、但一時查不到的（例如連不上 GitHub）照實說是哪一項、怎麼恢復；其他查得到的照樣判斷。

## 回報格式

1. **現在在哪**：一句話，附上依據（例如「第一批 3 個故事做完 1 個，票 #12、#13 還開著」）。
2. **下一步**：一個指令，放在程式碼區塊，可以直接貼；要附第一句話的一起附上，故事名稱與編號填好。要使用者自己動手的（建 repo、回需求專案），寫出在哪裡做、做什麼。
3. **為什麼**：一句話。
4. **要不要換新對話**：`/grill-with-docs` 到 `/to-tickets` 留在同一個對話；每次 `/implement`、`/implement-spec` 開始前先 `/clear`。
