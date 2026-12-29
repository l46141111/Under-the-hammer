# 野外：12 個產地的圖層和部件

畫風和過關標準照 `art/scenes/README.md`。這份寫每個產地畫什麼、照什麼畫。程式在 `src/art/48j-野外新畫面.js`，每個產地一份圖檔 `src/assets/48i-野外圖-<產地>.js`。

## 畫面怎麼組

岩壁上面多一條風景，寬 400、高 138 像素（座標一格＝手機 1 點，寬螢幕放大兩倍；窄的手機左右各裁一點，所以重要的東西放在 x 50 到 350）。最下面是地面，直接接到第一排岩塊。

| 層 | 內容 | 做法 |
| --- | --- | --- |
| 1 天空 | 照天氣換色的階梯色塊，雲會慢慢飄 | 程式畫底色；雲是部件，12 個產地共用 |
| 2 遠景 | 山、海平線、對岸的台地 | 每一條稜線各一件，愈遠愈淡、愈偏藍 |
| 3 中景 | 樹林、河岸、崖壁、採石場 | 部件，至少兩件互相遮住 |
| 4 近景 | 只有那裡才有的地形、大石頭、工具 | 每件分開畫，同類至少三種造型 |
| 5 前景 | 草 | 部件，靠左右兩邊 |
| 岩壁 | 每種岩石一張約 290×50 的連續岩面 | 一排六塊拼起來是同一張圖，不重複；同一種岩石出現在兩排時換第二張（檔名加 2），沒有第二張就往旁邊錯開半張 |

- **化石不給 Gemini 畫**：貝殼碎屑岩、含骨砂礫只請它畫沒有化石的岩石，貝殼和骨頭的記號由程式照原本的花紋疊上去。岩塊上的化石紋路、節理、裂痕都不變。
- 會動的：雲、水面的亮點、草、鳥。手機開了「減少動態」就停住。

## 構圖規則（2026/12/27 Wei 看過第一版後重想的）

Wei 的話：先想清楚每個東西的擺放位置、大小、整個畫面的和諧、細節和前後景；背景的像素顆粒太小，快失去像素風。

- **先寫每樣東西為什麼在那裡，說不出來就拿掉。** 每樣都要有實際尺寸。
- **同一把尺**：人站在岸邊，眼睛高 1.6 公尺，水平線在 y 69。東西底邊在 y 時，1 公尺＝（y − 69）÷ 1.6 個像素（y 88 約 12、y 106 約 23、y 130 約 38）。愈遠愈小、底邊愈高。
- **同一個地方的岩層往同一個方向斜**，由近到遠排成一線，不要一塊一個方向。
- **像素分三層粗細**（Wei 2026/12/28 定的）：遠景一格＝1.5 點，中景 1.25 點，前景 1 點。
  - 遠景：天空、雲、山、對岸的樹林，也就是底邊在 y 80 以上、走不到的地方。
  - 中景：水面、水裡或水邊的岩層、離你十幾公尺的崖壁和土丘（底邊約 y 80 到 106）。
  - 前景：腳下的地面、站得到的石頭和草、所有小東西、下面的岩壁。
  - 做法：畫布開成座標的 4 倍，一格分別畫 6、5、4；每一層的位置對齊自己那一層的格子。產地設定的 `far`、`mid` 清單以外都算前景。
- **風景和地層要像同一塊地切開來的**（Wei 2026/12/28：兩張圖拼起來很違和）：
  - 地面往下多畫 12 格，底邊沿著石頭的縫切（`sheet.py` 的 `seam`），蓋在第一排岩塊上，下面壓一道影子。
  - 第一排岩石的顏色和石頭大小要跟地面接得上。
  - 岩塊中間的縫用深褐色，左邊的岩層名稱也放在同一塊岩石上，不留白底。
- 影子都貼著地，方向一樣。小東西放在乾的地上，中間留空，不要擺滿。

大溪每樣東西的理由：

| 東西 | 實際大小 | 為什麼在那裡 |
| --- | --- | --- |
| 砂岩層四塊（右） | 高 1 到 2 公尺 | 這裡的地標，斜插出水面，一路排向對岸 |
| 急流（左） | | 河水從岩層旁邊的缺口流過 |
| 大石頭（右前）、褐色石頭（左） | 0.7 到 1 公尺 | 洪水留在灘上的，前後各一塊拉開距離 |
| 漂流木 | 1 公尺 | 洪水沖到水邊 |
| 白鷺鷥 | 0.6 公尺 | 站在急流旁的淺水邊找魚 |
| 背包和鎚子 | 0.5 公尺 | 你剛放下的，準備敲下面的岩壁 |
| 芒草（左前） | 1.5 公尺 | 最近的一層，把畫面框起來 |

拿掉的：地圖、水桶、疊起來的彩色石頭（沒有理由出現在河灘上）、有樹根的土層（跟礫石灘接不起來）、一根根直立的岩板（縮小後像柵欄）。

## 產地

12 個產地都看過真實照片了（Wikimedia Commons、Google 圖片，2026/12/28 補齊）。每個產地的部件大小、位置、理由和提示詞在各自的資料夾。

