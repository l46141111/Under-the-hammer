# 寶石公園的提示詞

Nano Banana 3，同一個對話依序送：https://gemini.google.com/app/81cb3584a65a822d 。第一批（park、things、bed）和拍賣會在同一個對話，畫面說明見 `src/art/61`。
第二批照 Wei 2026/12/31 給的三個設施做：SAGASO（沙漠、川、遺跡、暗闇的戶外區約 500 坪，寶石會發光的洞窟，武田小判換景品）、Stone Hunter 伊勢志摩（黑暗的礦坑、流水區）、博石館（特別的鑰匙換獎）。

4 到 7（整張背景）第三版起不用了：Wei 說「圖不要很AI要分層 要好幾個物件 前中後景」，現在用第三批一件一件的物件，在 `src/art/61` 照遠近排。

## 4 園區地圖 map（4:3）
Same pixel art style as the previous pictures in this chat. The whole picture is drawn on a grid only 200 pixel blocks wide and 150 tall. A gem digging park seen from high above at a steep angle, like a strategy game map, divided by light gravel paths that form a plus sign into FOUR equal digging zones, one in each quarter, each clearly different and filling its quarter: top left: a shallow clear stream over pale sand with mossy boulders; top right: a desert zone of golden rippled sand dunes with two cactus plants and red sandstone rocks; bottom left: ruins of an old Japanese castle, square stone paving slabs, a broken stone wall and scattered grey roof tiles; bottom right: a dark rocky cave hill with one big black cave mouth and small glowing blue and violet crystals around it. In the exact centre where the paths meet: a small round gravel plaza, completely empty. Autumn trees only along the outer edge. No people, no buildings, no signs, no text.

## 5 沙漠 bedDesert（4:3）
Straight top-down view, camera looking exactly down, of a desert digging pit, grid only 200 blocks wide and 150 tall. Top edge (0-20 percent) and bottom edge (82-100 percent): irregular red sandstone rocks, small round cactus plants seen from above and dry grass. Everything between, 20 to 82 percent, is completely plain flat empty warm golden sand of one single even colour, no ripples, no stones, no shadows. No text.

## 6 遺跡 bedRuin（4:3）
Same, top edge and bottom edge: fallen cut granite blocks of an old Japanese castle wall, broken grey roof tiles, moss and ferns. Between: plain flat empty brown earth of one single even colour.

## 7 洞窟 bedCave（4:3）
Same, top edge and bottom edge: dark blue-grey cave rock with stalagmites seen from above and a few small violet crystals. Between: plain flat empty dark slate-grey gravel floor of one single even colour.

## 8 轉珠機 garapon（4:3，部件表）
Grid only 192 blocks wide and 144 tall. FOUR items seen exactly from the front, flat, no perspective: (1) the drum of a Japanese lottery machine (garapon): a regular OCTAGON of pale maple plywood, about 70 blocks wide and 70 tall, flat side at the bottom, thin darker edge band, one small screw near every corner, a round steel axle plate in the exact centre, completely blank, no handle; (2) its stand: a low wide pale wooden base, about 96 wide and 12 tall, with one grey steel bracket rising from the middle, about 40 tall; (3) a long shallow oval brass tray, about 44 wide and 8 tall; (4) a crank: a short steel arm with a round cream wooden knob, about 26 wide and 12 tall.

## 9 小東西 bits（4:3，部件表）
Grid only 192 blocks wide and 144 tall. EIGHT items, two rows of four. Row 1, four different square stone paving slabs seen exactly from above, each about 34 wide and 34 tall: (1) plain grey granite; (2) granite with moss in the corner; (3) brown sandstone; (4) grey granite with a chipped corner. Row 2: (5) an oval old Japanese gold koban coin standing upright, hammered surface, completely blank; (6) a handheld metal detector, round search coil at the bottom, long shaft; (7) a small cloth pouch tied with a cord, a few rough stones showing at the top; (8) an old brass miner's lamp.

# 第三批（2026/12/31，部件表，都是 4:3、洋紅底）

共同的開頭：Hand made indie pixel art style: big chunky pixels, 3 or 4 tones per material, large calm areas, no speckle noise, no gradients, no text, no people. SPRITE SHEET on a completely flat pure magenta #FF00FF background: no floor, no cast shadows, no glow. Wide empty magenta space between items, nothing touching, nothing cropped. The grid is only 160 blocks wide and 120 tall.

