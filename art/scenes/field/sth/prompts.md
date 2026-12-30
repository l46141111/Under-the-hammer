# 加州 Sharktooth Hill的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在山坡上的採集溝旁，溝沿著骨層往遠處延伸，四周是圓圓的枯草丘陵。

**照片**：「Sharktooth Hill Ernst Quarry」的照片：一整片枯草的圓丘陵，山坡上的淺灰色採集溝、草地上排成一列的圓形大結核；[說明](https://inyo.coffeecup.com/site/sb/sharkbonebed.html)：粉砂岩淺灰色，骨層厚 30 公分到 1.2 公尺，往西南緩緩斜 4 到 6 度，沿著它挖出一條長溝

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sierra | 內華達山脈的山麓，淡藍 | 在東邊的遠處 | 遠 | 1.5 | 0 | 66 | 400×16 | 很遠 |
| hills1 | 圓的枯草丘陵，有沖蝕溝 | 這一帶全是這種丘陵 | 中 | 1.5 | -5 | 76 | 260×26 | 很遠 |
| hills2 | 另一片丘陵，外形不同 | 前後遮住 | 中 | 1.25 | 190 | 82 | 220×26 | 很遠 |
| slope | 枯草山坡，從左上斜到右下 | 骨層就在這片坡裡 | 中 | 1.25 | 0 | 108 | 400×34 | — |
| trench | 採集溝：淺灰色的粉砂岩壁，上面蓋著枯草，中間一條顏色稍深的骨層 | 大家沿著骨層挖出來的 | 近 | 1 | 176 | 112 | 230×42 | 深 1.5 公尺 |
| conc1 | 圓形的大結核，淺褐色，一圈圈的 | 骨層上面會露出結核（照片有） | 近 | 1.25 | 62 | 106 | 26×16 | 寬 1.1 公尺 |
| conc2 | 遠一點、比較小的結核 | 跟前一顆排成一列，都在同一層 | 近 | 1.25 | 118 | 98 | 16×9 | 寬 0.9 公尺 |
| floor | 淺灰色的粉土和土塊 | 挖出來的土，接到第一排表土 | 前 | 1 | 0 | 138 | 400×32 | — |
| sieve | 木框的篩網 | 篩鯊魚牙齒用的 | 小 | 1 | 176 | 130 | 26×9 | 寬 0.7 公尺 |
| grass | 枯黃的草（左前） | 把畫面框起來 | 前 | 1 | 4 | 138 | 56×30 | 高 0.8 公尺 |

- 會動的：草三格、雲。
- 不放：牙齒和骨頭（化石由程式畫）、油井、果園。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Four strips. (1) a long line of distant mountain foothills, pale blue, two or three tones, flat bottom; (2) smooth rounded hills covered in dry golden grass, soft shadowed gullies, no trees, flat bottom, about two thirds of the picture wide; (3) another group of dry grass hills with a clearly different outline, about half the picture wide; (4) a wide strip of a dry grassy hillside seen at a low angle, straw yellow with grey-green patches and a few bare pale spots.

## 2 地面和近景（raw/near.png）

(1) a wide strip of loose pale grey silt and crumbly lumps seen at a low angle, irregular top edge, straight bottom edge; (2) the side of a long hand-dug trench in a hillside: soft pale grey siltstone wall about 1.5 metres high with pick marks, dry grass and thin soil on top, one slightly darker brownish layer about 30 centimetres thick running through it, tilted very gently down to the left, highest at the right end and fading out at the left; (3) a large round flattened concretion, light brown with concentric rings, half buried; (4) a smaller concretion, broken on one side; (5) a wooden-framed wire sieve lying flat; (6) to (8) a tuft of dry golden grass, three wind frames with the same base. No teeth, no bones, no fossils.
