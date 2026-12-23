# Under the Hammer

像素風的地質博物館經營遊戲。玩家到台灣和世界各地的真實產地採集化石和礦物，在工坊處理標本，逛市集時要小心假貨，把外公留下的老房子開成博物館。遊戲開源（MIT），已經有玩家。

**小改動**（修 bug、改字、調數值）看這份和部門的 `CLAUDE.md` 就夠。**加系統、改玩法、發版、上架前**才讀 skill `game-dev`，而且只打開用得到的部門分檔。

<!-- 工作室共用規則（原檔在 dev-hub/studio/templates/rules.md，不要在這裡改） -->
## 跟 Wei 合作

- 繁體中文，先講結論，用條列；查證過的才寫成事實，推測要寫明。
- 每個決定點給選項和建議；她決定的事直接改進文件，不要列待辦叫她自己改。
- 不用她決定的先做完，要她決定的集中起來一次問。
- 要她決定的，寫進 `FEEDBACK.md`，狀態「待決定」，處理欄最後寫 `問：一句話的問題？選項：甲（建議）｜乙｜丙`。總部的大地圖會變成按鈕，她在手機上按一下就好。程式裡查得到答案的自己查，不要問她。

## 分工和整合

- **一件事一個分支**：`claude/<部門>-<主題>`，例如 `claude/art-home-bg`。部門代號：plan 企劃、art 美術、text 文字、fact 考據、tech 技術、release 發布。
- 只動一個部門就自己做完；要動兩個以上部門，才用 `/dispatch` 分給幾個部門同時做。
- 只改自己部門的資料夾；要別的部門配合的，寫在 PR 說明。
- **開工**：`git fetch origin`，從 `origin/next` 開分支。
- **收工**：更新 `FEEDBACK.md` → `node .claude/studio/integrate.mjs --check` → commit、push、開 PR 到 `next`，這些不用問 Wei。沒做完就開草稿 PR。
- PR 檢查通過會自動合併進 `next`；沒過會在 PR 留言寫原因，在同一個分支修好再推。
- **回報總部是自動的**：進度有變時，Stop hook（`.claude/studio/report.mjs`）會請你把一份報告檔寫進 Wei 的大地圖。這是 Wei 要的，照它說的寫一次就好；沒有工具或寫不進去就跳過。
- `next` 是待發佈的版本。**合併到 `main` 就等於上線，要 Wei 說「可以發佈」。**
<!-- 共用規則結束 -->

## 改程式

- 只改 `src/`，`index.html` 會自動接出來（不要讀、也不要直接改它）。先看 `src/MAP.md` 找檔案，只打開需要的那一個。
- 手動建置 `node tools/build.mjs`，檢查加 `--check`。別的地方改了整個 `index.html` 時：`node tools/absorb.mjs --from=origin/分支` 先預覽，再加 `--write`。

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
- 美術調整先給靜態對照圖或 A/B，Wei 點頭才進遊戲，不拿上線版本試錯。剖開岩塊的裂縫連改好幾版都直接上線，最後只好退回。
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
