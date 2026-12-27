# GarbageTools SEO 計劃 v1（交 Codex 整合規格）

日期：2026-12-27｜網站：https://garbagetools.com｜分支：feature/daily-tools-tw/daily-tools
變現：Google AdSense。目標：台灣搜尋流量優先，英日語為輔。

## 1. 稽核發現（2026-12-27 實查）

### 1.1 Sitemap 盤點
- sitemap.xml 共約 349 行 URL，結構：主工具（/salary、/overtime、/mortgage 等約 25 個）＋對應 guide 頁（/guide-*）＋ extras 工具（約 60 個）＋三語版本（/en/、/ja/），另有 /es/、/pt/、/id/、/vi/、/th/ 首頁。
- 主工具多數有 guide 頁；extras 工具**沒有 guide 頁**，且 extras 內含大量非台灣市場工具（us-401k、uk-isa、au-super、ca-tfsa、in-gst 等），這些頁面對台灣流量無幫助，卻稀釋整站主題相關性。
- sitemap 無 lastmod、無 hreflang 標註（需 Codex 確認 head 內是否有 hreflang）。

### 1.2 頁面抽樣（title/meta/H1）
- /overtime：title「加班費 | GarbageTools」，太短、無關鍵字尾（計算/試算/勞基法）、無年份。競品 title 普遍是「加班費計算機｜平日、休息日、國定假日加班費試算｜站名」。頁面內文只有一段計算方式，競品有倍率對照表、FAQ、條文引用，內容深度差距大。
- /extras/annual-leave：title「特休天數試算 | GarbageTools」較好，有 meta description 與 FAQ 一題，但缺週年制/曆年制、未休折算工資等搜尋意圖內容。
- 首頁：H1「台灣生活計算機」，title 含關鍵字，尚可；首頁內部連結只連主工具，extras 工具幾乎無內部連結入口（孤島頁）。

### 1.3 關鍵字競爭（2026-12-27 搜尋實查）
- 「加班費計算」：競品 toolyuzu、bobatools、bobob 內容完整（倍率表、FAQ、Excel 公式），競爭高但搜尋量大，值得打，靠內容深度＋內部連結追。
- 「特休天數計算」：競品有週年/曆年對照、未休工資算法，競爭中高。
- 「資遣費計算」：競品 fangbian、twsuan、mach 都有新舊制對照表與預告工資，競爭中高；本站 /extras/severance-pay 需補同等內容。
- 「蝦皮手續費」：2026-12-11 新費率剛上路，競品已更新費率表與分類查詢；**高機會**，費率更新快、賣家搜尋頻繁，本站 /extras/shopee-fee 若費率未更新會直接失去排名，先查證更新。
- 「年終獎金計算」：年底季節性爆發，競品 supertools 有扣稅與補充保費試算；**高機會（季節）**，12 月到農曆年前是高峰，本站 /extras/year-end-bonus 應立即強化。

## 2. 優先級：先改 20 頁（依季節＋搜尋量＋競爭可打性）

每頁格式：URL｜目標關鍵字｜建議 title｜建議 meta description（≤80 字）｜內部連結（至少連 3 個相關工具/guide）｜內容補強

