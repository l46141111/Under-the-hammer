# 國外的展和店：提示詞

2026/12/26 用 Nano Banana 3 生的，一個場景一個對話，完整的提示詞都在對話裡：

| 場景 | 資料夾 | Gemini 對話 |
| --- | --- | --- |
| 慕尼黑礦物展 | `munich/` | https://gemini.google.com/app/a092960512c6da6d |
| Tucson 礦物展 | `tucson/` | https://gemini.google.com/app/4cd31221e672f19b |
| 德國 Eichstätt 的店 | `store-de/` | https://gemini.google.com/app/48703cd322f69127 |
| 美國的店 | `store-us/` | https://gemini.google.com/app/efbbaee95ccf8878 |
| 英國 Lyme Regis 的店 | `store-uk/` | https://gemini.google.com/app/8f7b30bc5ef67d5f |
| 摩洛哥 Erfoud 的店 | `store-ma/` | https://gemini.google.com/app/fc9d7b8cb1efbead |

三種圖的寫法跟 `hall/prompts.md` 一樣，差別只有主題。重生時記得：

- **完整場景**：`16:9`、`440x248 pixels`，五層各寫一句。結尾固定寫 No people, no animals, no fossils, no bones, no shells, no text。
- **部件表**：每件寫「幾寬比幾高」，例如 display cabinet, 9 wide by 10 tall；櫃子寫 completely EMPTY，標本由遊戲擺。還要寫 seen exactly from the front，不然會變成斜的。
- **空場地**：從上到下寫每一層佔高度的百分之幾。Gemini 不會照得很準，差的在 `src/art/48f` 的 `rows` 切。
- Gemini 忙的時候會回「encountered an error」或說這一輪的次數用完，等一下再送一次就好。

後製：六個場景各自 `python tools/art/sheet.py art/scenes/<場景>/recipe.json`，再一起打包：

```
python tools/art/pack.py src/assets/48e-國外展店圖.js ART_ABROAD munich tucson store-us store-uk store-de store-ma
```

## 第二版（2026/12/26 晚上，Wei 退回慕尼黑之後）

第一版的攤位是同一個造型換顏色，背景用鏡射接。第二版：每個物件各畫各的，一個場景裡同類的東西每件造型都不同，背景一張到底不鏡射。

**拿原尺寸的圖**：不要用大圖檢視（只有 697 寬）。在對話頁跑 JS，把最後一張圖用原尺寸（1152×864、1493×640）固定在畫面左上角，分塊 `zoom` 截圖再拼回來。打下一則之前要先移掉 `#zz`。

```js
window.shw=(x,y)=>{let d=document.getElementById('zz');if(d)d.remove();const a=[...document.querySelectorAll('img')].filter(i=>i.naturalWidth>1000&&i.src.startsWith('blob')).pop();d=a.cloneNode();d.id='zz';d.removeAttribute('class');d.style.cssText=`position:fixed;left:${-x}px;top:${-y}px;width:${a.naturalWidth}px;height:${a.naturalHeight}px;max-width:none;max-height:none;z-index:2147483647`;document.documentElement.appendChild(d);return [a.naturalWidth,a.naturalHeight]+''};
```

### 共用開頭（部件表）

> Generate one image, aspect ratio 4:3. High-end 2D pixel art SPRITE SHEET for a premium pixel art museum game. Strict pixel grid, every pixel block the same size, crisp edges, no blur, no anti-aliasing, 1 pixel dark outline in the same hue, colour ramps with cool shadows and warm light from above. On a completely flat pure magenta #FF00FF background, for cutting out. Flat front view, no perspective, no floor, no cast shadows, no glow on the magenta, no text, no letters, no people, no fossils, no bones. Wide empty magenta gaps between items, nothing touching, nothing cropped.

### 慕尼黑

