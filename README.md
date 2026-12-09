# 邊境防線（GameTest）

2D 俯視角像素風單角色動作塔防遊戲。開發中，尚非正式營運版本。

- [遊戲大廳](https://alfonso9527.github.io/GameTest/)
- [戰鬥測試](https://alfonso9527.github.io/GameTest/game.html?v=7.53)
- [培養](https://alfonso9527.github.io/GameTest/index.html?v=0.66#training)
- [編隊](https://alfonso9527.github.io/GameTest/index.html?v=0.66#squad)
- [商店](https://alfonso9527.github.io/GameTest/index.html?v=0.66#shop)

## 新開發對話從這裡開始

1. 讀取 [AGENTS.md](AGENTS.md)。
2. 讀取 [目前進度](docs/PROGRESS.md) 與 [共用規則](docs/RULES.md)。
3. 依分工閱讀 [開發計畫](docs/ROADMAP.md)、[角色規格](docs/CHARACTERS.md)、[美術規格](docs/ASSETS.md)。
4. 檢查 [更新紀錄](docs/CHANGELOG.md) 及最新 main 提交。文件不可取代實際程式碼。

## 現有架構

| 檔案 | 職責 |
|---|---|
| index.html | 帳號、大廳、抽卡、編隊、培養、特質、商店等 |
| game.html | 地圖、戰鬥、操作、敵人、角色技能及特效 |
| cultivation-stats.js | 共用基礎能力、成長公式、突破與存檔讀取 |
| admin.html | 後台介面原型 |
| portal.css | 共用入口樣式 |
| assets/ | 角色、敵人、介面等美術資源 |

目前為 GitHub Pages 靜態網站，帳號及遊戲進度主要存於瀏覽器 localStorage，登入工作階段使用 sessionStorage。沒有正式伺服器、跨裝置同步或可信任的管理權限。不要將測試資料當成正式經濟或帳號系統。

本次文件基準：2026-12-08，程式提交 0c2da30da82dace20d6e809cee5be0ef16f3e08b，大廳 V0.55、戰鬥 V7.43。文件提交不變更程式版本。

2026-12-08 後續：大廳 V0.58、戰鬥 V7.46，貓妖（wraith_beast）三張原始 WebP 已納入專案，第一波第一隻即出場，後續各波混入，生成不受素材載入影響，無須手動匯入。詳見 PROGRESS 與 ASSETS。

2026-12-09：大廳 V0.59、戰鬥 V7.47，新增大型蛇妖與熊妖，三組動畫已加入專案，測試關第一波依序生成貓妖、蛇妖、熊妖，保留原波次數量。正式能力待定。

2026-12-09：大廳 V0.60、戰鬥 V7.48，蛇妖與熊妖改用六張重新去背的透明 PNG；其他敵人保留 WebP。原數值、波次及動畫定位不變。

2026-12-09：大廳 V0.61，角色突破成功並保存後，自動返回同角色等級分頁並保留成功訊息；未成功則留在突破頁。戰鬥仍 V7.48。

2026-12-09：大廳 V0.62、戰鬥 V7.49，原 Boss 換為暴君，地圖上緣顯示獨立 Boss 血條與名稱，普通小怪保留小血條但移除頭頂名稱。

2026-12-09：大廳 V0.63、戰鬥 V7.50，所有敵人攻擊動畫播放期間鎖定路徑位移，動畫結束才恢復移動。

2026-12-09：大廳 V0.64、戰鬥 V7.51，戰鬥移除常駐右欄，準備右下開始、作戰卡片滑下、右側冷卻技能圖示、Tab 戰術抽屜（12% 子彈時間、換角、暫停、退出）。

2026-12-09：大廳 V0.65、戰鬥 V7.52，戰鬥底部卡片只顯示圖片，開始／暫停／退出固定右下，成功換角自動關閉 Tab 抽屜並恢復戰鬥。

2026-12-09：大廳 V0.66、戰鬥 V7.53，戰鬥部署與 Tab 卡片沿用培養頁 N／MY 原始稀有度框及裁切比例，只顯示圖像。
