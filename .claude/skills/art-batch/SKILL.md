---
name: art-batch
description: 美術管線：用 Wei 的 Gemini（Nano Banana）一次生成一批遊戲素材，自動後製、檢查正確性，最後只交審查圖給 Wei。Wei 打 /art-batch 時用。
---
# /art-batch：一批遊戲素材

Wei 只看最後的審查圖，確認正確性和視覺傳達。中間的生成、挑選、正確性檢查、修改全部由你（交給 art-pipeline 子代理）完成。用的是 Wei 的 Google AI Plus（Gemini 網頁），不用付費 API。

## 開始前

- Claude Code 要用 `claude --chrome` 啟動（或 `/chrome` 連上），Chrome 已登入 Wei 的 Google 帳號。
- 下載圖片要 Wei 同意：她的指令裡要有「下載這批生成的圖」。沒有就先問一句。
- 需要 Python 套件：`pip install pillow numpy`。

## 1. 準備這一批（不用瀏覽器，便宜）

在專案裡建 `art/batches/batch-NN.md`：

| # | 名稱 | 學名 | 必須看得到的特徵（3～5 條） | 姿勢 |
| --- | --- | --- | --- | --- |

- 一批 6～8 隻，同一種尺寸（例如 48×48）。
- 特徵從查證過的資料來（遠古水族箱的 `species.json`、考據部；合成拉霸用 fact-checker）。例：三葉蟲＝縱向三葉、頭甲、胸節數、尾甲形狀、眼睛位置。
- 同時寫出 `names.txt`：每行一個名字，照素材表的排列順序。

## 2. 生成（一批只生成一次）

英文 prompt 範本，把整批放進同一張圖，風格最一致：

```
Pixel art sprite sheet for a 2D mobile game. Transparent background.
{N} creatures in a {cols}x{rows} grid with generous empty space between them.
Each creature fully visible, side view facing right, no overlap, no text, no labels, no ground shadow.
Style: {Gemini 自訂風格名稱，或一句風格描述}. Clean 1-pixel dark outline, flat colors,
no anti-aliasing, no dithering, no gradients. Palette: {例如 deep sea blues, coral, sand; 或色碼}.
Creatures, left to right, top to bottom:
1) {學名} ({俗名}): {特徵 1}; {特徵 2}; {特徵 3}.
2) ...
Scientific accuracy matters more than cuteness.
```

瀏覽器步驟（讀頁面文字和按鈕，不截圖；出錯才截一張）：
1. 開 `https://gemini.google.com/app` 新對話，選生成圖片（Nano Banana 3）；有自訂風格就套用。
2. 貼上 prompt 送出。等「下載」按鈕出現（用 find 找按鈕文字，不要一直截圖）。
3. 下載原尺寸，把檔案從「下載」資料夾移到 `art/raw/batch-NN/`。
4. 額度用完（Gemini 顯示上限）：停下來，在 `batch-NN.md` 記錄做到哪，額度恢復後從這裡接著做。

## 3. 後製（程式跑，不花 token）

```
python ../dev-hub/studio/tools/art/process_sprites.py --in art/raw/batch-NN --out art/out/batch-NN --size 48 --palette sweetie16 --extend 1 --bg "#1a1c2c" --names art/batches/names-NN.txt
```

- 遠古水族箱用 Sweetie-16 再插中間色（`--extend 1`），背景色用遊戲裡實際的水色。
- Under the Hammer（2026/12/17 起也用這條管線）：`--palette`、`--size`、`--bg` 照它 `CLAUDE.md` 的美術段落；成品要跟遊戲裡現有的像素圖放在一起看過，風格一致才算過。
- 合成拉霸和新遊戲用不用這條管線，開工時先問 Wei。退潮之城是 2.5D 手繪，不是像素，不能用這條管線。
- 程式會切圖、縮圖、鎖配色（不抖色）、清雜點，輸出每一隻的 PNG、`contact.png`（放大 4 倍）、`report.json`。

## 4. 檢查（只看 contact.png）

- 對照每一隻的特徵清單逐條檢查，結果寫回 `batch-NN.md`：✅ 或 ❌＋哪一條錯。
- 也看 `report.json` 的警告（太小、沒去背乾淨、顏色太少）。
- 關鍵特徵在遊戲尺寸下要看得出來；看不出來就在修改時誇大那個特徵。

## 5. 修改（每輪一則訊息，最多 2 輪）

回到同一個 Gemini 對話，一次寫完所有要改的：

```
Edit only the creatures listed below. Keep every other creature, the layout and the style exactly the same.
#3: make the thorax 8 segments instead of 10.
#5: the shell must be straight, not coiled.
```

下載 → 重跑後製 → 只重看 contact.png。2 輪後還不對的，在 `batch-NN.md` 標「需要 Wei」並寫原因（之後可以用 Aseprite 手修）。

## 6. 交給 Wei

- 把 `contact.png` 放到 `art/review/batch-NN.png`，`batch-NN.md` 最上面寫：幾隻過、幾隻需要她看、修了幾輪。
- Wei 只確認兩件事：**正確性**和**視覺傳達**。她說可以，素材才進遊戲（放進美術部的資料夾，照專案的建置方式接上）。
- 在 `FEEDBACK.md` 記一列（部門：美術，狀態：做了・等 Wei 玩）。

## 省 token 的規則

- 一批只生成一次；修改每輪一則訊息；最多 2 輪。
- 不截瀏覽器畫面、不看原始大圖，只看 contact.png。
- 每批開新對話（`/clear`），進度記在 `batch-NN.md`。
