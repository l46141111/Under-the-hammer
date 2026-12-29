# 恆春四溝層的螺和貝：特徵、來源、提示詞

Wei 2026/12/29：「你有辦法找到原圖 然後請gemini畫嗎 另外幾乎都是螺 這裡應該不只螺 然後再放進一個海螺 會有骨刺的那種」

- 八種都在《台灣貝類化石誌》或四溝層的論文裡有紀錄（來源表在 `src/data/恆春四溝層-來源.md`）。
- 書裡的圖版沒有上網，所以特徵是看同一種的標本照片寫的（Google 圖片，2026/12/29 看的：Conchology、WoRMS、GBIF、Wikipedia、Femorale）。照片只拿來看特徵，沒有上傳給 Gemini，也沒有放進 repo。
- Gemini 實際畫出來約 40 格，用 `tools/art/shells.py` 還原，輸出 48、32、16 三種大小。對話：https://gemini.google.com/app/b772810e15575eb3 。原圖備份在專案檔案的 `scenes-raw/fossils-hengchun/`。

| 代號 | 一定要看得到 |
| --- | --- |
| turfil 小錐螺 | 非常細長、十圈左右圓鼓的螺層、縫合線深、有細螺肋、殼口小而圓；殼上一個玉螺鑽的小圓孔 |
| bonnet 日本鬘螺 | 圓鼓的體層、短而尖的螺塔、一排排方形的淡褐色斑、厚而外翻的外唇、唇內有齒 |
| morum 麥氏楊桃螺 | 倒卵形、低螺塔、螺肋和縱肋交叉成格子；殼口那面有一大片光滑的白色滑層，外唇厚、內側有齒。**沒有長刺** |
| murexl 長刺骨螺 | 圓鼓的小螺體、很長很直的水管溝（占全長一半以上）、螺體上幾根長刺、水管溝兩側一排長刺 |
| tusk 大象牙貝 | 微彎的長管，一頭粗一頭細，兩頭都開口，表面有細縱肋和淡淡的橫色帶 |
| pinna 雙色江珧蛤 | 很長的三角扇形，殼頂尖、另一頭寬而圓，薄，中央有一條稜，弧形生長紋 |
| pecten 白碟海扇蛤 | 扇形、約十二條寬而平的放射肋、殼頂兩側有大小一樣的耳、上緣直 |
| tegil 泥蚶 | 厚而鼓的殼、約二十條粗放射肋、肋上有一顆顆突起、殼頂往內捲、鉸合線直 |

## 1 螺

Generate one image, aspect ratio 4:3: a SPRITE SHEET of four fossil seashells on a completely flat pure magenta #FF00FF background, for cutting out as sprites. High-end 2D pixel art in the quality of a premium modern pixel art indie game about a geology museum. CHUNKY LOW RESOLUTION: every object is drawn on its own strict 32x32 pixel grid and enlarged with nearest neighbour: very big square pixel blocks, all the same size, crisp edges, no blur, no anti-aliasing, no gradients, no dithering, about 16 colours each. Every object at most 30 pixel blocks wide and 30 pixel blocks tall. 1-pixel dark outline in a darker shade of the same hue (never pure black), light from the upper left. Layout: 2 columns x 2 rows, wide empty magenta space, nothing touching or cropped, no cast shadows, no glow, no text, no frames. These are real Pleistocene fossil shells studied by a geologist: anatomical accuracy matters more than decoration. Chalky, slightly weathered cream, tan and pale brown shell, a little grey silt in the hollows; no living animal. (1) Turritella cingulifera: a VERY slender tall spire tilted diagonally, tip at the upper left, about ten rounded convex whorls that grow slowly, deep narrow sutures, one or two fine spiral threads on each whorl, small round aperture at the lower right end, one tiny round drill hole on a middle whorl. (2) Semicassis bisulcata (Japanese bonnet shell), aperture side facing us, spire up: big smooth globular body whorl, short pointed conical spire of about four whorls, faint spiral grooves, regular rows of small squarish faded tan spots, long half-moon aperture on the right side, thick white outer lip rolled outwards with small teeth on its inner edge. (3) Morum macandrewi, aperture side facing us, spire up: shell shaped like an upside-down egg, broad near the top and narrowing to the base, low blunt conical spire with small knobs on the shoulder, left part covered by a coarse grid of crossing ribs mottled brown and cream, the middle covered by a large smooth white shield of callus, long narrow aperture to the right of it, thick white outer lip with a row of teeth. No long spines. (4) Murex tribulus (caltrop murex), aperture side facing us, spire up: small rounded body with a short pointed spire and a round aperture, then a very long thin straight siphonal canal going straight down that makes up more than half of the total length; long sharp slender spines radiating from the body on both sides, and a comb-like row of evenly spaced long spines on both sides of the canal, clearly separated by magenta gaps.

## 2 貝和象牙貝（同一個對話接著送）

