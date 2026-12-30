# 岩塊小圖標的提示詞

2026/12/30。原圖不在 git，備份在專案檔案 `scenes-raw/field-marks/`，要重跑先拷回 `raw/`，再跑 `marks.py`。

兩個對話各一張，每張 4×4 共 16 個，共用開頭：

A sheet of 16 tiny fossil icons for a premium 2D pixel art geology game, in a grid of 4 columns and 4 rows, on a completely flat pure magenta #FF00FF background. Every icon is hand-placed chunky pixel art drawn on a very small grid, only about 20 pixels wide and 16 pixels tall, enlarged about 11 times with nearest neighbour: big square pixel blocks all the same size, crisp edges, no blur, no anti-aliasing, no gradients. Only 5 stone-grey tones, a one-pixel dark outline, light from the upper left, clear readable silhouette, scientifically correct shape. No shadows, no rock around them, no text.

- `a.png`：海扇蛤、錐螺、海膽、菊石、鯊魚牙、箭石、象牙貝、斷骨、鹿角、鯨脊椎、鯨耳骨、魚龍脊椎、恐龍牙、鹿臼齒、雀鱔鱗、鱉甲。第一次太細，在同一個對話補一句「each icon must be only about 18 to 20 pixel blocks wide in total, each pixel block a clean square about 9 image pixels wide」就對了。
- `b.png`：三葉蟲、球接子、螃蟹、鱟（不像，沒用）、豆娘、海百合、小海百合、海膽棘刺、生痕、牡蠣、石英、晶簇、石榴子石、玫瑰石、玉髓、藍玉髓脈。
- `c.png`：對照標本照片後重畫的 16 種，同名的蓋掉前面的。每一項的形狀直接寫進提示詞，加一句「These are real museum fossils: anatomical accuracy matters more than cuteness, no faces, no living animals」。螃蟹還是舉著螯，由 `marks.py` 拿掉。

## 對照標本照片（2026/12/30）

看的是 Google 圖片搜尋裡博物館、論文和化石商的標本照片，比輪廓和主要特徵，沒有量比例。小圖標只有 10 到 24 格，數目（肋、節、鰭條）畫不出來。

