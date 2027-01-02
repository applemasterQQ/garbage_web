# GarbageTools 共用交接紀錄

這份紀錄供 Gemini、Codex 與維護者共用。日期以台北時間為準，最新工作附在檔尾。版本以實際 Git 狀態為準，舊紀錄不代表目前的線上狀態。

## 協作流程

- 專案根目錄就是含 AGENTS.md、GEMINI.md 的 Git 工作目錄。Cloudflare Pages 發布 daily-tools/。每個新功能或修復從最新 develop 各開一支 feature/<主題>，以同庫 PR 合併至 develop。正式版只接受同庫 develop → main 的 PR。等待 PR source 與 site 通過，再由授權維護者合併。禁止強推或刪除受保護分支。管理員緊急處置後須補交接紀錄。舊 feature/daily-tools-tw 不再接受開發。確認分支與差異後再開始，不能因另一位助手修改中就直接重設檔案。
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

### 2026-12-19 15:18 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 29e028a
- 工作與範圍　例行檢查，未改站
- 檢查結果　首頁、工具目錄、417 筆 Sitemap 與 robots.txt 可讀，09:00 排程啟用
- 下一步　等下次 Search Console 報告，留意資料截止日

### 2026-12-19 15:58 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 29e028a
- 工作與範圍　評估 Analytics Advisor 與每日 SEO 報告，唯讀
- 檢查結果　GSC Wizard 沒有 GA4 授權，417 頁中 387 頁直接引用同意腳本，未驗證實際事件
- 下一步　先核對文章追蹤覆蓋與 GA4 即時資料，經核准再加入不帶輸入值的完成事件

### 2026-12-19 17:07 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 29e028a
- 工作與範圍　確認 GA4 授權與網站綁定，取代前筆未授權狀態
- 檢查結果　GSC Wizard 已能讀取 GarbageTools Website 的 GA4 API 報表，時區 Asia/Taipei
- 下一步　尚未更改每日排程或追蹤事件。待核對追蹤缺口及內部測試流量。

### 2026-12-19 17:09 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ 29e028a
- 工作與範圍　P5 追蹤涵蓋、事件、驗證、排程，daily-tools 和 scripts
- 檢查結果　基準 d8f03a4，保留共用交接
- 下一步　檢查同意與資料最小化

### 2026-12-19 18:03 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 5d7f85b
- 工作與範圍　P5.1–5 已發布 edd2d6b。八語共用 gt-consent.js，v2 保留舊拒絕、舊同意需再選。每日九點 SEO 加 GA4，週一依各事件活躍使用者列工具榜，僅建議與草稿。P5.6 等 AdSense 狀態和收益來源。
- 檢查結果　417 頁同意程式檢查、85 個公式案例、預覽 WebKit、正式站 59 個網址比對通過。未製造 GA 流量，檢查時即時事件空白。交接資料只保留本機。
- 下一步　tool_start/complete/error 每頁各限一次，成果代表互動後算出結果。下載是觸發，複製是成功。affiliate_click 只認 sponsored 或 data-affiliate。請觀察首批真實事件並檢查 GA4 加強型評估設定，無可驗證收益勿推估。

### 2026-12-20 08:22 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ 5d7f85b
- 工作與範圍　既有工具優化與中文網址架構評估
- 檢查結果　檢查 GSC 與首頁
- 下一步　暫不搬遷網址

### 2026-12-20 08:30 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ ef2fa13
- 工作與範圍　32a0b25 改善中英日 amount 與 number-to-chinese，修正億萬跨組補零、全形及千分位貼上、快捷範例與複製
- 檢查結果　10,000 筆整數交叉比對、WebKit、正式網域 13 個檔案通過，Sitemap 417 筆
- 下一步　中文根路徑下 142 個網址含首頁，暫留原址與 x-default。首頁保留工具搜尋、品牌介紹使用 /about，中文品牌名稱尚未定案。下一批考慮假名轉換與常用姓名讀音。

### 2026-12-20 08:33 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ ef2fa13
- 工作與範圍　P6.2–P7 分工，保留中文網址，新增品牌首頁及各工具改善
- 檢查結果　確認共用目錄
- 下一步　各區獨立測試後整合

### 2026-12-20 08:42 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ bf9eb85
- 工作與範圍　P6.2–P7 已發布 17f48bc。三組 sub-agent 負責假名與賀卡、房貸與工作天、圖片與 PDF。主線完成優惠比較與到期篩選、品牌首頁及驗證。允許平行分工已寫入兩份助手規則。
- 檢查結果　417 頁、85 個數值案例、預覽 WebKit、Cloudflare 部署及正式站 35 項比對通過。保留原繁中根網址和 /about，八語首頁入口導向各自工具目錄。
- 下一步　跨國工作日限 2027，優惠為手動輸入兩張券比較。PDF 預覽視瀏覽器而定。未操作或發布 Threads。後續觀察工具互動及手機使用回饋。

