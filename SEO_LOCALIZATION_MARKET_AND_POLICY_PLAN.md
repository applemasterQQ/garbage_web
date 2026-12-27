# GarbageTools 國際市場、季節性工具與 Google 搜尋政策執行計畫

研究日期：2026-12-17  
目的：交給 Gemini 作為後續實作規格。此文件是研究與優先順序建議，不代表市場搜尋量或廣告收益已獲保證。

## 1. 目前網站盤點（新工作目錄）

盤點位置：C:\Users\luty8\garbage_web\daily-tools

| 語系路徑 | 首頁 | 工具頁 | 教學文章 | Sitemap URL |
|---|---:|---:|---:|---:|
| 繁中 / | 有 | 70 | 21 | 117 |
| 英文 /en/ | 有 | 70 | 21 | 117 |
| 日文 /ja/ | 有 | 70 | 21 | 117 |
| 西文 /es/ | 有 | 0 | 0 | 1 |
| 巴西葡語 /pt/（頁面 lang=pt-BR） | 有 | 0 | 0 | 1 |
| 印尼文 /id/ | 有 | 0 | 0 | 1 |
| 越南文 /vi/ | 有 | 0 | 0 | 1 |
| 泰文 /th/ | 有 | 0 | 0 | 1 |

目前 Sitemap 共 356 個 URL：繁中、英文、日文各 117 個，加上五個只有單頁的語系首頁。五個新語系首頁的主要按鈕都把使用者帶到英文工具箱或英文隱私頁，尚非完整在地化入口。這五頁目前沒有 hreflang。抽查三個已完成語系的首頁與同 slug 工具頁，canonical 指向各自網址，alternate 列出繁中、英文、日文及 x-default；356 個 HTML 均有 canonical 與 html lang。完整互指狀態尚未逐頁逐網址核對。

靜態檔案掃描沒有找到「agent-only / crawler-only / hidden keywords」等明確字串；兩個共用 CSS 有一般介面用途的 display:none / visibility 規則。這只是靜態抽查，不能替代逐頁確認隱藏的 DOM／JS 內容。llms.txt、llms-full.txt、tools.json 是可讀的機器輔助資料；不要在其中放只有搜尋機器人能看到的關鍵字或與使用者版本不一致的內容。

### 已有可作季節更新的工具

- 繁中及英文等既有頁面包含紅包、年終獎金、交換禮物、讀書計畫、日期計算、退稅／稅務工具。
- 日本語另有お年玉、ふるさと納税、獎金與稅務工具。
- 夏季及旅行可沿用電費／冷氣、除濕、飲水、行李、時區、旅程油錢等工具。
- 不必每個節日各造一個近似計算器；優先把既有工具補上當地入口、在地說明和季節性導覽。

## 2. 市場判斷：先驗證需求，不把 CPC 或競爭度當既定事實

原始盤點中「某國 CPC 高、競爭較低」沒有 Keyword Planner、Search Console 或 SERP 數據支持，不能當作已驗證結論。Google Keyword Planner 可依地區、語言、搜尋網路看搜尋量及出價估計；其 advertiser competition 是廣告主競爭度，不是 SEO 自然搜尋排名難度，也不能保證本站收益。Google Trends 可比較地區及時間變化；Search Console 上線後可用國家、查詢、頁面看實際曝光與點擊。

建議依下列順序驗證，而非一次開滿所有語系：

