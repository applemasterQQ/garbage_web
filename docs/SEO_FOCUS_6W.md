# 六週結構收斂｜2027-01-01 至 02-11（台北）

產品開發最高優先，安全、法定時效與重大誤算照常。暫緩新增獨立工具、語系及競品擴張。維持每日唯讀報表、交接與 V3 分級。以下是分週驗收目標，僅第一批 Sitemap 與初次抽測已實作。

## W1　1/1–7 清冊與第一批
- 基準 main b3f1e44，472 頁。首批依 [精確排除表](../scripts/sitemap-paused.json) 暫停提交 44 筆。繁中海外稅制及退休金 12 筆，英日各 16 筆台灣民國紀年、薪稅、電價與交易制度內容。保留繁中旅遊退稅、在台外語使用者可能需要的疫苗、坪數及年終獎金頁。這是市場適配假設，非零曝光判定。無刪頁、noindex、重新導向或 hreflang 異動。
- 檢查 428 個 loc，逐一回查 44 頁仍回 200 且 canonical 不變。保留完整站內連結檢查。回復時從 JSON 移除要恢復的路徑，再跑 node scripts/build-catalog.cjs 和 node scripts/audit-site.cjs。撤回全部用空陣列。若原頁有圖片等擴充欄位需一併還原原始記錄。
- 1/4 依原基線複核，按路徑、國家、語言分開追蹤。英文疫苗頁、英文坪數與日文年終獎金曾有曝光，保留觀察。未列在摘要不能視為零。若暫停項有明確當地需求、既有點擊或仍在成長，優先恢復。
- 首頁基線為 Chrome 360×800 載入後 336 個同源連結元素、63 個顯示、56 個顯示的不同 href。不要按 DOM 數量硬刪。先原型測試四情境與 16 直達，保留一個搜尋框、全部工具入口與原網址。首頁以外仍有完整可爬連結。
- 首屏抽樣如下（第一輸入底部／第一主要按鈕底部，CSS px）。7 個來自 PT 12/23–29 摘要，後三個為既有基線，非 28 日前十。許多按鈕僅複製結果，優先修必要輸入。
  - /extras/jp-era 553/809、/extras/nhi-premium 637/1091、/extras/jp-moving-cost 581/1047、/extras/spring-rail 558/764。
  - /ja/extras/credit-installment 465/733、/ja/extras/year-end-bonus 465/634、/en/extras/luggage-allowance 465/832。
  - /extras/number-to-chinese 578/656、/en/extras/car-loan 465/832、/extras/kana-converter 701（選單），文字框底 909，複製 987/1055。先改善假名文字框，再驗 320、360、390px 及桌機，避免橫溢與遮擋。

## W2　1/8–14 首頁與語系複查
- 1/11 檢討前不擴頁。以下是編輯初選，會依 GSC 查詢及實際操作修正，非熱門排名。四入口沿用 /kits/flight、/kits/money、/kits/recycle、/kits/digital，檢查入口內容與名稱相符後再發。遊戲保留 /games 和文章連結，不改址。
- 日本旅行：假名、行李、日本退稅、旅費分帳。買房理財：房貸、青安、租買比較、坪數。日常行政：垃圾清運、工作日、民國年、特休。文件文字：圖片、PDF、字數與符號、全半形。
- 完整工具仍可搜尋，沒有 JS 時從 /toolbox 能走到每一項。重新跑搜尋、手機、孤頁、回訪收藏測試。涉及重大導覽依黃級獨立複核後才上線。

## W3　1/15–21 情境連結
補 /kits/commute 與 /kits/rent 的選用指南，合計六組。青安結果導向租買比較與坪數，假名導向退稅與行李。驗證目標有效、單向點擊可到達，無重複推薦或私人參數。

## W4　1/22–28 手機及單頁
1/24 回顧。依有資料的頁面優先補操作範例、限制、適用地區和更新來源，不補固定字數。WebApplication 依可見功能核對，無真實評價不造星等，不批量套 FAQPage。用實際任務完成、錯誤、首屏可用性驗收。

## W5　1/29–2/4 查詢機會
看 GSC web 最近 28 完整日與前 28 日，同時分市場與裝置，篩選平均排名 8–20 依曝光排序，回查 page × query。缺列或站齡不足標缺值。每次只挑最多三個意圖吻合的頁面調整標題及首段，記錄日期及對照頁。

## W6　2/5–11 檢討
比較保留組、暫停組與改版頁的曝光、點擊、CTR、Google canonical 及工具完成情況，區分 GA4 與 GSC，不推定因果。未滿 90 天不判定長期無需求。每個候選列恢復、維持或改善；合併、刪頁及大幅改址須另請站主決定。2/11 交付檢討再決定後續。

參考 [Google Sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)、[檢索預算適用範圍](https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget)、[實用內容](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)、[應用程式標記](https://developers.google.com/search/docs/appearance/structured-data/software-app)。
