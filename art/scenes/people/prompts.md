# 人物重畫（2026/12/28 開始）

Wei 2026/12/28：「技師也不行 我感覺人可以全部重畫」。先做樣張（玩家站著和走路、一位技師），她點頭才套用到全部。她又說「希望不要太 AI」，所以樣張改成逐格手排（`tools/art/people/`），下面的 Gemini 提示詞沒有用到。

**2026/12/28 改版**：她看過第一版說「有點醜 可以可愛一點嗎 然後二頭身 或是三頭身」。下面的比例作廢，改看 `tools/art/people/c.js`：頭 20 寬 19 高，二頭身 34 高、接近三頭身 45 高，眼睛 3×4、腮紅、小嘴、不畫鼻子。

## 規格

- 大人 48 個像素高（24 單位），寬不超過 28；小孩 36 高。一個像素＝半單位，跟標本和小物件一樣大。
- 比例三頭身：頭 16、身體 16、腳 16。原本是兩頭身多，頭太大、身體太短，手腳只剩一條線。
- 看得出五官：眼睛 2×3、眉毛、鼻子影子、嘴。手和鞋有形狀，衣服有領子、口袋、皺褶。
- 每塊顏色三階：亮、中、暗；光從左上來。輪廓 1 個像素、同色系的深色，不用純黑。不抖色。
- 走路是整個人側面，一輪 8 格：著地、下沉、經過、抬高，左右各一次。兩隻腳顏色深淺不同才分得出前後，手和腳相反擺。
- 腳底都對齊同一條線，身體的中線對齊畫格正中間。

## 1 站著（一張）

High-end 2D pixel art character sheet for a cozy geology museum game. Flat solid #FF00FF background, no shadows, no text, no grid lines. True low-resolution pixel art: every figure is exactly 48 big square pixels tall and at most 28 wide, all pixels the same size, crisp edges, no anti-aliasing, no dithering. Three-heads-tall proportions (head 16, torso 16, legs 16), friendly but grown-up, clear hands and shoes. Three tones per colour, warm light from upper left, 1-pixel dark outline tinted to the local colour, never pure black. Four standing figures in one row, feet on the same line, wide gaps:
1) The museum curator, a young field geologist, gender-neutral, short dark brown hair, warm skin, cream rolled-sleeve shirt, khaki field vest with two chest pockets, dark grey-blue work trousers, brown leather hiking boots, small olive backpack. FRONT view, arms relaxed.
2) The same curator, exact right-facing SIDE profile: head, torso, one arm and legs all in profile, backpack behind.
3) The same curator, BACK view, backpack visible.
4) A fossil preparator (lab technician), adult, brown hair tied back, round glasses, open white lab coat over a dark green apron, grey trousers, black shoes, one hand holding a thin preparation needle, FRONT view.

## 2 玩家走路（同一個對話，一張）

The same curator from figure 2, same size, same colours, same pixel size. An 8-frame walk cycle in one row, right-facing exact side profile, flat #FF00FF background, equal spacing, feet on one ground line. Frames: 1 right heel contact, legs wide apart; 2 weight down, front knee bent; 3 passing, left leg lifted behind the standing leg; 4 up, body one pixel higher, left leg swinging forward; 5 left heel contact, legs wide apart; 6 weight down; 7 passing, right leg lifted; 8 up. The far leg and far arm are one tone darker. Arms swing opposite to the legs. Head and torso stay identical in every frame.

## 3 技師工作（同一個對話，一張）

The same preparator from figure 4, same size and colours, three-quarter front view standing at nothing (no table), leaning slightly forward, both hands at waist height: one holds a small brush, the other a preparation needle. Two frames: hand down, hand 2 pixels up.