| 優先 | 市場／路徑建議 | 第一批可驗證工具 | 在地化重點與限制 |
|---|---|---|---|
| 1 | 巴西葡語，沿用 /pt/（目前 lang=pt-BR） | 巴西 13º salário 年終薪資計算；BRL 旅費／多人分帳；折扣比較或儲蓄目標 | 13º 薪資有清楚的季節搜尋意圖。MTE 2026 官方說明包括按工作月份比例計算、同月滿 15 日計為一個月及兩次付款規則。若加入 INSS／IR 扣款，必須另用當年官方級距並明示假設。 |
| 2 | 西文通用入口 /es/，先做跨國適用工具 | 旅行分帳、折扣比較、存錢目標／複利、日期區間 | 先使用使用者選擇的貨幣或清楚的預設值。西語不是單一稅務市場；墨西哥與西班牙的 IVA、所得稅、勞動規則不可共用一套公式。先用 Keyword Planner、Trends 和 SERP 確定先做 es-MX 或 es-ES，未決定前不要造稅務頁。 |
| 3 | 印尼語 /id/ | THR 宗教節日津貼計算；開齋節交通／旅費預算；IDR 分帳 | 印尼勞動部 2026 通告規定受僱滿一個月以上等條件、按年資比例、通常不得分期且節日前至少七日支付。此為 2026 規定；2027 上線前必須找新年度官方通告核對。 |
| 4 | 越南語 /vi/ | Tết 返鄉預算／日期倒數；旅行分帳；日期與工作日計算 | 公布假期方案可能按公務機關人員、企業及年份而異。頁面要標示適用對象、公告來源與核實年度，不把公務員假期泛化成所有人的保證。 |
| 5 | 泰語 /th/ | Songkran 假期／旅遊預算；THB 分帳；旅行日期工具 | 節日旅遊需求可先查趨勢；官方補假及銀行／企業休假每年確認。稅務工具留待來源與搜尋需求都確認後。 |
| 已有英文市場 | UK、CA、AU、US 的專屬英文頁 | 既有 VAT／ISA、RRSP／TFSA、Super、US tax 工具 | 這些屬英文地區內容，不需要另做新語系。逐年核對法規、稅年、貨幣與適用範圍；同一工具不能把國別規則混在預設值裡。 |

### 兩週關鍵字驗證流程

1. 每個候選市場先收集 20–30 個母語查詢，按「工具／計算器、生活情境、節慶、貨幣／稅務」分組；記錄原文查詢、國家、語言、使用意圖、季節月份與官方公式來源。
2. Keyword Planner 逐國逐語言查月均搜尋、月份趨勢及首頁出價範圍；保留其 advertiser competition 定義，不把它標成自然搜尋競爭度。
3. Google Trends 比較同一市場的同義查詢及過去五年季節峰值；低量詞沒有資料時標為「資料不足」，不要據此宣稱沒有需求。
4. 手動檢視當地 Google SERP 前十名：是否已有可信在地計算器、頁面是否解答同一意圖、我們能否提供更好公式／例子／資料來源。
5. 上線後以 Search Console 國家、查詢、頁面報表每月看 impressions、clicks、CTR；用真實數據決定擴頁。不要用網站總曝光替代每一國需求。
6. 每個語系先做 3 個試行工具；至少確認母語文案、公式來源與完整操作流程後，才擴到下一批。若缺少可靠來源或母語校閱，暫緩該頁。

## 3. 季節性年度節奏

季節工具建議做「全年可用的工具 + 節日前更新／導覽」，而不是建立一批過節後即失效的薄頁。每年依官方公告更新日期和規則；頁面有實質變更時才更新核實日期。

| 預熱時間 | 市場與季節意圖 | 可重用／新增工具 |
|---|---|---|
| 12 月–2 月前 | 台灣／日本／越南農曆新年、返鄉、紅包、旅行支出 | 既有 red-envelope、otoshidama、date-span、currency-split、trip-fuel-split；增加按語系的返鄉預算入口 |
| 2–4 月前 | 印尼開齋節返鄉與 THR；泰國 Songkran；日本春季搬家／新學年 | 印尼 THR + 旅費、泰國假期預算、既有 timezone/luggage/travel tools、日文 moving-cost |
| 3–5 月前 | US 報稅季、台灣 5 月報稅、日本年度稅務事項 | 僅更新相應國別的既有稅務頁；年份、稅級距和官方連結要清楚，禁止共用錯誤稅率 |
| 5–8 月前 | 北半球夏季電費、冷氣、飲水、出遊 | 既有 AC／電費、hydration、行李、時差、旅途油錢與分帳工具；按地區能源單位／幣別在地化 |
| 8–10 月前 | 開學、年度預算、返校購物、中秋／秋季出遊 | 既有 study-planner、discount-compare、savings-target、gift-exchange、旅遊工具 |
| 10–12 月前 | 巴西 13º 薪資、年終獎金、購物季、禮物與新年預算 | 巴西 13º 工具；既有 year-end-bonus、jp-bonus-net、gift-exchange；各自套用該國規則 |
| 全年 | 薪資日、租屋、貸款、折扣、日期、分帳、單位換算 | 維持 evergreen 工具；以 Search Console 季節與國別資料選擇更新，不要每月硬新增頁 |

