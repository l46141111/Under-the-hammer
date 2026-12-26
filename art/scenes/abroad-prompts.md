# 國外的展和店：提示詞

2026/12/26 用 Nano Banana 3 生的，一個場景一個對話，完整的提示詞都在對話裡：

| 場景 | 資料夾 | Gemini 對話 |
| --- | --- | --- |
| 慕尼黑礦物展 | `munich/` | https://gemini.google.com/app/a092960512c6da6d |
| Tucson 礦物展 | `tucson/` | https://gemini.google.com/app/4cd31221e672f19b |
| 德國 Eichstätt 的店 | `store-de/` | https://gemini.google.com/app/48703cd322f69127 |
| 美國的店 | `store-us/` | https://gemini.google.com/app/efbbaee95ccf8878 |
| 英國 Lyme Regis 的店 | `store-uk/` | https://gemini.google.com/app/8f7b30bc5ef67d5f |
| 摩洛哥 Erfoud 的店 | `store-ma/` | https://gemini.google.com/app/fc9d7b8cb1efbead |

三種圖的寫法跟 `hall/prompts.md` 一樣，差別只有主題。重生時記得：

- **完整場景**：`16:9`、`440x248 pixels`，五層各寫一句。結尾固定寫 No people, no animals, no fossils, no bones, no shells, no text。
- **部件表**：每件寫「幾寬比幾高」，例如 display cabinet, 9 wide by 10 tall；櫃子寫 completely EMPTY，標本由遊戲擺。還要寫 seen exactly from the front，不然會變成斜的。
- **空場地**：從上到下寫每一層佔高度的百分之幾。Gemini 不會照得很準，差的在 `src/art/48f` 的 `rows` 切。
- Gemini 忙的時候會回「encountered an error」或說這一輪的次數用完，等一下再送一次就好。

後製：六個場景各自 `python tools/art/sheet.py art/scenes/<場景>/recipe.json`，再一起打包：

```
python tools/art/pack.py src/assets/48e-國外展店圖.js ART_ABROAD munich tucson store-us store-uk store-de store-ma
```
