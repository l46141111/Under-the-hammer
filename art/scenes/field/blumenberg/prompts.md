# 德國 Eichstätt Blumenberg的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在採石場底，前面是一階階淺黃色的薄板石灰岩，天邊一排深色的樹。

**照片**：「Blumenberg Eichstätt Steinbruch」的照片

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| trees | 天邊一排深色的樹 | 採石場在高地上，四周是樹林 | 遠 | 1.5 | 0 | 70 | 400×18 | 樹高約 10 公尺，在遠處 |
| terrace | 遠處的採石階面，淺黃白色 | 採石場一階一階往下挖 | 中 | 1.25 | 0 | 92 | 400×28 | 很遠 |
| dump | 左後方的廢石堆，上面長了一點草 | 不能用的碎石板都倒在這裡 | 中 | 1.25 | -8 | 92 | 170×34 | 高 2.5 公尺 |
| wall | 右邊的薄板石灰岩壁，一片一片像書頁 | 化石就在兩片石板中間 | 近 | 1 | 216 | 110 | 190×46 | 高 1.8 公尺 |
| pile1 | 亂堆的碎石板 | 前一批人敲完留下的 | 近 | 1 | 64 | 114 | 74×20 | 高 0.7 公尺 |
| stack | 疊整齊的石板 | 挑出來準備劈的 | 近 | 1 | 156 | 118 | 36×16 | 高 0.5 公尺 |
| floor | 滿地淺黃的碎石板 | 腳下的地，接到第一排「碎石板」 | 前 | 1 | 0 | 138 | 400×46 | — |
| chisel | 扁鑿子，放在石板上 | 劈石板用的，跟鎚子一起 | 小 | 1 | 168 | 106 | 11×4 | 長 0.35 公尺 |
| grass | 乾草（右前） | 從碎石縫長出來，把畫面框起來 | 前 | 1 | 350 | 138 | 46×26 | 高 0.7 公尺 |

- 會動的：草三格、雲。
- 不放：菊石和魚的印痕、來敲石頭的人、工寮拖車（會搶過岩壁）。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Three strips. (1) a distant line of dark green trees on a flat horizon, mixed crowns, flat bottom; (2) a wide strip of a far quarry: three low pale cream-yellow stone terraces, thin horizontal lines, flat bottom; (3) a large dump heap of broken pale stone plates, partly overgrown with thin grass, high at the left end and falling to nothing at the right.

## 2 地面和近景（raw/near.png）

(1) a wide strip of quarry floor seen at a low angle, covered with thin flat angular broken plates of pale cream-yellow limestone, small at the top and larger toward the bottom, irregular top edge, straight bottom edge; (2) a quarry wall of very thin even limestone plates like the pages of a book, about 1.8 metres high, cream and pale yellow with a few softer grey layers, some plates sticking out or broken, highest at the right end and stepping down to nothing at the left; (3) a messy pile of broken plates; (4) a neat stack of flat plates, different sizes; (5) a flat steel chisel lying down; (6) to (8) a tuft of dry grass, three wind frames with the same base. Blank stone surfaces, no fossils, no dark branching patterns.
