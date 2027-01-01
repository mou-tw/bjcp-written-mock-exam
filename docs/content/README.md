# 正式內容

使用者決定（2027-01-01）：「完整版」放考場版範本，「關鍵字提示」對應考場版，中文背誦骨架這一版不放。

| 檔案 | 內容 | 筆數 |
|---|---|---|
| `question.json` | 申論題 | 124 |
| `answer_section.json` | 範本段落：`full_text` 完整版、`keywords` 關鍵字提示（一行一個）、`source` 出處 | 384 |
| `writing_tip.json` | 高分寫法提醒 | 12 |
| `true_false.json` | 官方是非題與答案（官方原句） | 124 |

- 欄位名稱照 `docs/requirements/data-model.md` 的程式代號。
- App 要載入這裡的資料。`docs/requirements/seed-data.json` 是畫面走查用的範例，範本是舊版、是非題只有 24 題，只能當測試資料。
- `full_text` 是 Markdown，有粗體、編號、條列和表格，畫面要轉成對應的樣子，不能直接顯示符號。
- 範本用 4 個縮寫：mid = medium、carb = carbonation、ferm = fermentation、opt = optional。
- 是非題是 BJCP 的原文。使用者 2027-01-01 決定全部內容公開，見 `docs/adr/0001-static-site-on-github-pages.md`。
- 要改內容，回需求專案改 `content/exam/` 再重新產生，不要直接改這裡。
