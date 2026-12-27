const articles=[
{slug:'geo-answer',title:'GEO 是什麼？用垃圾車時刻表練習寫出可查證的答案',desc:'同一句「垃圾車幾點來」，可能在問時刻表，也可能在找車。把你的答案單獨摘出來，看看讀者還能不能分辨。',body:`
<h2>先回答讀者要做的決定</h2><p>GEO（Generative Engine Optimization，生成式引擎優化）關心的是，當搜尋服務將多個來源整理成一段回答時，你提供的資訊能否被找到、準確轉述，並且讓讀者回到原文查證。傳統 SEO 在意搜尋結果能否帶人進站，兩者都需要能讀取的頁面和有用的內容。</p>
<h2>拿掉標題，這句話還成立嗎？</h2><p>假設頁首寫著「新竹市清運時刻」，下方只有一句「關東路 13:07 到」。如果有人只把這行轉給鄰居，對方不知道是哪個路段，也可能以為車子今天一定準時到。</p>
<blockquote>新竹市 1-10 龍山光復路下午班的關東路 187 巷沿線這一站，2026 年 12 月 26 日擷取的市府時刻表列出預估 13:07 到、13:10 離開。要確認今天車子是否已經經過，請另查市府清運動態。</blockquote>
<p>資料來自<a href="https://data.gov.tw/dataset/67582">新竹市垃圾清運路線總表</a>。擷取日只表示哪一天讀取資料，不能當成當日實際出勤紀錄。你可以到<a href="/live/waste#hsinchu">站內查詢</a>輸入「關東路187巷」，你還會看到另一筆「關東路187巷3號起」屬於 1-2 晚班，表定 18:00 到。路名相同，停靠範圍和班次都不同。再到<a href="https://7966.hccg.gov.tw/">市府清運網</a>核對動態。</p>
<h2>換成自己的頁面</h2><p>先寫下讀者要決定的事，例如「現在要不要下樓」。把最容易被誤讀的條件移到數字旁邊，再把查證入口放在下一句。最後請另一個人只讀這兩句，問他能確定什麼、還要去哪裡查。若他說「今天一定會到」，就得再改。</p>
<h2>有標準字數嗎？</h2><p>沒有可靠的固定字數能保證被引用。<a href="https://developers.google.com/search/docs/appearance/ai-features">Google 搜尋官方說明</a>強調索引與摘要顯示資格。讓條件跟著結論走，比為了縮短字數刪掉限制更重要。</p><p><a href="/geo#review">用自己的段落練習</a></p>`,check:['讀者問題和第一句一致','時間、地區和限制都跟著數字','原始來源能核對同一筆資料']},
{slug:'geo-crawlers',title:'想讓 ChatGPT 搜得到，又想限制訓練用途？先看 robots.txt',desc:'分開檢查搜尋、模型訓練和網頁摘要，避免把允許抓取當成已被引用。',body:`
<h2>把問題拆成兩個選擇</h2><p>假設你經營公開的維修教學網站，願意讓讀者透過 ChatGPT 搜尋找到文章，但希望限制 OpenAI 用於訓練的自動抓取。依<a href="https://platform.openai.com/docs/bots">OpenAI 爬蟲文件</a>，OAI-SearchBot 負責搜尋，GPTBot 用於訓練相關抓取。兩者可以分別設定。</p>
<h2>先抄下預期行為，再比較設定</h2><p>下例假設公開文章都允許搜尋。這只是兩個群組的示意，先保留原有 Sitemap 與其他規則，別整份覆蓋。</p><pre>User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Disallow: /</pre>
<p>若原本用星號群組排除某些路徑，新增特定群組前要逐一核對那些路徑在新群組下是否仍符合預期。會員內容要靠登入及權限控制。robots.txt 是公開檔案，不能保護私人資料。</p>
<h2>怎麼排查沒有出現的文章？</h2><ol><li>用未登入視窗開啟文章，確認連結沒有跳到登入頁，首段與來源能正常閱讀。</li><li>到網站根目錄讀取 robots.txt，再從主機日誌比對爬蟲實際拿到的回應。看到 403 時先檢查防火牆規則，不要直接關掉全部防護。</li><li>若目標是 Google，另用 Search Console 網址審查查看索引與標準網址，再確認是否有限制摘要的設定。</li></ol>
<h2>一定得做 llms.txt 或特殊 Schema 嗎？</h2><p><a href="https://developers.google.com/search/docs/appearance/ai-features">Google 對 AI 搜尋功能的說明</a>沒有要求額外的 AI 專用檔案或特殊標記。若使用<a href="https://developers.google.com/search/docs/appearance/structured-data/article">文章結構化資料</a>，標題和作者應與畫面一致。可用<a href="/geo#schema">文章 JSON-LD 產生器</a>建立草稿，再用<a href="https://search.google.com/test/rich-results">複合式搜尋結果測試</a>檢查。</p>`,check:['搜尋與訓練分別決定','核對特定路徑與實際回應','確認 Google 索引和摘要資格']},
{slug:'geo-citation-study',title:'AI 有提到品牌，卻沒有連結？用一組固定問題記錄引用率',desc:'用 12 次回答的假設案例，分清品牌提及、本站引用和實際進站，找出下一輪要改哪一頁。',body:`
<h2>先定義一次觀察</h2><p>選同一平台、同一搜尋模式與相同語言，每次開新對話。記錄日期、完整問題、是否提及品牌、引用網址和引用是否支持結論。無法送出或服務中斷另記；成功回答但沒列任何來源，仍然要算進分母。</p>
<h2>三種問法，各做四次</h2><ul><li>查資料型：新竹市關東路 187 巷垃圾車預計幾點到？</li><li>找服務型：新竹市哪裡可以看到垃圾車現在的位置？</li><li>判斷型：清運表上的回收日等於垃圾車出勤日嗎？</li></ul>
<p>刻意不放品牌名。若另想測「GarbageTools 能查什麼」，就放進另一組，避免把提示過品牌的結果混進自然提及。四次只是練習用的小樣本。</p>
<h2>12 次回答怎麼算？</h2><p>假設 5 次寫出品牌名，3 次附本站連結，其中 2 次兩者都有。提及率是 5 ÷ 12，約 41.7%；本站引用率是 3 ÷ 12，即 25%。兩種都沒有的回答有 12 − 5 − 3 + 2 = 6 次。同一則回答連到本站三頁，也只算一次。</p>
<h2>看到結果後要改什麼？</h2><p>若引用了時刻表，卻把預估時間當成即時車位，優先修改時間欄標示並把官方地圖放在旁邊。若引用的是正確的官方即時地圖，就已經解決需求，無須為了搶引用誤稱本站有 GPS。</p><p>下一輪沿用同一組問題，留下改版日期。平台版本及回答都有變動，少量觀察不能證明改版造成成長。GA4 的工作階段另外記，沒有點進網站的人也可能看過引用。</p><p><a href="/geo#measure">輸入自己的觀察次數</a></p>`,check:['先固定問題、平台與模式','逐次核對連結是否真的支持答案','分開記錄引用與進站']}
]
module.exports={articles}
module.exports.tools=`<div class="jump"><a href="#review">檢查答案</a><a href="#measure">計算引用率</a><a href="#schema">產生 JSON-LD</a><a href="#learn">讀指南</a></div>
<div class="reader"><p>所有輸入只在瀏覽器內處理。這裡不會替你查詢 AI 平台或連線驗證網址。</p>
<form class="box" id="review"><h2>01　答案段落檢查</h2><label>貼上要檢查的段落，連同來源網址<textarea required maxlength="8000" rows="5" placeholder="例如：關東路 13:07 到。"></textarea></label><div class="actions"><button type="submit">找出可能缺少的資訊</button><button type="button" id="example">試用新竹範例</button></div><output></output><small>僅比對文字線索，仍需人工確認事實、範圍和來源。</small></form>
<form class="box" id="measure"><h2>02　AI 提及率與引用率</h2><p>同一則回答含多個本站連結只計一次。以下是假設案例。</p><div class="inputs">${['有效回答','提到品牌','附本站連結','兩者都有'].map((s,i)=>'<label>'+s+'（次）<input type="number" min="'+(i?0:1)+'" max="1000000" required value="'+[12,5,3,2][i]+'"></label>').join('')}</div><div class="actions"><button type="submit">計算本次樣本</button></div><output></output></form>
<form class="box" id="schema"><h2>03　文章 JSON-LD 產生器</h2><p>請依頁面顯示的內容填寫。輸出為 BlogPosting 草稿，發布前請核對作者與網址。</p><div class="inputs"><label>文章標題<input required maxlength="200"></label><label>個人署名<input required maxlength="100"></label><label>文章正式網址<input type="url" required maxlength="2048" placeholder="https://"></label></div><div class="actions"><button type="submit">產生標記</button></div><output></output><textarea hidden readonly rows="11" aria-label="JSON-LD 原始碼"></textarea></form></div>`