發布節奏：季節工具在當地需求高峰前 6–8 週完成校閱與發布；法規型計算器在官方年度規則公布後才更新計算基準，頁面保留前一年度說明或明確顯示適用年度。

## 4. Google 搜尋政策的正確解讀與本網站規則

1. **Scaled content abuse 看的是目的與價值，不是頁數或 AI 本身。** Google 定義為大量產生頁面，主要目的是操弄排名而不是幫使用者；自動翻譯、近義改寫、複製拼接若沒有實質新增價值也列為例子。每個新頁面都必須解決獨立需求、有可用工具或清楚答案，不能只換關鍵字、貨幣名或地名。
2. **不能提供只有爬蟲看到的正文。** 主要文字、公式和答案要以一般訪客可見方式呈現；不要為 agent / crawler 隱藏關鍵字、建立 bot 專用頁或呈現與使用者不同的資訊。若需要 LLM 輔助檔案，讓它忠實連到使用者實際可讀的內容。
3. **E-E-A-T 不是單獨的排名分數。** Google 說它本身不是特定排名因素，系統會用多種訊號判斷有用、可信與可靠；健康／財務等 YMYL 題材受到更高的可靠性期待。標示官方來源、作者、假設、公式、限制與最後核實日期是透明和正確性的措施，不保證排名或 AdSense 通過。
4. **多語頁要完整且互相對應。** 每一個語言版本都要列自己及同一頁其他版本；Google 說不會只靠 html lang 或 hreflang 判斷正文語言，正文必須真的翻譯／在地化。保持每頁 self-canonical、只為實際存在且可用的版本加 alternate；不要用地區自動轉址阻止 Google 或使用者存取其他版本。
5. **AdSense 要求獨特、相關內容與清楚好用的導覽。** 更多頁面或機器可讀檔案不保證核准；廣告不可擋住計算器或讓人誤以為工具已算出結果。
6. **稅務、薪資、健康類別加強審核。** 顯示國家／州省／適用年度、來源機關及公式限制；健康工具說清楚這是估算，不替代專業診斷。來源過期或無法確認時，先不要發布該年度結果。

## 5. 給 Gemini 的立即執行清單

### P0：整理現況，不擴頁

- 先不要建立 5 個新語系的 70 頁鏡像。
- /es/、/pt/、/id/、/vi/、/th/ 目前是單頁英文工具導流頁。改成真正可用的母語入口，列出已完成的在地工具；或在內容準備好前從 Sitemap 移除並依索引策略處理。不要把只有導流文字的頁面當作完整語系。
- 將這五個首頁的按鈕、footer、隱私連結與回到首頁連結改為同一語系可理解的版本。
- sitemap 現在 356 URL；新增或移除頁面後，確認只列可用、canonical、自我索引且回應成功的公開 URL。
- 核對現有 zh/en/ja 的 hreflang 無重複、正確互指；新語系只有在同一內容頁確實完成時才互加 alternate。保留 /pt/ 路徑可避免不必要的 URL 遷移，頁面語言明確標 pt-BR。

### P1：第一輪在地試行（建議 6 頁）

