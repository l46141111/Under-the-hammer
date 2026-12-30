# 花蓮 三棧溪的構圖和提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。規則和每個對話開頭要貼的畫風在 `../README.md`、`../prompts-共用.md`。

**畫面**：站在寬的灰白礫石灘上往山裡看，兩邊的高山夾出一個 V 形的谷口。

**照片**：鐵路橋和礫石灘的照片；溪水「湖水綠、清澈見底」見[這篇](https://travel.yam.com/article/115091)

由遠到近。x 是左邊，y 是底邊，寬高是座標格（1 格＝手機 1 點）。

| 部件 | 是什麼 | 為什麼在那裡 | 層 | 像素 | x | y | 寬×高 | 實際大小 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| peak | 谷口後面最遠的高山，淡藍 | 中央山脈，比其他產地高很多 | 遠 | 1.5 | 90 | 70 | 220×52 | 很遠 |
| left | 左邊的深綠色陡山，斜到谷口 | 夾出 V 形的谷 | 中 | 1.5 | -10 | 78 | 210×62 | 很遠 |
| right | 右邊的深綠色陡山，外形不同 | 跟左邊夾出谷口 | 中 | 1.5 | 220 | 79 | 200×56 | 很遠 |
| mist | 山腰的一條薄雲 | 山高又濕，常有雲 | 中 | 1.5 | 120 | 52 | 120×8 | — |
| water | 清澈的藍綠色溪水，看得到水底的石頭 | 三棧溪最有名的樣子 | 中 | 1.25 | 0 | 102 | 400×22 | — |
| marble1 | 灰白色的大理岩大石頭，有灰色條紋 | 山上沖下來的，也是第一排的岩石 | 近 | 1 | 300 | 112 | 56×38 | 高 1.4 公尺 |
| marble2 | 水邊比較小的大理岩 | 跟前一塊前後拉開 | 近 | 1.25 | 150 | 103 | 26×15 | 高 0.7 公尺 |
| schist | 扁的灰綠色片岩石塊 | 溪裡第二常見的石頭 | 近 | 1 | 60 | 112 | 40×14 | 高 0.5 公尺 |
| dark | 一塊帶黑殼的錳質石頭 | 玫瑰石外面就是這種黑殼，提示玩家要找的東西 | 近 | 1 | 252 | 122 | 20×12 | 高 0.35 公尺 |
| gravel | 灰白色礫石灘 | 腳下的地，接到第一排卵石 | 前 | 1 | 0 | 138 | 400×36 | — |

- 會動的：薄雲慢慢移、水面亮點。
- 不放：鐵路橋（會搶過山谷）、戲水的人、粉紅色的石頭（玫瑰石要敲開才看得到）。
- 背包和鎚子用大溪畫好的，不重畫。

## 1 遠景和中景（raw/far.png）

Five strips. (1) a very high steep mountain, pale blue, sharp ridgeline, two or three tones, flat bottom; (2) a steep dark green forested mountainside that is high at the left end and slopes down to nothing at the right end, deep gullies, a few pale landslide scars; (3) a different steep forested mountainside, high at the right end and sloping down to nothing at the left; (4) a thin long broken band of white mist with hard pixel edges; (5) a wide strip of very clear blue-green mountain stream seen at a low angle, pale stones visible under the water, small white ripples around rocks.

## 2 地面和近景（raw/near.png）

(1) a wide strip of a river bar seen at a low angle: rounded pebbles and cobbles, mostly pale grey and white marble, some grey-green, a few dark, small at the top and larger toward the bottom, irregular top edge, straight bottom edge; (2) one large rounded boulder of white and grey banded marble, about 1.4 metres high, wavy grey bands; (3) a smaller marble boulder with a different shape and a wet dark foot; (4) a flat slab-like boulder of grey-green schist with thin parallel layers; (5) a small angular black boulder with a dull sooty manganese crust, no pink, no crystals.
