# 重構前版本還原點（2026-12-13）
- 正式大廳 V1.23／戰鬥 V8.11
- 固定提交：`3b84386ffd529009537c03782cabf08e6dadd60d`
- 保留分支：`backup/v1.23-v8.11`（不參與開發，不更新）
- [原始碼 ZIP](https://github.com/alfonso9527/GameTest/archive/3b84386ffd529009537c03782cabf08e6dadd60d.zip)
- [原部署](https://github.com/alfonso9527/GameTest/actions/runs/48994532251)

Git 備份涵蓋所有受版本控制的程式、素材、關卡、文件。瀏覽器 localStorage/sessionStorage/IndexedDB 個人進度不在 Git 內。本次重構不變更其 schema/鍵名；若往後需跨版本遷移，先另行備份及驗證。

只需檢視舊版：下載 ZIP，解壓後在本機啟動 HTTP 靜態伺服器，避免直接 file:// 開啟。用 Git 亦可在乾淨工作區以 `git switch --detach 3b84386ffd529009537c03782cabf08e6dadd60d` 檢視。GitHub Pages 的 v 查詢參數不是固定歷史版本網址。

正式還原：先確認 main 最新 SHA，保存目前版，建立還原分支，以固定提交 tree 生成以最新 main 為父提交的新還原提交，測試後開 PR 合併再部署。不強推、不改歷史、不自動刪除玩家存檔。