1. /extras/year-end-bonus｜年終獎金計算、年終幾個月｜「年終獎金計算機｜未滿一年比例、扣稅與補充保費試算｜GarbageTools」｜meta：輸入月薪與年終月數，算出年終金額、未滿一年比例、預扣稅與二代健保補充保費。｜連 /salary、/extras/income-tax-tw、/extras/nhi-premium｜補：本薪vs全薪、離職領不領得到 FAQ。
2. /extras/shopee-fee｜蝦皮手續費計算、蝦皮賣家實拿｜「蝦皮手續費計算機｜2026 新費率成交、金流、免運專案實拿試算｜GarbageTools」｜meta：依 2026-12-11 新費率，算成交手續費、金流 2.5% 與免運專案，賣家實拿多少一次看。｜連 /extras/gross-margin、/sale、/extras/promo-cashback｜先查證費率是否已更新至 12/11 版，未更新先改程式再改文案。
3. /overtime｜加班費計算、加班費怎麼算｜「加班費計算機｜平日、休息日、國定假日加班費試算（勞基法）｜GarbageTools」｜meta：輸入月薪與加班時數，依勞基法第 24 條算平日、休息日、國定假日加班費與倍率。｜連 /salary、/guide-overtime、/extras/annual-leave｜補倍率對照表、FAQ 5 題、勞動部來源連結。
4. /extras/annual-leave｜特休天數、特休計算｜「特休天數計算機｜勞基法第 38 條年資對照、未休折算工資｜GarbageTools」｜meta：依到職日算特休天數，含週年制與曆年制差別、未休完折算工資算法。｜連 /overtime、/extras/severance-pay、/workdays｜補年資對照表、曆年制說明。
5. /extras/severance-pay｜資遣費計算、資遣費新制｜「資遣費計算機｜新制舊制公式、預告期間工資一次算｜GarbageTools」｜meta：輸入到職離職日與平均工資，依勞退新制與勞基舊制算資遣費與預告工資。｜連 /extras/annual-leave、/salary、/overtime｜補新舊制對照表、領取期限 FAQ。
6. /salary｜薪資換算、時薪換算月薪｜「薪資換算計算機｜時薪、日薪、月薪、年薪互換｜GarbageTools」｜連 /overtime、/extras/salary-hourly、/extras/year-end-bonus。
7. /mortgage｜房貸試算、房貸月付金｜「房貸試算計算機｜寬限期、每月還款與攤還表｜GarbageTools」｜連 /extras/rent-vs-buy、/extras/mortgage-grace、/guide-mortgage。
8. /extras/income-tax-tw｜所得稅試算、報稅計算｜「綜合所得稅試算｜2026 免稅額扣除額與稅額估算｜GarbageTools」｜連 /extras/year-end-bonus、/salary｜每年 5 月前更新年度數字並改 title 年份。
9. /extras/nhi-premium｜健保費計算、補充保費｜「健保費計算機｜投保金額與二代健保補充保費試算｜GarbageTools」｜連 /salary、/extras/year-end-bonus。
10. /compound｜複利計算、定期定額｜「複利計算機｜定期投入、本金與收益成長試算｜GarbageTools」｜連 /deposit、/extras/compound-interest、/extras/savings-target。注意 /compound 與 /extras/compound-interest 主題重疊，擇一為主頁、另一頁 canonical 或合併，避免自我競爭。
11. /stock｜股票手續費、損益兩平｜「台股交易成本計算機｜手續費、證交稅與損益兩平價｜GarbageTools」｜連 /extras/stock-breakeven（同樣檢查重疊）、/compound。
12. /extras/cny-leave-planner｜過年請假攻略、連假請假｜「過年請假攻略｜農曆春節請幾天休最長連假｜GarbageTools」｜季節頁，每年 12 月更新日期，連 /workdays、/extras/annual-leave。
13. /extras/red-envelope｜紅包行情、過年紅包包多少｜「過年紅包行情｜父母、長輩、晚輩紅包金額建議｜GarbageTools」｜季節頁，連 /extras/year-end-bonus。
14. /power｜電費計算、冷氣電費｜「電費計算機｜分段電價與冷氣耗電成本試算｜GarbageTools」｜連 /extras/ac-btu、/extras/dehumidifier-cost、/guide-power。夏季前強化。
15. /extras/tpass-compare｜TPASS 划算嗎、月票比較｜「TPASS 划算嗎｜通勤月票與單次搭乘成本比較｜GarbageTools」｜連 /fuel、/extras/ev-vs-gas。
16. /due｜預產期計算｜「預產期計算機｜依末次月經與超音波推算生產日｜GarbageTools」｜連 /guide-due、/cycle、/vaccine。
17. /vaccine｜寶寶疫苗時程｜「寶寶疫苗接種時程表｜公費疫苗時間與提醒｜GarbageTools」｜連 /guide-vaccine、/due、/pet。
18. /extras/bmi-tdee｜BMI 計算、TDEE｜「BMI 與 TDEE 計算機｜基礎代謝與每日熱量需求｜GarbageTools」｜連 /health、/extras/hydration-calc。
19. /roc｜民國西元換算｜「民國西元換算｜農曆生肖星座對照查詢｜GarbageTools」｜連 /age、/extras/jp-era、/extras/date-span。
20. /units｜單位換算、坪數換算｜「單位換算計算機｜長度重量面積溫度、坪與平方公尺｜GarbageTools」｜連 /area、/extras/paint-flooring、/extras/cbm-shipping。

