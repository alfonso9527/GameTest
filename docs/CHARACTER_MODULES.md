# 角色模組架構（第一階段）

## 現行目錄

- `systems/character-registry.js`：驗證、註冊、封存、查詢；無 DOM、戰鬥狀態、存檔操作。
- `characters/<ID>/character.js`：一個角色一份資料。素材仍在 `assets/characters/<ID>/`。
- `characters/manifest.js`：正式角色 ID／歷史戰鬥索引順序，全部註冊後封存。
- `cultivation-stats.js`：共用等級與突破公式，基礎五維來自 registry。
- `index.html`：大廳、動態技能／培養顯示、資源與帳號。
- `game.html`：現行戰鬥執行、動畫、技能狀態。

## 資料接口

`BDCharacters.register({battleIndex, starter, catalog, stats, battle, skills, additional, switchSkill})`：

| 欄位 | 定義 |
|---|---|
| battleIndex | 穩定戰鬥索引，既有角色不可更動 |
| starter | 是否納入原初始收藏 |
| catalog | id、name、rarity、role、color、portrait、選填 fullPortrait |
| stats | hp、attack、attackInterval（秒）、moveSpeed、dodgeSpeed |
| battle | name（戰鬥定位）、range（既有單位）、skill、portrait、callSign、hairColor |
| skills | key、kind、name、description、icon、params、requiredTier；目前為靜態顯示資料 |
| additional | 五階說明陣列；未設計角色為空陣列 |
| switchSkill | 已定義切換技說明或 null |

`BDCharacters.ready()` 提供封存後的 catalog、ids、starters、stats、rarities；`get(id)` 回傳唯讀定義。battleTypes() 與 battleArt() 建立新的可變陣列，供現有戰鬥狀態使用。skillSlots(id)、additionalEffects(id)、switchSkill(id) 回傳資料副本，避免動態 UI 汙染原始定義。

## 相容性

0 vanguard、1 defender、2 sniper、3 caster、4 medic、5 sun_wukong_great_sage、6 kyle。舊角色 ID、索引、帳號與存檔鍵名保持不變；角色清單依原始順序載入。大廳與戰鬥在 cultivation-stats.js 之前同步載入 registry、各角色資料及 manifest。增修角色時同步更新兩頁資源版本／載入列表；不要使用任意使用者 JS 或 eval 執行角色資料。

## 下一階段（尚未實裝）

1. 建立可測試的戰鬥角色生命週期與技能執行接口（初始化、部署／切換、普通攻擊、施法、每幀更新、退場）；先保持原有呼叫行為。
2. 抽離共用目標選擇、傷害、控制、冷卻、動畫執行工具；逐步遷移凱爾，再遷移悟空，保留特殊技能接口。
3. 讓技能靜態參數與執行共享資料，消除目前仍存在的技能描述／執行常數重複；用資料驗證與測試確保一致。
4. 角色編輯器只輸出驗證後的資料與已登記的效果模組；不執行任意程式。完成隔離試玩後才上架。

第一階段資料拆分不等同於角色編譯器或自由技能積木已完成。新增角色仍需確認所有戰鬥、卡框、動畫與養成分支可用。
