# 核心系統重構交接（2026-12-13）
使用繁體中文。接手前先確認 GitHub main 與 PR 最新 SHA，閱讀 AGENTS.md、PROGRESS、RULES、ROADMAP、CHARACTERS、ASSETS、CHANGELOG、CHARACTER_MODULES、REFACTOR_V2。本文件不替代最新程式或使用者指示。
- 正式版基準：V1.24／V8.12，`3bc81b56459750ec265630fd5b818c61d475da39`，Pages 與 34 項邏輯、桌機/手機 Chromium 冒煙通過。
- V1.23／V8.11 完整備份：backup/v1.23-v8.11，固定 SHA 3b84386ffd529009537c03782cabf08e6dadd60d；見 RESTORE_BASELINE.md。個人瀏覽器存檔不在 Git 備份。
- 最新重構：refactor/v2-battle-core，候選 V1.25／V8.13，程式提交 `a93eb8e06cf56525da8ed635db9f140781043316`；CI 待確認，通過後才合併。此文件提交可能是後續 SHA。
- 第一批拆分已使 index/game HTML 約八千字元；入口 ui/lobby/app.js、battle/app.js 尚集中。第二批已抽離 state reset 工廠、實體 ID、clock、cooldown、events。事件只是觀察，不驅動被動；原生/借用技能仍未共用執行器；即時狀態仍有 legacy 變數。
- 測試入口：node tests/run.cjs；tests/browser-smoke.cjs 需要 CI 安裝 Playwright。新版 40 項邏輯案例及瀏覽器部署/開始/實體事件觀察待 CI。不能把冒煙測試視為全技能或美術驗證。
- 下一階段：先抽離傷害、弱點、護盾和控制，再統一技能執行（caster/source/slot/skill）、逐步遷移凱爾及悟空，動畫控制、特效與命中時序分離。每階段保存相容性，禁止擅改數值、素材或存檔。
- 不強推，不覆蓋其他助手提交；重查 main、使用 PR、CI 全綠後合併。若新對話，直接以 GitHub 最新程式與文件為基準，不必重述整段聊天。
