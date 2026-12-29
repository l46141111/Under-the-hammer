# 頭溝的鬚鯨：骨架對照（2026/12/30）

Wei：「我說過所有東西都要確保來源正確 細節正確吧」。

**照誰畫**：頭溝這隻還沒有公開的整副骨架圖，種類也沒有定論（未定種）。看過骨頭的科博館姚秋如（[國家地理](https://www.natgeomedia.com/science/article/content-18352.html)）和日本的山田格（[頭溝鯨奇全紀錄](https://ocacnews.net/article/426660)）都說最接近灰鯨，所以骨架照灰鯨 *Eschrichtius robustus* 畫。現場出土的有頭骨後半、上下顎、肩胛骨、肋骨、胸椎、腰椎、連續的尾椎；圖是復原的整副骨架，缺的部分也補上了。

**照片**（Wikimedia Commons，只看，沒有放進 repo）：
- 整副側面，量比例用：[Mátrix Móvil azulada](https://commons.wikimedia.org/wiki/File:Mátrix_Móvil_azulada.jpg)，墨西哥市 Vasconcelos 圖書館的灰鯨骨架
- 頭骨側面：[Westport Maritime Museum, Gray Whale 02](https://commons.wikimedia.org/wiki/File:Westport,_WA_Maritime_Museum_-_Gray_Whale_02.jpg)
- 肩胛骨、前肢、肋骨：[Fossil gray whale](https://commons.wikimedia.org/wiki/File:Fossil_gray_whale.jpg)、倫敦自然史博物館的灰鯨（Em - Eschrichtius robustus）

| 部位 | 舊圖 | 真的灰鯨 | 新圖 |
| --- | --- | --- | --- |
| 頭 | 占全長約 30% | 約 20%（[Eschrichtiidae 條目](https://www.sciencedirect.com/topics/agricultural-and-biological-sciences/eschrichtiidae)） | 約 23% |
| 下頜骨 | 彎成大弧、很細 | 粗、幾乎直，冠狀突很低（[Royal Society Open Science 2022](https://royalsocietypublishing.org/doi/10.1098/rsos.220441)） | 照改 |
| 頸椎 | 沒畫清楚 | 7 節 | 7 節 |
| 肋骨 | 每側約 9 根 | 照片上約 14 對；對數沒找到能打開的文獻 | 每側 14 根 |
| 肩胛骨 | 上窄的長方塊 | 寬扇形（同上論文） | 扇形 |
| 指頭 | 糊在一起 | 4 根 | 4 根 |
| 腰和尾 | 太短、尾巴突然垂下 | 占全長一半以上，慢慢變細，下面有人字骨 | 照改，加了退化的骨盆 |

圖用 `tools/art/whale.py` 畫，192×72 格（其他大型骨架是一半大，展示時才放大），所以肋骨和指頭畫得下。

## 第三版（2026/12/30）

Wei 看過第二版（上表的「新圖」）：「鯨骨架不長這樣 棘腔 尾椎脖子等等的比例不對」。第二版只量了大比例，細部是自己想的。這版把 Mátrix Móvil azulada 放大到 1920 寬，逐點量：

| 部位 | 第二版哪裡錯 | 第三版 |
| --- | --- | --- |
| 脖子 | 太長太細 | 7 節壓扁，約全長 4%，直接接在頭後面 |
| 棘突 | 細細的斜線 | 每節一片寬板，腰的地方最高，往尾巴變矮 |
| 胸腔 | 往後越來越淺，像三角形 | 前面第一根短，中段最深又接近垂直，後面幾根往後彎 |
| 尾椎 | 一條細棍子 | 一塊一塊的粗椎體，到最後才快速變小；人字骨大，中間的最長 |
| 頭 | 水平、下頜離頭骨很遠 | 照展示的姿勢往下斜，下頜緊貼頭骨 |
| 前肢 | 指頭離身體太遠 | 肩胛骨大扇形，前臂貼著肋骨往後 |

照片是仰拍，比例可能有一點變形。

## 第四版（2026/12/30）

Wei：「鯨魚的手部改成第一版 胃部細節做得很差 需要重畫 其他都可以」。

- 手：理解成前一版（第二版，她看的對照圖上「改之前」那隻張開的手），整隻搬回來，接在現在的肩胛骨上。
- 胃部：理解成胸腹那一帶的肋骨。把 Mátrix Móvil azulada 放大到 3840 寬重量：每側 14 根，前 7 根間隔寬、幾乎垂直，後 7 根從背上往後彎；每根之間留空，縫裡看得到對側的肋骨。
- 頭、脖子、脊椎、尾巴、肩胛骨沒動。

## 第五版（2026/12/30）

Wei 在第二版的圖上圈了胸腔：「鬚鯨肋骨可以改回我圈起來的那樣子嗎」。肋骨照第二版搬回來（每側 14 根，中段最長、往後彎），接在現在的脊椎上；第四版重量的肋骨不用了。手維持第二版的。