### 2026-12-20 08:44 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ 71ab3f8
- 工作與範圍　繁中作者筆名與署名一致性
- 檢查結果　檢查文章、作者頁及機器可讀資料
- 下一步　保留外語署名

### 2026-12-20 08:48 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ a3b6b93
- 工作與範圍　繁中編輯筆名統一為林語桐（writer-0，15篇）與陳柏衡（writer-1，16篇）。保留編輯筆名及 AI 輔助說明，外語與維護署名不變。已發布 1541dd7。
- 檢查結果　10 篇 Blog、21 篇教學的作者連結、meta 與結構化資料一致。正式站 34 個變更頁和另外 4 個網址比對通過。
- 下一步　後續繁中文章沿用兩個作者頁錨點，勿套用舊版筆名。

### 2026-12-20 08:50 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ a3b6b93
- 工作與範圍　每日原創文章產稿整合
- 檢查結果　檢查既有排程及文章
- 下一步　保留人工核准

### 2026-12-20 08:52 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ a3b6b93
- 工作與範圍　已更新每日 09:00 原排程，每次一篇完整繁中草稿，週一保留工具榜。首篇 docs/drafts/photo-100kb.md
- 檢查結果　確認 ACTIVE 與功能文案，未部署
- 下一步　等核准再發布；避免重複照片壓縮題目

### 2026-12-20 08:52 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ a3b6b93
- 工作與範圍　繁中作者頁與插畫頭像
- 檢查結果　保留編輯筆名揭露
- 下一步　依現有作品介紹

### 2026-12-20 08:56 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ a47c627
- 工作與範圍　繁中作者頁 dcbe593。依使用者確認兩位都是科技業工程師，保留編輯筆名、AI 插畫和內容輔助說明。
- 檢查結果　正式頁與兩張 JPEG 比對通過，共 31 篇不重複作品，417 頁站內檢查通過。
- 下一步　學校、任職公司、職級、年資與證照未提供，勿自行補寫。

### 2026-12-20 09:08 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ a47c627
- 工作與範圍　日本退稅機制、近期 GSC 關鍵字與繁中優化
- 檢查結果　確認版本與官方規範
- 下一步　更新計算、文章和測試

### 2026-12-20 09:21 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ a4e8f76
- 工作與範圍　98ee6d0 日本混合稅率退稅、出境教學與繁中金額、全半形及假名優化。GSC 12/12–18 網頁曝光466 點擊1，日本退稅怎麼算與日幣退稅計算機各1次曝光
- 檢查結果　85項公式、退稅邊界、預覽與正式 CI 和 Cloudflare 通過，正式18/18一致，Sitemap 418
- 下一步　觀察新文章及工具搜尋表現，未動私人草稿

### 2026-12-20 17:28 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ a4e8f76
- 工作與範圍　P7–P15 與繁中既有分類擴充，daily-tools、scripts 測試
- 檢查結果　確認正式分支與工作區
- 下一步　檢查新分類與工具後發布

