# Under the Hammer

像素風的地質博物館經營遊戲。玩家到台灣和世界各地的真實產地採集化石和礦物，在工坊處理標本，逛市集時要小心假貨，把外公留下的老房子開成博物館。遊戲開源（MIT），已經有玩家。

開工、改版、發版前，先讀 skill `game-dev`。裡面有閘門、`FEEDBACK.md` 規則、踩過的坑和發版步驟。

## 跟 Wei 合作

- 回覆用繁體中文。先講結論，重點用條列。不要用「當然！」「好問題！」開頭。
- 查證過的才寫成事實，不捏造來源或數據。推測要寫明是推測。
- Wei 做了決定或改變想法時，直接改 repo 裡的文件（`FEEDBACK.md`、README、這份 CLAUDE.md），不要列待辦叫她自己改。
- commit、push 只在 Wei 要求時做。

## 改程式

- **改 `src/`，不要改 `index.html`**：`index.html` 是 `src/` 的小檔照 `src/parts.json` 的順序接出來的。
- 找東西先看 `src/MAP.md`（每個檔裡有哪些段落），再只打開需要的那一個檔。
- 改完會自動重建；手動是 `node tools/build.mjs`，檢查用 `node tools/build.mjs --check`。
- 別的地方（Duet、舊分支）改了整個 `index.html` 時：`node tools/absorb.mjs --from=origin/分支` 會把改動分回小檔，先預覽，沒問題再加 `--write`。

## 部門地圖：改什麼就先讀哪一份

| 部門 | 資料夾 | 先讀 |
| --- | --- | --- |
| 企劃（玩法、系統、數值） | `src/logic/` | `src/logic/CLAUDE.md` |
| 美術（像素圖、動畫、音效、樣式） | `src/art/` `src/audio/` `src/styles/` | `src/art/CLAUDE.md` |
| 文字與介面 | `src/ui/` `src/shell/` | `src/ui/CLAUDE.md` |
| 考據（產地、標本） | `src/data/` | `src/data/CLAUDE.md` |
| 技術（存檔、字型、測試） | `src/core/` | `src/core/CLAUDE.md` |

## 發布：push 到 main 就等於上線

- 網站 https://l46141111.github.io/Under-the-hammer/ 由 GitHub Pages 從 `main` 的根目錄部署，**push 到 main 就是發布給所有玩家**。
- 平常在分支上改。要等 Wei 說「可以發佈」，才合併到 main。
- 美術調整先給靜態對照圖或 A/B，Wei 點頭才進遊戲，不拿上線版本試錯。剖開岩塊的裂縫連改好幾版都直接上線，最後只好退回（最新一個 commit 就是那次退回）。
- push 之後要確認 Pages 部署完成，再打開網址確認線上是新版本。
- 和遠古水族箱互換代碼的功能在 `aa-link` 分支，還沒做完、還沒合併。
- Android App 在 `android` 分支（2026/11 做的，還沒合併）：用 Capacitor 把遊戲包成 App（`app/`），GitHub Actions 建 APK 並在 Android 模擬器上試跑；也有隱私權政策草稿 `privacy.html`、商店圖示和截圖草稿 `app/store/`。上架時從這個分支接著做。
- 另外還有一個遊戲 artifact（https://claude.ai/artifact/WpFu9eg447C5k8uozpGMet），以 repo 為準。它是公開的，可能還有人從那裡玩；2026/12/23 比對過，遊戲程式跟 main 一樣。repo 改版後，先在那一頁放「已搬到新網址，請先匯出存檔」，不要直接關掉。

## 其他檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 建置出來的整個遊戲，玩家載入的就是它。不要讀，也不要直接改 |
| `og.png` | 分享到社群時顯示的預覽圖 |
| `report-server/` | 玩家「回報問題」用的 Google Apps Script（`Code.gs`）和設定說明。改完 `Code.gs` 要照它的 README「管理部署作業 → 新版本」重新部署，網址才不會變 |
| `LICENSE`、`OFL.txt` | 程式用 MIT 授權；字型用 OFL 授權 |

## 發布部定案的事（Wei 說過的）

- **上架**：先做 Android（Google Play），之後考慮 App Store。準備文件見 Docs「Under the Hammer 安卓上架準備」（https://claude.ai/artifact/LLxffkeQy9JaHYC6zzHA4b）。
- **收入**：外觀、支持者包和贊助。支持者限定的東西是博物館裡的贊助者牆、外觀和館內裝飾，以及支持者限定的標本筆記，**絕對不能影響玩法**。
- **宣傳**：打算貼到 Facebook 的獨立遊戲社團，請大家公開試玩。
