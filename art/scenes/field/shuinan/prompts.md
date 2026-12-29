# 瑞芳 水湳洞的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在海邊的砂岩坪上往海看，左邊是綠色的尖山和岬角，右邊是開闊的海。

**照片**：「水湳洞 化石坪 海岸」的照片：黃褐色砂岩坪、鐵鏽色的紋路、積水的淺坑，後面是綠色的岬角和黃藍兩色的海。水湳洞化石坪已審議通過列入水金九地質公園（[報導](https://udn.com/news/story/7323/9180003)）

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| far1 | 遠方的岬角，淡藍灰 | 海岸線往外延伸 | 遠 | 1.5 | 250 | 70 | 150×9 | 很遠 |
| hill | 左邊的尖山，山坡上一層層的選礦廠遺址 | 這裡最好認的地標 | 中 | 1.5 | -10 | 78 | 170×52 | 山高約 500 公尺，在 2 公里外 |
| sea | 海面：遠處藍綠，靠岸黃褐 | 陰陽海，水裡有鐵 | 中 | 1.25 | 0 | 104 | 400×36 | — |
| wave1..3 | 貼著岩坪的白色浪花 | 海浪打在岩坪邊上 | 近 | 1 | 0 | 107 | 400×8 | — |
| stack | 岩坪邊上突出的砂岩塊，中間凹進去 | 砂岩軟硬不一，被海水淘空 | 近 | 1 | 286 | 108 | 62×40 | 高 1.7 公尺 |
| stack2 | 比較小、比較遠的一塊 | 同一排岩層往海裡延伸 | 近 | 1.25 | 222 | 100 | 38×22 | 高 1.1 公尺 |
| bench | 黃褐色砂岩坪，有鐵鏽紋和裂縫 | 腳下的岩石，直接接到第一排的砂岩 | 前 | 1 | 0 | 138 | 400×34 | — |
| pool | 岩坪上的積水淺坑 | 退潮留下的海水 | 前 | 1 | 120 | 128 | 70×10 | 寬 1.9 公尺 |
| grass | 海邊的矮草（左前） | 長在浪打不到的地方，把畫面框起來 | 前 | 1 | 12 | 138 | 44×32 | 高 0.7 公尺 |

- 會動的：浪花三格、草三格、海面亮點。
- 不放：海膽化石（化石由程式畫）、遊客、車、漁船。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Two wide strips and one object. (1) a distant low sea headland, pale blue-grey, two or three tones, flat bottom; (2) a steep pointed green coastal mountain on the northeast coast of Taiwan, grassy slopes with darker gullies; on its lower right slope the ruins of an old ore-dressing plant: many grey concrete terraces stepping down the hillside, overgrown, no roof, flat bottom; (3) a wide strip of sea seen at a low angle: far part teal blue, near part yellow-brown stained by iron, the two colours meeting in an irregular ragged line, small broken ripples, straight top edge.

## 2 地面和近景（raw/near.png）

(1) one wide strip of a wave-cut sandstone platform seen at a low angle: yellow-brown and ochre, wandering rusty iron lines, a few long cracks, small worn hollows, irregular top edge, straight bottom edge; (2) a large block of the same sandstone, about 1.7 metres high, undercut and hollowed in the middle, flat top; (3) a smaller lower block, different shape, same bedding direction as (2); (4) a shallow irregular tide pool with a rock rim; (5) to (7) one long thin line of white breaking foam, three animation frames, same width and position; (8) to (10) a low tuft of salt-tolerant grass, three wind frames with the same base.

## 3 尖山和十三層遺址，重畫（raw/hill.png，2026/12/30）

第 1 張裡的山不用了。照片：Google 圖片搜尋「十三層遺址 白天 全景 水湳洞」。在同一個對話送兩次，第二次補完整的山形。

1. Exactly ONE item: a wide green hillside on the coast of northeast Taiwan seen from the sea. Left: a dark green pointed mountain. On the upper part of the broad lower hillside stands one long, low, roofless ruin of an old copper smelter: weathered pale grey concrete shell, two storeys, about 8 times longer than tall, regular row of dark window openings, broken top edge. Below it about 9 long, thin, uneven, nearly horizontal old retaining walls, broken grey-beige lines of different length, almost buried under green shrubs. NOT a staircase, NOT a pyramid. Behind: a bluer ridge with three uneven peaks. Flat bottom edge.
2. Same hillside, change only the outline: one complete headland, both ends run down to thin low points, no vertical cut edges, about 3 times wider than tall.