### 2026-12-20 17:42 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 36c553b
- 工作與範圍　cc8918f 台灣 P7–15 與既有分類，13 組 105 項，21 既有頁導流。修改 daily-tools/kits/*.js 後執行 node scripts/build-catalog.cjs 重建頁面
- 檢查結果　預覽及正式 CI 與 Cloudflare 成功，正式 58/58 比對一致，431 sitemap，85+13 試算回歸
- 下一步　僅繁中，地區清運為外部查詢，跨年度核對租金補貼與考期。未動其他本機草稿

### 2026-12-20 18:10 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ 36c553b
- 工作與範圍　防禦性程式審查、P16–20、回訪功能與發布
- 檢查結果　檢查版本與資料來源
- 下一步　修正後測試

### 2026-12-20 22:51 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 95536b2
- 工作與範圍　e945ef2 已正式發布 P16–20 五頁、5 張 SVG、安裝與收藏、隱私強化。審查見 docs/GarbageTools-Security-2026-12-20.md。每日 9 時唯讀報告新增新聞選題
- 檢查結果　預覽正式 CI、Cloudflare、36 項比對通過，436 sitemap，18 資料請求經重試均有回應；國道路段與車速初次 502 後恢復。敏感工作頁不載入 GA
- 下一步　注意公車到站、AQI、紫外線、停班停課與部分設施目前為官方或地圖入口，未取得免費免金鑰即時來源。監看國道服務及免費額度。未啟用付費服務

### 2026-12-21 22:43 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 95536b2
- 工作與範圍　GSC 索引通知唯讀核對，未改站
- 檢查結果　12/18 報表 349 已收錄、51 未收錄。HTTP 首頁正常 301，12/19 審查 vi/th toolbox 已收錄，id/toolbox 仍選 id/。Sitemap 436 無錯誤
- 下一步　建議整合印尼語重複目錄或差異化，47 未收錄樣本 3 筆已收錄，等報表更新

### 2026-12-21 22:45 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ 95536b2
- 工作與範圍　多語系首頁和目錄差異化
- 檢查結果　核對既有內容
- 下一步　驗證發布

### 2026-12-21 23:01 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 081b77c
- 工作與範圍　已發布 108f304 印尼越南泰國首頁旅費試算及目錄分流
- 檢查結果　WebKit通過，正式六頁與JS CSS和436筆Sitemap一致
- 下一步　待 Google 重爬 id/toolbox

### 2026-12-23 23:00 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ 081b77c
- 工作與範圍　AdSense 內容品質修正 daily-tools 首頁、工具頁與指南
- 檢查結果　正式版 108f304
- 下一步　驗證後送審

### 2026-12-23 23:09 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ aea0a7a
- 工作與範圍　bbe6b24 首頁導覽、教學數目、八頁實例、404。AdSense 缺乏價值的內容已要求複查
- 檢查結果　預覽 CI 通過，正式站比對通過，AdSense 正在接受審查
- 下一步　等待 Google 結果，勿重送。假名教學在 /ja/blog/furigana-form

### 2026-12-23 23:16 台北時間 · Codex · 開始

- 記錄時版本 feature/daily-tools-tw @ aea0a7a
- 工作與範圍　青安專區及房貸入口、搜尋、教學與測試
- 檢查結果　基準 bbe6b24
- 下一步　按國庫署規則驗證

### 2026-12-24 00:08 台北時間 · Codex · 完成

- 記錄時版本 feature/daily-tools-tw @ 08fcb2f
- 工作與範圍　f3c99ff 台灣一段式青安試算、四題整合教學、每日唯讀政策追蹤
- 檢查結果　預覽 WebKit、公式與邊界測試通過，正式九項比對一致，Sitemap 437
- 下一步　追蹤國庫署基準變動，維持普通房貸獨立

### 2026-12-24 21:09 台北時間 · Gemini · 開始

- 記錄時版本 feature/daily-tools-tw @ 08fcb2f
- 工作與範圍　依使用者指示處理交接紀錄待辦：查核 scripts/formulas.json 的 review-required 公式與官方來源、比對 stash@{0} 與新版工具頁差異、核對 docs/drafts/photo-100kb.md 技術細節與 blog 結構、檢查線上 id/toolbox 與 sitemap。不重送 AdSense、不更動 main、不擅自發佈未經個別確認的新文章。
- 檢查結果　基準 feature/daily-tools-tw @ 08fcb2f (ahead 13)，本機未安裝 node。
- 下一步　讀取 extras-engine.js 與官方來源查核結果，整理可修正項目與驗證報告。

### 2026-12-24 21:11 台北時間 · Gemini · 完成

- 記錄時版本 feature/daily-tools-tw @ 08fcb2f
- 工作與範圍　修改 scripts/formulas.json、scripts/check-formulas.cjs、scripts/formulas.md、docs/HANDOFF.md。完成全部 23 項 review-required 查核並更新為 rule-verified（15）或 formula-verified（8），保留 brackets-checked（2）；補齊 au-gst（ATO）與 uk-vat（GOV.UK）官方連結。同步更新 check-formulas.cjs 與 formulas.md 支援新狀態。未改動 daily-tools 正式網頁，未重送 AdSense，未更動 main。
- 查核重點　澳洲 SG 2025-26/2026-27 皆為 12%；加拿大 TFSA 2026 $7,000 / 2027 $7,500；美國 401(k) 2026 $24,500 / 2027 $25,500；英國 ISA 2026/27 £20,000、VAT 標準 20%；印度 GST 2.0（2025-09-22）簡化為 5%/18%/40%；台灣二代健保 2.11%、上限 1,000 萬、一般門檻 20,000（兼職薪資門檻為 2026 基本工資 29,500，頁面可調）；日本退稅依 2026-11-01 機場先付後退機制。
- 檢查結果　formulas.json JSON 解析通過（25/25，review-required 歸零）；git diff --check 通過；確認 daily-tools/extras/image-studio.html 存在，並檢視 stash@{0}（179 檔舊快照，未套用）。線上抽查 sitemap.xml（200，437 筆）、/id/、/id/toolbox、/vi/toolbox、/th/toolbox、/extras/qingan 皆為 HTTP 200。因本機未安裝 node，未執行 node scripts/check-formulas.cjs 與 audit-site.cjs，建議提交前於有 Node 的環境或 CI 跑過。
- 下一步　待使用者確認是否核准發布 docs/drafts/photo-100kb.md 及是否提交並推送 feature/daily-tools-tw（目前本地領先遠端 13 commits）；等待 Google AdSense 審查與 GSC 重爬 id/toolbox；越南文與泰文仍需母語者校閱。

### 2026-12-24 21:16 台北時間 · Gemini · 開始

- 記錄時版本 feature/daily-tools-tw @ 08fcb2f
- 工作與範圍　依使用者核准更新 nhi-premium（三語）、in-gst（三語）、發布 daily-tools/blog/photo-100kb.html 與更新 daily-tools/sitemap.xml。
- 檢查結果　nhi-premium 原僅寫 20,000 元未區分 2026 兼職門檻 29,500 元；in-gst 繁中 H1/JSON-LD 仍寫舊版四級距，英日文官方連結混有繁中字樣。
- 下一步　完成修正後執行 XML / git diff --check 驗證。

### 2026-12-24 21:17 台北時間 · Gemini · 完成

- 記錄時版本 feature/daily-tools-tw @ 08fcb2f
- 工作與範圍　更新 daily-tools/{,en/,ja/}extras/nhi-premium.html（區分一般門檻 20,000 與 2026 兼職基本工資門檻 29,500）、daily-tools/{,en/,ja/}extras/in-gst.html（繁中標題改為「2025 稅制」，英日文官方連結改為在地語言）、新增 daily-tools/blog/photo-100kb.html（林語桐、2026-12-24）並加入 daily-tools/sitemap.xml（437 → 438）。
- 檢查結果　sitemap.xml 438 筆與 git diff --check 驗證中；本機無 node，未跑 check-formulas.cjs / audit-site.cjs，亦未提交或推送。
- 下一步　待使用者確認是否提交並推送 feature/daily-tools-tw（目前本地 ahead 13），推送後由 CI 執行 Node 與 WebKit 檢查；AdSense 仍審查中勿重送。

### 2026-12-24 21:21 台北時間 · Gemini · 開始

- 記錄時版本 feature/daily-tools-tw @ 08fcb2f
- 工作與範圍　依使用者指示處理 12/24 日報：P0 修正 nhi-premium 所得類型／年度（2026 兼職 29,500、2027 兼職 30,900、一般 20,000、獎金逾投保金額 4 倍）與 5 組回歸測試；補上 2027 最低工資提醒（月薪 30,900／時薪 205）；P1 更新 jp-era、number-to-chinese、kana-converter 標題與說明；P2 發布 daily-tools/blog/pdf-merge-selected-pages.html 與更新 sitemap.xml。
- 檢查結果　讀取目標頁面並確認對應元件與官方連結（nhi.gov.tw、mol.gov.tw）。
- 下一步　驗證 JSON、Sitemap 筆數、git diff --check。

### 2026-12-24 21:22 台北時間 · Gemini · 完成

- 記錄時版本 feature/daily-tools-tw @ 08fcb2f
- 工作與範圍　修改 daily-tools/extras-engine.js、scripts/formulas.json、daily-tools/{,en/,ja/}extras/nhi-premium.html（升級為 5 欄位：單筆金額、所得類型、給付年度 2026/2027、當月投保金額、已領累計獎金，保留 2 參數相容；腳本升至 ?v=9 / ?v=8）、daily-tools/extras/salary-hourly.html、daily-tools/extras/weekday-overtime.html、daily-tools/ja/extras/jp-era.html、daily-tools/extras/number-to-chinese.html、daily-tools/extras/kana-converter.html、新增 daily-tools/blog/pdf-merge-selected-pages.html、更新 daily-tools/sitemap.xml（438 → 439）。
- 檢查結果　JSON（formulas.json 與三語 nhi-premium tool-config）、sitemap.xml（439 筆）與 git diff --check 驗證通過；本機無 node，未執行 check-formulas.cjs 與 audit-site.cjs。
- 下一步　建議在有 Node 的環境或 CI 跑完整公式與 WebKit 測試後推送；未動項目：元旦客運優惠（tpass-compare）、income-tax-tw 116 年度選項、GSC 曝光下降追蹤、GA4 事件驗證。AdSense 審查中勿重送。

### 2026-12-25 08:50 台北時間 · Gemini · 開始

- 記錄時版本 feature/daily-tools-tw @ 6010236
- 工作與範圍　新增不消耗 Codex/Plus 額度的每日 GSC SEO 日報自動化：scripts/daily-seo-report.mjs 與 .github/workflows/daily-seo-report.yml。支援 Gemini/OpenAI 輕量 API 產生唯讀建議摘要、Email 寄送（SMTP 或 Resend Secrets）、GitHub Actions Summary，以及可選的 docs/reports/latest.md（由 COMMIT_REPORT 變數控制，預設關閉避免公開原始數據）。
- 檢查結果　不含任何金鑰或帳號資訊；前次 commit 6010236 尚未推送（背景 push 因等待認證取消）。
- 下一步　建立腳本與 workflow 並完成語法與 diff 檢查。

### 2026-12-25 08:51 台北時間 · Gemini · 完成

- 記錄時版本 feature/daily-tools-tw @ 6010236
- 工作與範圍　新增 scripts/daily-seo-report.mjs（零相依性，使用 Node 內建 crypto/fetch 串接 GSC API 與 Gemini/OpenAI API，輸出 docs/reports/latest.md 與 GITHUB_STEP_SUMMARY）與 .github/workflows/daily-seo-report.yml（每日 09:00 台北時間、支援 SMTP 寄信、Artifact 保留 30 天、COMMIT_REPORT=true 才提交至 repo）。
- 檢查結果　不含金鑰／憑證／個資；git diff --check 通過；本機無 node，尚未實際執行腳本或推送。
- 下一步　使用者需於本機終端機執行 git push origin feature/daily-tools-tw（先推送 6010236 與本批檔案），並在 GitHub Secrets 設定 GSC_SERVICE_ACCOUNT_JSON、GEMINI_API_KEY（或 OPENAI_API_KEY）、SMTP_USERNAME/SMTP_PASSWORD/REPORT_EMAIL_TO。若 repo 為 Private 且希望 Codex/Gemini 直接讀取 repo 內日報，可將 GitHub Variable COMMIT_REPORT 設為 true。

### 2026-12-25 10:45 台北時間 · Gemini · 開始

- 記錄時版本 feature/daily-tools-tw @ ef4616b
- 工作與範圍　依 scripts/formulas.json 盤點 17 項法規／稅務工具 × 3 語（共 51 頁），補齊缺少的官方權威來源連結（8 頁：en/ja nhi-premium、三語 au-gst、三語 uk-vat）。

### 2026-12-25 10:45 台北時間 · Gemini · 完成

- 記錄時版本 feature/daily-tools-tw @ ef4616b
- 工作與範圍　補齊 daily-tools/{en,ja}/extras/nhi-premium.html（勞動部 2027 新制）、daily-tools/{,en/,ja/}extras/au-gst.html（ATO）、daily-tools/{,en/,ja/}extras/uk-vat.html（GOV.UK），皆附 rel="noopener"。
- 檢查結果　重新盤點 51 頁官方參考連結，缺漏歸零；git diff --check 通過。
- 下一步　待使用者推送至 origin/feature/daily-tools-tw。


### 2026-12-29 Codex 手機版 UX 認領
- feature/mobile-navigation 從 develop a60b512 開始。負責全站回頂、手機導覽與窄版驗收，獨立於 D1 分支。
- 471 個 Sitemap 頁面共用入口載入 site-nav.js/css。回頂按鈕依捲動距離顯示，輸入中隱藏，支援減少動畫與鍵盤。調整觸控區、語言選單，繁中英日長目錄收合且搜尋時保留符合分類。
- Chrome 模擬 320/390/768/1280、8 語系、手機頁尾 320–430 通過，未測實機 Safari。scripts/mobile-nav-qa.cjs、audit-site、check-privacy、diff --check 通過。尚未發 PR 或部署。與 D1 分支合併時交接檔需保留兩段。

### 2026-12-29 Codex 深耕 D1 認領
- feature/seo-depth-14d 基於 develop a60b512。和曆、國字、假名與共用 extras 介面，另查 GA4 缺列。勿重複修改。
- D1 已實作，未發布。和曆雙向欄位及改元邊界、角分改道及假名模式說明。補充字元按完整 Unicode 字元判斷。
- scripts/depth-qa.cjs 在 Chrome 320/390/1280 驗過三頁、同意前後及私密頁。正式 GA4 收件仍未知。公式測試與站檢通過，待同庫 feature → develop → main 審核。


### 2026-12-29 GEO 頁面整合
- PR 17 與 18 已進 develop。此分支整合 D1、固定工具內容與驗證。
- 固定 20 頁追加在地案例，另調整首頁工具連結和圖片、PDF 標題。手機操作、GA4 及引用紀錄由本機共用交接追蹤。

### 2026-12-31 高鐵改點專題
- Codex 認領 blog/thsr-2027、專欄目錄、RSS、Sitemap，站主指定發布，依 PR 流程。
- 高鐵公告及專區核對完成，十班限定方向與時段，離峰三四班未證實。專欄入口、展開與寬度 320/390/1024 離線測試、隱私檢查、全站 472 頁檢查通過。送 PR 後須驗證正式頁與 sitemap、RSS。

### 12/31 Codex 元旦國道
- 認領 live/mobility.js 國 3 北上元旦預測與到期測試。
### 12/31 Codex 日文租屋
- 認領 ja/extras/jp-moving-cost.html、extras-ui.js，補前家賃與日割說明。
- 兩項由站主核准，分支各自送審。國道顯示邏輯在 live.js、mobility.js，模擬北上兩段、南下及其他路段、缺速與跨日移除通過。租屋 320px、四組金額及說明展開通過。未發旅遊草稿。合併後查正式檔。

### 12/31 Codex P16–20 首版
- 認領繁中首頁、工具目錄、主題串聯與本機收藏最近使用，檢查同意後分析，保留網址。
- 三個主題接到既有 kits，12 頁補下一步。首頁保留搜尋，顯示收藏及選擇開啟的近期項目，分析設定新增捷徑。320px 情境與隱私測試、472 頁檢查通過。12/31 工具目錄隔離測試拒絕零請求，同意後一筆測試 page_view 收件端 204，即時報表尚無列，勿計作客戶。站主准先做一版，送 feature → develop → main，確認正式內容。

### 2027-01-01 Codex 第一批 feature/tool-search-symbols
- 主責整合繁中首頁與目錄搜尋、文字頁符號複製及操作回歸。分工隔離，不更動分析和其他語系。
- 六題基線每入口 1/6，新增用途搜尋、無結果清除與 24 個符號。Chrome 360/1280 首頁與目錄各七題 28/28 導向正確。剪貼簿成功與拒絕模擬、插入計數及 320px 通過，尚缺 iPhone 實機。472 頁稽核、隱私和情境測試通過，待 PR 與正式站比對。

### 2027-01-01 Codex 第二批 feature/symbol-groups
- 第一批 #28、#29 正式站驗收完成。認領 GT050、GT052、GT053 繁中符號與顏文字，既有文字頁、搜尋入口與 QA。
- 六類 75 個不重複項目。首頁和工具目錄 360、1280 各 11 題通過，320、390、1280 驗證複製降級與完整插入，四個分類錨點及 472 網址檢查通過。尚未測實機。

### 2027-01-01 Codex 六週網站結構收斂優先
- feature/sitemap-market-review 盤點語系與市場，實作可回復 Sitemap 排除和檢查。保留頁面與原網址。
- [六週最高優先計畫](SEO_FOCUS_6W.md)。472 頁維持可達，僅暫停 44 個 loc，保留 428 筆及原圖片資訊，兩次重建與全站檢查通過。已抽測十頁首屏。下一步假名輸入與四情境首頁原型，暫緩新工具。

### 2027-01-01 Codex 年度檢核
- feature/annual-checks 認領 docs/ANNUAL_CHECKS.md，僅備忘及驗收規格，不調整費率或使用者資料。
- [年度檢查表](ANNUAL_CHECKS.md) 已整理。現有公式測試及本機捷徑與退出測試通過。僅文件，不代表各年度全部費率已驗收，不變更首頁 P0。

### 2027-01-01 Codex 首頁收斂
- feature/home-focus 認領繁中首頁 4 個情境與 16 項精選，搜尋、生成器及回歸測試，保留完整工具目錄和多語入口。
- 繁中首頁 336 → 37 個靜態連結，4 情境 16 工具，291 個搜尋項目。完整目錄增加常用計算機。獨立複核發現重建重複腳本，已修正並加入檢查。兩次生成一致、472 頁可達、428 sitemap、44 次搜尋、無 JS、收藏及隱私測試通過。若導覽異常，回復本批 PR 並重新驗收。

### 2027-01-01 Codex PDF 預檢
- 認領 extras/pdf-studio.html、js 與預檢回歸測試。
- 合併前檢查順序、總頁數、重複檔與錯誤。Chrome 360px 實測輸出 3 頁順序、無效範圍、加密標記、清除與網站稽核通過。未測實機。待 PR 驗收。

### 2027-01-01 Codex 照片目標容量
- 認領 extras/image-studio.html、js 與快選回歸測試。
- Chrome 360px，超過 1MB 照片 100、200 及 150 KB 快選／手動、實際位元組、透明與補白、無法達標阻擋及全站檢查通過。未測實機。待 PR 驗收。

### 2027-01-01 Codex 假名輸入首屏
- feature/mobile-kana 認領 daily-tools/extras.css 與 scripts/kana-mobile-qa.cjs。依六週計畫驗收假名文字框與其他九頁操作入口。
- 繁中假名頁手機版收緊留白，先給模式與文字框，提示保留於操作之後。Chrome 360×800 文字框底 909 → 561 px。scripts/kana-mobile-qa.cjs 在 320×640、360×800、390×844、1280×900 驗十頁共 40 種首屏，無橫溢、輸入中心可觸。羅馬字轉片假名、模擬剪貼簿與訂房姓名跳轉均通過。audit-site 通過；尚未實機測 Safari，待主線整合 PR，未部署。

### 2027-01-01 Codex 房貸比較
- 認領 mortgage.html 年期比較、公式驗證與測試。
- 另含 calc.js、term-check.js 與 scripts/term-check.cjs。依內政部 C1040 核對固定利率試算，無法規生效日。獨立複核發現極端值誤差，已沿用提前清償模組的穩定公式。獨立重測 320px、兩種攤還、零息、1e-15%、100%、寬限超限通過。公式測試及網站稽核通過。異常以 PR 回復本組。

### 2027-01-01 Codex 情境連結
- feature/kit-next 認領繁中 daily-tools/kits/commute、rent，extras/qingan、kana-converter 與情境導航驗證。
- 實作由 scripts/build-catalog.cjs 產生，調整 scripts/journeys-qa.cjs，另含 toolbox、area、extras/rent-vs-buy、paint-flooring 與 ac-extra 的導覽。
- 已補租屋四項選用指南與通勤選用說明，青安結果連租買比較及坪數，假名結果連行李及退稅。兩輪生成一致，audit-site 472 頁、428 筆 Sitemap，Chrome 320px journeys-qa 驗過 16 項目的地與 4 條結果連結，無重複推薦或個人查詢參數。尚未提交或發布，交由主代理整合複核。

### 2027-01-01 Codex 文件工具使用情境
- 認領繁中 extras/pdf-studio.html、image-studio.html 操作範例與可見功能標記。
- 擴及 16 項首頁工具的 WebApplication 核對，補齊青安、一般房貸、坪數、加班費與清運查詢。只調整描述資料，不改費率、輸入或計算。
- 同步假名及所得稅標記名稱、工具目錄與搜尋索引，build-catalog 保留清運標記。16 項名稱、網址、唯一性及功能入口檢查通過，無新增評價。兩輪重建差異一致，472 頁、428 Sitemap、搜尋、手機、房貸、照片和 PDF 測試通過。待發布後確認。

### 2027-01-01 Codex GT003 行事曆延伸修正
- feature/leave-zero-202701 認領 extras-engine.js、必要的 extras-ui.js 與三語免請假倍率驗證，不調整法定假日或費率。
- 免請假時保留連休總天數，倍率改顯示不適用。Chrome 360px 繁英日顯示、複製、正常倍率、負數與重設獨立複測通過。公式與 472 頁網站稽核通過。異常回復此 PR。

### 2027-01-01 Codex GT003 補充保費取整
- feature/nhi-whole-ntd 認領 extras-engine.js、三語 nhi-premium、公式及 UI 測試。依全民健康保險法施行細則第 52 條，僅調整取整，保留年度、門檻和費率。
- 2027-01-01 查核，施行細則第 52 條（114/10/20 修正版本），健保署計算公式及勞動部 116 年最低工資。2026/2027 一般情境，費率未變。另一路獨立以整數核對 336 組邊界通過；Chrome 三語含完整複製、100 項公式及網站檢查通過。特殊身分仍依主管機關認定。異常以獨立 PR 回復此修正。

### 2027-01-01 Codex GT022、GT081 首頁與目錄搜尋
- feature/home-recovery-0101 認領 daily-tools/filter.js 與 scripts/search-qa.cjs。既有工具的口語搜尋與無結果復原，不改個人紀錄或靜態入口。
- 增加 10 組曾查無結果的測試詞及可點選的換詞提示。Chrome 360/1280 兩入口共 84 次直達、12 次提示復原、符號分類與輪盤定位通過。320 無橫溢。另驗收藏、退出、停用儲存及跨頁，同源 472 頁與 428 sitemap 未變。GT081 真機仍待驗。異常依本 PR 回復。

### 2027-01-01 Codex GT022 五頁手機首屏
- feature/mobile-entry-gt022 認領繁中房貸、新青安、二代健保、租買比較、特休的手機版間距與 scripts/entry-qa.cjs，不調整數值、輸入、來源、隱私及導覽。
- 只為五頁載入 mobile-entry.css。360px 房貸第一欄底 595→443、青安 726→558；320×568 五頁首欄完整。獨立檢查 35 組含 599/600/601 斷點，另測 20 組試算及 100 項公式，全站 472/428 通過。未調整金融內容。回復本 PR 可撤回樣式。

### 2027-01-01 Codex GT024 靜態內鏈檢查
- feature/gt024-link-audit 認領 scripts/audit-site.cjs 與獨立連結檢查、記憶體錯誤樣本，僅改 QA，不改網站內容或發布規則。
- 靜態掃描與故意斷鏈、假片段、錯誤語系回鏈、不可達循環測試通過。獨立瀏覽器核對 472 頁，Sitemap 維持 428 筆。僅檢查靜態內鏈，動態互動仍由瀏覽器測試負責。回復可撤銷本批 QA 變更。

### 2027-01-01 Codex GT025 公開發布紀錄格式
- feature/gt025-release-record 認領 docs/RELEASE_LOG.md 與交接摘要。只記錄已部署且再驗的功能，不新增網站頁面。
- 核對 #37、#51、#53 的 main 差異和既有操作測試。首頁、工具目錄、房貸、filter.js、mobile-entry.css、Sitemap 正式回應六份皆 200 且內容一致。GT025 僅規範與三筆正式紀錄，GT026 站內呈現留待後續，沒有新增索引頁。

### 2027-01-02 Codex GT027 官方來源清冊
- feature/gt027-official-sources 認領 docs/OFFICIAL_SOURCES.md 及交接摘要。核對公告與適用時間，不改費率或網站。
- 黃級獨立複核三項來源與生效日。台電 12 個單價吻合，發文日待核，不推定 2027 全年。公式、青安邊界及另測健保與電費 8 例通過。靜態稽核 472 頁、428 筆。回復可撤銷文件 PR。下一批先核對賀卡語系回鏈，未發表任何草稿。

### 2027-01-02 Codex GT006 賀卡
- feature/card-mobile-save 認領現有繁英日賀卡頁、輸出腳本與測試，核對語言回鏈及行動裝置分享取消與重試。PDF 僅平行驗收。
- 補三語雙向 alternate 與本機存圖對話框，修改後丟棄舊輸出，取消分享不下載。獨立 QA 發現並修正固定預覽遮擋。Chrome 320×568 三語五欄定位、PNG、取消／重試、拒絕和無分享備援、過時輸出、隱私與全站稽核通過。PDF 模擬重試通過，事件只代表請求。Safari／Threads 真機仍待驗。回復可撤銷本 PR。

### 2027-01-02 Codex GT022 餐點與名單抽選
- feature/gt022-picker-flow 認領現有 meal-picker 和 random-picker 情境導覽、名單不重複模式及測試。保留既有網址與一般抽選，不傳名單。
- 三語六頁互連和手機首屏調整。名單加不重複模式，編輯或換模式清舊結果，抽完需手動重開。僅本頁記憶體，未收集輸入。獨立 Chrome 320×568 抽選與長字通過。picker-qa、隱私、靜態 472/428 通過。異常可撤銷本批。

### 2027-01-02 Codex GT006 PDF 匯出
- feature/gt006-pdf-retry 認領 PDF 合併、擷取下載回饋與重試測試。僅處理既有頁面，不改事件收集範圍。
- 合併與擷取輸出各保留一個本機連結，兩分鐘內可重試，改檔、改頁碼、排序、離頁或到期撤銷。file_export 只代表發起下載。Chrome 360px 與獨立 320px 模擬回讀頁序、取消備援、改檔與到期通過，隱私與全站檢查通過。Safari 與 Threads 真機仍待驗。回復可撤銷本 PR。

### 2027-01-02 Codex GT008 全半形預覽
- feature/gt008-width-preview 認領繁英日全半形轉換結果顯示。正式站複製含多空白和換行，但畫面會合併空白。僅修三頁顯示與回歸測試，不發布日報文案。
- 只有三頁結果欄套用 break-spaces，保留換行與連續空格。混合全半形轉換會統一寬度，不能還原原始混排。Chrome 320 三語離線停用 Service Worker 後半形預覽與模擬複製各四例、全形反向各一例通過，無橫溢。首輪未隔離快取的結果不採計，正式站另驗。靜態 472/428 通過。異常可撤銷本 PR。