| 產地 | 畫面 | 部件 | 檔案 |
| --- | --- | --- | --- |
| 大溪 大漢溪 | 站在礫石灘上看河，斜的砂岩層從右邊排向對岸（照片搜尋「大漢溪 大溪」；[大溪內柵採集記](https://smart.businessweekly.com.tw/Reading/IndepArticle.aspx?id=6013525)） | 見上面的表 | [dahan/prompts.md](dahan/prompts.md) |
| 瑞芳 水湳洞 | 站在海邊的砂岩坪上往海看，左邊是綠色的尖山和岬角，右邊是開闊的海。 | far1、hill、sea、wave1..3、stack、stack2、bench、pool、grass | [shuinan/prompts.md](shuinan/prompts.md) |
| 左鎮 菜寮溪 | 站在溪邊的泥灘上往上游看，溪水從右邊彎到左邊，灰色的泥岩河岸在右邊。 | hills、bamboo1、bamboo2、water、bank、mud、clods、reed、tray | [cailiao/prompts.md](cailiao/prompts.md) |
| 花蓮 三棧溪 | 站在寬的灰白礫石灘上往山裡看，兩邊的高山夾出一個 V 形的谷口。 | peak、left、right、mist、water、marble1、marble2、schist、dark、gravel | [sanzhan/prompts.md](sanzhan/prompts.md) |
| 台東 都蘭山 | 站在山腳的淺溪裡往都蘭山看，山是一整條長長的稜線，不是尖的。 | ridge、foot、water、volc1、volc2、volc3、bed、fern | [dulan/prompts.md](dulan/prompts.md) |
| 猶他州 Delta | 站在採集場的頁岩階面上往外看，整片乾燥的谷地，後面是 House Range 的石灰岩崖。 | range、valley、step1、digger、spoil、floor、stack、bucket、shrub | [udig/prompts.md](udig/prompts.md) |
| 懷俄明州 Kemmerer | 站在高原上的採石場裡，前面是一階淺色的薄層石灰岩，後面是平頂的山丘。 | mesa1、butte、sage、face、slabs1、slabs2、floor、sagef | [kemmerer/prompts.md](kemmerer/prompts.md) |
| 阿肯色州 Mount Ida | 站在露天礦坑裡，四周是橘紅色的土，後面是一層層長滿樹的矮山。 | ridge1、ridge2、trees、cut、puddle、heap1、q1、q2、soil、shovel | [mtida/prompts.md](mtida/prompts.md) |
| 加州 Sharktooth Hill | 站在山坡上的採集溝旁，溝沿著骨層往遠處延伸，四周是圓圓的枯草丘陵。 | sierra、hills1、hills2、slope、trench、conc1、conc2、floor、sieve、grass | [sth/prompts.md](sth/prompts.md) |
| 蒙大拿州 Hell Creek | 站在惡地的谷底往外看，兩邊是一條條顏色的土丘，中間看得到遠處平的草原。 | prairie、bad1、bad2、bad3、flat、juniper、sand、floor、plaster、grass | [hellcreek/prompts.md](hellcreek/prompts.md) |
| 英國 Charmouth 海灘 | 站在海灘上往 Black Ven 看，左邊是海，右邊是深灰色的崖，一路往遠處變小。 | cape、cliff、sand、sea、wave1..3、slip、lime、drift、shingle、gull1..4 | [charmouth/prompts.md](charmouth/prompts.md) |
| 德國 Eichstätt Blumenberg | 站在採石場底，前面是一階階淺黃色的薄板石灰岩，天邊一排深色的樹。 | trees、terrace、dump、wall、pile1、stack、floor、chisel、grass | [blumenberg/prompts.md](blumenberg/prompts.md) |

疊的順序：遠 → 中 → 地面 → 近 → 小東西 → 前面的草。地面要往上蓋到中景的底邊，不能露出天空。

### 之後要加的：恆春三個產地

頭溝 `toukou`、三溝 `sankou`、四溝 `szekou`，在分支 `claude/project-thread-3ix6ap`，還沒合併，Wei 還沒看過。合併後才寫構圖，**照片還沒看，畫之前要先看**：[國家地理](https://www.natgeomedia.com/science/article/content-15820.html)、[地景保育網](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%3D&Sn=27)。

- 地形（那一串查的文字資料）：恆春西台地的小溪谷，次生林裡的窄谷。頭溝像一線天，兩側是夾貝殼碎片的泥岩山壁，地上有珊瑚礁岩塊，下大雨會積水。
- 岩石：四溝層，灰到藍灰色的泥岩和粉砂岩，半固結、層理不明顯、容易崩；四溝有鈣質結核。
- 化石和鯨魚骨架已經用程式畫好，不給 Gemini 畫。

## 順序和用量

1. 大溪 2026/12/29 Wei 點頭，已合併。接著照同樣做法畫其他產地，順序照遊戲解鎖：水湳洞、菜寮溪、三棧溪、都蘭山，再來是國外。
   - 提示詞只寫「砂岩有圓形結核」會畫成一顆顆的球，要寫 flat lens-shaped nodules flush with the rock, no round balls。水平紋太直的砂岩看起來像木板。礫石不寫左中右各不同，就會左右重複。
2. 其他 11 個產地 2026/12/29 全部生好、接進遊戲，等 Wei 看。原圖在專案檔案 `scenes-raw/field-<產地>/` 和 `field-rocks/`。原本估：23 張，岩面 9 張，合計約 32 張（原本估 58 張；背包、鎚子、雲共用，遠景和中景合成一張）。重畫的不算在內。
3. 每張都單獨檢查：照片上沒有的東西、多出來的字、化石、重複的石頭，有一樣就重做。
4. `recipe.json` 每一件可以加的後製：`trim`、`foot`（切掉最上面、最下面幾個原圖像素，去紫邊）、`sat`（飽和度）、`tint`（往某個顏色靠）、`straw`（偏粉紅的草改成枯草色）。
5. 容易畫錯的：海面會像沙灘，要寫明 sea water with small waves；礫石和石板地面容易重複，要寫每塊大小形狀不同。
