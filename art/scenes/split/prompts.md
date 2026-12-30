# 剖開岩塊舞台的提示詞

2026/12/26，Nano Banana 3。開頭接 `../studio/prompts.md` 的「共同畫風」，部件表再接「部件表共用的規則」。
貝殼層、骨頭層的岩石只畫素的砂岩，表面的貝殼和骨頭照原本的畫法疊上去。岩塊的裂縫由程式畫。

## 1 牆（舞台背景）

Generate one image, aspect ratio 3:2: the back wall of a small geologist's preparation workshop in an old house at night, as a dim background plate for a stage: dark teal-grey plaster with worn patches and a lower part of dark wooden boards, one horizontal wooden batten. Low contrast, darker towards the edges, slightly lighter warm area in the centre as if lit by a lamp above. Completely empty: no lamp, no tools, no shelf, no table, no window.

## 2 工作間的東西

Nine items in three rows. Row 1: (1) a very long low heavy workbench top seen exactly from the front, only the thick front edge and a thin strip of the top surface, scarred oak with chisel marks, dents, iron bolts and an iron corner plate, seven times wider than tall; (2) a geologist's hammer lying perfectly horizontal, handle to the right with worn leather grip, steel head on the left with a square face pointing up and a pointed pick pointing down. Row 2: (3) a wooden tool rack to hang on a wall with five different chisels, two brushes and a pair of pliers in it; (4) a wall shelf with small cardboard specimen trays, glass jars with coloured powder and a coil of wire; (5) an industrial metal wall lamp on a jointed arm, reaching down; (6) a cast iron bench vise. Row 3: (7) a flat, sagging canvas sandbag, four times wider than tall, on which a rock can rest; (8) safety goggles beside a dust brush; (9) an enamel tray with small stone chips.

## 3 岩塊一

Six rough natural rock samples, each big and completely different in shape, seen from the side, resting on a flat base, with believable faces, broken edges and weathering, no cracks through them, no crystals growing out: Row 1: (1) coarse yellow-brown sandstone, blocky, visible grains, faint cross-bedding; (2) smooth dark blue-grey mudstone, rounded breakage with shell-like curved chips; (3) lump of reddish-brown clay soil with rootlets and crumbs. Row 2: (4) a rounded river cobble of grey-green quartzite, smooth with a pale vein; (5) white coarse-grained marble block with sparkling cleavage faces and grey streaks; (6) volcanic breccia, angular dark fragments of different sizes set in a paler tan matrix.

## 4 岩塊二

Five rough natural rock samples, each big and completely different in shape, seen from the side, resting on a flat base, no cracks through them: Row 1: (1) flat slab of dark grey shale, twice as wide as tall, many thin horizontal layers with stepped broken edges; (2) flat slab of pale cream platy limestone, twice as wide as tall, a few thick even beds; (3) flat slab of silvery green mica schist, twice as wide as tall, wavy shiny foliation. Row 2: (4) heavy black manganese ore lump, bumpy rounded surface with dull metallic sheen; (5) grey host rock block crossed by a diagonal white quartz vein with small green and blue copper mineral stains.

## 5 包裹和舊紙箱

Three items in one row: (1) a small bulky parcel wrapped in old yellowed newspaper with unreadable grey line patterns instead of letters, creased and torn at the corners, tied with rough brown string in a cross with a bow, wider than tall; (2) an old battered cardboard carton, closed, sealed with yellowed peeling tape down the middle, water stains, crushed corner, wider than tall; (3) a heap of torn newspaper and packing straw, low and wide.

## 進度（2026/12/27 凌晨）

- 已生：`wall`；岩塊 `rocks-coarse1`、`rocks-coarse`（https://gemini.google.com/app/9581d8c6517f4b97）。造型和岩性都對，但每塊只有約 45 個像素寬，放進遊戲比旁邊的東西粗一倍，要重生。
- 岩塊重生：一張 4 塊，寫明「each rock is drawn about 90 pixels wide and 62 pixels tall, small pixel blocks」，石板寫 92×44。旁邊不要有掉落的碎屑。
- 還沒生：第 2 段工作間的東西（送出後遇到額度用完）、第 5 段包裹和舊紙箱。

2026/12/27 更新：剖開的演出由動畫那一串整段重寫（`src/art/54-剖開演出.js`，畫布 96×72，1 像素＝1 格）。粗顆粒的岩塊反而合用，不用重生。這裡只出背景牆、工作台和岩石外皮。`spwall-96x72.png` 是牆的試作，桌面上緣在 y=60。

## 舞台背景（2026/12/30，Wei 看過第二版說可以）

- 只生一張：工具架、層架、吊燈、老虎鉗、工作台、沙袋（https://gemini.google.com/app/1c25fecacb8f15d3），原圖 `raw/stage-parts.png`，備份在專案檔案 `scenes-raw/split/`。提示詞照第 2 段，寫「grid only 144 blocks wide and 108 tall」，每件寫明幾塊寬、幾塊高。
- 沙袋生出來是斜的，沒有用，改由 `stage.py` 照左右對稱畫。
- Wei 看過第一版說：「背景原本的好 後面加太多不必要的素材了 桌上左邊那個也不需要 燈跟桌子新版的好」。所以牆用原本那張（`wall.png`），工具架、層架、老虎鉗都不用，只留新的燈和木桌；沙袋 Wei 沒提到，先沿用新版。
- 整張由 `stage.py` 排成 112×106，寫進 `src/assets/54a` 的 `wall`。改了再跑 `node tools/build.mjs`。
