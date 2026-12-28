# 人物重畫

- 2026/12/28 Wei：「人可以全部重畫」「希望不要太AI」。
- 逐格手排的兩版都被退（「有點醜 可以可愛一點嗎 然後二頭身 或是三頭身」「人物還是醜 可以全部打掉重畫嗎」），程式已刪。
- 現在：用 Gemini 畫三種畫風的草稿，再用 `tools/art/people.py` 還原成一格一像素。`style-a.png` 玩具感、`style-b.png` 掌機感、`style-c.png` 繪本感。Wei 選丙，再加邊框：`style-c-outline.png`（`people.py` 的 `outline()`），所有人物照這張畫。

有用的寫法：全平 #FF00FF 底、寫明「only about 30 by 46 big square pixels」、眼睛寫「small solid dark dots without any white」（不然會畫成瞪人）、一張最多兩三個人。沒寫明格數時會畫得太細，縮小會糊。
