(()=>{


var ICONS = {
 "footprints": "<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>",
 "wand-sparkles": "<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\"/><path d=\"m14 7 3 3\"/><path d=\"M5 6v4\"/><path d=\"M19 14v4\"/><path d=\"M10 2v2\"/><path d=\"M7 8H3\"/><path d=\"M21 16h-4\"/><path d=\"M11 3H9\"/>",
 "moon": "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"/>",
 "flower-2": "<path d=\"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/><path d=\"M12 10v12\"/><path d=\"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z\"/><path d=\"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z\"/>",
 "crown": "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\"/><path d=\"M5 21h14\"/>",
 "landmark": "<line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\"/><line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\"/><line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\"/><line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\"/><line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\"/><polygon points=\"12 2 20 7 4 7\"/>",
 "heart": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/>",
 "zap": "<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\"/>",
 "paw-print": "<circle cx=\"11\" cy=\"4\" r=\"2\"/><circle cx=\"18\" cy=\"8\" r=\"2\"/><circle cx=\"20\" cy=\"16\" r=\"2\"/><path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z\"/>",
 "lamp": "<path d=\"M8 2h8l4 10H4L8 2Z\"/><path d=\"M12 12v6\"/><path d=\"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z\"/>",
 "ferris-wheel": "<circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M12 2v4\"/><path d=\"m6.8 15-3.5 2\"/><path d=\"m20.7 7-3.5 2\"/><path d=\"M6.8 9 3.3 7\"/><path d=\"m20.7 17-3.5-2\"/><path d=\"m9 22 3-8 3 8\"/><path d=\"M8 22h8\"/><path d=\"M18 18.7a9 9 0 1 0-12 0\"/>",
 "scale": "<path d=\"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\"/><path d=\"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\"/><path d=\"M7 21h10\"/><path d=\"M12 3v18\"/><path d=\"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2\"/>",
 "anchor": "<path d=\"M12 22V8\"/><path d=\"M5 12H2a10 10 0 0 0 20 0h-3\"/><circle cx=\"12\" cy=\"5\" r=\"3\"/>",
 "skull": "<path d=\"m12.5 17-.5-1-.5 1h1z\"/><path d=\"M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"12\" r=\"1\"/>",
 "waves": "<path d=\"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/>",
 "flame": "<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\"/>",
 "castle": "<path d=\"M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z\"/><path d=\"M18 11V4H6v7\"/><path d=\"M15 22v-4a3 3 0 0 0-3-3a3 3 0 0 0-3 3v4\"/><path d=\"M22 11V9\"/><path d=\"M2 11V9\"/><path d=\"M6 4V2\"/><path d=\"M18 4V2\"/><path d=\"M10 4V2\"/><path d=\"M14 4V2\"/>",
 "star": "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>",
 "moon-star": "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9\"/><path d=\"M20 3v4\"/><path d=\"M22 5h-4\"/>",
 "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>",
 "bell": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>",
 "globe": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>",
 "sparkles": "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/><path d=\"M20 3v4\"/><path d=\"M22 5h-4\"/><path d=\"M4 17v2\"/><path d=\"M5 18H3\"/>",
 "chevron-down": "<path d=\"m6 9 6 6 6-6\"/>"
};

/* 22 張大阿爾克那：牌面顏色、關鍵字、正逆位牌義與行動建議 */
var CARDS = [
 {
  "id": "fool",
  "numeral": "0",
  "name": "愚者",
  "english": "The Fool",
  "icon": "footprints",
  "color": "#8b5cf6",
  "colorDeep": "#4c1d95",
  "keywordsUp": [
   "新的開始",
   "勇氣",
   "自由"
  ],
  "keywordsRev": [
   "魯莽",
   "猶豫不前",
   "漫無目的"
  ],
  "meaningUp": "今天適合踏出第一步。愚者提醒你，不必等到萬事俱備才開始，帶著好奇心上路，路會自己展開。",
  "meaningRev": "逆位的愚者提醒你先停一下：衝動之前多看一眼腳下，確認這一步是你真的想走的，而不是被推著走的。",
  "adviceUp": "挑一件一直想試的小事，今天就開始，不用想太遠。",
  "adviceRev": "做決定前先睡一晚，或找個信任的人聊聊再行動。"
 },
 {
  "id": "magician",
  "numeral": "I",
  "name": "魔術師",
  "english": "The Magician",
  "icon": "wand-sparkles",
  "color": "#f59e0b",
  "colorDeep": "#92400e",
  "keywordsUp": [
   "創造力",
   "行動力",
   "資源俱足"
  ],
  "keywordsRev": [
   "分心",
   "自我懷疑",
   "計劃落空"
  ],
  "meaningUp": "你手邊的工具其實都齊了。魔術師說今天是把想法變成現實的好日子，專注在一件事上，你的影響力比想像中大。",
  "meaningRev": "逆位的魔術師表示能量有些分散，或是對自己的能力沒信心。先收回注意力，別讓小事偷走你的專注。",
  "adviceUp": "把最想完成的那件事排第一順位，先做再說。",
  "adviceRev": "一次只做一件事，把手機放遠一點。"
 },
 {
  "id": "high-priestess",
  "numeral": "II",
  "name": "女祭司",
  "english": "The High Priestess",
  "icon": "moon",
  "color": "#6366f1",
  "colorDeep": "#312e81",
  "keywordsUp": [
   "直覺",
   "靜觀",
   "內在智慧"
  ],
  "keywordsRev": [
   "忽略直覺",
   "資訊不足",
   "心浮氣躁"
  ],
  "meaningUp": "答案不在外面，在你心裡。女祭司邀請你今天慢下來，聽聽直覺的聲音，有些事不急著表態，靜觀其變反而看得更清楚。",
  "meaningRev": "逆位的女祭司提醒你，你可能忽略了內心的警訊，或手邊資訊還不夠。別急著下結論，先把事實弄清楚。",
  "adviceUp": "留一段安靜的時間給自己，不滑手機、不回訊息。",
  "adviceRev": "重要的決定先緩一緩，把缺的資訊補齊再說。"
 },
 {
  "id": "empress",
  "numeral": "III",
  "name": "皇后",
  "english": "The Empress",
  "icon": "flower-2",
  "color": "#ec4899",
  "colorDeep": "#831843",
  "keywordsUp": [
   "豐盛",
   "滋養",
   "感受力"
  ],
  "keywordsRev": [
   "過度付出",
   "忽略自己",
   "停滯"
  ],
  "meaningUp": "今天的能量是豐盛而柔軟的。皇后提醒你享受生活的小美好，也適合照顧身邊的人——你給出的溫暖會回到你身上。",
  "meaningRev": "逆位的皇后表示你可能一直在照顧別人，卻忘了自己。先把自己的杯子裝滿，才有餘力分給別人。",
  "adviceUp": "吃一頓好吃的，或買一束花給自己。",
  "adviceRev": "今天先照顧自己，拒絕一件讓你耗竭的事。"
 },
 {
  "id": "emperor",
  "numeral": "IV",
  "name": "皇帝",
  "english": "The Emperor",
  "icon": "crown",
  "color": "#ef4444",
  "colorDeep": "#7f1d1d",
  "keywordsUp": [
   "秩序",
   "領導",
   "穩定"
  ],
  "keywordsRev": [
   "控制欲",
   "僵化",
   "權威衝突"
  ],
  "meaningUp": "今天適合立規矩、做規劃。皇帝的能量是穩定的掌控感：把事情排好順序、訂下界線，你會發現一切都在掌握之中。",
  "meaningRev": "逆位的皇帝提醒你，抓得太緊反而會失去彈性。有些事放手讓別人做，或換個方式，不代表你失去主導權。",
  "adviceUp": "把今天的待辦排好優先順序，一件一件完成。",
  "adviceRev": "練習放手一件小事，看看會發生什麼。"
 },
 {
  "id": "hierophant",
  "numeral": "V",
  "name": "教皇",
  "english": "The Hierophant",
  "icon": "landmark",
  "color": "#d97706",
  "colorDeep": "#78350f",
  "keywordsUp": [
   "傳統",
   "學習",
   "貴人"
  ],
  "keywordsRev": [
   "打破常規",
   "質疑權威",
   "自己的路"
  ],
  "meaningUp": "今天適合向有經驗的人請教，或照著既有的好方法做事。教皇說，站在前人的肩膀上，不丟臉，反而省力。",
  "meaningRev": "逆位的教皇表示你想走自己的路了。別人的經驗可以參考，但最終的答案要由你自己定義。",
  "adviceUp": "找一位前輩或老師聊聊你卡住的問題。",
  "adviceRev": "試著用自己的方法做一次，不照範本走。"
 },
 {
  "id": "lovers",
  "numeral": "VI",
  "name": "戀人",
  "english": "The Lovers",
  "icon": "heart",
  "color": "#f43f5e",
  "colorDeep": "#881337",
  "keywordsUp": [
   "連結",
   "選擇",
   "價值一致"
  ],
  "keywordsRev": [
   "猶豫",
   "關係失衡",
   "價值衝突"
  ],
  "meaningUp": "今天的主題是連結與選擇。戀人牌提醒你，做決定時回到自己的價值觀——選那個讓你心裡踏實的選項，關係也會因此更靠近。",
  "meaningRev": "逆位的戀人表示你可能在兩個選項間搖擺，或關係裡有些不平衡。先誠實面對自己真正想要什麼。",
  "adviceUp": "跟重要的人說一句真心話，或約他吃頓飯。",
  "adviceRev": "把兩個選項寫下來，看看哪個更符合你的價值觀。"
 },
 {
  "id": "chariot",
  "numeral": "VII",
  "name": "戰車",
  "english": "The Chariot",
  "icon": "zap",
  "color": "#f97316",
  "colorDeep": "#7c2d12",
  "keywordsUp": [
   "意志力",
   "前進",
   "勝利"
  ],
  "keywordsRev": [
   "失控",
   "方向不明",
   "用力過猛"
  ],
  "meaningUp": "今天是衝刺的日子。戰車象徵意志力的勝利：目標明確、握緊韁繩，你推進的速度會比平常快很多。",
  "meaningRev": "逆位的戰車提醒你，速度太快可能偏離方向。先確認目的地沒錯，再踩油門不遲。",
  "adviceUp": "選一個目標，全力推進，別被雜事分心。",
  "adviceRev": "放慢一點，先確認方向再加速。"
 },
 {
  "id": "strength",
  "numeral": "VIII",
  "name": "力量",
  "english": "Strength",
  "icon": "paw-print",
  "color": "#eab308",
  "colorDeep": "#713f12",
  "keywordsUp": [
   "溫柔的堅定",
   "耐心",
   "勇氣"
  ],
  "keywordsRev": [
   "自我懷疑",
   "壓抑情緒",
   "力不從心"
  ],
  "meaningUp": "真正的力量不是硬碰硬，而是溫柔而堅定。今天遇到難題時，用耐心和同理心面對，你會發現事情慢慢鬆動了。",
  "meaningRev": "逆位的力量表示你可能對自己太嚴格，或把情緒壓得太深。允許自己脆弱一下，不代表你不夠強。",
  "adviceUp": "對自己說話溫柔一點，像對好朋友那樣。",
  "adviceRev": "找個方式釋放情緒：運動、哭一場、寫下來都好。"
 },
 {
  "id": "hermit",
  "numeral": "IX",
  "name": "隱者",
  "english": "The Hermit",
  "icon": "lamp",
  "color": "#14b8a6",
  "colorDeep": "#134e4a",
  "keywordsUp": [
   "獨處",
   "反思",
   "尋找答案"
  ],
  "keywordsRev": [
   "孤立",
   "逃避",
   "過度封閉"
  ],
  "meaningUp": "今天適合獨處與反思。隱者提著燈走自己的路——你需要的答案，沉澱之後就會浮現，不必急著向外求。",
  "meaningRev": "逆位的隱者提醒你，獨處太久可能變成孤立。適時走出來跟人說說話，你會發現自己並不孤單。",
  "adviceUp": "給自己一段獨處時間，散步或寫日記都好。",
  "adviceRev": "主動聯絡一位朋友，聊聊近況。"
 },
 {
  "id": "wheel-of-fortune",
  "numeral": "X",
  "name": "命運之輪",
  "english": "Wheel of Fortune",
  "icon": "ferris-wheel",
  "color": "#a855f7",
  "colorDeep": "#581c87",
  "keywordsUp": [
   "轉機",
   "好運",
   "順勢而為"
  ],
  "keywordsRev": [
   "時機未到",
   "抗拒改變",
   "低潮"
  ],
  "meaningUp": "輪子正在轉動，轉機就在眼前。今天可能會出現意想不到的機會，順著勢走，不要跟變化對抗。",
  "meaningRev": "逆位的命運之輪表示時機還沒到，或你正抗拒某個改變。低潮是暫時的，輪子總會再轉上來。",
  "adviceUp": "對新機會說好，哪怕它不在計劃之內。",
  "adviceRev": "接受暫時的停滯，把力氣存起來等時機。"
 },
 {
  "id": "justice",
  "numeral": "XI",
  "name": "正義",
  "english": "Justice",
  "icon": "scale",
  "color": "#38bdf8",
  "colorDeep": "#0c4a6e",
  "keywordsUp": [
   "公平",
   "誠實",
   "因果"
  ],
  "keywordsRev": [
   "不公",
   "逃避責任",
   "偏頗"
  ],
  "meaningUp": "今天適合處理需要公平與誠實的事。正義牌提醒你，種什麼因得什麼果——坦蕩面對，結果會站在你這邊。",
  "meaningRev": "逆位的正義表示可能有不公平的感受，或某件事你還沒誠實面對。先把帳算清楚，心裡才踏實。",
  "adviceUp": "把拖著沒處理的帳或合約拿出來面對。",
  "adviceRev": "誠實檢視自己的責任，不多也不少。"
 },
 {
  "id": "hanged-man",
  "numeral": "XII",
  "name": "吊人",
  "english": "The Hanged Man",
  "icon": "anchor",
  "color": "#2dd4bf",
  "colorDeep": "#115e59",
  "keywordsUp": [
   "換個角度",
   "等待",
   "放下"
  ],
  "keywordsRev": [
   "無謂的犧牲",
   "卡住",
   "拖延"
  ],
  "meaningUp": "卡住的時候，換個角度看。吊人提醒你，今天的停頓不是失敗，而是讓你看見平常看不見的東西。放下執著，答案就來了。",
  "meaningRev": "逆位的吊人表示你可能為不值得的事犧牲太多，或拖延著不做決定。是時候動起來了。",
  "adviceUp": "把問題倒過來看：最壞的情況其實也沒那麼糟？",
  "adviceRev": "停止無謂的等待，今天就做那個決定。"
 },
 {
  "id": "death",
  "numeral": "XIII",
  "name": "死神",
  "english": "Death",
  "icon": "skull",
  "color": "#94a3b8",
  "colorDeep": "#1e293b",
  "keywordsUp": [
   "結束與重生",
   "轉變",
   "放手"
  ],
  "keywordsRev": [
   "抗拒結束",
   "拖泥帶水",
   "害怕改變"
  ],
  "meaningUp": "死神牌很少真的關於死亡，它說的是結束與重生。某個階段正在落幕，放手讓它走，新的空間才會騰出來。",
  "meaningRev": "逆位的死神表示你抓著某件該結束的事不放。拖得越久越耗損，勇敢一點，結束也是新的開始。",
  "adviceUp": "清理一樣不再需要的東西：物品、習慣或關係。",
  "adviceRev": "問自己：我害怕失去的，到底是什麼？"
 },
 {
  "id": "temperance",
  "numeral": "XIV",
  "name": "節制",
  "english": "Temperance",
  "icon": "waves",
  "color": "#22d3ee",
  "colorDeep": "#155e75",
  "keywordsUp": [
   "平衡",
   "調和",
   "耐心"
  ],
  "keywordsRev": [
   "失衡",
   "過度",
   "急躁"
  ],
  "meaningUp": "今天的主題是平衡。節制牌邀請你把生活調到剛剛好：工作與休息、付出與接受，慢慢來，比較快。",
  "meaningRev": "逆位的節制提醒你，某個方面可能過頭了——熬夜、暴食、工作過量。先把失衡的那一端拉回來。",
  "adviceUp": "今天早點睡，或安排一段真正的休息。",
  "adviceRev": "找出最失衡的一件事，先調整它就好。"
 },
 {
  "id": "devil",
  "numeral": "XV",
  "name": "惡魔",
  "english": "The Devil",
  "icon": "flame",
  "color": "#dc2626",
  "colorDeep": "#450a0a",
  "keywordsUp": [
   "誘惑",
   "束縛",
   "慾望"
  ],
  "keywordsRev": [
   "掙脫",
   "覺醒",
   "放下執念"
  ],
  "meaningUp": "惡魔牌提醒你留意那些讓你上癮或被綁住的東西——滑手機、購物、一段消耗的關係。看見鎖鏈，是掙脫的第一步。",
  "meaningRev": "逆位的惡魔是好消息：你正在掙脫某個束縛。保持覺醒，別再走回頭路，自由就在前面。",
  "adviceUp": "誠實盤點：什麼習慣正在偷走你的時間和金錢？",
  "adviceRev": "慶祝你的進步，並遠離那個誘惑的源頭。"
 },
 {
  "id": "tower",
  "numeral": "XVI",
  "name": "高塔",
  "english": "The Tower",
  "icon": "castle",
  "color": "#78716c",
  "colorDeep": "#292524",
  "keywordsUp": [
   "突變",
   "真相揭露",
   "重建"
  ],
  "keywordsRev": [
   "延遲的崩塌",
   "害怕改變",
   "內在震盪"
  ],
  "meaningUp": "高塔象徵突如其來的改變，可能有點嚇人，但倒下的往往是本來就不穩固的東西。真相浮現之後，你反而能蓋得更好。",
  "meaningRev": "逆位的高塔表示你預感某件事要變，卻一直拖著不面對。主動拆掉不穩的部分，比被動崩塌好得多。",
  "adviceUp": "面對那個你一直迴避的真相，它沒你想的可怕。",
  "adviceRev": "趁還能選擇，主動調整那個不穩的安排。"
 },
 {
  "id": "star",
  "numeral": "XVII",
  "name": "星星",
  "english": "The Star",
  "icon": "star",
  "color": "#60a5fa",
  "colorDeep": "#1e3a8a",
  "keywordsUp": [
   "希望",
   "療癒",
   "靈感"
  ],
  "keywordsRev": [
   "失去信心",
   "疲憊",
   "看不見方向"
  ],
  "meaningUp": "星星是療癒與希望的牌。經過低潮之後，光正在回來。今天適合許願、創作，或單純相信事情會慢慢變好。",
  "meaningRev": "逆位的星星表示你可能有點失去信心。沒關係，星星一直都在，只是雲遮住了——先照顧好自己。",
  "adviceUp": "寫下一個願望，或做一件讓你感到被療癒的事。",
  "adviceRev": "降低標準，今天只要好好休息就夠了。"
 },
 {
  "id": "moon",
  "numeral": "XVIII",
  "name": "月亮",
  "english": "The Moon",
  "icon": "moon-star",
  "color": "#818cf8",
  "colorDeep": "#1e1b4b",
  "keywordsUp": [
   "夢境",
   "不安",
   "潛意識"
  ],
  "keywordsRev": [
   "迷霧散去",
   "真相漸明",
   "釋放恐懼"
  ],
  "meaningUp": "月亮牌說，今天的感受可能有些模糊不安，事情不像表面看起來那樣。先別急著下判斷，夢境和直覺會給你線索。",
  "meaningRev": "逆位的月亮表示迷霧正在散去，你開始看清真相了。那些恐懼多半是想像出來的，放下它們吧。",
  "adviceUp": "把夢或不安寫下來，看看它想告訴你什麼。",
  "adviceRev": "把擔心的事列出來，逐一確認哪些是真的。"
 },
 {
  "id": "sun",
  "numeral": "XIX",
  "name": "太陽",
  "english": "The Sun",
  "icon": "sun",
  "color": "#fbbf24",
  "colorDeep": "#b45309",
  "keywordsUp": [
   "喜悅",
   "成功",
   "活力"
  ],
  "keywordsRev": [
   "暫時陰天",
   "過度樂觀",
   "疲勞"
  ],
  "meaningUp": "太陽是最明亮的一張牌：喜悅、成功、活力。今天適合站到陽光下，分享你的好消息，也享受被看見的感覺。",
  "meaningRev": "逆位的太陽只是暫時陰天，好事還在，只是被雲擋了一下。別因為小挫折就否定整體的好運。",
  "adviceUp": "去曬曬太陽，把好心情分享給身邊的人。",
  "adviceRev": "找一件小確幸，提醒自己日子還是好的。"
 },
 {
  "id": "judgement",
  "numeral": "XX",
  "name": "審判",
  "english": "Judgement",
  "icon": "bell",
  "color": "#fb923c",
  "colorDeep": "#7c2d12",
  "keywordsUp": [
   "覺醒",
   "召喚",
   "重新出發"
  ],
  "keywordsRev": [
   "自我批判",
   "逃避召喚",
   "後悔"
  ],
  "meaningUp": "審判牌是覺醒的號角：你可能聽見內心在召喚你去做某件事，或是原諒過去的自己。今天適合回顧，然後重新出發。",
  "meaningRev": "逆位的審判表示你可能對自己太苛刻，或逃避那個明知該做的決定。放下後悔，往前看。",
  "adviceUp": "回顧過去一年，寫下你學到的三件事。",
  "adviceRev": "原諒自己一個過去的錯誤，它已經教完你了。"
 },
 {
  "id": "world",
  "numeral": "XXI",
  "name": "世界",
  "english": "The World",
  "icon": "globe",
  "color": "#34d399",
  "colorDeep": "#064e3b",
  "keywordsUp": [
   "完成",
   "圓滿",
   "整合"
  ],
  "keywordsRev": [
   "未完成",
   "差最後一步",
   "停滯"
  ],
  "meaningUp": "世界牌象徵圓滿完成。某個努力已久的事情即將開花結果，今天適合慶祝、收尾，並準備迎接下一個循環。",
  "meaningRev": "逆位的世界表示事情就差最後一步了。別在終點前鬆懈，把收尾做好，圓滿就在眼前。",
  "adviceUp": "完成那件拖了很久的事，然後好好慶祝。",
  "adviceRev": "列出剩下的步驟，今天至少完成第一步。"
 }
];

function cardById(id) {
  for (var i = 0; i < CARDS.length; i++) if (CARDS[i].id === id) return CARDS[i];
  return CARDS[0];
}
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function iconSvg(name, size, strokeWidth, cls) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (strokeWidth || 2) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' +
    (cls ? ' class="' + cls + '"' : "") + ">" + (ICONS[name] || "") + "</svg>";
}



// Lucide icons, ISC license. Copyright (c) Lucide Contributors.
// Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.
// THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
const suits=['權杖','聖杯','寶劍','錢幣'],ranks='王牌 二 三 四 五 六 七 八 九 十 侍者 騎士 皇后 國王'.split(' ')
const icons=['<path d="M4 21 19 3M9 15Q2 13 4 8Q10 9 9 15M14 9Q20 8 21 12Q16 14 14 9"/>','<path d="M5 4H19Q19 14 12 15Q5 14 5 4M12 15V21M7 21H17M5 8H19"/>','<path d="M12 2L15 6L13 16H11L9 6ZM6 15Q12 18 18 15M12 17V22M10 22H14"/>','<circle cx="12" cy="12" r="10"/><path d="M12 4L17 18L5 9H19L7 18Z"/>']
const minor="火花|有個想法讓你一想到就想動手。|花十分鐘做出第一個草圖|靈感卡住時，可能是目標太大。|把計畫縮成一句話\n遠景|你已經有了起點，現在可以望得遠一些。|寫下兩條路各自的下一步|一直預想風險，讓你留在原地。|試一件可以反悔的小事\n拓展|之前送出的訊息正在路上，等待也有用處。|預備收到回覆後要問的問題|進度未如預期，別把延遲當成拒絕。|重新確認一次時程\n歡聚|小小的里程碑也值得有人見證。|邀一個人分享今天的好消息|熱鬧的場合裡也可能覺得格格不入。|找個自在的角落休息\n切磋|意見相左，可能剛好照出彼此的盲點。|請對方先說完理由|表面和氣之下還有沒談完的事。|私下說出一個顧慮\n肯定|你的努力有值得被看見的地方。|記下自己在成果裡的貢獻|一味等人稱讚，會忘記自己的標準。|替今天訂一個自己的及格線\n立場|守住重要的事需要清楚的界線。|練習一句溫和的拒絕|每件事都要辯到底，力氣容易用盡。|先放下一場不重要的爭論\n加速|好幾件事同時推進，適合把訊息說清楚。|把關鍵時間地點整理在一起|訊息來得太快，細節可能被漏掉。|送出前再讀一遍\n韌性|你已走了很遠，現在適合保留最後一點力氣。|在行程裡加一段緩衝|曾經受挫，讓你對新的機會格外戒備。|分清眼前的事和上次的差別\n負荷|身上扛著不少責任，分工能讓路更長。|交出一件能讓別人接手的事|是時候鬆開不屬於你的擔子。|取消一項多接的差事\n探索|陌生領域正在勾起你的好奇。|試看一堂入門教學|熱情有了，方向還不夠清楚。|選一個想解答的問題\n出發|你有衝勁去走一條不同的路。|把想做的事排進今天|太快答應，可能壓縮後面的時間。|先看行事曆再承諾\n自信|你自然流露的熱情能感染身邊的人。|分享一個你真正喜歡的作品|和別人比較，讓你忽略自己的光亮。|回看一次自己的進步\n帶領|清楚的方向能讓夥伴各自發揮。|向夥伴說明這次最重要的目標|急於掌舵時容易忽略別人的節奏。|留一個決定給夥伴\n接納|心裡多了一點空間，足以接住新的感受。|寫下此刻最鮮明的情緒|忙著照顧別人時，你的杯子也需要補滿。|留十五分鐘獨處\n相遇|互相聆聽讓關係有了靠近的機會。|問對方最近最在意什麼|彼此的期待或許有落差。|用自己的話確認對方的意思\n友誼|朋友間的陪伴能讓普通的一天發亮。|傳訊息給想念的朋友|太多聚會也可能令人疲倦。|婉拒一次勉強的邀約\n沉澱|對眼前的選擇提不起勁，值得停一下。|散步時留意一件熟悉的小事|沉寂過後，你開始願意看看其他可能。|重讀一封擱置的邀請\n失落|允許自己為錯過的事難過一會兒。|寫下你仍然擁有的支持|遺憾正慢慢鬆動，心裡有了空位。|替一段往事寫一句結語\n回憶|熟悉的味道或旋律能喚回單純的快樂。|重溫一道童年點心|過去的濾鏡讓現在顯得平淡。|替老習慣加一個新變化\n想像|選項很多，先認清自己想滿足的需要。|從清單圈出最重視的兩項|迷霧逐漸散去，選擇變得具體。|刪去一個不切實際的選項\n告別|即使曾經珍惜，也可以選擇離開。|替一件耗心的事訂下停止時間|熟悉感讓你捨不得跨出下一步。|列出留下的真正原因\n滿足|一個小願望已經在手邊。|慢慢享受今天最喜歡的片刻|得到想要的東西後，心裡仍有空缺。|問自己最想和誰分享\n歸屬|日常的照應讓人知道有地方可以回去。|和親近的人一起吃頓飯|理想中的和諧讓真話難以出口。|說出一件希望被理解的小事\n敏感|一點意外的感動，可能帶來創意。|把今天的心情畫成一個符號|你可能把別人的情緒背到自己身上。|分辨哪些感受屬於自己\n邀請|一句真誠的邀請有機會拉近距離。|提出一個具體的見面時間|想像中的回應和現實有些距離。|確認對方是否真的有空\n同理|溫柔的傾聽本身就是支持。|先問對方想傾訴還是想聽建議|過度共感使自己的界線模糊。|替談話留一個收尾時間\n平衡|你可以容納情緒，同時清楚表達需求。|用平穩的語氣說出感受|壓下的情緒可能在小事上溢出。|等心情平復再回覆\n洞察|一句準確的話能劃開混亂。|用一句話定義眼前的問題|資訊混雜，判斷還缺少依據。|找出一項尚未證實的假設\n僵局|兩難之間，你需要的是更好的判準。|列出兩個選項共同的代價|拖延的決定開始占據太多心力。|替決定設一個期限\n心痛|承認被刺痛的地方，是理解自己的開始。|寫下最讓你介意的那句話|傷口慢慢癒合，無須急著假裝沒事。|對自己說一句寬容的話\n休整|安靜能讓紛亂的思緒重新排列。|暫時關閉通知|身體停下來，腦袋卻還在趕路。|把掛心的事寫在紙上\n輸贏|一句話贏了爭論，也可能傷了關係。|重新想想這場對話的目的|爭執後有機會重新理解彼此。|為自己說重的話道歉\n過渡|離開喧鬧，才有機會整理一路的經歷。|換個安靜的地方處理事情|舊問題隨著你來到新環境。|辨認一個反覆出現的模式\n策略|換個角度，或許能用更少力氣解開難題。|找一條合乎約定的替代路線|沒說清楚的細節可能帶來誤會。|補充一項曾省略的資訊\n束縛|有些限制來自對後果的想像。|區分明文規定和自己的推測|你開始看見原先忽略的出口。|提出一個小小的請求\n憂慮|反覆思考的事，值得被好好安放。|把擔心和能採取的行動分開寫|說出心事能讓壓力有出口。|向信任的人說一件煩惱\n終章|一段消耗心力的過程到了尾聲。|整理好手邊最後一份紀錄|結束以後，重建需要自己的速度。|恢復一個簡單的日常習慣\n求知|好奇心讓你注意到別人忽略的細節。|追查一個說法的原始出處|零碎消息可能拼出錯誤的圖像。|暫緩轉傳未確認的訊息\n果決|方向明確時，行動能打破遲疑。|完成一通一直沒打的電話|急著把話說完，容易錯過對方的重點。|回應前先停三秒\n清明|你能分清事實和感受，也能善用兩者。|把請求說得簡單明確|過度挑剔可能蓋過原本的善意。|先肯定一處做得好的地方\n判斷|一致的標準有助於做出公平的選擇。|寫下決定所依據的條件|過於倚重道理，可能漏看人的難處。|問問當事人的實際限制\n種子|一個具體的小機會值得細心栽培。|替新計畫準備第一件材料|想法落地前還缺一項資源。|盤點開始前需要的時間\n調度|你正在幾項責任之間找節奏。|把零碎工作集中在同一時段|同時切換太多任務會打亂步調。|今天先完成一件再換下一件\n合作|不同專長放在一起，能補齊缺口。|請熟悉這件事的人看一次草稿|分工不清讓努力彼此抵銷。|確認誰負責最後檢查\n守成|保留一些餘裕能帶來安定感。|整理手邊可用的資源|抓得太緊也會讓空間變小。|送出一件不再使用的物品\n匱乏|困難裡，身邊仍可能有可求助的地方。|查一個可用的支援管道|你正逐步找回穩定的基礎。|記下最近改善的一件事\n互惠|付出和接受都需要練習。|在能力範圍內幫一個小忙|人情往來的不平衡讓你覺得費力。|先說清楚自己能幫到哪裡\n耐心|成果需要時間，現在適合回顧進度。|比較一個月前和今天的成果|等待太久，值得重看投入方式。|替計畫設定檢查點\n磨練|反覆練習正在累積手感。|專心練一個最小的動作|追求完美讓進度停了下來。|先交出一版可用的成果\n自足|穩定的日常裡藏著自己累積的能力。|好好享受一段獨處時光|外在的體面可能耗費太多心力。|放下一項為了面子的安排\n傳承|長久累積的經驗值得留下來。|把一個實用做法教給身邊的人|習以為常的規矩也可以重新討論。|問問這項慣例現在是否合用\n學習|把知識用在手上，印象會更深。|跟著範例實際做一遍|計畫停留在收藏的資料夾裡。|挑一份收藏今天開始讀\n穩健|按部就班能走完看似漫長的路。|在固定時間完成一項例行工作|過於固定的流程可能浪費力氣。|省去一個不再必要的步驟\n照料|實際的照顧能讓生活安穩一些。|整理一個每天都用的角落|一直照料別人，自己的需求容易被擱置。|替自己準備一份喜歡的餐點\n經營|你有機會讓手邊資源發揮長久的價值。|替常用物品做一次保養|太重視可量化的成果，容易忘記生活的其他面向。|留一段不排行程的時間".split('\n')
minor.forEach((line,i)=>{
 const s=Math.floor(i/14),r=i%14,id='minor-'+s+'-'+r
 const [theme,meaningUp,up,meaningRev,rev]=line.split('|')
 ICONS[id]=icons[s]
 CARDS.push({id,name:suits[s]+ranks[r],english:'Ace Two Three Four Five Six Seven Eight Nine Ten Page Knight Queen King'.split(' ')[r]+' of '+['Wands','Cups','Swords','Pentacles'][s],numeral:['I','II','III','IV','V','VI','VII','VIII','IX','X','P','N','Q','K'][r],color:['#bb5939','#317b99','#6364a3','#37816b'][s],colorDeep:['#501f37','#142a54','#272045','#103634'][s],icon:id,keywordsUp:[theme],keywordsRev:[theme+' · 另一面'],meaningUp,meaningRev,adviceUp:up+'。',adviceRev:rev+'。'})
})
const $=id=>document.getElementById(id),byId=new Map(CARDS.map(c=>[c.id,c]))
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const back=`<svg class="art" viewBox="0 0 150 250" aria-hidden="true" fill="none" stroke="#eecd91"><rect x="1" y="1" width="148" height="248" rx="11" fill="#2d2152" stroke-width="2"/><path d="M8 24Q24 24 24 8H126Q126 24 142 24V226Q126 226 126 242H24Q24 226 8 226Z" fill="#231d46"/><rect x="12" y="12" width="126" height="226" rx="7" stroke-opacity=".45"/>
${repeat(2,i=>`<g transform="rotate(${180*i} 75 125)"><path d="M12 47Q75 85 138 47M12 35Q75 88 138 35M75 16L81 36L75 52L69 36Z" opacity=".7"/><path fill="#ffe5ad" d="M75 23L77 33L84 35L77 37L75 47L73 37L66 35L73 33Z"/>${repeat(16,j=>`<circle cx="${18+j*7.5}" cy="${20+j*19%41}" r=".55"/>`)}</g>`)}
<circle cx="75" cy="125" r="53"/><circle cx="75" cy="125" r="48" stroke-dasharray="1 4"/>${repeat(32,i=>`<path transform="rotate(${11.25*i} 75 125)" d="M75 94L75 ${i%2?85:80}"/>`)}
<circle cx="75" cy="125" r="29" fill="#47326a"/><path d="M74 103A22 22 0 1 0 96 131A20 20 0 0 1 74 103Z" fill="#ffe0a0"/><path d="M86 106L88 114L96 116L88 118L86 126L84 118L76 116L84 114Z" fill="#fff2cc"/></svg>`
let cats=false
const image=(c,size,rev)=>cats?kittyArt(CARDS.indexOf(c),rev):iconSvg(c.icon,size,size===28?1.4:1.2,rev?'rev':'')
function styleDeck(value){
 cats=value
 $('classic').setAttribute('aria-pressed',!cats)
 $('cat').setAttribute('aria-pressed',cats)
 $('back').innerHTML=cats?'<span class="cat-cover">✧　☽　✧'+kittyArt(17)+'⋆　✧　⋆</span>':back
 $('front').classList.toggle('cat',cats)
 for(const btn of $('fan').children)paintBack(btn)
 if(choice&&locked)paint(choice)
 const old=$('gallery').querySelector('[aria-pressed=true]')?.dataset.id
 gallery()
 if(old)detail($('gallery').querySelector('[data-id="'+old+'"]'),false)
}
function paintBack(b){
 b.classList.toggle('catback',cats)
 b.innerHTML=cats?'<svg class="art" viewBox="0 0 150 250" aria-hidden="true"><rect width="138" height="238" x="6" y="6" fill="none" stroke="#242020" stroke-width="2" rx="8"/><path d="M58 28L88 28M58 222L88 222" stroke="#242020"/><g transform="translate(9 53) scale(.66)">'+kittyArt(17).replace('viewBox=', 'width="200" height="210" viewBox=')+'</g></svg>':back
}
const key='tarot-daily-v1',today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
let memory={version:1,draws:{}},limited=false
function warn(){limited=true;$('notice').textContent='無法寫入此瀏覽器，目前的變更只保留到分頁關閉或重新整理。'}
function read(){
 if(limited)return memory
 try{
  const raw=JSON.parse(localStorage.getItem(key)||'{"version":1,"draws":{}}')
  if(!raw?.draws||typeof raw.draws!=='object'||Array.isArray(raw.draws))throw Error()
  for(const [d,v] of Object.entries(raw.draws)){
   if(!/^\d{4}-\d\d-\d\d$/.test(d)||!byId.has(v?.cardId)||typeof v.note!=='string')throw Error()
  }
  return memory=raw
 }catch{warn();return memory}
}
function write(data){
 memory=data
 try{if(!limited){localStorage.setItem(key,JSON.stringify(data));return true}}catch{warn()}
 return false
}
let day,deck,page=0,choice=null,locked=false,timer
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
function shuffle(){
 deck=CARDS.map(c=>({cardId:c.id,reversed:Math.random()<.3,note:'',revealed:true}))
 for(let i=deck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 page=0;spread(0)
}
function spread(step){
 const size=matchMedia('(max-width:540px)').matches?5:7
 const groups=Math.ceil(deck.length/size)
 page=(page+step+groups)%groups
 const start=page*size,end=Math.min(start+size,deck.length)
 $('range').textContent=(start+1)+' – '+end+' ／ 78'
 const fan=$('fan');fan.replaceChildren()
 for(let i=start;i<end;i++){
  const b=document.createElement('button'),n=i-(start+end-1)/2
  b.setAttribute('aria-label','選第 '+(i+1)+' 張牌')
  b.style.cssText='--x:'+n*(size===5?0.148:0.125)*fan.clientWidth+'px;--r:'+n*6+'deg;--y:'+n*n*4+'px;--t:'+(i-start)*42+'ms'
  paintBack(b)
  b.onclick=()=>{if(!swiped)selectCard(deck[i],b.getBoundingClientRect())}
  fan.append(b)
 }
}
function selectCard(v,rect){
 if(locked||day!==today())return init()
 choice=v
 $('choose').hidden=true;$('picked').hidden=false
 $('title').textContent='你選好了';$('hint').textContent='深呼吸，點一下牌背，翻開今天的訊息。'
 const b=$('big'),to=b.getBoundingClientRect()
 if(!reduce()&&b.animate)b.animate([{transform:'translate('+(rect.left+rect.width/2-to.left-to.width/2)+'px,'+(rect.top+rect.height/2-to.top-to.height/2)+'px) scale(.52)'},{transform:'none'}],{duration:410,easing:'ease-out'})
 b.focus({preventScroll:true})
}
function paint(v){
 const c=byId.get(v.cardId),pos=v.reversed?'逆位':'正位'
 prepareImage(c,v.reversed)
 $('front').style.background='linear-gradient(155deg,'+c.color+','+c.colorDeep+')'
 $('front').innerHTML='<span>✦　'+esc(c.numeral)+'　✦</span>'+image(c,120,v.reversed)+'<b>'+esc(c.name)+'<em>'+esc(c.english)+'</em></b><span>'+pos+'</span>'
}
function display(v,animate){
 choice=v
 locked=true
 const c=byId.get(v.cardId),pos=v.reversed?'逆位':'正位'
 $('title').textContent='今天的牌';$('hint').textContent='明天再來，看看新的訊息。'
 $('choose').hidden=true;$('picked').hidden=false;$('controls').hidden=true
 paint(v)
 const b=$('big');b.disabled=true;b.setAttribute('aria-label',c.name+pos)
 b.style.transition=animate?'':'none';b.classList.add('flip')
 function show(){
  $('reading').hidden=false;$('name').textContent=c.name+' · '+pos
  $('message').textContent=v.reversed?c.meaningRev:c.meaningUp
  $('tags').textContent=(v.reversed?c.keywordsRev:c.keywordsUp).join('　')
  $('tip').textContent=v.reversed?c.adviceRev:c.adviceUp
  $('note').value=v.note;$('saveState').textContent=limited?'僅此分頁':'只保存在此瀏覽器'
  historyUI()
 }
 if(animate&&!reduce())timer=setTimeout(show,560);else show()
}
function reveal(){
 if(locked||!choice)return
 locked=true
 function commit(){
  if(day!==today()||!choice)return init()
  const data=read()
  if(data.draws[day]?.revealed)return display(data.draws[day],false)
  data.draws[day]=choice;write(data);display(choice,true)
 }
 if(navigator.locks)navigator.locks.request(key,commit).catch(()=>{if(!memory.draws[day]?.revealed)commit()});else commit()
}

// Render only public card data. Neither notes nor dates are read by this renderer.
let picture=null,renderId=0
function downloadBlob(blob,name){
 const url=URL.createObjectURL(blob),link=document.createElement('a')
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function resetImage(){
 renderId++;picture=null
 $('cardDownload').disabled=$('cardShare').disabled=true
 $('shareInfo').textContent=''
}
async function prepareImage(card,reversed){
 resetImage()
 const id=renderId,cat=cats
 $('shareInfo').textContent='製作圖卡中…'
 try{
  const svg=image(card,560,false)
  const source=cat?svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="600" height="630" '):svg.replaceAll('currentColor','#fff2d5')
  const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}))
  const img=new Image()
  try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
  if(id!==renderId)return
  const surface=document.createElement('canvas')
  surface.width=1080;surface.height=1350
  const pen=surface.getContext('2d')
  const bg=pen.createLinearGradient(0,0,1080,1350)
  bg.addColorStop(0,cat?'#fffdf4':card.color);bg.addColorStop(1,cat?'#fff2d6':card.colorDeep)
  pen.fillStyle=bg;pen.fillRect(0,0,1080,1350)
  pen.fillStyle=pen.strokeStyle=cat?'#261f20':'#fff2d5'
  pen.lineWidth=3;pen.strokeRect(42,42,996,1266);pen.strokeRect(55,55,970,1240)
  pen.textAlign='center'
  function text(s,y,size){pen.font='600 '+size+'px serif';pen.fillText(s,540,y,890)}
  text('✧   每 日 塔 羅   ✧',158,44)
  pen.save();pen.translate(540,504);if(reversed)pen.rotate(Math.PI)
  if(cat)pen.drawImage(img,-300,-315,600,630)
  else pen.drawImage(img,-230,-230,460,460)
  pen.restore()
  text(card.name+'  ·  '+(reversed?'逆位':'正位'),914,83)
  text(card.english,986,42)
  text((reversed?card.keywordsRev:card.keywordsUp).join('   ✦   '),1100,50)
  text('garbagetools.com/tarot',1242,36)
  const blob=await new Promise(resolve=>surface.toBlob(resolve,'image/png'))
  if(id!==renderId)return
  if(!blob)throw Error()
  picture=blob;$('cardDownload').disabled=false
  $('cardShare').disabled=false
  $('shareInfo').textContent='圖卡只含牌面、牌義關鍵字與網址，不含筆記和紀錄。'
 }catch{
  if(id===renderId)$('shareInfo').textContent='無法製作圖卡，請改用支援圖片匯出的瀏覽器。'
 }
}
$('cardDownload').onclick=()=>{
 if(day!==today())return init()
 if(!picture)return
 downloadBlob(picture,'daily-tarot.png')
 window.gtMetric?.('card_download')
}
$('cardShare').onclick=async()=>{
 if(day!==today())return init()
 if(!picture)return
 const id=renderId
 try{
  const file=new File([picture],'daily-tarot.png',{type:'image/png'})
  const data={files:[file]}
  if(!navigator.share||!navigator.canShare?.(data))throw Error()
  await navigator.share(data)
 }catch(e){
  if(id===renderId)$('shareInfo').textContent=e.name==='AbortError'?'已取消分享。':'這個瀏覽器無法直接分享圖片，請下載圖卡後分享。'
 }
}

