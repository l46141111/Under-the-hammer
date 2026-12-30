# 猶他州 Delta的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在採集場的頁岩階面上往外看，整片乾燥的谷地，後面是 House Range 的石灰岩崖。

**照片**：House Range 的照片；挖土機和水桶見[採集記](https://www.fossilera.com/blog/trip-report-u-dig-trilobite-quarry-march-2014)、[這篇](https://kerkphil.blogspot.com/2016/10/trilobites-and-house-range.html)

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| range | House Range：上半淺色橫條的石灰岩崖，下半深色碎石坡 | 這裡的地標 | 遠 | 1.5 | -5 | 71 | 410×42 | 很遠 |
| valley | 乾燥的淺黃谷地，點點矮灌木 | 採集場在沙漠裡 | 中 | 1.25 | 0 | 86 | 400×18 | — |
| step1 | 左邊的頁岩開挖面，一薄層一薄層，兩階 | 頁岩就是這樣一階一階挖 | 近 | 1 | -6 | 108 | 150×48 | 每階 1 公尺 |
| digger | 挖土機，黃色，停在右後方 | 業者用它翻出新的頁岩（採集記有寫） | 近 | 1.25 | 296 | 92 | 46×42 | 高 3 公尺 |
| spoil | 右邊的碎頁岩堆 | 劈完丟掉的石片 | 近 | 1 | 250 | 110 | 96×26 | 高 1 公尺 |
| floor | 採集場地面，滿地灰色薄石片 | 腳下的地，接到第一排「風化頁岩」 | 前 | 1 | 0 | 138 | 400×54 | — |
| stack | 一疊準備劈的石板 | 你要劈的 | 近 | 1 | 150 | 120 | 34×14 | 高 0.4 公尺 |
| bucket | 白色塑膠桶 | 裝標本用（採集記有寫），放在石板旁 | 小 | 1 | 194 | 122 | 13×13 | 高 0.4 公尺 |
| shrub | 矮的乾灌木（右前） | 沙漠裡的植物，把畫面框起來 | 前 | 1 | 352 | 138 | 46×24 | 高 0.6 公尺 |

- 會動的：灌木三格（只動一點點）、遠處地面熱氣不做。
- 不放：三葉蟲、其他遊客、招牌。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Two wide strips and one object. (1) a long desert mountain range: the upper half pale grey-cream limestone cliffs with clear horizontal bands, the lower half darker brown scree slopes, blue haze, irregular skyline with one higher blocky peak, flat bottom; (2) a strip of dry flat valley floor seen at a very low angle, pale yellow-tan, tiny scattered grey-green shrubs, no road; (3) a yellow tracked excavator seen from the side, parked, arm folded down, dusty, no lettering, no logo.

## 2 地面和近景（raw/near.png）

(1) a wide strip of quarry floor seen at a low angle, covered with thin flat grey and tan shale chips, irregular top edge, straight bottom edge; (2) a dug quarry face of thin-bedded grey shale in two steps, each about 1 metre high, highest at the left end and falling to nothing at the right, hundreds of thin uneven horizontal layers, broken edges; (3) a wide low heap of discarded shale flakes; (4) a small neat stack of thick shale slabs, all different sizes; (5) a white plastic bucket, dusty, plain; (6) to (8) a low dry desert shrub, three wind frames with the same base. No fossils.
