# 台東 都蘭山的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在山腳的淺溪裡往都蘭山看，山是一整條長長的稜線，不是尖的。

**照片**：「都蘭山 溪 撿石頭」的照片：寬淺的溪、灰色圓石頭、一大片長條的綠色山脈

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ridge | 都蘭山長長的稜線，左邊緩、右邊高 | 山的外形是這裡的地標 | 遠 | 1.5 | -5 | 72 | 410×46 | 高 1190 公尺，在幾公里外 |
| foot | 山腳的樹林 | 遮住山腳，拉出距離 | 中 | 1.5 | 0 | 78 | 400×32 | 樹高約 6 公尺 |
| water | 淺溪，灰藍色，很多石頭露出來 | 山上的石頭都從這裡沖下來 | 中 | 1.25 | 0 | 104 | 400×28 | — |
| volc1 | 大塊火山角礫岩：深灰褐色的底，裡面夾著大小不一的角礫 | 都蘭山就是這種岩石 | 近 | 1 | 44 | 110 | 64×36 | 高 1.4 公尺 |
| volc2 | 比較小的一塊，外形不同 | 前後拉開 | 近 | 1.25 | 250 | 102 | 30×16 | 高 0.8 公尺 |
| volc3 | 水裡的一塊，只露出上半 | 讓溪水有東西可以繞過 | 近 | 1.25 | 178 | 98 | 20×9 | 高 0.5 公尺 |
| bed | 灰色圓石頭和粗砂的溪床 | 腳下的地 | 前 | 1 | 0 | 138 | 400×34 | — |
| fern | 蕨類（右前） | 長在濕的溪邊，把畫面框起來 | 前 | 1 | 344 | 138 | 58×42 | 高 1.1 公尺 |

- 會動的：蕨類三格、水面亮點。
- 不放：藍色的石頭（藍玉髓要敲開才看得到）、海、椰子樹。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Three strips. (1) one very long, wide coastal mountain range seen from its foot: a continuous rolling ridgeline, gentle at the left and highest right of the middle, no sharp peak, covered in green forest with blue haze, soft gullies, flat bottom; (2) a strip of subtropical forest at the foot of the mountain, many different crowns, irregular top edge, dark foot, flat bottom; (3) a wide strip of a shallow stream seen at a low angle, clear grey-blue water with many small stones breaking the surface.

## 2 地面和近景（raw/near.png）

(1) a wide strip of a stream bed seen at a low angle: rounded dark grey, brown-grey and a few greenish volcanic stones of many sizes in coarse sand, small at the top and larger toward the bottom, irregular top edge, straight bottom edge; (2) a large boulder of volcanic breccia, about 1.4 metres high: dark brown-grey matrix packed with angular lighter and darker rock pieces of very different sizes; (3) a smaller breccia boulder with a different outline; (4) the upper half of a breccia boulder standing in water, flat wet bottom edge; (5) to (7) a clump of fern fronds, three wind frames with the same base. No blue stones, no crystals.
