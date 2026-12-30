# 蒙大拿州 Hell Creek的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在惡地的谷底往外看，兩邊是一條條顏色的土丘，中間看得到遠處平的草原。

**照片**：「Hell Creek badlands Montana」的照片：灰、淺褐、深色一條條的惡地

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| prairie | 遠處平的草原 | 惡地是從草原往下切出來的，所以天邊是平的 | 遠 | 1.5 | 0 | 69 | 400×7 | 很遠 |
| bad1 | 最遠的一排土丘，淡 | 一層層的惡地 | 中 | 1.5 | 120 | 76 | 240×22 | 很遠 |
| bad2 | 左邊的土丘：灰、淺褐、深色的橫條 | 同樣的層在每座土丘都對得起來 | 中 | 1.25 | -8 | 86 | 190×46 | 高約 5 公尺 |
| bad3 | 右邊的土丘，橫條的高度跟左邊對齊 | 同一套地層 | 中 | 1.25 | 250 | 90 | 160×46 | 高約 4 公尺 |
| flat | 谷底乾裂的灰土和矮草 | 雨水沖下來的泥 | 中 | 1.25 | 0 | 108 | 400×22 | — |
| juniper | 單獨一棵杜松 | 惡地裡常見的樹，讓人看出土丘多大 | 近 | 1.25 | 214 | 96 | 20×30 | 高 1.8 公尺 |
| sand | 河道砂岩的突出岩塊，像帽子蓋在軟土上 | 比較硬的砂岩留在上面，也是第二排的岩石 | 近 | 1 | 286 | 114 | 70×36 | 高 1.3 公尺 |
| floor | 草原表土：枯草、灰土、紅褐色的鐵石碎片 | 腳下的地，接到第一排表土 | 前 | 1 | 0 | 138 | 400×30 | — |
| plaster | 石膏繃帶捲和一桶水 | 挖恐龍骨頭要用石膏包起來 | 小 | 1 | 150 | 128 | 24×13 | 高 0.3 公尺 |
| grass | 草（左前） | 把畫面框起來 | 前 | 1 | 6 | 138 | 50×34 | 高 0.9 公尺 |

- 會動的：草三格、雲影不做。
- 不放：恐龍骨頭、帳篷、牛、人。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Four strips. (1) a perfectly flat distant prairie horizon, thin strip, pale green-gold and blue haze; (2) a low far line of badland hills, pale grey and tan stripes, flat bottom; (3) a badlands hill in Montana with clear level stripes of light grey, tan, dark brown-grey and one thin rusty red layer, deep erosion gullies running down, rounded crest, high at the left end and falling to nothing at the right, flat bottom; (4) another striped badlands hill, the stripes at the same heights and in the same order as (3), different outline, high at the right end.

## 2 地面和近景（raw/near.png）

(1) a wide strip of dry valley floor seen at a low angle, cracked pale grey clay with sparse short grass, irregular top edge; (2) a wide strip of prairie soil seen at a low angle: dry grass, grey-brown earth, small rusty red-brown ironstone chips, irregular top edge, straight bottom edge; (3) a ledge of pale tan river sandstone, about 1.3 metres high, overhanging soft grey mudstone below, fine slanting layers; (4) one single juniper, dark blue-green, slightly bent trunk; (5) a roll of white plaster bandage beside a small plain metal pail; (6) to (8) a tuft of prairie grass, three wind frames with the same base. No bones, no fossils.
