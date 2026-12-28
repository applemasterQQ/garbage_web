// Uses the canonical IDs from tarot.js. No journal, analytics or network access.
const tarotReflections = (() => {
 const cards = {
  "fool": {
    name: "愚者",
    upright: { reflection: "好奇心能幫你跨過起點。先把嘗試的範圍縮到出錯也能回頭。", question: "如果今天只要體驗過一次就算完成，我想試什麼？", action: "挑一項一直收藏的教學，跟著做前五分鐘，記下最想接著學的部分。" },
    reversed: { reflection: "忙著出發，可能漏看了同行者的步調，也可能還沒想清楚要去哪裡。", question: "我答應的事裡，哪個細節其實還沒問清楚？", action: "下次約人前先對一次日期、地點和結束時間，留出改期的空間。" }
  },
  "magician": {
    name: "魔術師",
    upright: { reflection: "手上的工具各有用途。把已經會的兩件小事接起來，可能就有了第一個作品。", question: "有哪些現成資源，搭在一起就能解決眼前的麻煩？", action: "用手機照片和備忘錄做一張三步驟圖解，請沒做過的人試讀一次。" },
    reversed: { reflection: "展示技巧容易搶走焦點，讓聽的人仍不知道下一步。", question: "拿掉術語之後，對方能說出我想請他做的事嗎？", action: "把一段說明改成「請在什麼時候，完成哪一件事」，再補一個例子。" }
  },
  "high-priestess": {
    name: "女祭司",
    upright: { reflection: "有些線索要等場面安靜才聽得到。觀察感受，可以替下一個問題指路。", question: "剛才哪一刻讓我意外地停了一下？", action: "寫下當時聽見的原話與心裡的反應，各用一行，先不下結論。" },
    reversed: { reflection: "當沉默被填滿各種猜測，直覺就容易和事實混在一起。", question: "這件事裡，我親眼看見了什麼，又自行補了什麼？", action: "選一項最在意的推測，改寫成一句不預設答案的問句。" }
  },
  "empress": {
    name: "皇后",
    upright: { reflection: "一點照料能讓想法慢慢長大。今天不妨留意，什麼環境會讓你更想繼續。", question: "最近哪個小習慣讓創作或生活順手許多？", action: "替常做的事騰出一個固定角落，把下次會用到的東西留在手邊。" },
    reversed: { reflection: "把每個細節都照料好，有時會擠掉自己或他人嘗試的空間。", question: "我正替誰完成一件他其實想自己做的事？", action: "下次伸手之前先問「你想自己試，還是我們一起做？」等對方選。" }
  },
  "emperor": {
    name: "皇帝",
    upright: { reflection: "清楚的規則能減少反覆猜測，尤其是多人一起完成一件事時。", question: "如果我明天不在，夥伴知道接下來該找誰嗎？", action: "把手上任務的負責人、截止日和完成標準寫在同一行，交給夥伴確認。" },
    reversed: { reflection: "規則一旦脫離原來的目的，反而讓簡單的事多繞一圈。", question: "哪一個步驟只剩「一直都是這樣」作為理由？", action: "選一項自己能調整的例行流程，試著把兩段重複紀錄合成一段。" }
  },
  "hierophant": {
    name: "教皇",
    upright: { reflection: "跟著可靠的範例練習，可以先認出一門技藝最重要的基本功。", question: "哪一個看來平凡的步驟，我一直不懂前輩為何堅持？", action: "請熟悉這件事的人示範一次，特別問他怎麼判斷已經做對。" },
    reversed: { reflection: "同一套做法換了環境可能不再適用。保留原則，也可以換個練法。", question: "別人的成功經驗，依賴了哪些我目前沒有的條件？", action: "把一項學習建議拆成目的和做法，再替同一目的設計一個簡短練習。" }
  },
  "lovers": {
    name: "戀人",
    upright: { reflection: "當選擇牽涉兩個人，先交換在意的事，常比馬上找折衷更有用。", question: "在這次共同決定裡，我最希望被理解的是哪個理由？", action: "安排週末前各自列出一件最想保留的活動，再一起排順序。" },
    reversed: { reflection: "怕讓人失望而點頭，可能讓兩人帶著不同的期待出發。", question: "我說「都可以」的時候，有沒有一個其實不方便的選項？", action: "把一個模糊的答覆改成「我可以配合這部分，另一部分還想討論」。" }
  },
  "chariot": {
    name: "戰車",
    upright: { reflection: "幾股力氣往同一個方向走，才看得出進度。今天適合把終點講得更具體。", question: "今天收工前，哪個成果能讓我確定真的前進了？", action: "把最重要的成果寫在紙上，先用一段專注時間完成它的最小版本。" },
    reversed: { reflection: "一直加速時，容易忽略自己正同時追兩個相反的目標。", question: "哪兩項承諾正在爭用同一段時間？", action: "攤開今天的時間表，找出重疊的兩件事，先和相關的人確認先後。" }
  },
  "strength": {
    name: "力量",
    upright: { reflection: "穩住回應的速度，才能選擇怎麼表達。溫和的語氣也能有清楚的立場。", question: "遇到不同意見時，我想守住哪件事，也想留住哪段關係？", action: "把第一反應先留在草稿，另寫一句只描述需求、不評斷對方的話。" },
    reversed: { reflection: "把所有事默默撐住，旁人可能根本不知道你需要什麼。", question: "如果可以請別人分擔一個明確步驟，我會選哪個？", action: "挑一件能交接的小事，具體說明需要幫忙的份量與時間。" }
  },
  "hermit": {
    name: "隱者",
    upright: { reflection: "暫時離開評價和意見，有機會重新聽見自己判斷事情的標準。", question: "在看別人的評價之前，我自己會怎麼選？", action: "關掉推薦清單十分鐘，先寫下三個自己在意的條件，再回來比較。" },
    reversed: { reflection: "想得夠久卻還是繞圈，或許需要有人替你照亮一處盲點。", question: "我反覆卡住的地方，少了哪一筆外部資訊？", action: "把卡點濃縮成一個問題，問一位做過類似事情的人。" }
  },
  "wheel-of-fortune": {
    name: "命運之輪",
    upright: { reflection: "計畫可能遇到變動。分清外在條件和手上能調整的部分，就有轉彎的餘地。", question: "如果原定行程臨時改變，我最想保留的是什麼？", action: "為下一次出門列一個雨天備案，確認它也能滿足最重要的目的。" },
    reversed: { reflection: "反覆碰到相似的阻礙時，可以找出每次都出現的共同環節。", question: "最近兩次耽擱，都發生在哪一步？", action: "在那一步之前加一個簡單提醒，記錄下一次是否少了等待。" }
  },
  "justice": {
    name: "正義",
    upright: { reflection: "判斷一件事前，讓相同的標準也適用在自己身上。", question: "如果把當事人的名字互換，我還會用同樣的理由判斷嗎？", action: "比較兩個方案前先寫下三個評分條件，再逐項填入看得到的證據。" },
    reversed: { reflection: "片段的描述可能使責任看起來比實際更單純。", question: "目前的說法裡，還缺誰的觀點或哪段經過？", action: "照時間順序整理事件，用問號標出未確認處，請相關的人補充。" }
  },
  "hanged-man": {
    name: "吊人",
    upright: { reflection: "換個位置看熟悉的問題，有時比重複修補同一處更快。", question: "第一次接觸這件事的人，會在哪一步看不懂？", action: "把自己的操作說明交給新手試走，先觀察他停在哪裡，再補上提示。" },
    reversed: { reflection: "等待也需要界線，否則容易把一個尚未決定的問題留得太久。", question: "我在等哪個具體條件，什麼時候會再看一次？", action: "寫下等待的原因與下次確認日期，先完成一件不依賴結果的準備。" }
  },
  "death": {
    name: "死神",
    upright: { reflection: "這張牌用結束來談轉變。它不能預告死亡或任何具體事件。", question: "哪個已完成的階段，值得我認真道個別？", action: "替舊專案寫三行結語，記下做完的事、學到的事和想帶走的做法。" },
    reversed: { reflection: "捨不得放下一個習慣，可能因為它曾經確實幫過你。", question: "舊方法裡最有用的部分，可以怎麼留在下一階段？", action: "複製一份舊模板，試做一個輕量版本，原檔先完整保留。" }
  },
  "temperance": {
    name: "節制",
    upright: { reflection: "找到合適比例，需要一次只調整一點，才能看出差別。", question: "我想讓哪兩種活動在一天裡都分得到時間？", action: "把明天的一段時間分成專注和整理兩部分，結束後記下哪段偏短。" },
    reversed: { reflection: "一下子改太多，很難知道是哪個改動讓事情失去平衡。", question: "最近同時改了哪些習慣，讓我抓不到原本的節奏？", action: "選一項最容易調整的安排試回原做法，其餘暫時維持不動。" }
  },
  "devil": {
    name: "惡魔",
    upright: { reflection: "有些慣性靠立即的回饋維持。看見它帶來的方便，也就更能理解吸引力。", question: "我下意識打開某個 App 的前一刻，原本想做什麼？", action: "下一次拿起手機，先說出用途，完成那一件事後就放回原位。" },
    reversed: { reflection: "當你察覺自己可以停一下，熟悉的循環就多了一個出口。", question: "哪個小改動能讓我在自動反應前多出幾秒？", action: "把最常順手點開的圖示移到第二頁，晚上回想今天有沒有多一次選擇。" }
  },
  "tower": {
    name: "高塔",
    upright: { reflection: "當原先的假設被打破，先釐清影響範圍，比急著重做全部更有用。", question: "目前確定改變了什麼，還有哪些部分仍然有效？", action: "把變動分成「要重排」和「可以沿用」兩欄，先通知受影響的人。" },
    reversed: { reflection: "看見小裂縫時，替計畫做一次低成本的預演，可以減少臨時手忙腳亂。", question: "哪一個環節一旦延誤，就會拖到其他人？", action: "替下次共同活動寫一份聯絡順序，和夥伴確認備用集合點。" }
  },
  "star": {
    name: "星星",
    upright: { reflection: "遠方的目標可以指路，今天只需看見一個接近它的證據。", question: "最近哪一點微小的進步，讓我還想繼續？", action: "把今天和上週的一份作品並排，圈出一處確實改進的細節。" },
    reversed: { reflection: "別人的完成品容易讓人忘記自己還在練習的哪一段。", question: "我是不是拿自己的草稿去比別人的定稿？", action: "從舊檔找出自己的第一版，只和那一版比較，挑一件下次想練的小事。" }
  },
  "moon": {
    name: "月亮",
    upright: { reflection: "輪廓模糊時，心裡常會補出一個故事。留住幾種解釋，能避免太早下結論。", question: "對方還沒回覆這件事，除了我最擔心的理由，還有哪些可能？", action: "寫下兩個同樣說得通的解釋，再決定何時用一句簡短訊息確認。" },
    reversed: { reflection: "新資訊出現後，可以回頭看看哪些疑慮已經有答案。", question: "我仍在擔心的事裡，哪一項已經被新的事實改寫？", action: "把一則原先不確定的消息和最新原文對照，標出真正改變的地方。" }
  },
  "sun": {
    name: "太陽",
    upright: { reflection: "有些快樂來自把做成的事分享給一路陪伴的人。", question: "這次順利完成，誰曾在關鍵時刻幫了我一下？", action: "傳一句具體的謝謝，說出對方當時做了什麼，怎麼幫上忙。" },
    reversed: { reflection: "期待所有人都開心，有時會讓人不好意思說出仍在意的細節。", question: "慶祝之餘，有哪件小事我仍希望下次做得更好？", action: "回顧今天，分別記一件值得保留和一件想調整的安排。" }
  },
  "judgement": {
    name: "審判",
    upright: { reflection: "回顧一個選擇時，當時掌握的資訊和現在看到的結果都值得考慮。", question: "如果回到當時，我有哪些資訊已經知道，哪些是後來才知道的？", action: "把一次決定分成「當時的理由」和「後來的發現」，各記下一句。" },
    reversed: { reflection: "把一次失誤變成對自己的總評，很難從中找到可以改的地方。", question: "把「我總是做不好」換成哪一句具體的描述，會比較準確？", action: "選一次失誤，只寫出漏掉的步驟，再把那一步放進下次的檢查表。" }
  },
  "world": {
    name: "世界",
    upright: { reflection: "完成也包括整理與交接，讓成果在你離開後仍能被理解。", question: "如果別人明天接手，他需要先知道的三件事是什麼？", action: "在完成的檔案旁加一段短說明，寫清用途、最新版位置和使用方法。" },
    reversed: { reflection: "最後一點收尾遲遲沒有完成，可能是「夠好了」的標準一直在移動。", question: "還剩哪個條件沒達到，哪些只是我又想到的新點子？", action: "把新點子移進下一版清單，照原來約定的完成條件逐項勾選。" }
  }
 }
 function get(id) {
  return Object.hasOwn(cards, id) ? cards[id] : null
 }
 function append(target, id) {
  const card = get(id)
  if (!card || !target) return
  const section = document.createElement('section')
  function add(tag, text) {
   const node = document.createElement(tag)
   node.textContent = text
   section.appendChild(node)
  }
  for (const [key, label] of [['upright', '正位'], ['reversed', '逆位']]) {
   const side = card[key]
   add('h4', label + ' · 想一想')
   add('p', side.reflection)
   add('p', side.question)
   add('h4', '今天可以做')
   add('p', side.action)
  }
  add('small', '這些問題供日常反思，牌面不預測結果。')
  target.appendChild(section)
 }
 return { get, append }
})()
if (typeof module !== 'undefined' && module.exports) module.exports = tarotReflections