- PT-BR：先做巴西 13º salário、BRL 旅費分帳、折扣／存錢工具。
- ES：先做西文共通的旅行分帳、折扣比較、存錢目標；先不用國別稅率。
- 依上方兩週流程完成市場查詢與母語校閱後，再選墨西哥或西班牙做第一個國別財稅頁。
- 不要先將繁中／英文／日文的文章逐句機器翻譯後直接發布。每頁需有自然母語名稱、輸入標籤、範例、FAQ、單位／幣別與當地使用說明。

### P2：依數據挑選東南亞試行

- 印尼 THR：按年度公告更新規則後發布。
- 越南 Tết 或泰國 Songkran：先驗證搜尋詞與當年官方日期，再選一個市場做 3 頁試行。
- 只擴展有查詢資料、公式來源和可校閱人力的市場。

### 每頁發布前核對

- 使用者能在頁面上完成承諾的計算；輸入／結果格式符合語言、數字分隔、日期、時區及幣別習慣。
- 公式有例子、假設、限制、來源機關、來源連結與適用年度；金融／健康頁面有適當說明。
- 正文、工具與常見問題對訪客可見，沒有只給搜尋機器人看的關鍵字或答案。
- 標題、描述、H1 與正文一致；自我 canonical 正確；hreflang 僅列真實可用且互相連結的版本。
- 站內語言切換、返回首頁、隱私頁和工具導覽都到同語系的真實頁面。
- sitemap 列出的 URL 與實際發布頁一致；移除未完成的翻譯頁。
- Google Search Console 提交更新 sitemap 後，觀察索引狀態、國家與查詢表現；不要把已送 sitemap 當成已收錄。

## 6. 官方資料與政策參考

- Google Search Spam Policies（scaled content abuse、hidden text、misleading functionality）：https://developers.google.com/search/docs/essentials/spam-policies
- Google people-first content / E-E-A-T 說明：https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Google 多語系 hreflang 規範：https://developers.google.com/search/docs/specialty/international/localized-versions
- Google Keyword Planner 搜尋量、出價與競爭度定義：https://support.google.com/google-ads/answer/3022575
- Google Trends 依地區看搜尋趨勢：https://support.google.com/trends/answer/4355212
- AdSense 網站內容與導覽準備建議：https://support.google.com/adsense/answer/7299563
- 巴西勞動部 2026 年 13º salário 說明：https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/dezembro/decimo-terceiro-salario-saiba-quem-tem-direito-como-calcular-e-quando-receber
- 印尼勞動部 2026 THR 通告資料庫：https://jdih.kemnaker.go.id/peraturan/detail/2983/surat-edaran-menteri-nomor-m-3-hk-04-00-iii-2026
- 越南 2027 Tết 休假公告（適用對象與公告年度須在頁面標示）：https://moha.gov.vn/bo-truong/tin-tuc/thong-bao-lich-nghi-tet-am-lich-va-quoc-khanh-nam-2027---id19741


## 7. 實作狀態更新（2026-12-17）

已在本工作目錄完成第一輪實作：

- 西文 /es/ 與巴西葡語 /pt/ 已有在地化首頁、工具箱、隱私頁及各 3 個計算器入口。
- 西文試行工具：旅費分帳、折扣比較、每月存款目標。
- 巴西葡語試行工具：第 13 薪估算、旅費分帳、折扣比較。第 13 薪估算只按月薪和符合資格的月份計算，扣款需由使用者手動輸入；不自動套用 INSS／IRRF 級距。頁面列明 15 日月份規則、估算限制與勞動部 2026 來源。
- 新語系工具頁使用可見的公式、範例、FAQ 與限制；另外提供公開的 es/tools.json、pt/tools.json 和語系 llms.txt，內容連回一般訪客看得到的頁面。
- zh/en/ja 與新 es/pt 的首頁、工具箱、隱私頁，以及相同工具頁已互設 hreflang。/id/、/vi/、/th/ 目前清楚標為準備中、設 noindex 並移出 Sitemap。
- Sitemap 更新為 363 個 URL。分享目標是語系首頁或同一工具的對應版本；巴西第 13 薪頁沒有虛構的翻譯對照頁。

