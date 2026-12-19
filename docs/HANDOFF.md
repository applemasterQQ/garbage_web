# GarbageTools 共用交接紀錄

這份紀錄供 Gemini、Codex 與維護者共用。日期以台北時間為準，最新工作附在檔尾。版本以實際 Git 狀態為準，舊紀錄不代表目前的線上狀態。

## 協作流程

- 專案根目錄就是含 AGENTS.md、GEMINI.md 的 Git 工作目錄。Cloudflare Pages 發布 daily-tools/。只在 feature/daily-tools-tw 整合。確認分支與差異後再開始，不能因另一位助手修改中就直接重設檔案。
- 每項工作在開始與結束時分別追加紀錄。開始時列出要動的路徑，結束時寫明驗證、是否提交與部署、下一步。讀取最後幾筆即可接續，先前工作若被取代請追加更正。兩邊若同時執行，避免編輯相同檔案。可從根目錄執行以下指令，也可以手動追加。

~~~sh
node scripts/handoff.cjs "Gemini" "開始" "任務與預計修改的路徑" "目前基準" "接下來要做的事"
node scripts/handoff.cjs "Codex" "完成" "實際修改檔案" "通過與未通過的測試" "後續與發布狀態"
~~~

- ga/ 是本機 Search Console 匯出資料，不放進公開倉庫或網站。勿記錄登入資訊、私密連結或個人資料。每日 SEO 報告只提供建議與草稿，待使用者核准後才改網站。公告、法規及優惠要標示適用市場、查核日期與來源。
- 記錄更新是協作規則，工具不會監聽另一個助手的私人對話。新工作階段若沒有自動讀入專案說明，先要求讀取 docs/HANDOFF.md。

## 變更與驗證

- 擴充工具在 daily-tools/ 下各語系的 extras/。分類清單 scripts/catalog.json，產生器 scripts/build-catalog.cjs，共用搜尋 daily-tools/filter.js。不要只改生成後的目錄。新增頁面核對 canonical、hreflang、語言切換及顯示文案。
- 在確認相關路徑未被其他人編輯後執行生成器。檢查 diff，特別注意 sitemap.xml 的圖片資料。公式清單與測試參考 scripts/formulas.md。

~~~sh
node scripts/build-catalog.cjs
node scripts/audit-site.cjs
node scripts/check-formulas.cjs
node --check daily-tools/_worker.js
git diff --check
~~~

- GitHub Actions 的 .github/workflows/site-qa.yml 會用 WebKit 測試 8 語、3 種手機寬度。發布後核對 Cloudflare Production、正式網域、Sitemap 和本次修改的頁面。站內可達與搜尋引擎實際收錄要分開判斷。

## 接手基準與待辦

2026-12-19 接手時，工作目錄原基準為 97145f6，正式站為 d8f03a4。保留在本機的整合前備份與名為 Gemini pre-integration 97145f6 的 Git stash 可供查閱，請按名稱查找，勿直接套用整包。未提交修改來源混合，不能把所有差異都歸給同一位作者。

- 舊版 Sitemap 網址及共用引擎工具 ID 已在新版找到。新版已有節慶圖片企劃、ES／PT-BR 工具試點、台灣與旅遊優惠、假名、賀卡、圖片與 PDF、行事曆、文章和八語目錄搜尋。舊版的搜尋選取方式及稅率不可回填。
- 本次比對發現 44 份已修改的工具頁主內容與新版有差異，包含多語文案與年度變動，尚未逐句審查。優先核對日本地方稅、假名與抽籤頁的語意，再評估其餘差異，避免重複開發。
- 公式管理含 25 項工具。台美所得稅級距已查核，其餘 23 項的 review-required 狀態應逐一依市場及官方來源處理。數值回歸測試不是法規查核。印尼 THR 未確認新年度前保留 2026 標示。
- SEO_LOCALIZATION_MARKET_AND_POLICY_PLAN.md 是歷史規劃。當中的 385 頁是舊基準。桌面側欄及手機抽屜是提案，未定案。越南文及泰文仍待母語校閱。
- 目前已有每日 09:00 SEO 分析及每月台灣優惠工作，建立新排程前先確認既有排程，避免重複。GSC 已成功試讀。使用者指定的候選來源包括 Calling Taiwan、EWDNA、Money101，發布優惠以官方條款與有效期限為準。

## 工作日誌


### 2026-12-19 15:16 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ d8f03a4
- 工作與範圍　整合共用目錄至 d8f03a4，新增 AGENTS.md、GEMINI.md、docs/HANDOFF.md 和 scripts/handoff.cjs，排除 ga/。44 份工具頁差異分為 18 項工具，其中 31 頁的設定資料不同。保留新版，舊稿可由本機 stash 比對。
- 檢查結果　靜態檢查 417 頁、226 組設定，公式 25 項共 85 個案例及 Worker 語法通過。未變更正式站。
- 下一步　比較設定時優先檢查 au-super、ca-rrsp、ca-tfsa、currency-split、furusato-nozei、income-tax-tw、jp-medical-tax、uk-isa、us-401k、us-federal-tax、number-to-chinese。其餘 7 項為 in-gst、kana-converter、luggage-allowance、tax-refund、discount-compare、jp-era、random-picker 的說明或標記差異。