- `hall`（已生）：21:9 展館，左邊玻璃大門、中間二樓走道、右邊鐵捲門和貨車。
- `walls1`（已生）：四面攤位的牆，阿爾卑斯採晶人、瑪瑙、礦坑古物、寶石切割。
- `counters`（已生）：八張不同的櫃台和桌子。
- `walls2`：FOUR different back walls of mineral dealers' stands, 2 rows of 2, each about as wide as tall, different silhouettes: (1) an importer of rough stones from Brazil: metal pole scaffolding shelves with crates of rough green, blue and dark purple stones of different sizes, a woven colourful blanket hanging over the side, a big potted leaf plant on top; (2) a light oak wall with six completely EMPTY display shelves of different lengths at different heights, two brass picture lamps, a rolled-up paper chart and a magnifying glass on a hook; (3) a geology bookseller: tall crowded bookcase with coloured book spines, rolled maps in a basket, a hanging geological map of the Alps with coloured layers, a rack of rock hammers, a globe on top; (4) a jewellery and bead stand: striped cream and burgundy scalloped awning, strings of coloured stone beads in uneven lengths, a pegboard with pendants, an oval mirror, a string of small warm light bulbs.
- `aisle`：TWELVE different objects that stand in the aisles, 3 rows of 4: (1) a man-high dark purple amethyst cathedral geode on a black steel stand; (2) a squat wide pale citrine geode on a wooden block; (3) a tall slim glass display tower with four lit shelves holding different coloured crystals; (4) a big clear quartz crystal group on a round velvet plinth under a glass dome; (5) a gem washing trough for children: wooden water sluice with sieves and wet pebbles; (6) a small pretzel and coffee cart with a blue and white diamond pattern canopy, hanging pretzels and a coffee urn; (7) a hand truck loaded with taped cardboard boxes and a wooden crate; (8) an information column with a hall map in coloured blocks and a leaflet rack; (9) an olive tree in a terracotta pot; (10) a wooden bench with a forgotten rucksack and a scarf; (11) two brass posts with a sagging dark red rope; (12) a polished brown and cream agate slab on an iron easel.
- `small`：SIXTEEN different small things that stand on mineral dealers' tables, 4 rows of 4: (1) smoky quartz cluster on a wooden block; (2) green fluorite cubes; (3) golden pyrite cubes on white rock; (4) dark green tourmaline crystals standing in white quartz; (5) banded green malachite slab on a stand; (6) deep blue azurite ball; (7) red-orange vanadinite crystals on brown rock; (8) a row of five small stone eggs in holders; (9) tall clear quartz point on a brass foot; (10) yellow sulphur crystals on grey rock; (11) a binocular microscope; (12) a brass balance scale with a tray of loose gems; (13) a black desk lamp bent to the left with a warm bulb; (14) a wooden box with a grid of small coloured stones; (15) a cash box with a card reader and a small notepad; (16) a coffee mug next to a stack of leaflets.

### Tucson

- `lot`（21:9，左中右都不一樣）：0-55%: pale morning desert sky with thin clouds; jagged Santa Catalina mountains in two hazy layers, uneven heights; middle distance: left a low adobe motel with a balcony and an EMPTY blank sign, centre a line of parked pickup trucks, camper vans and far small white tents, right saguaro cacti, a palo verde tree, power poles and a water tower. 55-100%: sun-bleached asphalt parking lot with cracks, oil stains, faded parking lines, a drain cover, patches of sand.
- `tents`：FOUR different stalls, 2 rows of 2: (1) white pop-up canopy with one side wall rolled up and wire shelves; (2) old turquoise camper van with its side window opened as a shop, awning and folding step; (3) pickup truck seen from the side with open crates of rough rock on the flatbed and a patched parasol; (4) large beige canvas tent with wooden poles, hanging woven rugs and tin lanterns.
- `tables`：EIGHT different tables, 4 rows of 2: folding table with coarse cloth; a door laid on sawhorses; a table of stacked wooden crates; a steel tool trolley; a blanket on the ground with low boxes; a weathered outdoor glass case; planks on two oil drums; a plastic folding table with a row of cardboard flats.
- `props`：TWELVE things, 3 rows of 4: a tall amethyst geode; a wide split geode pair; a pallet of rough rock; plastic buckets next to a rock saw; folding chair with a cool box; a blank wooden sign; potted cactus; a basin of rough turquoise; a big native copper piece; a block of black obsidian; a rack of sun hats; a wheelbarrow of rocks.

全部生完（2026/12/27 凌晨）。Tucson 的桌子和擺設合成一張 `things.png`，帳篷是 `stalls.png`，背景是 `lot2.png`。四間店各有 `room2.png`（空房間）和 `cases.png`（四座櫃子＋七件小東西），完整提示詞在上面表格的對話，以及 https://gemini.google.com/app/b0d3732cf22acfe0 、https://gemini.google.com/app/dc3a6d555becebbb 、https://gemini.google.com/app/49fde4da717b834c 。

### 四間店（各兩張）

- `room2`（21:9 空店面）：同一間店左中右不一樣（管線、窗、壁龕、裂痕、樑的間距），地板只有水平的木板或磚，不要斜線。
- `cases`：SIX different pieces of shop furniture, all empty inside，每件的高矮、門數、材質、線板都不同，最後一件是一張長櫃台（約 5:1）。
  - 美國：牧場風木櫃、鐵網門櫃、舊郵局格櫃；英國：漆成藍綠的維多利亞櫃、船木櫃、圓頂玻璃罩桌；德國：農家彩繪櫃、藥局抽屜櫃、石灰岩板架；摩洛哥：雪松雕花櫃、馬賽克壁龕、銅釘箱、鐵花架。

## 第三版：背景改粗像素（2026/12/27 寫好，還沒生）

備用。2026/12/28 用現有的圖後製（`px_soft`、`tile`）已經夠乾淨，先不重生；Wei 覺得哪一張不夠好，再用下面的提示詞重生那一張。

一張圖 21:9，畫成 **420 × 180 個像素塊**，遊戲只取中間 418 × 124 塊。六張都從第 20 塊左右開始往下切，位置在每張提示詞裡用百分比寫好。生完先數一次：一塊大約 3.5 像素寬，比這個細就重生。

### 共用開頭（背景）

