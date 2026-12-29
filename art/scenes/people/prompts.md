# 人物重畫

- 2026/12/28 Wei：「人可以全部重畫」「希望不要太AI」。
- 逐格手排的兩版都被退（「有點醜 可以可愛一點嗎 然後二頭身 或是三頭身」「人物還是醜 可以全部打掉重畫嗎」），程式已刪。
- 現在：用 Gemini 畫三種畫風的草稿，再用 `tools/art/people.py` 還原成一格一像素。`style-a.png` 玩具感、`style-b.png` 掌機感、`style-c.png` 繪本感。Wei 選丙，再加邊框：`style-c-outline.png`（`people.py` 的 `outline()`），所有人物照這張畫。

有用的寫法：全平 #FF00FF 底、寫明「only about 30 by 46 big square pixels」、眼睛寫「small solid dark dots without any white」（不然會畫成瞪人）、一張最多兩三個人。沒寫明格數時會畫得太細，縮小會糊。

側面的走路：同一個 Gemini 對話接著送，一次兩三個姿勢，寫明「head and scarf pixel-identical」就會保持一樣。要近的那隻手往前擺，得寫「the big sleeve closest to the viewer is drawn IN FRONT of the chest」。左右腳交換用 `tools/art/side.py` 換深淺，不用另外生。