// Import only complete, known card entries. Merge missing dates without replacing local notes.
const backupLimit=4*1024*1024
function validateBackup(raw){
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 const valid=ok=>{if(!ok)throw Error('format')}
 valid(object(raw)&&raw.version===1&&object(raw.draws)&&Object.keys(raw).every(k=>['version','skin','draws'].includes(k)))
 valid(raw.skin===undefined||raw.skin==='classic'||raw.skin==='cat')
 const entries=Object.entries(raw.draws)
 valid(entries.length>0&&entries.length<=10000)
 const result={version:1,skin:raw.skin||'classic',draws:{}}
 for(const [stamp,v] of entries){
  valid(/^\d{4}-\d{2}-\d{2}$/.test(stamp)&&stamp>='2000-01-01'&&stamp<=today()&&new Date(stamp).toISOString().slice(0,10)===stamp)
  valid(object(v)&&Object.keys(v).length===4&&byId.has(v.cardId)&&typeof v.reversed==='boolean'&&v.revealed===true&&typeof v.note==='string'&&v.note.length<=2000)
  result.draws[stamp]={cardId:v.cardId,reversed:v.reversed,revealed:true,note:v.note}
 }
 return result
}
$('exportJournal').onclick=()=>{
 const data=read()
 const revealed=Object.fromEntries(Object.entries(data.draws).filter(([,v])=>v.revealed))
 const info=$('backupInfo')
 if(!Object.keys(revealed).length){info.textContent='還沒有已翻開的牌。';return}
 try{
  const safe=validateBackup({version:1,skin:data.skin,draws:revealed})
  const blob=new Blob([JSON.stringify(safe)],{type:'application/json'})
  if(blob.size>backupLimit){info.textContent='備份超過 4 MiB 上限，無法匯出。';return}
  if(!confirm('備份檔含有未加密的私人筆記。請保存在自己的裝置，切勿當作圖卡分享。要下載嗎？'))return
  downloadBlob(blob,'private-tarot.json')
  info.textContent='已要求下載私人備份，請確認下載位置。'
 }catch{info.textContent='無法匯出，原有紀錄仍保留。'}
}
$('restoreFile').onchange=async e=>{
 const file=e.target.files[0],info=$('backupInfo')
 e.target.value=''
 if(!file)return
 let incoming
 try{
  if(file.size>backupLimit||!file.name.toLowerCase().endsWith('.json'))throw Error()
  incoming=validateBackup(JSON.parse(await file.text()))
 }catch{info.textContent='備份格式、日期或內容不符，或檔案超過 4 MiB。未寫入。';return}
 const merge=()=>{
  const current=read()
  if(limited){info.textContent='瀏覽器目前無法儲存，未匯入。';return}
  const dates=Object.keys(incoming.draws)
  const fresh=dates.filter(d=>!current.draws[d]?.revealed)
  if(!fresh.length){info.textContent='日期皆重複，已保留本機紀錄。';return}
  if(!confirm('新增 '+fresh.length+' 天的牌和筆記，保留 '+(dates.length-fresh.length)+' 天重複的本機紀錄。確定匯入？'))return
  const next={...current,skin:current.skin||incoming.skin,draws:{...current.draws}}
  for(const date of fresh)next.draws[date]=incoming.draws[date]
  const json=JSON.stringify(next)
  if(Object.keys(next.draws).length>10000||new Blob([json]).size>backupLimit)throw Error()
  localStorage.setItem(key,json)
  selectedMonth=null;init()
  info.textContent='已匯入 '+fresh.length+' 天。'
 }
 try{if(navigator.locks)await navigator.locks.request(key,merge);else merge()}
 catch{info.textContent='儲存空間不足或瀏覽器無法寫入。未覆蓋原有紀錄。'}
}
let selectedMonth=null
function calendar(dates){
 const months=[...new Set([day.slice(0,7),...dates.map(d=>d.slice(0,7))])]
 if(!months.includes(selectedMonth))selectedMonth=months[0]
 const select=$('journalMonth')
 select.replaceChildren(...months.map(m=>new Option(m,m,false,m===selectedMonth)))
 const first=new Date(selectedMonth+'-01T00:00:00Z')
 const last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate()
 const grid=$('monthDays')
 grid.replaceChildren()
 for(const weekday of '日一二三四五六'){
  const span=document.createElement('span');span.textContent=weekday;grid.append(span)
 }
 for(let n=1;n<=last;n++){
  const stamp=selectedMonth+'-'+String(n).padStart(2,'0')
  const has=memory.draws[stamp]?.revealed
  const cell=document.createElement(has?'button':'span')
  cell.textContent=n
  if(n===1)cell.style.gridColumnStart=1+first.getUTCDay()
  if(has){
   cell.setAttribute('aria-label','查看 '+stamp+' 的牌')
   cell.onclick=()=>{
    const item=$('entry-'+stamp)
    item.open=true;item.querySelector('summary').focus();item.scrollIntoView({block:'nearest'})
   }
  }
  grid.append(cell)
 }
}
$('journalMonth').onchange=e=>{
 selectedMonth=e.target.value;historyUI()
}