> Generate one image, aspect ratio 21:9. Coarse retro 2D pixel art BACKGROUND for a pixel art museum game. The whole picture is drawn as only 420 pixel blocks wide by 180 pixel blocks tall: big, clearly visible square blocks, all exactly the same size, on a strict grid. No finer detail than one block, no blur, no anti-aliasing, no dithering, no gradients. Flat colour clusters: each wall material uses at most 5 colours, the floor at most 7. Every line (window bars, plank gaps, joints) is exactly 1 or 2 blocks thick, and there are few of them. Low contrast, slightly dark, because furniture and people will stand in front. Straight front view, horizontal floor line, no vanishing point to the left or right. Left, middle and right are clearly different, nothing is mirrored or repeated. EMPTY: no furniture, no people, no animals, no fossils, no bones, no shells, no text, no letters, no lamps, no light rays.

### 慕尼黑 `hall`

> A big trade fair hall. 0-17%: dark roof, will be cropped. 17-58%: steel roof trusses drawn as thick simple beams, 3 blocks thick, with a few skylights; below them one long window band; far away and very pale: an upper walkway with a railing and blurred rows of tiny exhibition stands as simple light shapes. Left: a tall glass entrance. Middle: a staircase to the walkway. Right: a roller shutter door, half open. Three plain hanging cloth banners in blue and ochre, no writing. 58-100%: grey-blue carpet tiles, each tile at least 14 blocks wide, with one straight dark red carpet running from left to right between 70% and 77%.

### Tucson `lot`

> A motel parking lot in the desert at early morning. 0-58%: pale blue to cream sky in 4 flat bands with a few thin clouds; two layers of jagged mountains with uneven heights, the far one lilac, the near one dusty orange; a pale middle distance: left a low adobe motel with a balcony, centre small white tents and parked campers as simple shapes, right two saguaro cacti, a palo verde tree and power poles. 58-100%: sun-bleached asphalt in 5 warm greys, few big cracks 1 block thick, faded parking lines 3 blocks thick, one oil stain, one patch of sand.

### 四間店 `room`（共用這一段，再接各店的牆）

> The inside of an old shop, empty. 0-20%: dark ceiling, will be cropped. 20-27%: ceiling beams, 5 blocks thick, uneven spacing. 27-67%: the back wall in three different materials, left, middle and right. In the right third one big window, 60 blocks wide by 32 blocks tall, its lower edge at 50%, with bars 2 blocks thick. The left quarter is plain wall, because a door will be placed there. 67-100%: the floor.

- 美國 `store-us`：Left: worn red-brown brick with some missing plaster. Middle: horizontal barn planks, each 5 blocks tall. Right: cracked cream plaster. A wainscot of vertical planks 14 blocks tall. Window: four panes with pale red desert rocks outside. Floor: wide horizontal wooden planks, each 7 blocks tall.
- 英國 `store-uk`：Left: grey-blue rough stone blocks, each at least 10 blocks wide. Middle: sea-green painted plaster with a small empty arched niche. Right: pale grey plaster. A dark blue panelled wainscot 18 blocks tall, panels 16 blocks wide. Window: one half with large diamond panes, at least 6 blocks each, the other half plain glass with a pale harbour wall and sea outside. Floor: grey-brown horizontal planks, each 7 blocks tall.
- 德國 `store-de`：Left: honey-coloured limestone blocks, each at least 12 blocks wide. Middle: white plaster with dark timber framing 5 blocks thick, uneven diagonals. Right: cream plaster with a wide timber window frame. A plain oak wainscot 16 blocks tall. Window: a row of round bottle-glass panes on top, plain glass below with pale rolling hills outside. Floor: big pale limestone slabs, each at least 30 blocks wide.
- 摩洛哥 `store-ma`：Left: mud brick, bricks 9 by 4 blocks. Middle: ochre plaster with one empty pointed arch niche. Right: dusty rose plaster. A tile wainscot 16 blocks tall in blue and white, made of simple squares of 4 by 4 blocks, no finer pattern. Window: carved wooden lattice with holes of at least 3 by 3 blocks, warm light outside. Floor: terracotta tiles, each at least 24 blocks wide.

### 線條太多、縮小後會碎的大物件

一張 4:3 部件表，用「共用開頭（部件表）」，再加一句：Every item is drawn with the same big square pixel blocks, no finer detail than one block. 每件寫明總共幾塊：

> FOUR items, 2 rows of 2: (1) a metal shelf rack of rough green, blue and purple stones in wooden crates with a red woven blanket hanging over one side and a big leaf plant on top, 46 blocks wide by 50 blocks tall; (2) a crowded geology bookcase, spines 2 blocks wide, with a globe on top and rolled maps in a basket, 46 blocks wide by 50 blocks tall; (3) a small faded pink and beige rug seen from above, one simple diamond in the middle, 30 blocks wide by 22 blocks tall; (4) a black wrought iron shelf with purple, blue and orange raw crystals, each crystal at least 3 blocks wide, 20 blocks wide by 38 blocks tall.

(1) `w_rough`、(2) `w_book`（慕尼黑），(3) 英國的 `rug`，(4) 摩洛哥放礦物的鐵架。攤位、門、櫃子、櫃台縮過來還清楚，不用重生。
