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
| deer 四不像鹿角 | 一支角，側面 | 1 主幹離開角座一段距離才分成前後兩支。2 前支往上，頂端再分兩叉，下面有一個小叉。3 後支又長又直，幾乎平著往後伸，不再分。4 靠近角座沒有小的眉枝。5 表面有小瘤突 | [數位典藏：四不像鹿](https://catalog.digitalarchives.tw/item/00/6d/d8/e4.html)、[科博館](https://www.nmns.edu.tw/ch/research/specimen/featured/Collection-000293/)、[Tetrapod Zoology](https://www.scientificamerican.com/blog/tetrapod-zoology/the-seemingly-endless-weirdosity-of-the-milu/)。說的是四不像鹿屬或現生種，台灣種的差別沒找到 |
| eleph 古菱齒象臼齒 | 一顆臼齒，咀嚼面，斜上方看得到一點側面 | 1 長而窄。2 十幾片橫的琺瑯質環，一片接一片。3 每一環的中間鼓成菱形。4 環裡是齒質，環和環之間是白堊質，三種顏色分得開（推測：象臼齒的一般構造） | [科博館淮河古菱齒象](https://www.nmns.edu.tw/en/our-research/featured/Collection-E00300/)（菱形）；[年齡與成長研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC8052959/)（第三臼齒最多 22 片）；[Palaeoloxodon](https://en.wikipedia.org/wiki/Palaeoloxodon)（齒冠窄） |
| diplomystus 魚化石 | 整條魚的骨骼，側面，壓在米黃色石灰岩板上 | 1 嘴巴朝上。2 肚子深。3 臀鰭很長，38 到 40 根鰭條，幾乎到尾巴。4 尾鰭深叉，下葉略長。5 背鰭小，在背中間，腹鰭在它稍前方。6 腹緣一排稜鱗 | [NPS Fossil Butte](https://www.nps.gov/fobu/learn/nature/fossil-fish.htm)（嘴、肚子）；[Grande 的修訂](https://www.archive.org/download/revisionfossilg2728gran/revisionfossilg2728gran.pdf)（鰭、稜鱗）。「幾乎到尾巴」是推測 |
| mesolim 鱟 | 整隻背面，頭朝上，壓在米黃色石灰岩板上 | 1 頭胸甲半圓形。2 頰刺往後，照片標本伸到後體約一半（引用的描述寫五分之一，兩邊不一樣，照照片畫）。3 兩道眼脊，中間一個錐形的心葉。4 後體梯形，兩側缺刻裡有活動刺，每邊 6 根，最前面那根短（數標本照片；[Lamsdell 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7720731/) 的屬徵寫 5 根，跟照片對不上，照照片畫）。5 尾劍長、中間有稜 | [Fossil Forum 引用的 Russell 等 2021 修訂特徵](https://www.thefossilforum.com/collections-database/arthropods/other-arthropods/mesolimulus-walchi-desmarest-1822-r2226/) |

## 遊戲現在的圖哪裡不對

- star_urchin：透孔外面只剩一兩格，看起來像貼著邊緣，五個也一樣長；標本描述是離花瓣近、離邊緣遠，前方一對較短。遊戲說明原本寫「靠近邊緣有五道細長的透孔」，12/30 照科博館標本 F034464 的描述（「月孔與邊緣的距離較與花瓣的距離長」）改正。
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

**核對的規矩**（Wei 12/29 問「你自己有確認過特徵是不是真的符合嗎」，12/30 又說「所有東西都要確保來源正確、細節正確」）：
- 第一次只對文字，錯；第二次只看搜尋預覽的小圖，又把鯊魚牙和鹿角改錯。
- 先找論文圖版或博物館標本的原圖，放大看，量比例、數數目，再寫提示詞；畫完並排再對一次。
- 斷掉的標本不能拿來當整支的形狀；一張照片不夠時要看文字描述有沒有衝突。

| 代號 | 照原圖定下的 | 現在的做法 | 還沒做到或不確定的 | 看的原圖 |
| --- | --- | --- | --- | --- |
| sharktooth | 寬三角、稍微斜、鋸齒粗，牙根厚而拱起。台灣標本圖版多半寬比高多一到三成 | sheet2-fine 的圖，高度縮成 41 格，鋸齒手補 | 標本的 V 形牙頸更深 | [台灣牛埔的真鯊牙，圖 9](https://pmc.ncbi.nlm.nih.gov/articles/PMC9588305/)（公牛鯊） |
| deer | 沒有眉枝；主幹一段後分前後；後枝長直往後；前枝往上再分兩枝，有一個小叉 | sheet6 新畫 | 模型照現生種做的；台灣種完整的角沒找到照片，台灣的化石多半是斷的 | [科博館：帶鋸痕的四不像角化石](https://epub.nmns.edu.tw/j365-1/)（文字和右角模型） |
| mesolim | 活動刺每邊 6 根、往後斜，最前面那根短、藏在頰刺旁；最後靠近尾劍的一對是固定的尖角，不算。FossilEra 兩件 *M. walchi* 都數到 6（5.8 吋那件左右各 6；5.3 吋那件一側 6）；Wikipedia 那件清楚的只有 5，最前面那根看不清楚；後體前寬後窄 | 頭胸甲用 sheet1，其他手畫 | 尾劍比真的短，48 格放不下 | [Lamsdell 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7720731/)、[索倫霍芬標本](https://en.wikipedia.org/wiki/Mesolimulus)、[FossilEra 標本（搜尋頁）](https://www.google.com/search?udm=2&q=Mesolimulus+walchi+Solnhofen+fossilera+horseshoe+crab) |
| star_urchin | 花瓣到半徑四成多；透孔長卵形，約在半徑五成半到七成五，外面有完整的殼 | sheet1 的外形，花瓣和透孔手畫 | 科博館那張只拍到中間，外圈比例量自水湳洞化石，那張沒寫種名 | [科博館 F034464](https://catalog.digitalarchives.tw/item/00/14/34/61.html)、[我們的島：水湳洞](https://ourisland.pts.org.tw/content/10865) |
| eleph | 十幾片細密平行、彎曲的橫脊，不是一顆顆大菱形 | 用第一次修正那張（sheet5），約 9 片橫脊。Wei 12/30 看過兩版，選這張，不用手畫 11 片的那張 | 中間的菱形 48 格看不出來 | [科博館「古菱齒象上顎雙臼齒」](https://www.google.com/search?udm=2&q=63.+古菱齒象上顎雙臼齒+nmns.edu.tw) |
| elrathia | 頰刺貼著胸部往後，到第四節旁；胸部往後收窄 | sheet1 的圖手改，13 節 | | [Wikipedia 標本](https://en.wikipedia.org/wiki/Elrathia) |
| diplomystus | 下頜陡、背鰭在中間、臀鰭往尾巴越來越短、尾鰭下葉較長 | 手畫 | 臀鰭 14 根，真的 38～40 根；稜鱗沒畫 | [Wikipedia 標本](https://en.wikipedia.org/wiki/Diplomystus) |

對話：https://gemini.google.com/app/3e853e188079e577 （sheet1）、https://gemini.google.com/app/9d3e46e4b9552985 （sheet2-fine）、https://gemini.google.com/app/3d3d00e1cd0a0dec （sheet5：古菱齒象臼齒）、https://gemini.google.com/app/3ccadc632b4be902 （sheet6：鹿角）。Wei 12/30 看過放行，7 種都接進遊戲（`src/assets/48n-化石圖.js`，由 `tools/art/fossil_hand.py` 產生 48、32、16 三種大小）。

## 第二批：大溪的四種（2026/12/30，等 Wei 看對照圖，未合併）

先看標本照片再寫提示詞。Gemini 送了兩次（四種同一張）：第一次像素太細、海膽邊緣太厚、背甲太小、牡蠣和塔螺太寬；第二次開新對話改寫，用這張（`raw/sheet7.png`，一格 9 像素）。

| 代號 | 照標本定下的 | 現在的做法 | 還沒做到或不確定的 | 看的標本 |
| --- | --- | --- | --- | --- |
| sanddollar | 圓角五邊形；邊緣一圈隆起、內側淺溝、中間微凸；五片細長花瓣到半徑約三分之二，末端快閉合；沒有透孔 | Gemini 的輪廓，邊緣和花瓣手畫 | 標本是賣家和玩家標的大漢溪產，沒有館藏編號 | 圖片搜尋「大溪 餅乾海膽 化石 Laganum」：兩件大漢溪標本（程石化石小鋪，一件散的、一件帶母岩） |
| oyster | 長是寬的兩倍多、往一邊彎、殼頂窄鈍；殼層像屋瓦一層疊一層，沒有放射肋 | Gemini 的圖拉長、照弧線平移、殼層加深 | 沒找到標明大溪產的完整標本，用的是法國的巨牡蠣化石和一件 38 公分的雙殼標本，只能代表這一類 | 圖片搜尋「大漢溪 牡蠣 化石 Crassostrea 巨牡蠣」：Rubble Rock and Gem（法國） |
| snail | 高是寬的三倍左右，兩側平順；螺層多、近乎平的；縫線細，由左下往右上斜（右旋）；每層兩到三道隆起的螺肋；殼口在右下，圓角方形、淺色的唇 | 第二版（12/30）：全部用程式照標本重畫，不用 Gemini 的。第一版縫線斜的方向反了、殼口太方，Wei 說要重畫 | 螺層真的有二十層左右，48 格只畫得下約十層；大溪產的種類沒查到，照屬的樣子畫 | 佛羅里達博物館 [T. cookei UF 132838](https://neogeneatlas.net/species/turritella-cookei/)（上新世晚期）、[T. alumensis](https://neogeneatlas.net/species/turritella-alumensis/)（上新世晚期） |
| crab | 背甲很大、寬約長的 1.4 倍，前面圓、往後收窄；兩道縱溝；表面細顆粒；兩螯收在前面、指尖深色；每邊 4 隻步足 | Gemini 的圖，縱溝和顆粒手補，長節加粗。第一版把螯往下移，切掉了腕節，看起來斷開（Wei 圈出來），已改回原位接好 | 原始描述（Lin, 1947）還是沒找到，照標本照片畫；螯的大小差別看照片不明顯，畫成一樣大 | [維基百科：台灣上新世標本](https://zh.wikipedia.org/wiki/顆粒靜蟹)（CC BY-SA 4.0，Hectonichus）；圖片搜尋「Galene granulifera 顆粒靜蟹」：石青 Fossil Studio 的結核標本、另一件側放的標本 |

對話：https://gemini.google.com/app/2e39a2e4122f7c3a （第一次，沒用）、https://gemini.google.com/app/fa45a3564031fdde （sheet7）。

第二次送的提示詞重點：VERY CHUNKY LOW RESOLUTION、32x32 grid、每件最多 30 格；螃蟹「CARAPACE IS HUGE … 1.4 times wider than long … WITHOUT any points or spikes … Two shallow lengthwise grooves … claws FOLDED TIGHT」；牡蠣「2.5 times as tall as wide … curved like a banana … overlap like roof tiles」；塔螺「VERY SLENDER straight-sided cone … SMALL round aperture」；海膽「softly rounded pentagon, thin low raised rim … no holes」。