$('pickFile').onclick=()=>$('restoreFile').click()
function historyUI(){
 const draws=memory.draws,dates=Object.keys(draws).filter(d=>draws[d].revealed).sort().reverse()
 let streak=0,t=Date.parse(day)-(draws[day]?.revealed?0:86400000)
 while(draws[new Date(t).toISOString().slice(0,10)]?.revealed){streak++;t-=86400000}
 $('count').textContent='連續 '+streak+' 天 · 累計 '+dates.length+' 張'
 $('monthPanel').hidden=!dates.length
 calendar(dates)
 $('list').innerHTML=dates.filter(d=>d.startsWith(selectedMonth)).map(d=>{
  const v=draws[d],c=byId.get(v.cardId)
  return '<details id="entry-'+d+'"><summary>'+d+'　'+esc(c.name)+(v.reversed?'逆位':'正位')+'</summary><p>'+esc(v.reversed?c.meaningRev:c.meaningUp)+'</p><p>'+esc(v.note)+'</p></details>'
 }).join('')||'<p>這個月尚未翻牌。</p>'
}
function init(){
 resetImage();clearTimeout(timer);day=today();choice=null;locked=false
 $('date').textContent='✧　'+day.replaceAll('-',' . ')+'　✧'
 const v=read().draws[day];styleDeck(memory.skin==='cat');historyUI()
 if(v?.revealed)return display(v,false)
 $('picked').hidden=$('reading').hidden=true;$('choose').hidden=$('controls').hidden=false
 $('big').classList.remove('flip');$('big').disabled=false;$('big').setAttribute('aria-label','翻開這張牌')
 $('note').value='';$('front').replaceChildren();$('name').textContent=$('message').textContent=$('tags').textContent=$('tip').textContent=''
 $('title').textContent='今天，哪張牌吸引你？';$('hint').textContent='想著一件在意的事，左右滑動，選一張牌。'
 shuffle()
}
$('back').innerHTML=back
$('next').onclick=()=>spread(1);$('prev').onclick=()=>spread(-1);$('mix').onclick=shuffle
$('again').onclick=()=>{if(!locked){const p=page,d=deck;init();if(!locked){page=p;deck=d;spread(0)}}}
$('turn').onclick=$('big').onclick=reveal
let swiped=false,x,y
$('fan').onpointerdown=e=>{swiped=false;x=e.clientX;y=e.clientY}
$('fan').onpointerup=e=>{
 if(Math.abs(x-e.clientX)>32&&Math.abs(x-e.clientX)>Math.abs(y-e.clientY)){swiped=true;spread(x>e.clientX?1:-1);setTimeout(()=>swiped=false,300)}
}
$('save').onclick=()=>{
 const data=read(),v=data.draws[day]
 if(!v||v.cardId!==choice?.cardId||day!==today())return init()
 v.note=$('note').value
 $('saveState').textContent=write(data)?'已儲存在此裝置':'僅保留在分頁中';historyUI()
}
$('note').oninput=()=>$('save').click()
$('clear').onclick=()=>{
 if(!confirm('清除所有塔羅牌和筆記？清除後無法復原。'))return
 try{localStorage.removeItem(key);limited=false;$('notice').textContent=''}catch{warn()}
 memory={version:1,draws:{}};styleDeck(false);init()
}
function gallery(){
 const s=$('suit').selectedIndex
 $('detail').replaceChildren()
 $('gallery').innerHTML=CARDS.slice(s?22+(s-1)*14:0,s?22+s*14:22).map(c=>'<button data-id="'+esc(c.id)+'">'+image(c,28,false)+' '+esc(c.name)+'</button>').join('')
}
$('suit').onchange=gallery
$('gallery').onclick=e=>{
 detail(e.target.closest('button'),true)
}
function detail(b,scroll){
 if(!b)return
 for(const a of $('gallery').children)a.setAttribute('aria-pressed',a===b?'true':'false')
 const c=byId.get(b.dataset.id)
 $('detail').innerHTML=(cats?image(c,160,false):'')+'<h3>'+esc(c.name)+'</h3><p>正位 · '+esc(c.meaningUp)+'</p><p>逆位 · '+esc(c.meaningRev)+'</p>'
 if(typeof tarotReflections!=='undefined')tarotReflections.append($('detail'),c.id)
 if(scroll)$('detail').scrollIntoView({block:'nearest'})
}
addEventListener('storage',e=>{if((e.key===key||e.key===null)&&!limited)init()})
function rollover(){if(day!==today())init()}
addEventListener('pageshow',e=>{if(e.persisted&&!limited)init();else rollover()});document.addEventListener('visibilitychange',rollover);setInterval(rollover,30000)
addEventListener('resize',()=>{if(!locked&&deck&&!choice)spread(0)})
function setSkin(value){
 if(day!==today())init()
 const data=read()
 data.skin=value?'cat':'classic'
 write(data)
 styleDeck(value)
}
$('cat').onclick=()=>setSkin(true)
$('classic').onclick=()=>setSkin(false)
init()

})()
