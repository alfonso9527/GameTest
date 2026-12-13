# 核心系統重構交接（2026-12-13）
使用繁體中文。接手先確認 GitHub main、PR、Actions 最新 SHA，讀 AGENTS.md、PROGRESS、RULES、ROADMAP、CHARACTERS、ASSETS、CHANGELOG、CHARACTER_MODULES、REFACTOR_V2。本文件不替代最新程式及使用者指示。
- 正式基準：V1.25／V8.13，`60f421de90460b49fe015010b2ef9c8885a5f2a3`，Pages、40 項邏輯、桌機/手機 Chromium 冒煙成功。
- V1.23／V8.11 舊版完整備份：backup/v1.23-v8.11，SHA 3b84386ffd529009537c03782cabf08e6dadd60d，見 RESTORE_BASELINE.md。瀏覽器個人存檔不在 Git 備份。
- 第三批候選 V1.26／V8.14：refactor/v2-combat-mechanics。damage、weakness、shield、status 已抽離且 app 接入；依賴透過函式參數注入，保留角色專屬規則及教學。首輪程式提交 `9966db200015a6b551c94385478c16ee6cbe8afa`，此文件提交另含火眼金睛保護時鐘補正；CI 待確認，通過後才合併。
- 既有 HTML、CSS、UI、save/resources/squad、terrain/frame、state/clock/events/cooldown 模組保留。事件僅供觀察，不能驅動被動或遞迴。app 仍有即時全域狀態、技能調度、動畫。
- node tests/run.cjs（51 項案例）；tests/browser-smoke.cjs 由 CI 安裝 Playwright。基本瀏覽器操作不代表全技能、動畫或實機效能驗證。
- 下一步：統一技能執行器（caster/source/slot/skill）、原生與借用及分身同路徑，角色事件順序，動畫控制器，先遷移凱爾再悟空。完成後做章節解鎖與通關紀錄，朝第一章完整可玩測試版前進。
- 不強推、不覆蓋其他助手成果；重查 main，使用 PR，CI 全綠才合併。不要擅改角色數值、素材、存檔或現有玩法。
