# 圖示的提示詞：礦物、玉石、工具

一張圖 5～8 件，每一件分開描述、造型都不同。先生 1，照 1 的畫風同一個對話接著生 2～7。已生完（2026/12/27）：https://gemini.google.com/app/efd799889cef93a8 。

- 2～5 實際送出時都多加一句：every object at most 30 pixel blocks wide and 30 pixel blocks tall。沒寫的話會畫到 37 格高，縮小會糊。
- 圖會落在整齊的格子上：礦物一格 9 像素，工具和升級 4.5 像素。`tools/art/icons.py` 每格取一個顏色還原，不用縮圖。工具和升級直接用原本的 54 格。
- 原圖備份在專案檔案的 `scenes-raw/icons/`。化石不在這裡，維持原本的畫法。

## 特徵（畫之前查的）

標「推測」的是沒找到直接寫明的來源，照一般礦物知識畫。

| 代號 | 一定要看得到 | 來源 |
| --- | --- | --- |
| rosestone 玫瑰石 | 粉紅薔薇輝石，石中有黑色錳氧化物的紋路，外緣留一段黑色氧化皮 | [花蓮縣教育處的報告](https://student.hlc.edu.tw/hualien/action/file/214/20150909123445592.pdf) |
| garnet 石榴子石 | 暗紅、菱形面的十二面體，嵌在有雲母的片岩裡 | [Almandine](https://galleries.com/minerals/silicate/almandin/almandin.htm)；[瑞穗片岩的石榴子石是鐵鋁—錳鋁](https://etd.lib.ncu.edu.tw/detail/72fec978a5515bd3dc365b6f8804eb48) |
| quartz_tw 石英 | 六角柱、尖頂是六個面、柱面有橫紋；短胖、底部乳白，連著一點母岩（母岩是推測） | [Quartz](https://galleries.com/minerals/silicate/quartz/quartz.htm) |
| ark_quartz 阿肯色石英 | 透明單晶，**兩端都是六面尖頂**（Wei 2026/12/28 指定），六角柱、柱面橫紋 | [USGS：晶面亮、尖端常是透明無色](https://apps.usgs.gov/minerals-information-archives/gemstones/sp14-95/quartz.html)；[蒙哥馬利郡產的雙尖水晶實物](https://arkansasminerals.com/products/dt-quartz-crystal-point-w-quartz-included-montgomery-county-arkansas-ooak)；角度照石英的晶形算 |
| ark_cluster 石英晶簇 | Gemini 那張（`raw/stones2.png`），Wei 2026/12/29 說圖沒有問題，不要重畫 | 同上；底部乳白是推測 |
| bluechal 台灣藍寶 | 半透明的藍色蛋面，邊緣帶一點黃綠 | [花蓮縣教育處的報告](https://student.hlc.edu.tw/hualien/action/file/214/20150909123445592.pdf)；[GIA：都蘭山的藍玉髓](https://www.gia.edu/articles/summer-2015-gemnews-blue-chalcedony-partially-filled-epoxy-resin) |
| chalcedony 玉髓 | 不規則的圓鈍原石，白到灰紫、蠟質半透明，外面裹一層米黃灰綠的粗皮（不是葡萄狀） | 都蘭「包漿白玉髓」原石的照片（2026/12/27 用 Google 圖片看的）；光澤 [Quartz](https://galleries.com/minerals/silicate/quartz/quartz.htm) |
| jade_tw 台灣閃玉 | **原石，不是玉牌**：有稜角的板塊狀，片理明顯，外皮灰白粗糙，新鮮斷口深綠，夾黑色鉻鐵礦斑點和條紋 | 科博館[文章](https://libknowledge.nmns.edu.tw/nmns/upload/lib/000005856/209000c/2.pdf)和「臺灣閃玉之美」的原石照片 |
| wenshi 澎湖文石 | 黃褐色系、一圈一圈的同心圓和「眼」 | [Penghu Wenstone](https://en.wikipedia.org/wiki/Penghu_Wenstone)；褐色底是推測 |
| jadeite 翡翠 | 手鐲，綠色濃淡不均、有白底（照原本的圖） | 遊戲原本的設定；手鐲在市集賣，所以是成品 |
| jade_rough 賭石 | 圓圓的礫石、土黃色砂狀的皮，磨開一個小窗露出綠色 | [Minerals 2022, 12, 797](https://mdpi.com/2075-163X/12/7/797) |
| amber 琥珀 | **有光澤、橘色透明，裡面有一隻小蟲**（Wei 2026/12/28 指定），沒有粗皮。蟲是蚊蚋一類的雙翅目，手畫 | Wei；[GIA](https://www.gia.edu/articles/historical-reading-baltic-amber)。雙翅目最常見是一般知識，沒有另外找來源 |
| amethyst 紫水晶晶洞 | 外面是暗色火山岩，往內一圈玉髓、白色石英，中間是紫色尖晶 | [SciELO：玉髓、細石英、粗石英、紫水晶的順序，外圍有綠鱗石](https://www.scielo.br/j/aabc/a/qrz8dpnD8s6Tc8XqgdYhjYk/?lang=en)；由外往內的方向是推測 |
| ruby 紅寶石 | 切磨好的橢圓刻面，深紅 | 遊戲裡的狀態是切磨後；切工是推測 |
| spinel 尖晶石 | 切磨好的八角形刻面，亮粉紅。跟紅寶石的形狀要分得開 | 顏色 [GIA](https://gia.edu/gems-gemology/spring-2014-pardieu-jedi-spinels-in-mogok)；切工是推測 |
| uv 紫外線燈 | 礦物用的手持式：長條黑色燈身、正面一塊長方形濾光窗透出藍紫光、握把和電線。要跟手電筒分得開 | [Geology.com 的紫外線燈](https://geology.com/articles/fluorescent-minerals/)照片 |
| quake 防震固定座 | 土木的隔震做法（Wei 2026/12/28 指定）：上下鋼板夾兩個積層橡膠隔震墊，中間橫放一支油壓阻尼器，標本放在上層鋼板的木座上 | [橡膠和鋼板一層一層疊；阻尼器像汽車避震器](https://www.sciencelearn.org.nz/resources/1022-base-isolation-and-seismic-dampers)；[展示櫃用的隔震平台是真的有的東西](https://patents.google.com/patent/US6092780)（那一款用的是滑軌） |
| dendrite 樹枝石 | 米黃色石灰岩板，黑褐色分枝從一條裂縫往外長，不重疊 | [Wooster Geologists](https://woostergeologists.scotblogs.wooster.edu/?p=7424) |

## 1 礦物和玉石（一）

Generate one image, aspect ratio 4:3: a SPRITE SHEET of six game inventory icons on a completely flat pure magenta #FF00FF background, for cutting out as sprites. High-end 2D pixel art in the quality of a premium modern pixel art indie game about a geology museum. Every icon is drawn on its own strict 32x32 pixel grid and enlarged with nearest neighbour: big square pixel blocks, all the same size, crisp edges, no blur, no anti-aliasing, no gradients, no dithering, about 16 colours per icon. Strong readable silhouette, 1-pixel dark outline in a darker shade of the same hue (never pure black), light from the upper left, cool blue-green shadows, warm highlights, clear separation between light, middle and dark planes. Layout: 3 columns x 2 rows, wide empty magenta space between icons, nothing touching or cropped, no cast shadows, no glow, no sparkles, no text, no frames. These are real mineral specimens: each has its own irregular natural shape and surface; never reuse a shape.
Row 1: (1) Polished slab of Taiwan rose stone (rhodonite): asymmetrical wedge, rose-pink face in three pink tones crossed by branching black manganese oxide veins, rough black oxidised crust left along the right and bottom edge. (2) One large dark red almandine garnet crystal, rhombic dodecahedron showing diamond-shaped faces, half embedded in a lump of silvery grey-green mica schist with wavy layers. (3) Short stout milky-white quartz crystal, hexagonal prism with a six-sided pointed tip and fine horizontal lines on the prism faces, leaning left, a smaller crystal beside it, growing from a bit of grey-green rock.
Row 2: (4) Taiwan blue chalcedony: tall domed oval cabochon, translucent saturated sky blue, one soft window highlight, thin yellow-green tint on one edge, a faint paler vein. (5) Grey-lilac chalcedony: a natural botryoidal cluster of smooth rounded waxy bumps like grapes, wider than tall. (6) Taiwan nephrite jade from Fengtian: a flat polished rectangular pendant plaque with rounded corners and one small drilled hole at the top, deep green to yellow-green, greasy soft shine, a few tiny black chromite specks.

## 2 礦物和玉石（二）

Exactly the same style, pixel size, lighting, magenta background and layout rules: a new sprite sheet of six icons, 3 columns x 2 rows.
Row 1: (1) One long slender water-clear quartz crystal from Arkansas, tilted diagonally to the upper right, glassy, pale blue-grey inner reflections, six-sided pointed tip, fine horizontal lines on the prism. (2) Quartz crystal cluster: about eight clear pointed crystals of very different lengths and thickness radiating in different directions from an irregular milky-white base. (3) Penghu wenshi: a polished rounded pebble, honey yellow, tan and brown concentric rings forming one large off-centre eye and one small second eye, cream rings between.
Row 2: (4) Jadeite bangle seen at a slight angle so the inner wall shows, uneven colour: vivid green patches fading to pale icy green and white, glassy highlights. (5) Jadeite gambling boulder: heavy rounded river boulder with a sandy yellow-brown weathered skin, small pits and a dark patch, one small flat polished window on the front showing bright green. (6) Baltic amber: an irregular lump, honey orange and transparent in the middle with a few small round bubbles, opaque butter-yellow and brown crust at one side, no insects, nothing inside but bubbles.

## 3 礦物和玉石（三）

Exactly the same style, pixel size, lighting, magenta background and layout rules: a new sprite sheet of five icons, row 1 has three, row 2 has two.
Row 1: (1) Amethyst geode half, taller than wide, open side facing us: rough dark grey-brown basalt outside with a thin green rim, then a thin pale banded chalcedony layer, then white quartz, then many pointed violet crystals of different sizes with a dark hollow in the centre. (2) Faceted oval ruby seen from above, deep blood red, clear table facet and triangular crown facets, each facet a flat colour. (3) Faceted octagonal step-cut spinel seen from above, taller than wide, bright hot pink, long parallel facets, each a flat colour.
Row 2: (4) Thin broken slab of cream-yellow limestone, five-sided with chipped edges, visible slab thickness at the bottom; on its face black-brown fern-like mineral dendrites branch upward from one crack line, fine branches, never overlapping. (5) Old wooden specimen crate, lid pushed slightly aside with straw sticking out, iron corner brackets, rope handle, a blank paper label.

## 4 工具

Exactly the same style, pixel size, lighting, magenta background and layout rules, now field and lab tools: a sprite sheet of seven icons, row 1 has four, row 2 has three.
Row 1: (1) Geologist's rock hammer: polished steel head with a square striking face on the left and a pointed pick on the right, steel shank, blue rubber grip, tilted diagonally. (2) Flat stone chisel, steel blade with bevelled edge at the lower left, wooden handle with black iron ring at the upper right, diagonal. (3) Fossil preparation kit: an open tan canvas tool roll with a brush, a dental pick, a small scalpel and a hand lens in pockets. (4) Handheld ultraviolet lamp: black rectangular lamp with a carrying handle and a long violet glowing tube on its underside, seen from the front.
Row 2: (5) Black metal flashlight with knurled grip, pointing to the upper right, bright warm yellow lens, no light beam. (6) Folded geological map partly opened, coloured strata areas, a fold crease, a blue river line and a small brass compass on its corner. (7) Shallow wooden specimen box divided into compartments, seen from above at an angle, with different small mineral samples in the compartments: pink, green, violet, white.

## 5 升級

Exactly the same style, pixel size, lighting, magenta background and layout rules, now museum and shop upgrades: a sprite sheet of eight icons, 4 columns x 2 rows. No fossils and no bones anywhere.
Row 1: (1) Small walnut and brass museum display case with a glass box, inside a violet crystal on a red velvet stand. (2) Earthquake-proof mount: a steel base plate on four short springs, two padded metal arms holding an upright pale green crystal. (3) Sturdy wooden workbench with a small vise, a drawer half open and a goose-neck lamp. (4) Shop shelf with a red and white striped awning, two shelves with parcels, a jar and a blue mineral.
Row 2: (5) Photo light box: white cube tent with one open side, a pink mineral inside, a small lamp on a stand at the left. (6) Gold medal with a star, hanging from a red and blue ribbon. (7) Low wide exhibition platform, walnut sides, dark green velvet top, empty, brass posts and red rope in front. (8) Head and shoulders of a museum preparator with short dark hair, safety glasses, a white lab coat over a green apron, friendly calm face.

## 6、7 重畫（第一次畫錯的）

第一次的阿肯色石英尖端是平的、玫瑰石的紋路偏咖啡色、地質鎚像拔釘的羊角鎚，所以重畫。

6：two icons side by side, each at most 30 blocks wide and 30 blocks tall. (1) One slender water-clear quartz crystal, tilted diagonally: the lower left end is a rough broken base, the upper right end narrows to ONE SHARP POINT formed by triangular faces; parallel long prism faces with fine short horizontal lines across them; pale icy blue-white. (2) Taiwan rose stone (rhodonite), a polished irregular lump: warm rose pink, bold thick jet-black branching manganese oxide veins that clearly contrast with the pink, rough coal-black crust on the right and lower side. Not a crystal, no facets.

7：A geologist's rock hammer (Estwing type rock pick), NOT a carpenter's hammer and no claw: the head is one straight horizontal bar of polished steel, on the left a short block with a flat SQUARE striking face, on the right a long straight pick tapering evenly to a sharp point; thin flat steel shank, thick blue rubber grip with a few dark grooves; upright, handle straight down.

## 8、9 重畫（Wei 2026/12/27 退的）

退回原因：玉要畫原石，不要畫加工好的成品（市集賣的除外）；玉髓、琥珀不像真的；紫外線燈、防震座不對。

8：Same premium pixel art style, big square pixel blocks, flat pure magenta #FF00FF background, light from the upper left. A new sprite sheet of three NATURAL ROUGH MINERAL SPECIMENS in one row, wide empty space between them, every object at most 30 pixel blocks wide and 30 pixel blocks tall. All three are raw stones as a collector finds them: not polished, not carved, no holes, no jewellery, no crystals, no facets, no bubbles, no insects. (1) Rough Baltic amber: a chunky irregular lump, wider than tall. The left and lower side keep the natural crust: dull, matte, reddish-brown to tan with small pits. The upper right side is freshly broken with two or three curved shell-shaped fracture planes, transparent honey yellow to deep orange-red, darkest in the thick middle and glowing bright yellow along the thin edge. (2) Raw Taiwan nephrite jade: an angular slab-like block of rock, taller on the right, with broken wedge edges and clear parallel streaky layers running diagonally; pale grey-white rough weathered skin on the top and left, fresh broken front face in deep dark green to grey-green with a few black specks and short black streaks, only a soft greasy shine. (3) Raw white chalcedony nodule: a rounded lumpy potato-shaped stone, crusty beige and grey-green weathered skin around it, worn through on the front into two uneven patches of smooth waxy translucent milky white to pale lilac-grey, soft light inside. Not a grape cluster.

9：Same premium pixel art style, same small pixel size as the tools sheet, flat pure magenta #FF00FF background, light from the upper left. A sprite sheet of two objects side by side, wide empty space between them, each at most 50 pixel blocks wide and 50 pixel blocks tall. (1) A handheld ultraviolet mineral lamp for finding fluorescent rocks, NOT a flashlight and NOT a barcode scanner: one long slim straight rectangular black metal housing lying diagonally from lower left to upper right; its front face has one long rectangular dark glass filter window with rounded ends, through which a thin straight tube glows blue-violet, brightest along the tube; ribbed grip section with one small red switch at the lower left end, and a short black power cord curling out of that end. (2) A museum specimen mount that holds a mineral safely in an earthquake: a flat low square black steel base plate with bevelled edge; from it rise four thin bent brass rods that follow the outline of the stone and hook over it like claws, each tip covered with a small pale felt pad; held firmly between them an upright natural smoky quartz crystal with a six-sided pointed tip. No springs, no machine parts, no pedestal.

已生（2026/12/27 07:23）：8 是 `stones4.png`。9 第一次像素太細（一件 100 格），用「同樣構圖、像素塊大一倍、和 8 一樣大」再生一次，就是 `tools2.png`（一格 9 像素）；細的那張留作 `tools2-fine.png`，沒有用。

## 第三版（Wei 2026/12/28）

- 琥珀：Gemini 畫一塊沒有蟲的透明琥珀（`amber.png`，一格 18 像素），蟲用 `tools/art/icon_hand.py` 逐格加上去。送的提示詞重點：hard transparent golden orange fossil resin, irregular nugget, clearly asymmetrical outline, light gathers as a glowing yellow patch at the lower right inside, thicker parts deeper red-orange, two thin resin flow lines, one crisp white reflection with a stepped edge, no crust, no facets, no bubbles, EMPTY inside.
- 防震固定座：Gemini 畫的太大（`quake-ref1.png`、`quake-ref2.png` 只當參考），改在 `icon_hand.py` 手畫。
- 技師改由人物那一串重畫，遊戲裡先用原本的圖。
- 阿肯色石英（2026/12/29）用 Wei 選的 Gemini 那張（`raw/fix1.png` 左半），只把下端的斷口換成跟上端一樣的六面尖頂，由 `tools/art/icon_hand.py` 的 `quartz()` 做。照晶形算出來的那版她不喜歡，不要再用。

## 天氣和介面小圖（2026/12/30）

同一個對話生兩張：`weather.png`（太陽、烈日、白雲、灰雲、雷雲、閃電、颱風、沙塵、溫度計、浪、行事曆、懷錶）和 `weather2.png`（雷雨雲、兩層的豪雨雲、雪雲、被風吹散的雲、毛毛雨的雲、燈泡），一格都是 9 像素。

- 提示詞重點：same big square pixel blocks as the rough mineral specimens sheet；每件最多 24 格；every cloud must have a clearly different silhouette, wide and soft and puffy like cotton, never like a rock；懷錶要 plain empty cream dial, NO hands（指針由遊戲畫）。
- 第一張的雷雲像石頭堆，沒有用，改用第二張的。
- 陰、酷熱、雷雨、颱風、強風：Wei 2026/12/30 圈起來退掉，「圖太AI 不夠連續 不符合現實」「素材前後擺放方式不夠好」。改照真實照片在 `src/art/48p-天氣和介面小圖.js` 一格一格畫：閃電細、有分岔、從雲底出來，浪連成一片、背風面比較陡。
- 颱風用程式畫（48p 的 `typhoonCanvas`）：緊實的圓雲團、小颱風眼、三條粗細不同的雲帶。直接把 [NASA 衛星照片](https://science.nasa.gov/earth/earth-observatory/typhoon-nepartak-88331/)縮成 40 格，Wei 退了：「不好看 很散」。照片只拿來對形狀。
- 酷熱是紅色溫度計加往上的箭頭，跟寒流成對（Wei：「可以直接改成氣溫計」）。
- 陰的太陽用最原本那顆（實心圓、短短的光芒），一圈圈漸層的光球「還不如我們一開始的」。
- 雨、雪、飛沙也在那個檔畫，早上那張天氣大圖才會動。颱風逆時針轉（北半球）。
