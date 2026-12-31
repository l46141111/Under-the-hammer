# 圖鑑名稱的標籤和緞帶
2026/12/31 用 Gemini 一次生成四種：紙標籤、黃銅標籤框、紅緞帶、綠緞帶（raw.png，由上到下）。Wei 選黃銅標籤框，要小、放在格子下方；用法在 `src/art/48l`（`.dxl`）。
後製：`python tools/art/plates.py art/scenes/dex-plates/raw.png art/scenes/dex-plates/plates.json`。
拉長的方法：寬度重複正中間那一欄；黃銅框的高度重複第 5、14 列，兩側的釘子不變形；一格 1 px。沒收到的轉灰。
提示詞重點：每片 48×22 格、洋紅底、左右對稱、中間留空、只有一階亮一階暗。
