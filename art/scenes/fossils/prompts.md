# 化石的提示詞：先列特徵，再畫，畫完逐項核對

Wei 2026/12/28：「你可以去監督 Gemini 畫化石了，一定要仔細符合特徵、細節，先明確的告訴他物種有什麼特徵，畫完的圖也要符合。」（取代之前的「古生物不要用 Gemini」）

- 標「推測」的是沒找到直接寫明的來源，照一般古生物知識畫，她可以挑。沒有標的都有來源。
- 只畫會變成化石的部分：牙齒就是牙齒，不畫活的動物、不上活體的顏色。
- 每件最多 48 格，用 `tools/art/fossil_hand.py` 還原。
- 核對時看還原後的 48×48，不是看 Gemini 的大圖：大圖有、縮小看不到的特徵，算沒有。

## 第一批的特徵

| 代號 | 保存部位和角度 | 一定要看得到 | 來源 |
| --- | --- | --- | --- |
| elrathia 三葉蟲 | 整隻背甲，正上方，頭朝上 | 1 輪廓近卵形，往後變窄。2 縱向三葉：中軸比兩側窄。3 胸節 13 節。4 頰刺短。5 尾甲小，後緣中間有一道寬淺的凹口。6 頭鞍往前變窄（推測：同目的一般特徵） | [Elrathia](https://en.wikipedia.org/wiki/Elrathia)（13 節、輪廓、尾甲凹口）；[Fossilguy](https://www.fossilguy.com/gallery/invert/arthropod/trilobite/elrathia/index.htm)（頰刺短、胸部寬、深色） |
| star_urchin 高雅孔盾海膽 | 整個殼，反口面（有花瓣那面） | 1 圓盤，寬略大於長，邊緣薄。2 五個長卵形透孔，對著五片花瓣的尖端。3 透孔離花瓣近、離邊緣遠，前方一對較短。4 花瓣末端閉合，正前方那片最長、較窄。5 中央頂系有 4 個小孔（32 格畫不下就省略） | [科博館標本 F034464](https://catalog.digitalarchives.tw/item/00/14/34/61.html) |
| crab 顆粒靜蟹 | 剖開的橢圓形結核，露出背甲 | 1 背甲略呈四方形，前後很隆起。2 表面布滿顆粒。3 前側緣有 3 個齒。4 兩隻螯不一樣大，粗壯，收在身體前面（姿勢是推測）。5 外面是橢圓結核 | 這個種的原始描述沒找到，用同屬的：[靜蟹屬](https://crabs-japan.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=33071)、[雙刺靜蟹](https://crabs-japan.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=34122)；顆粒看種名 |
| sharktooth 真鯊牙齒 | 一顆上排牙齒，舌側（看得到牙頸和營養溝那面） | 1 寬三角形，稍微往一邊斜。2 斜的那一邊靠近底部有個淺凹。3 邊緣有鋸齒。4 牙冠和牙根之間一道 V 形牙頸。5 牙根拱起、分兩葉，中間一道淺溝 | [台灣南部早更新世軟骨魚](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9588305/)，照數量最多的 *C. leucas* 畫 |
| deer 四不像鹿角 | 一支角，側面 | 1 主幹離開角座一段距離才分成前後兩支。2 前支再分兩叉。3 後支又長又直，往後伸。4 靠近角座沒有小的眉枝。5 表面有小瘤突 | [數位典藏：四不像鹿](https://catalog.digitalarchives.tw/item/00/6d/d8/e4.html)、[科博館](https://www.nmns.edu.tw/ch/research/specimen/featured/Collection-000293/)、[Tetrapod Zoology](https://www.scientificamerican.com/blog/tetrapod-zoology/the-seemingly-endless-weirdosity-of-the-milu/)。說的是四不像鹿屬或現生種，台灣種的差別沒找到 |
| eleph 古菱齒象臼齒 | 一顆臼齒，咀嚼面，斜上方看得到一點側面 | 1 長而窄。2 十幾片橫的琺瑯質環，一片接一片。3 每一環的中間鼓成菱形。4 環裡是齒質，環和環之間是白堊質，三種顏色分得開（推測：象臼齒的一般構造） | [科博館淮河古菱齒象](https://www.nmns.edu.tw/en/our-research/featured/Collection-E00300/)（菱形）；[年齡與成長研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC8052959/)（第三臼齒最多 22 片）；[Palaeoloxodon](https://en.wikipedia.org/wiki/Palaeoloxodon)（齒冠窄） |
| diplomystus 魚化石 | 整條魚的骨骼，側面，壓在米黃色石灰岩板上 | 1 嘴巴朝上。2 肚子深。3 臀鰭很長，38 到 40 根鰭條，幾乎到尾巴。4 尾鰭深叉，下葉略長。5 背鰭小，在背中間，腹鰭在它稍前方。6 腹緣一排稜鱗 | [NPS Fossil Butte](https://www.nps.gov/fobu/learn/nature/fossil-fish.htm)（嘴、肚子）；[Grande 的修訂](https://www.archive.org/download/revisionfossilg2728gran/revisionfossilg2728gran.pdf)（鰭、稜鱗）。「幾乎到尾巴」是推測 |
| mesolim 鱟 | 整隻背面，頭朝上，壓在米黃色石灰岩板上 | 1 頭胸甲半圓形。2 頰刺往後，只到後體約五分之一的地方。3 兩道眼脊，中間一個錐形的心葉。4 後體梯形，兩側缺刻裡有長的活動刺（6 對，推測：現生鱟的數目）。5 尾劍長、中間有稜 | [Fossil Forum 引用的 Russell 等 2021 修訂特徵](https://www.thefossilforum.com/collections-database/arthropods/other-arthropods/mesolimulus-walchi-desmarest-1822-r2226/) |

## 遊戲現在的圖哪裡不對

- star_urchin：透孔外面只剩一兩格，看起來像貼著邊緣，五個也一樣長；標本描述是離花瓣近、離邊緣遠，前方一對較短。說明文字「靠近邊緣有五道細長的透孔」也跟這個對不上，等考據和文字一起改。
- diplomystus：看不出嘴巴朝上，也沒有長長的臀鰭。
- mesolim：頰刺、眼脊、活動刺都看不出來。
- eleph：只有直條，沒有菱形。
- deer：靠近角座就分枝，後支不直。
- elrathia：程式有畫 13 節，但擠在一起，數不出來。

## 1 節肢動物和海膽（同一個新對話）

Generate one image, aspect ratio 4:3: a SPRITE SHEET of four fossil specimens on a completely flat pure magenta #FF00FF background, for cutting out as sprites. High-end 2D pixel art in the quality of a premium modern pixel art indie game about a geology museum. Every object is drawn on its own strict 32x32 pixel grid and enlarged with nearest neighbour: big square pixel blocks, all the same size, crisp edges, no blur, no anti-aliasing, no gradients, no dithering, about 20 colours each. Every object at most 30 pixel blocks wide and 30 pixel blocks tall. 1-pixel dark outline in a darker shade of the same hue (never pure black), light from the upper left. Layout: 2 columns x 2 rows, wide empty magenta space, nothing touching or cropped, no cast shadows, no glow, no text, no frames. These are real fossils studied by a geologist: anatomical accuracy matters more than decoration. They are stone, not living animals: no eyes looking at the viewer, no living colours.
(1) Trilobite Elrathia kingii, complete dorsal exoskeleton seen exactly from above, head at the top, left-right symmetrical, dark grey-black stone. Outline sub-ovate, widest at the head, tapering to the rear. Head: a wide semicircle with a flat rim, a short central glabella that narrows forward, two small eye ridges, and one SHORT genal spine at each rear corner. Thorax: exactly 13 narrow segments, one pixel row light and one pixel row dark, divided lengthwise into three lobes, the raised central axis narrower than each side lobe. Tail shield (pygidium): small, much smaller than the head, with a shallow wide notch in the middle of its rear edge. No legs, no antennae.
(2) Sand dollar Astriclypeus elegans, whole flat test seen from above, pale cream-tan stone. A thin disc slightly wider than tall. In the centre a five-petal flower made of double rows of tiny pores; every petal is a narrow closed loop, the petal pointing straight up is the longest and narrowest. FIVE long oval holes (lunules) go right through the disc, showing the magenta background, one directly beyond the tip of each petal, on the same line. Each hole starts close to the petal tip and stays well away from the outer margin: a solid unbroken rim runs outside every hole. The two holes at the upper left and upper right are shorter than the others. No notches in the edge.
(3) Fossil crab Galene granulifera in an opened stone nodule: an oval grey-brown sandstone concretion split in half, the crab exposed on the broken face seen from above, dark brown shell. Carapace roughly four-sided with rounded corners, wider than long, strongly domed, covered with many small round granules, three small blunt teeth on each front side edge. Two thick claws of clearly DIFFERENT size folded in front of the shell, not raised. A few broken leg segments at the sides, half buried in the rock. Not a living crab, no eyes on stalks.
(4) Horseshoe crab Mesolimulus walchi on a thin irregular slab of cream-yellow limestone, seen from above, head at the top, brown. Front shield a smooth semicircle whose rear corners are drawn back into two short pointed spines that reach only the first fifth of the rear body. On the front shield two curved lengthwise ridges, one each side, and a narrow cone-shaped raised lobe between them. Rear body a trapezoid narrowing backwards, with six long thin movable spines along each side edge, set in small notches. A long thin straight tail spine with a central ridge. No legs visible.

## 2 脊椎動物（同一個對話接著送）

Exactly the same style, pixel size, lighting, magenta background and layout rules: a new sprite sheet of four fossils, 2 columns x 2 rows, every object at most 30 pixel blocks wide and 30 pixel blocks tall.
(1) One fossil upper tooth of a requiem shark (Carcharhinus, bull shark type), inner side facing us, point upwards. Crown: one broad triangle leaning slightly to the right, dark grey-black glossy enamel, both edges finely saw-toothed, the right edge has a shallow notch near its base. Between crown and root a narrow V-shaped band. Root: lighter matt brown-grey, wide, arched, two rounded lobes with a shallow vertical groove in the middle. Only one tooth, no side cusplets.
(2) One fossil antler of the extinct deer Elaphurus formosanus, side view, dark brown mineralised bone, rough surface with small bumps. At the bottom a round burr. A single beam rises from the burr with NO tine near the base; after a clear distance it divides into two big branches: the front branch goes up to the left and forks once more into two points; the rear branch is one long straight tine pointing back to the right. No skull.
(3) One fossil molar of the straight-tusked elephant Palaeoloxodon, chewing surface seen obliquely from above so that a little of the side is visible, long and narrow, lying from left to right. Ten to twelve thin pale cream enamel loops cross the narrow width one behind another; each loop swells into a small diamond (lozenge) in the middle. Inside the loops dark brown dentine, between the loops mid-brown cement: three clearly different colours. Short broken roots below.
(4) Fossil fish Diplomystus dentatus, complete brown skeleton pressed flat on a thin irregular slab of cream limestone, side view facing left. Mouth clearly turned UPWARDS, lower jaw steep. Deep rounded belly with a row of tiny scutes along its lower edge. One small dorsal fin at the middle of the back. The anal fin is very LONG and low: many short rays along the lower edge from behind the belly almost to the tail. Tail deeply forked, the lower lobe slightly longer. Backbone with fine ribs visible.

## 核對（2026/12/29，7 種；靜蟹還沒畫）

上面的提示詞是第一版，實際送的有改：加了「CHUNKY LOW RESOLUTION, very big square pixel blocks」，一張只放 2～4 件。看還原後的 48×48（不是 32：13 節胸節最少要 26 列，32 格放不下；工坊的格子在電腦和手機上大多是 48px，剛好一格一像素）。後製和手改在 `tools/art/fossil_hand.py`，跑完看 `contact.png`。

Wei 12/29 問「你自己有確認過特徵是不是真的符合嗎」：第一次核對只對了文字描述，沒看標本照片，7 種全寫「有」是錯的。12/30 找真標本照片重對，每一種都有要改的。**以後先看照片再寫提示詞，核對也要對照片。** 照片是在搜尋預覽和網頁上看的，不是原尺寸。

| 代號 | 跟照片比，上一版哪裡不符 | 現在的做法 | 還沒做到或沒確認的 | 看的照片 |
| --- | --- | --- | --- | --- |
| elrathia | 胸部兩側平行、頰刺被切平 | sheet1 的圖，手補成 13 節，胸部往後收窄，頰刺補尖 | | [Wikipedia](https://en.wikipedia.org/wiki/Elrathia) |
| star_urchin | 透孔畫成小圓圈，真的是細長裂縫 | sheet1 的圖，透孔重畫，裡面填暗色 | 照片是現生的曼氏孔盾海膽，和只寫「五孔星盾海膽」「水湳洞」的台灣化石；沒找到標明 *A. elegans* 的照片，細節只有科博館的文字描述 | [科博館 博學多文「海龍王的銀幣」](https://www.google.com/search?udm=2&q=Astriclypeus+elegans+Taiwan+Miocene+sand+dollar+孔盾海膽)、[我們的島](https://ourisland.pts.org.tw/content/10865) |
| mesolim | 後體太長、側刺和尾劍太短 | 頭胸甲用 sheet1，其他手畫 | 側刺 6 對是推測；尾劍約身體的七成，照片更長，48 格放不下 | [Wikipedia](https://en.wikipedia.org/wiki/Mesolimulus) |
| sharktooth | 太高太尖、牙根太薄、鋸齒太大，像巨齒鯊 | sheet5 重畫，抽掉幾列變寬矮 | 照公牛鯊（*C. leucas*）畫；鋸齒真的更細 | [Google 圖片：C. leucas 化石](https://www.google.com/search?udm=2&q=Carcharhinus+leucas+fossil+tooth+upper) |
| deer | 枝太細、尖端完整；台灣的標本都是斷的粗枝 | sheet4 重畫成兩枝粗的 Y、鈍斷口 | 前支再分叉的部分已斷掉，不畫 | [科博館](https://www.nmns.edu.tw/ch/research/specimen/featured/Collection-000293/) |
| eleph | 齒板像串珠、外形太對稱 | sheet5 重畫，波浪狀、一頭較窄 | 只有約 9 片，真的十幾片，48 格放不下 | [Google 圖片：科博館 上顎雙臼齒](https://www.google.com/search?udm=2&q=古菱齒象上顎雙臼齒+國立自然科學博物館) |
| diplomystus | 身體太高太短、骨頭太淡 | Gemini 五次都嘴朝前、臀鰭太短，照它的顏色和照片的比例手畫 | 臀鰭 14 根，真的 38～40 根；稜鱗縮小看不到，沒畫 | [Wikipedia](https://en.wikipedia.org/wiki/Diplomystus) |

對話：https://gemini.google.com/app/3e853e188079e577 （sheet1）、https://gemini.google.com/app/3e4882001a4cebb1 （sheet4：鹿角）、https://gemini.google.com/app/3d3d00e1cd0a0dec （sheet5：牙、臼齒）。鯊魚牙的提示詞要寫明「單一三角形、沒有側齒尖」，不然會畫成別種鯊魚。還沒接進遊戲，等 Wei 看過對照圖。