- **zones**（192×144）：four attractions, each about 80 wide and 52 tall, front view: mossy rock ledge with a small waterfall and a round pool edged with boulders；red sandstone arch on a golden dune with one tall cactus；ruined gate of an old Japanese castle, sloping granite walls, broken grey tile roof on two wooden posts, three stone steps；dark grey rock mound with a cave mouth held by a wooden mine frame, hanging brass lantern, a few violet crystals.
- **trees**：Mount Fuji far away with a snow cap；low rolling forest hills；Japanese cedar；pine with a bent trunk；red maple；orange maple；azalea bush；low hedge with small white flowers.
- **props**：mossy boulder；two flat river stones；reeds with cattails／layered red sandstone；three barrel cactuses, one with a yellow flower；dry grass tuft／rope fence；rack with three hand shovels；crate with two buckets.
- **ruins**：low castle wall broken at the right end；stone lantern；fallen roof tiles／granite block with a fern；broken wooden pillar；three stalagmites／violet crystals；mine prop frame with a lit lantern；low dark rock.
- **stall**（192×144）：wooden shelf unit；red and white awning；red paper lantern, no writing；dark blue velvet cushion with gold tassels；open specimen box with SIX equal compartments lined with cotton；wooden stool.
- **strips**：four wide strips: grassy terrace with a stone retaining wall；far mesas behind golden dunes；dark bamboo grove；cave ceiling with stalactites.
- **minerals**（128×96，每件最多 30 格）：特徵照下表寫進提示詞，畫完逐項對過。

| 標本 | 要畫對的特徵 | 來源 |
| --- | --- | --- |
| 粉晶 | 一整塊、沒有晶面；粉紅色來自極細的矽酸鹽礦物纖維 | [GIA](https://www.gia.edu/gia-website/rose-quartz-description) |
| 紅瑪瑙 | 火山岩氣孔裡的玉髓、一圈圈條紋、中間小石英；紅色來自氧化鐵 | [Wikipedia](https://en.wikipedia.org/wiki/Agate) |
| 東菱石 | 塊狀的石英，裡面有會閃的綠色雲母片 | [geology.com](https://geology.com/gemstones/aventurine) |
| 海藍寶石 | 六角柱、頂端平的；和祖母綠同樣是綠柱石 | [geology.com](https://geology.com/gemstones/aquamarine/) |
| 螢石 | 立方體；很多會有螢光，fluorescence 就是照它取名 | [geology.com](https://geology.com/minerals/fluorite.shtml) |
| 鑽石 | 原石常是八面體；硬度 10；在地底一兩百公里形成，由金伯利岩帶上來 | [柏克萊大學講義](https://nature.berkeley.edu/classes/eps2/wisc/Lect6.html) |

# 第四批（2026/12/31，Wei 退回第三版的畫面之後）

同一個對話：https://gemini.google.com/app/cb232de3a9ca8c47 ，提示詞都在裡面。原圖備份在專案檔案 `scenes-raw/gempark/`。

做法（第三版失敗的原因是地面用程式塗、素材太少）：

1. 先看真實照片（SAGASO、那須 Treasure Stone Park、富士河口湖），寫一段完整的場景描述，畫一整張參考圖（`mapRef`、`rivRef`）。要寫每樣東西為什麼在那裡，也要寫不要什麼：no symmetry, no evenly spaced trees, no glowing crystals, no perfect shapes。
2. 請它把同一張圖拆成層，鏡頭完全不變：`mapGround`（站著的東西都拿掉，地面補畫）、`mapFar`、`mapForest`、`mapBuild`；河川是 `rivBed`、`rivBank2`、`rivWater`。
3. 再畫單件：`sTrees`、`sTrees2` 各 12 種樹，`sPlants` 20 種草木石頭，`sFacil` 16 種設施，`sThings2` 20 種小東西，`sPeople` 12 種遊客，`sRiver` 18 種水裡和岸邊的東西。
4. 用 `layout/maplist.py` 排：大小用公尺算，越遠越小（`pm`）；一叢一叢放，留空地；每種東西盡量只用一次。

踩過的坑：說「把鏡頭轉平」它會照舊圖畫，要寫 NEW PICTURE, do not reuse the composition。原圖一格是 4 點，縮小時先還原成 288×216 再縮，才不會糊。沒去乾淨的洋紅會讓乾草變粉紅，`mapmock.py` 有壓掉。

## 擺放的規矩（2027/01/02 Wei 在圖上圈的；她說「整體來說畫風很不錯特別是背景」）

- 路面只有人，東西、花、攤子都放在草地上；`maplist.py` 排完會自己檢查，印出「在路上」的（遺跡的石頭地會誤報）。
- 攤子、架子、椅子要朝向用它的人：架子側著、面對沙坑；攤子開口對著路。
- 建築門口要有路，小溪要有來處（`ground.py` 接進樹林）。
- 說不出用途的不放：竹籬笆、柴堆、野餐布、散落的桶子都拿掉了；河川只留兩顆石頭、芒草、桶子和鏟子。
- 樹要密，但前後兩棵不能互相遮頭；同一棵最多用三次，楓樹換色（`dye`：紅、洋紅、橘、黃）。
- 鏟子架沒有重新請 Gemini 畫，是 `rackside.py` 把原本那張轉成側面。
