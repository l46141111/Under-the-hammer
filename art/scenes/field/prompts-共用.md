# 共用的提示詞

2026/12/28 寫好，12/29 已生圖、接進遊戲（後製設定在各產地的 `recipe.json`），等 Wei 看。雲、背包、鎚子用大溪畫好的，不重畫。

## 每個對話開頭先貼這段

Generate one image, aspect ratio 4:3. High-end 2D pixel art for a mobile geology game, in the quality of a premium modern pixel art indie game. Strict chunky pixel grid, as if drawn at 288x216 pixels and enlarged exactly four times with nearest neighbour: every pixel block the same size, crisp edges, no blur, no anti-aliasing, no smooth gradients. Limited palette, about 48 colours, colour ramps shifting hue (cool blue-green shadows, warm sunlight from the upper left), outlines one pixel wide in a darker tone of the same hue, never pure black. Big readable shapes first, small details only where the light hits. SPRITE SHEET on a completely flat pure magenta #FF00FF background: every numbered item is separate, generous magenta around each, nothing touching or cropped, no cast shadows. Wide strips are nearly the full width of the picture; their left and right halves must be different. Natural and irregular, nothing repeated or mirrored. No people, no animals unless listed, no fossils, no shells, no bones, no text. The items, from top to bottom and left to right:

第 1 張（遠景和中景）照抄。第 2 張（地面和近景）和岩面的像素比較細，把 288x216、four times 改成 384x288、three times。縮小時再照部件表的「像素」欄分三層。

物件多的那一張（每個產地的第 2 張）分成幾列：寬的地面一列，大東西一列，小東西和草一列。放不下就分成兩張，不要縮小。

## 岩面，一張四條，共 9 張（raw 放 `rocks/`）

共用開頭後面接：Four separate wide rock-face textures stacked with a clear gap between them, each a plain rectangle six times wider than tall. Seen straight on like a geological section, evenly lit, no outline, no perspective, no plants. Clearly different from each other, details spread out, nothing repeats. No round balls, no crystals.

「貝殼、骨頭、海膽」這些記號由程式畫上去，提示詞裡不要提。同一種岩石有兩排的，名字後面加 2 的是第二張。大溪已有的 sand、sand2、mud、gravel、shell 直接共用。

| 張 | 四條 |
| --- | --- |
| 1 | (1) `shale` 砂頁岩互層：thin alternating dark grey shale and thicker yellow-brown sandstone beds, shale worn back<br>(2) `marble` 大理岩：white and pale grey, wavy darker grey bands, a few hairline cracks<br>(3) `schist` 片岩：grey-green, thin wavy parallel layers, silvery sheen as a few lighter pixels, small white quartz lenses<br>(4) `bonebed` 含骨砂礫：tan coarse sand packed with small rounded pebbles, rusty stains |
| 2 | (1) `mn` 錳質岩塊：black-brown dull sooty crust, a few narrow dark rusty cracks, no pink<br>(2) `mn2` 錳質岩塊，另一張：broken faces, thicker crust peeling, dark grey patches<br>(3) `qvein` 石英脈：milky white quartz vein filling, blocky fractures, thin rusty seams, dark host rock at one corner<br>(4) `qvein2` 石英脈，另一張：several branching white veins cutting brown-grey rock |
| 3 | (1) `volc` 火山角礫岩：dark brown-grey matrix packed with angular lighter and darker rock pieces of very different sizes<br>(2) `volc2` 火山角礫岩，另一張：fewer and larger pieces, one weathered brown zone<br>(3) `cuvein` 含銅熱液脈：grey-green altered volcanic rock, thin white quartz veins edged with dull green copper stains<br>(4) `clay` 紅土：orange-red clay soil with small stones and root holes |
| 4 | (1) `wheeler` Wheeler 頁岩：medium grey, very thin flat layers, flaky broken edges, tan weathering on some layers<br>(2) `wheeler2` 頁岩，另一張：thicker harder layers, two long cracks, fewer flakes<br>(3) `green` Green River 頁岩：pale cream and tan very thin even layers, a few thin dark brown ones<br>(4) `green2` 頁岩，另一張：thicker cream beds, one wavy grey ash layer |
| 5 | (1) `clay2` 紅土，另一張：weathered brown rock blocks breaking up into red clay<br>(2) `silt` 粉砂岩：pale grey-tan soft siltstone, almost no layers, crumbly, a few pick marks<br>(3) `silt2` 粉砂岩，另一張：faint gentle bedding, one flat concretion flush with the rock<br>(4) `sthbone` 骨層：brownish tan silt, coarser and darker than siltstone, small dark grains |
| 6 | (1) `prairie` 草原表土：grey-brown soil, fine dry roots at the top, small rusty ironstone chips<br>(2) `hcsand` 河道砂岩：pale tan sandstone with slanting cross-beds<br>(3) `hcmud` 泥岩：grey-brown mudstone, popcorn-like crumbly weathered surface, a thin dark coaly line<br>(4) `hcbone` 含骨砂岩：tan-brown sandstone with flat mud chips and rusty stains |
| 7 | (1) `hcbone2` 含骨砂岩，另一張：darker lens of pebbles through the middle<br>(2) `sthbone2` 骨層，另一張：densest band of dark grains in the lower half<br>(3) `shingle` 海灘礫石：smooth round flattened grey pebbles, a few brown<br>(4) `mudflow` 泥流：dark grey wet mud with lumps and streaks bent by flowing |
| 8 | (1) `bvmarl` Black Ven 泥灰岩：dark blue-grey, thin papery layers, crumbling edges<br>(2) `bvmarl2` 泥灰岩，另一張：one pale grey limestone band through dark mudstone<br>(3) `belmarl` 箭石泥灰岩：alternating pale grey and medium grey soft beds<br>(4) `plscree` 碎石板：loose flat angular cream limestone plates of all sizes |
| 9 | (1) `platten` 板狀石灰岩：cream-yellow, very thin even plates like book pages<br>(2) `platten2` 板狀石灰岩，另一張：plates with softer grey layers between, some broken back<br>(3) `plthick` 較厚的石板：thick cream beds with flat smooth surfaces, a few long joints<br>(4) `plthick2` 較厚的石板，另一張：one bed split open, stepped broken edge |