| 小圖標 | 照片上的樣子 | 結果 | 看的照片 |
| --- | --- | --- | --- |
| 海百合 Pentacrinites | 手臂又密又多，像一把刷子收在一起，下面接短柄 | 重畫，原本像棕櫚樹 | [搜尋](https://www.google.com/search?udm=2&q=Pentacrinites+fossilis+Charmouth+crown+museum+specimen) |
| 鯨耳骨 | 長豆子形，開口沿著長的那一邊 | 重畫，原本開口在側面 | [搜尋](https://www.google.com/search?udm=2&q=fossil+whale+tympanic+bulla+Sharktooth+Hill+specimen) |
| 雀鱔鱗 | 一片一片分開的長菱形 | 重畫，原本三片連在一起 | [搜尋](https://www.google.com/search?udm=2&q=Hell+Creek+gar+scale+fossil+Lepisosteus+specimen) |
| 角龍牙 | 葉形的齒冠，中間直稜，下面收成齒根 | 重畫 | [搜尋](https://www.google.com/search?udm=2&q=Triceratops+spitter+tooth+fossil+Hell+Creek+specimen) |
| 鴨嘴龍牙 | 尖橢圓，中間一道直稜 | 重畫 | [搜尋](https://www.google.com/search?udm=2&q=Edmontosaurus+tooth+fossil+Hell+Creek+single+tooth+specimen) |
| 生痕 Thalassinoides | 粗細一致的管子，Y 形分岔 | 重畫，原本是彎彎的一條 | [搜尋](https://www.google.com/search?udm=2&q=Thalassinoides+burrow+trace+fossil+bedding+plane) |
| 頭帕海膽棘刺 | 細長直桿，粗端有小頸和關節 | 重畫，原本像球棒 | [搜尋](https://www.google.com/search?udm=2&q=Prionocidaris+spine+fossil+cidaroid+primary+spine+specimen) |
| 棘頭帕海膽 | 圓桶形，兩排大疣 | 新畫，原本跟餅乾海膽共用 | [搜尋](https://www.google.com/search?udm=2&q=Prionocidaris+spine+fossil+cidaroid+primary+spine+specimen) |
| 女神海膽、心形海膽 | 心形，前面有凹口，花瓣凹下去 | 新畫，原本跟餅乾海膽共用 | [搜尋](https://www.google.com/search?udm=2&q=Echinocardium+cordatum+test+aboral+view+heart+urchin) |
| 餅乾海膽 Laganum | 圓盤，五片花瓣 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=Laganum+sea+biscuit+test+aboral+petals+fossil) |
| 螃蟹 | 寬的背甲，腳貼在兩側，螯不會舉著 | 重畫，並拿掉舉起的螯。三種螃蟹共用 | [搜尋](https://www.google.com/search?udm=2&q=Macrophthalmus+fossil+crab+carapace+Taiwan) |
| 鯨脊椎 | 厚的圓鼓形，突起多半斷掉 | 重畫 | [搜尋](https://www.google.com/search?udm=2&q=fossil+whale+vertebra+centrum+Pleistocene+specimen+museum) |
| 鹿臼齒 | 兩個高的稜瓣，尖的齒冠，短齒根 | 重畫 | [搜尋](https://www.google.com/search?udm=2&q=fossil+deer+molar+tooth+Cervus+Pleistocene+specimen) |
| 豆娘 | 翅膀長、基部窄，腹部細長 | 重畫 | [搜尋](https://www.google.com/search?udm=2&q=Green+River+Formation+fossil+damselfly+Wyoming+specimen) |
| 小海百合 Saccocoma | 中間很小，十條手臂，末端捲起來 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=Saccocoma+tenella+Solnhofen+fossil+crinoid+specimen) |
| 菊石 Promicroceras | 鬆捲，粗肋 | 符合。德國的菊石共用，那一種沒有另外查 | [搜尋](https://www.google.com/search?udm=2&q=Promicroceras+planicosta+Charmouth+ammonite+specimen) |
| 魚龍脊椎 | 圓盤，中間深深凹下去 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=ichthyosaur+vertebra+Lyme+Regis+fossil+specimen) |
| 箭石 | 子彈形，一端尖 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=Charmouth+belemnite+guard+fossil+Belemnite+Marl+specimen) |
| 鱉甲碎片 | 有稜角的平片，滿滿小凹坑 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=Hell+Creek+Trionychidae+soft+shell+turtle+shell+fragment+fossil) |
| 牡蠣 | 長的水滴形，一層層的生長紋 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=Crassostrea+gigas+fossil+oyster+shell+specimen+Pleistocene) |
| 四不像鹿角、真鯊牙、鱟、貝和螺（鬘螺、楊桃螺、海扇蛤、江瑤蛤、泥蚶、小錐螺、象牙貝） | — | 直接縮小 Wei 放行的化石圖 | `art/scenes/fossils/prompts.md`、`art/scenes/fossils-hengchun/prompts.md` |
| 玫瑰石 | 粉紅底，黑色錳紋和斑塊穿過去 | 補上黑色錳紋 | [搜尋](https://www.google.com/search?udm=2&q=花蓮+玫瑰石+原石+薔薇輝石+黑色錳) |
| 台灣藍寶 | 藍綠色的礦脈或塊，外面是褐色圍岩 | 顏色從天藍改成藍綠 | [搜尋](https://www.google.com/search?udm=2&q=台灣藍寶+藍玉髓+原礦+都蘭山+礦脈) |
| 玉髓 | 白到淺灰、不規則的塊，表面起伏 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=都蘭山+玉髓+原石+白玉髓+火山角礫岩) |
| 石榴子石 | 暗紅色、多面的圓粒，嵌在片岩裡 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=garnet+crystal+in+schist+matrix+almandine+Taiwan+Hualien) |
| 石英、晶簇 | 六方柱加錐尖；晶簇是好幾支從同一塊長出來 | 符合。下端埋在岩石裡 | [搜尋](https://www.google.com/search?udm=2&q=Mount+Ida+Arkansas+quartz+crystal+point+and+cluster+specimen) |
| 樹枝石 | 從一個底點一直分叉，外形像一叢蕨 | 符合 | [搜尋](https://www.google.com/search?udm=2&q=Solnhofen+Eichstätt+limestone+manganese+dendrite+specimen) |
| 菊石 Asteroceras | 鬆捲，粗肋 | 符合，跟 Promicroceras 共用 | [搜尋](https://www.google.com/search?udm=2&q=Asteroceras+obtusum+Charmouth+ammonite+specimen) |
| 三葉蟲 | 頭寬、往後收窄，中軸比兩側窄 | 改用 Wei 放行的 Elrathia 圖縮小，胸節用深淺相間表示（畫不下 13 節）。Asaphiscus 和球接子共用 | `art/scenes/fossils/prompts.md` |
| 高雅孔盾海膽 | 花瓣外面還有五個透孔 | 照放行的那張描 | 同上 |

- 骨螺（兩種）：直接用恆春放行的 32 格圖，刺只有一格寬不能再縮。斷骨是刻意不指明哪一種。
- 暴龍牙和抹香鯨牙一定跟別種牙在同一層，不會單獨露出來，沒有自己的小圖標。
- 共用的：塔螺用小錐螺的圖，「貝類化石」用泥蚶，角錐翼足螺用象牙貝，白鯊類和巨齒鯊用真鯊牙。
- 同一層同一大類的化石只露出其中一種的樣子，這是玩法（敲開才知道）。
