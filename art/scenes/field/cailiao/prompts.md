# 左鎮 菜寮溪的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在溪邊的泥灘上往上游看，溪水從右邊彎到左邊，灰色的泥岩河岸在右邊。

**照片**：「菜寮溪 左鎮 溪流 泥岩 河岸」的照片：土灰色的淺溪彎過寬寬的灰泥灘，兩岸是枯黃的長草和竹子，矮的灰泥岸

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hills | 淡藍綠的矮丘陵 | 左鎮四周的淺山 | 遠 | 1.5 | 0 | 68 | 400×14 | 很遠 |
| bamboo1 | 對岸的竹林和樹 | 溪邊最常見的植物 | 中 | 1.5 | -8 | 79 | 220×40 | 竹子高約 6 公尺 |
| bamboo2 | 另一叢竹林，外形不同 | 跟前一叢前後遮住，拉出深度 | 中 | 1.5 | 250 | 78 | 160×34 | 高約 6 公尺 |
| water | 土灰色、混濁的淺溪，從右彎到左 | 泥岩被沖下來，水是混的 | 中 | 1.25 | 0 | 104 | 400×26 | — |
| bank | 右邊的灰色泥岩矮岸，表面有一條條細溝，底下崩落泥塊 | 溪水切出來的，化石就從這種岸邊掉出來 | 近 | 1 | 262 | 108 | 150×50 | 高 2.2 公尺 |
| mud | 灰泥灘：上面是濕泥，往下混進卵石 | 腳下的地，接到第一排「河床礫石」 | 前 | 1 | 0 | 138 | 400×36 | — |
| clods | 崩落的泥塊兩堆 | 從右邊的岸掉下來，所以靠右 | 近 | 1 | 236 | 114 | 34×12 | 高 0.4 公尺 |
| reed | 枯黃的長草（左前） | 長在岸邊，把畫面框起來 | 前 | 1 | 6 | 138 | 60×56 | 高 1.5 公尺 |
| tray | 黃色的塑膠篩盤，靠在背包旁 | 這裡撿化石常用篩盤（照片裡很多人拿） | 小 | 1 | 206 | 130 | 20×8 | 寬 0.5 公尺 |

- 會動的：草三格、水面亮點。
- 不放：橋、藍色水管、護岸、來撿化石的人、任何骨頭。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Four strips. (1) a line of low hazy hills, pale blue-green, flat bottom; (2) a dense riverside thicket: feathery bamboo clumps of different heights with a few round trees, lit from the upper left, dark foot, flat bottom, about half the picture wide; (3) a second thicket with a clearly different outline, one tall bamboo clump at the right end, about half the picture wide; (4) a wide strip of shallow muddy river seen at a low angle, opaque grey-brown water, slow ripples, only a few pale glints, a thin edge of wet mud.

## 2 地面和近景（raw/near.png）

(1) a wide strip of a grey mud flat seen at a low angle: wet smooth dark mud at the top, drying cracks, scattered rounded grey and brown pebbles becoming denser toward the bottom, irregular top edge, straight bottom edge; (2) a low eroded river bank of soft grey mudstone, about 2 metres high, highest at the right end and falling to nothing at the left, narrow vertical rills, a crumbled heap at its foot, dry grass hanging over the top; (3) a small heap of fallen mudstone clods; (4) a single larger clod, cracked; (5) to (7) a tuft of tall dry straw-coloured reeds, three wind frames with the same base; (8) an empty yellow plastic mesh sieve tray lying flat.
