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


V1.18／V8.06（2026-12-12）：附加 U/I/O 由借用K勾選改為來源技能選單。共用 systems/attachment-skills.js 解析 skillKey，舊 useSkill=true 視為K，未選保留原生技能及能力加成；保持已持有、Lv120四階、附加1/3/5、不可自身及同一宿主重複來源資格。已接入所有角色原K、悟空U定海一棒/I定身術、悟空P1–P4（宿主傷害/免疫、護盾、火眼金睛依宿主普攻範圍、閃避），凱爾原生L三段單場一次（每槽獨立）。被動佔槽且常駐、按鈕不施放，不另複製給分身；主動使用宿主ATK與原始CD，限定不受多做，來源其他被動/附加不繼承。未解耦的悟空O/L、凱爾P1–P4及原型未定技能顯示待接入不可選；J為普攻、切換技為事件觸發，不列入。這是第一批移植效果，不是所有技能皆已解耦。保留原生技能及存檔，選單/技能頁與戰鬥顯示同步；語法及選擇/舊存檔相容模擬通過，實際桌機手機戰鬥回歸與部署待驗證。


V1.19／V8.07（2026-12-12）：依使用者指示將身外化身與法天象地改為宿主共用能力，開放選入 U/I/O。分身使用施放者角色索引、模型、能力、原生普攻及可複製主動技能，原地、延遲0.5秒；借用版原始12秒/CD60秒，僅在召喚成功後扣CD，保留同場一組分身的既有限制及不複製限定、分身、借用技；凱爾分身獨立斬擊計時與特效，不影響本體；原型醫療分身只重現特效、不替本體回血（分身無HP）。法天象地改以宿主模型巨大化，沿用地圖縱高、無敵、左右移動、全圖普攻、倍率及持續時間，其他技能/閃避禁用；借用版單場一次、結束宿主退場，不繼承悟空附加5救援。原生悟空規則保留，其他技能與資源存檔不變。凱爾被動仍待解耦。語法及核心接口模擬通過；實際桌機手機動畫/實戰及部署待驗證。


V1.20／V8.08（2026-12-12）：借用技能依來源角色實際附加階級（正式作戰開始時快照）繼承該技能對應強化，新增共用 profile/describe，裝配與技能說明同步顯示來源階級。悟空K附加1 CD3、U附加2 CD9、I附加3定身15秒、O附加4固定最大分身數（空格限制）/30秒/CD40、L附加5以宿主現有金剛護盾與生命作再部署代價並在場下依隊友擊殺回血；不免費附送P2護盾。凱爾K/L附加1範圍3×3、附加2子彈時間12%且施放者自身計時正常；附加3限定首次免CD在借用版單場一次且無CD的現行限制下無額外效果，未繼承來源P4解鎖重複施放；附加4/5切換效果不因借用K/L生效。仍使用宿主ATK及多做，不繼承其他被動、附加裝配、切換技或遞迴能力。保留舊存檔與原生技能規則，凱爾被動待解耦。語法與核心參數模擬通過；桌機手機實戰及Pages部署待驗證。
