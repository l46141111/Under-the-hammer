# 英國 Charmouth 海灘的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在海灘上往 Black Ven 看，左邊是海，右邊是深灰色的崖，一路往遠處變小。

**照片**：「Black Ven Charmouth」的照片和 [ukfossils](https://ukfossils.co.uk/charmouth-black-ven/)：下段深灰泥岩，頂部黃褐色的砂

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cape | 遠處的岬角，淡藍 | 海岸線往遠處延伸 | 遠 | 1.5 | 120 | 70 | 150×16 | 很遠 |
| cliff | Black Ven：下段深灰泥岩，頂部黃褐色的砂，中間綠色的崩積坡，往左變低 | 化石都從這座崖崩下來 | 中 | 1.25 | 150 | 88 | 260×66 | 高約 45 公尺，在 1 公里外 |
| sand | 濕的沙地，有反光 | 退潮後的海灘 | 中 | 1.25 | 0 | 118 | 400×32 | — |
| sea | 灰綠色的海（左），右邊的水邊是斜的 | 潮水在左邊，畫在沙地上面 | 中 | 1.25 | 0 | 106 | 230×36 | — |
| wave1..3 | 沖上沙灘的白浪 | 潮水在退 | 近 | 1.25 | 0 | 106 | 220×9 | — |
| slip | 崖腳的深灰泥流，舌頭形狀，伸到海灘上 | 第三排「泥流堆積」就是這個 | 近 | 1 | 262 | 108 | 140×20 | 高 0.8 公尺 |
| lime | 淺灰色的石灰岩塊兩塊，方方的 | 從崖上掉下來的硬層 | 近 | 1 | 300 | 122 | 44×24 | 高 0.7 公尺 |
| drift | 漂流木 | 海浪沖上來，躺在潮水線上 | 小 | 1 | 96 | 116 | 38×10 | 長 1.3 公尺 |
| shingle | 又圓又扁的灰色礫石 | 腳下的地，接到第一排「海灘礫石」 | 前 | 1 | 0 | 138 | 400×26 | — |
| gull1..4 | 銀鷗一隻，站在水邊 | 英國海邊最常見的鳥 | 小 | 1 | 60 | 108 | 14×13 | 高 0.55 公尺 |

- 會動的：浪三格、海鷗四格、海面亮點。
- 不放：菊石（化石由程式畫）、遊客、海灘小屋；背包放在離崖遠的地方，崖下會落石。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Three strips. (1) a distant sea headland, pale blue, two or three tones, flat bottom; (2) the landslip cliff of Black Ven, Dorset, seen along the beach: lower part dark blue-grey crumbling mudstone in rough steps, middle slumped slopes with green grass and bushes, top a band of yellow-brown sand, highest at the right end and getting lower and paler toward the left end, flat bottom; (3) a wide strip of calm grey-green English Channel sea at a low angle, small broken ripples, straight top edge, its right end tapering to a point along a slanting shoreline.

## 2 地面和近景（raw/near.png）

(1) a wide strip of wet sand seen at a low angle, brown-grey with pale sky reflections; (2) a wide strip of beach shingle: smooth round flattened grey pebbles of many sizes, a few brown, small at the top and larger toward the bottom, irregular top edge, straight bottom edge; (3) a tongue of dark grey mud that has flowed down onto a beach, lumpy surface, highest at the right end, thin lobes at the left; (4) two angular blocks of pale grey limestone, different sizes, clean flat faces; (5) a wave-worn driftwood log; (6) to (8) one long thin line of white foam running up a beach, three animation frames, same width and position.

## 3 海鷗（raw/gull.png）

One European herring gull (Larus argentatus), adult: white head and body, pale grey back, black wing tips, yellow bill with a red spot, pink legs, side view facing right, four frames at the same size with the feet at the same place: (1) standing; (2) head turned to look back; (3) head lowered, pecking the ground; (4) taking one step.