檢查：extras-engine.js 和 extras-ui.js 通過 Node 語法解析；git diff --check 未發現實際尾端空白問題。尚未做瀏覽器操作、人工母語校閱或發布後 Search Console 檢查。

### Seasonal image localization tool added

- Added `/extras/holiday-image-localizer` and translated `/en/` and `/ja/` versions, linked from each matching toolbox and sitemap.
- The browser-only tool drafts an image prompt, market greeting, alt text, and filename for Taiwan, Japan, or an English-speaking US audience. It takes inspiration from the submitted Taiwan/Japan Christmas comparison without copying its branding or performance figures.
- The page states that it does not generate the image or promise search impressions. Alt text is labeled a draft and must be checked against the final image, following Google Image SEO guidance.

## 8. 實作狀態更新（2026-12-18）

第一輪市場試行工具已完成並準備部署：

- `/es/` 西語 3 項：旅費分帳、折扣比較、存錢目標。
- `/pt/` 巴西葡語 3 項：第 13 薪估算、旅費分帳、折扣比較。
- `/id/` 印尼語 4 項：2026 THR 估算、THR 使用預算、旅費分帳、日期區間。THR 僅按使用者輸入的連續工作月數與月工資基礎估算；頁面列官方 2026 通告來源、適用年度及限制，不等同個案法律意見。
- `/vi/` 越南語 3 項：Tết 返鄉預算、旅費分帳、日期區間。休假日期由使用者輸入，不把特定公告套用到所有雇主。
- `/th/` 泰語 3 項：Songkran 旅遊預算、旅費分帳、日期區間。日期由使用者輸入，不預設官方補休日。
- 各新市場均有母語首頁、工具箱、隱私頁、工具說明、`tools.json` 與 `llms.txt`；機器可讀檔只整理訪客也能看到的工具資訊。
- 分享計算器的本機保存鍵按語系／幣別區分；日期預設改用使用者本地時區。語系分析同意介面補上英文、日文、西語、巴西葡語、印尼、越南與泰文案，允許拒絕或再次更改。
- 只為實際完成的對應工具加入互惠 hreflang；修正 `/es/en/`、`/pt/ja/` 等巢狀錯誤路徑。Sitemap 收錄實際完成頁面，發布檢查時需比對檔案及網址。
- ToolNeko 參考圖的季節性圖片在地化方向已納入既有 holiday-image-localizer 規劃：按市場撰寫問候文與圖片提示，alt text 需依最終圖像人工校正；不複製品牌或引用未核實流量數字。

### 側邊欄與語言切換規劃（下一階段）

1. 桌面版改為左側固定／黏著導覽，包含品牌首頁、當地工具分類、季節性工具入口、隱私與關於；主要內容使用中央欄位。
2. 手機版改成收合式抽屜，只在 header 留一個語言按鈕；搜尋和分類標籤留在內容上方，避免八種語言連結擠滿首屏。
3. 語言選擇器顯示母語名稱和目前語言，鍵盤可操作並標示 `aria-current`，不只用旗幟或縮寫。
4. 若同一工具有實際翻譯版本就切至相同工具；沒有對應工具時導向該語系首頁／工具箱，避免錯誤路徑。
5. 改版時逐頁核對實際 href、self-canonical、互惠 hreflang、Sitemap、手機版版面與鍵盤操作。頁面內容對一般訪客可見，不提供 crawler 專用或隱藏文字。

本次只把導覽改版列入計畫，尚未重做全站側欄版型。

### 發布前核對

- 已完成：Node 語法檢查、THR／預算／日期計算抽測、hreflang 對應、Sitemap URL 與檔案對照；385 個 sitemap URL 無重複且都能對應檔案。部署後仍需線上檢查。
- 越南與泰文文案尚未經母語者校閱，上線前仍建議人工校訂當地用語。
- 2027 年 THR 規則尚未確認；頁面只標示 2026 年，應等新年度官方公告後更新。

