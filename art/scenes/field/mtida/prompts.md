# 阿肯色州 Mount Ida的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在露天礦坑裡，四周是橘紅色的土，後面是一層層長滿樹的矮山。

**照片**：「Mount Ida Arkansas quartz crystal mine」的照片：橘紅色的土坑和土堆，白色石英塊散在土裡，後面是長滿樹的矮山，坑底積著土黃色的水

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ridge1 | 最遠的矮山，淡藍 | Ouachita 山脈是一條條平行的長山 | 遠 | 1.5 | 0 | 72 | 400×42 | 很遠 |
| ridge2 | 近一點的矮山，深綠 | 跟前一條前後拉開 | 遠 | 1.5 | -5 | 74 | 410×32 | 很遠 |
| trees | 坑邊的松樹和闊葉樹 | 礦場開在森林裡 | 中 | 1.5 | 0 | 76 | 400×26 | 樹高約 6 公尺 |
| cut | 左後方的紅土坑壁，露出一條斜的白色石英脈 | 石英就長在這條脈裡 | 近 | 1.25 | -6 | 100 | 190×40 | 高 2 公尺 |
| puddle | 坑底的黃泥水 | 下過雨積的 | 近 | 1.25 | 190 | 106 | 80×8 | 寬 3.5 公尺 |
| heap1 | 右邊的紅土堆，夾著白色石英塊 | 挖土機挖出來給人翻的，晶體在裡面 | 近 | 1 | 256 | 116 | 130×40 | 高 1.4 公尺 |
| q1 | 一塊白色石英塊，沾著紅土 | 這裡最常撿到的 | 近 | 1 | 110 | 118 | 24×14 | 寬 0.8 公尺 |
| q2 | 小一點的兩塊石英，外形不同 | 從土堆滾下來，所以靠近土堆 | 近 | 1 | 222 | 122 | 20×9 | 寬 0.6 公尺 |
| soil | 橘紅色的土地，有車輪壓痕 | 腳下的地，接到第一排紅土 | 前 | 1 | 0 | 138 | 400×64 | — |
| shovel | 插在土裡的鏟子 | 翻土堆用的 | 小 | 1 | 246 | 118 | 10×32 | 長 1.1 公尺 |

- 會動的：雲、泥水亮點。
- 不放：發亮的水晶（要自己敲到）、來挖的人、棚子。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Three strips. (1) a long low even mountain ridge, pale blue, two tones, flat bottom; (2) a second long ridge, dark green mixed forest, slightly different outline, flat bottom; (3) a strip of forest edge: tall narrow pines mixed with round oaks, different heights, bare reddish soil at the foot, flat bottom.

## 2 地面和近景（raw/near.png）

(1) a wide strip of open-pit ground seen at a low angle: orange-red clay soil, small stones, one pair of faint wheel ruts, irregular top edge, straight bottom edge; (2) a cut bank of orange-red clay and weathered brown rock, about 2 metres high, highest at the left end and falling to nothing at the right, crossed by one slanting vein of milky white quartz; (3) a large loose heap of red clay with blocks of milky white quartz sticking out; (4) one big rough block of milky quartz smeared with red clay; (5) two smaller quartz blocks, different shapes; (6) a shallow puddle of opaque yellow-brown water with a muddy rim; (7) a round-point shovel stuck upright in a little soil. Milky dull quartz only, no sparkling clear crystals.
