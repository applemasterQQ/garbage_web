# GarbageTools 全站架構檢查

以 feature/daily-tools-tw 的 8ccd7ca4 為基準，修正位於隔離分支 review/site-architecture。範圍為 Cloudflare Pages 發布目錄 daily-tools。未合併 Gemini 工作目錄、未改線上設定。

## 依影響排序

|優先度|發現與重現|本次處理|
|---|---|---|
|高|英文首頁市場區多出 4 張卡。25 張卡按順序讀 21 筆詞庫，初始過濾讀到 undefined。分類也因此錯位。|中英文 browse.js 改用工具網址識別，搭配卡片內文。分類依標題匹配，新增市場卡不再使後續索引錯位。|
|高|從首頁只沿靜態站內連結能找到 327/417 頁。中英日工具目錄各漏 56、52、50 個工具入口。|scripts/build-catalog.cjs 掃描三語 extras 目錄並產生靜態分類清單。重建後 417/417 可達。此數字不代表搜尋引擎已收錄。|
|高|extras-engine.js 的時差換算在 0 時從 UTC+14 到 UTC−12 得出 −2。|改用正餘數，結果 22 時。現有工具仍採固定時差，沒有城市夏令時間資料。|
|中|工具頁缺少吉祥物仍出現背景圓。語言下拉繼承 FAQ 的 details 上框線。台灣優惠混在辦公室與節慶。|style.css 限制圓形背景的條件，重設選單框線與內距，獨立優惠分類，調整首頁捷徑與目錄卡片。|
|中|最近使用直接以 innerHTML 解析本機紀錄。|三語共用 recent.js，檢查來源及協定，以文字節點呈現名稱。未認定已有外部攻擊。|
|中|印尼、泰、越的工具目錄與隱私頁 x-default 連到根首頁。|6 頁指向對應的中文頁。features.js 加入空結果元件存在檢查。|

## 如何驗證

在此分支根目錄以 Node 24 執行以下命令。目錄更新後要一併保存產生的 HTML。

~~~sh
node scripts/build-catalog.cjs
node scripts/audit-site.cjs
node --check daily-tools/_worker.js
git diff --check
~~~

- 掃描 8 個語系、417 個 HTML 和 417 個不同的 Sitemap URL。檢查可解析的站內連結、片段、canonical、語言回鏈、標題、腳本及結構化資料語法。沒有增減網址，沿用 Sitemap。
- 讀取 226 份工具設定，只對共用計算引擎支援的預設值做基本測試。另測跨時區邊界和中英文搜尋模擬。圖片、PDF、行事曆及台灣優惠另以工作區既有腳本抽測通過。
- 靜態掃描採樣板比對，無法取代完整 DOM 測試。未逐一核對各國稅率、法律與每項演算法，未檢查外站可用性、Cloudflare 執行時或 Google 收錄狀態。
- 本機 Chrome 啟動失敗，Edge 無量測輸出。發布前應在 iPhone Safari 與 Threads 內建瀏覽器確認 320、390 和 430px 下的換行、選單開合、分類跳轉與橫向溢出。

## 第二輪實作與維護方式

- scripts/catalog.json 是擴充工具分類清單。每個新 slug 必須歸類。標題取自各語系 h1，八語首頁與目錄使用 filter.js。中英日重建分類，其餘五語保留在地說明並補上缺漏的工具。原有基礎試算卡及教學文字仍由語系頁維護。
- build-catalog.cjs 同步入口導覽、搜尋結果及 Sitemap，保留原有圖片資料。請先在本機跑生成器，再跑上述檢查及 node scripts/check-formulas.cjs。新頁面預設視為公開，加入非索引頁前須另設排除規則。
- scripts/formulas.json 管理地區、適用期間、參考來源及數值測試。已修正台灣速算扣除數、美國級距起點、澳洲 GST 輸入欄位。25 項共 85 個案例。測試通過不能取代對未核實法規的查證。
- .github/workflows/site-qa.yml 設定生成一致性與 WebKit 行動版檢查。若託管平台拒絕建立工作流程，可使用 scripts/mobile-qa.cjs 搭配 playwright-core 1.56.1 與 WebKit 執行。實機 Safari 與 Threads 仍需獨立確認。
