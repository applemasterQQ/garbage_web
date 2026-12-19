# GarbageTools 共用工作規則

Codex 和 Gemini 在同一個 Git 工作目錄協作。開始前必讀 [共用交接紀錄](./docs/HANDOFF.md) 的「協作流程」、未完成事項與最後一筆紀錄。這是兩個助手共用的專案記憶。

1. 先確認 git rev-parse --show-toplevel、git status -sb、git log -3 --oneline。正式發布分支為 feature/daily-tools-tw，保留主分支。勿把舊下載副本覆蓋回此處。
2. 修改前先把負責範圍寫入交接紀錄。其他人正在修改相同檔案時先協調，勿清除、覆寫、儲藏或提交對方的工作。只暫存自己核對過的路徑。
3. 每次實作、調查、發布或中斷前，都要在同一份 docs/HANDOFF.md 追加已做事項、驗證結果、未完成工作與下一步。可用 node scripts/handoff.cjs --help。不要只留在私人對話。
4. 工作紀錄不放帳號、憑證、私人路徑、原始分析資料或個資。ga/ 僅供本機參考。每日 SEO 分析只能提供建議與草稿，需使用者核准才修改網站。