Exactly the same style, pixel size, lighting, magenta background and layout rules: a new sprite sheet of four fossil shells, 2 columns x 2 rows, every object at most 30 pixel blocks wide and 30 pixel blocks tall. (1) Pictodentalium vernedei (giant tusk shell): one long gently curved hollow tube like an elephant tusk, lying diagonally, narrow open end at the lower left, wide round open end at the upper right showing the dark hollow inside, fine lengthwise ribs, a few faint pale-brown cross bands. (2) Pinna bicolor (pen shell): one valve seen from outside, a very long narrow triangular fan, sharp pointed tip at the bottom, wide rounded slightly chipped edge at the top, thin, one lengthwise ridge down the middle, fine curved growth lines, dark olive-brown and grey-brown with worn cream patches. (3) Pecten albicans (scallop): one valve seen from outside, broad fan shape, about twelve wide flat-topped radiating ribs with narrow grooves between, scalloped lower edge, straight hinge line at the top with two equal small triangular ears, cream with faded reddish-brown bands. (4) Tegillarca granosa (blood cockle): one very thick, strongly inflated valve seen from outside, about eighteen strong radiating ribs carrying rows of small square beads, high beak curled inwards at the top, straight hinge line, wider than tall, chalky cream and tan.

## 3 長刺骨螺重畫（第一張的刺太短）

同一個對話：只畫一件，46 格高，刺要細長，螺體每邊三根，水管溝左右各七根。實際畫出來 84 格高，縮小時螺體照縮、刺和水管溝用線重畫。

## 對照真標本（2026/12/30）

Wei：「我覺得圖看起來不錯 你只要確定細節是符合現實就好了」。這次對的是照片，不是文字。照片從 GBIF 看，沒有放進 repo。NMR 是鹿特丹自然史博物館（Natural History Museum Rotterdam）。現生標本的照片；四溝層那幾件本身的照片沒找到。

| 代號 | 標本 | 本來哪裡不對 | 現在 |
| --- | --- | --- | --- |
| turfil | NMR 71132、43619 | 沒有 | 不變。寬是長的四分之一，縫合線斜、殼口在右下 |
| bonnet | NMR 13287（japonica 型）、60586、13288 | 外唇的齒看不清楚 | 齒加深 |
| morum | NMR 82889（台灣） | 白色滑層太小，齒不清楚 | 滑層蓋到殼的左下緣，齒加深 |
| murexl | [NMR 58499](https://www.gbif.org/occurrence/2570132395) | 螺體太大，刺一路長到管子底 | 水管溝占六成以上，下面三分之一沒有刺；刺的位置和長短照標本量，太近的兩根併成一根 |
| tusk | NMR 51007、75954 | 太粗、太彎 | 長約是粗端的十倍，只有一點點彎 |
| pinna | NMR 3211、UF 585225 | 太寬短、左右對稱 | 長是寬的兩倍多，一邊幾乎直、一邊鼓出，寬的那頭斜截；顏色偏褐 |
| pecten | NMR 92576（右殼） | 沒有 | 不變。約 12 條寬肋、兩耳一樣大、上緣直 |
| tegil | [NMR 45636](https://www.gbif.org/occurrence/2570119774)、UF 296899 | 殼頂太尖，看不到鉸合線的肩角 | 殼頂寬圓，兩旁露出直的鉸合線；約 19 條肋，有突起 |

Wei 看過第二版：murexl、pinna、tegil 退回（「重畫 或是用上一版然後修細節」），其他 5 種通過。第三版這三種回到 Gemini 的圖再修：murexl 螺體縮小、水管溝拉長、刺照 NMR 58499 的位置；pinna 照 UF 585225 改成長約寬的兩倍，顏色和花紋不動；tegil 只把殼頂改寬圓、露出直的鉸合線。tusk 是照標本量的輪廓用程式畫的（`tools/art/shells.py`）。

## 骨螺第四版（2026/12/30）

Wei：「骨螺的刺可能要重畫」，附三張照片。照片上沒有寫種名，下面是照外形跟鹿特丹自然史博物館（NMR）的標本比對的推測：

| 照片 | 最像 | 看哪裡 |
| --- | --- | --- |
| 白色、長刺彎彎的（螺宅，IMG_4243） | 長刺骨螺 *M. tribulus* 這一型 | 主刺很長、根部粗、往上彎，長短交錯；管子上的刺一根一根分開 |
| 褐色細線繞滿全身（IMG_4244） | 女巫骨螺 *M. troscheli*（NMR 53737） | 整顆有褐色細線，刺很多很長 |
| 螺塔高、刺短（螺宅，IMG_4242） | 寶島骨螺 *M. trapa*（NMR 53738） | 刺短而粗，管子上的刺很少 |

- `murexl` 長刺骨螺照第一張逐點量，文字特徵對照 [Ponder & Vokes 1988](https://journals.australian.museum/media/Uploads/Journals/17683/96_complete.pdf)。
- `murex` 骨螺 *M. aduncospinosus* 原本是程式畫的，刺太直、管子太短；照 NMR 53742（印度）重畫：刺短、像鉤子，管子上半有刺、下半是光的。
- 兩種的螺體都用同一張 Gemini 圖，照各自標本的比例縮；刺的座標在 `tools/art/shells.py` 的 `MUREX`。
