# 懷俄明州 Kemmerer的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在高原上的採石場裡，前面是一階淺色的薄層石灰岩，後面是平頂的山丘。

**照片**：照片和[美國國家公園局](https://www.nps.gov/fobu/learn/nature/geology.htm)

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mesa1 | 最遠的平頂山，淡藍 | 高原上都是平頂的山 | 遠 | 1.5 | 150 | 69 | 260×18 | 很遠 |
| butte | Fossil Butte：上段淺黃褐的岩階，下段紅、褐、灰的緩坡 | 這裡的地標 | 中 | 1.5 | -8 | 80 | 250×46 | 高約 300 公尺，在幾公里外 |
| sage | 一大片灰綠色山艾 | 高原上最多的植物 | 中 | 1.25 | 0 | 92 | 400×16 | 每叢高 0.8 公尺 |
| face | 右邊的採石場岩壁，淺色薄層，夾一條條深色 | 含魚的石板就從這裡撬 | 近 | 1 | 230 | 110 | 176×44 | 高 1.7 公尺 |
| slabs1 | 平放的大石板兩三片，疊在一起 | 剛撬下來的 | 近 | 1 | 120 | 118 | 60×14 | 寬 2 公尺 |
| slabs2 | 立起來靠著的一片石板 | 撬開後立著看有沒有魚的影子 | 近 | 1 | 196 | 112 | 24×22 | 高 0.8 公尺 |
| floor | 淺米色的石板地面和碎片 | 腳下的地，接到第一排頁岩 | 前 | 1 | 0 | 138 | 400×48 | — |
| sagef | 一叢山艾（左前） | 把畫面框起來 | 前 | 1 | 4 | 138 | 56×36 | 高 0.95 公尺 |

- 會動的：前面的山艾三格、雲。
- 不放：魚的影子（化石由程式畫）、帳篷、招牌。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Three strips. (1) a distant flat-topped mesa, pale blue-grey, two or three tones, flat bottom; (2) a broad flat-topped butte in Wyoming: the upper third pale buff cliffs in thin horizontal steps, the lower part softer slopes in bands of dull red, brown and grey, gullies, highest at the left and falling to nothing at the right, flat bottom; (3) a wide strip of sagebrush plain seen at a low angle, many separate rounded grey-green bushes, smaller toward the top, dry pale soil between them.

## 2 地面和近景（raw/near.png）

(1) a wide strip of quarry floor seen at a low angle: flat pale cream limestone surface with cracks, scattered thin broken plates, irregular top edge, straight bottom edge; (2) a quarry wall of thinly layered cream and pale tan limestone, about 1.7 metres high, a few thin dark brown layers, highest at the right end and stepping down to nothing at the left; (3) three large flat stone plates lying on each other, irregular outlines; (4) one thin stone plate standing up and leaning back, blank smooth surface; (5) to (7) a sagebrush, grey-green with woody stems, three wind frames with the same base. No fossils, no fish.