其餘 extras 工具比照同一格式批次套用：title＝「關鍵字計算機｜副關鍵字試算｜GarbageTools」，meta 一句話講清輸入與輸出，每頁至少 3 個內部連結＋1 段計算方式＋FAQ 至少 3 題。

## 3. 技術 SEO 檢查項（Codex 逐項確認/修正）

- [ ] sitemap：加 lastmod；非台灣市場 extras（us-/uk-/au-/ca-/in- 開頭）評估是否移出中文 sitemap 或加 noindex，避免稀釋主題；/es/ /pt/ /id/ /vi/ /th/ 若只有首頁無工具頁，先 noindex 或補內容，二選一。
- [ ] hreflang：中英日三語頁面互加 hreflang（zh-Hant-TW / en / ja / x-default），sitemap 或 head 擇一實作一致。
- [ ] canonical：重疊主題頁（/compound vs /extras/compound-interest、/stock vs /extras/stock-breakeven、/salary vs /extras/salary-hourly）擇一主頁，其餘 canonical 指向主頁或合併內容後 301。
- [ ] 結構化資料：工具頁加 WebApplication schema；有 FAQ 的頁面加 FAQPage schema；guide 頁加 Article schema 與發布/更新日期。
- [ ] 速度與 CWV：AdSense 是主要 LCP/CLS 風險，廣告位預留固定高度避免版面跳動；圖片（mascot.png 等）壓縮並加 width/height；JS 延遲載入非首屏工具邏輯。
- [ ] 內部連結：首頁與 /toolbox 連到全部主工具；每個工具頁底部加「相關工具」區塊（同類 3–5 個）；guide 頁連回對應工具頁（目前需確認是否雙向）。
- [ ] OG/Twitter meta：每頁 og:title/description/image（可用工具專屬圖或統一品牌圖），Threads 分享時顯示正常。
- [ ] 404 與轉址：舊 URL 變更一律 301；自訂 404 頁連熱門工具。
- [ ] robots.txt 確認未擋工具頁；Search Console 提交 sitemap 並檢查涵蓋範圍錯誤。

## 4. 新工具上架 SEO checklist（每次上架照做）

1. URL 用英文小寫連字號，含核心關鍵字英文（如 annual-leave）。
2. Title：「關鍵字計算機｜副關鍵字｜GarbageTools」，30 字內。
3. Meta description 一句話：輸入什麼、算出什麼、依據什麼（法條/費率/公式）。
4. H1 與 title 主關鍵字一致；內文含計算方式、範例一組、FAQ 至少 3 題、資料來源連結（官方優先）。
5. 內部連結：連 3 個相關工具，並從至少 1 個既有頁面連入新頁（避免孤島）。
6. Schema：WebApplication＋FAQPage。
7. 三語版同步上架並加 hreflang；sitemap 自動包含新頁與 lastmod。
8. 上架後通知 Muse：Threads 貼文草稿（pinguo/doodle dog）＋關鍵字監測加入追蹤清單。

## 5. 監測排程建議（等蘋果果核准後建立）

- 每日（併入既有 GarbageTools 每日更新檢查）：sitemap diff 新工具、title/meta 是否符合 checklist、新頁是否已進 sitemap。
- 每週：Search Console 點擊/曝光/平均排名前 20 頁變化、掉出前 10 名的關鍵字、競品（toolyuzu/bobatools 等）新工具掃描、產出下週改頁清單。
- 每月：AdSense 收益與流量對照（哪類工具最賺）、季節頁提前更新提醒（年終 12 月、報稅 4 月、電費 5 月、過年 12 月）、技術檢查（404、CWV、索引涵蓋）。

## 6. 分工
- Muse：關鍵字研究、title/meta/FAQ 文案、內部連結建議、監測報告、Threads 導流文。
- Codex：程式整合、schema/hreflang/sitemap 實作、速度優化、部署。
- 蘋果果：核准優先級與上架。
