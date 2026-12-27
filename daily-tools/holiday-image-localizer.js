(() => {
  const lang = document.documentElement.lang.startsWith("zh") ? "zh" : document.documentElement.lang.startsWith("ja") ? "ja" : "en";
  const $ = id => document.getElementById(id);
  const copyPrompt = $("copy-prompt"), copyMeta = $("copy-meta"), status = $("tool-status");
  const m = {
    zh: {
      event: {christmas:{title:{tw:"聖誕節",jp:"クリスマス",us:"Christmas"},greeting:{tw:"聖誕快樂",jp:"メリークリスマス",us:"Merry Christmas"},slug:"christmas"},newyear:{title:{tw:"農曆新年",jp:"お正月",us:"New Year"},greeting:{tw:"新年快樂",jp:"あけましておめでとうございます",us:"Happy New Year"},slug:"new-year"},summer:{title:{tw:"夏季活動",jp:"夏のイベント",us:"Summer"},greeting:{tw:"夏日愉快",jp:"夏を楽しもう",us:"Enjoy the summer"},slug:"summer"},custom:{title:{tw:"自訂節日",jp:"カスタムイベント",us:"Custom event"},greeting:{tw:"",jp:"",us:""},slug:"custom"}},
      market:{tw:{name:"台灣",slug:"taiwan",language:"繁體中文",cues:"日常街景、熟悉的交通或生活物件；由你補上真正符合受眾的細節。",alt:"描繪{subject}的{event}插畫，圖中文字為「{greeting}」。"},jp:{name:"日本",slug:"japan",language:"自然日文",cues:"依主題選擇城市、居家或節慶場景；文字使用自然日文並留足排版空間。",alt:"「{greeting}」の文字を添え、{subject}を描いた{event}のイラスト。"},us:{name:"美國／英文市場",slug:"english-market",language:"English",cues:"Choose a setting that fits the audience and brief; avoid assuming one image represents everyone.",alt:"A {event} illustration of {subject} with the greeting “{greeting}.”"}},
      style:{playful:"活潑插畫",editorial:"編輯插畫",minimal:"簡潔圖像"},channel:{blog:"網站文章主圖",social:"社群貼文",email:"電子報橫幅"},prompt:"請為{market}受眾創作一張原創{style}，主題是{event}。畫面主體：{subject}。在地視覺線索：{details}。若放入文字，只使用「{greeting}」，並以{language}清楚呈現。版型用途：{channel}。保留安全留白；不要使用未授權品牌、角色或商標，也避免把單一文化符號當成整個地區的代表。",
      concept:"建議場景：{details} 主題文字：{greeting}。請依實際受眾調整，不要把這個範例當成所有人的共同文化。",altNote:"替代文字草稿（請在圖片完成後核對內容）",filename:"建議檔名",copyPrompt:"複製圖片提示詞",copyMeta:"複製替代文字與檔名",copied:"已複製",copyFail:"無法複製，請手動選取。",customEvent:"自訂節日",customGreeting:"自訂祝賀文字",fallbackSubject:{tw:"節慶送禮場景",jp:"贈り物を届ける場面",us:"a seasonal gift-giving scene"},emptyGreeting:"請填入目標語言的祝賀文字"
    },
    en: {
      event:{christmas:{title:{tw:"聖誕節",jp:"クリスマス",us:"Christmas"},greeting:{tw:"聖誕快樂",jp:"メリークリスマス",us:"Merry Christmas"},slug:"christmas"},newyear:{title:{tw:"農曆新年",jp:"お正月",us:"New Year"},greeting:{tw:"新年快樂",jp:"あけましておめでとうございます",us:"Happy New Year"},slug:"new-year"},summer:{title:{tw:"夏季活動",jp:"夏のイベント",us:"Summer"},greeting:{tw:"夏日愉快",jp:"夏を楽しもう",us:"Enjoy the summer"},slug:"summer"},custom:{title:{tw:"自訂節日",jp:"カスタムイベント",us:"Custom event"},greeting:{tw:"",jp:"",us:""},slug:"custom"}},
      market:{tw:{name:"Taiwan",slug:"taiwan",language:"Traditional Chinese",cues:"Everyday streets and familiar local transport or objects; add details that fit your actual audience.",alt:"描繪{subject}的{event}插畫，圖中文字為「{greeting}」。"},jp:{name:"Japan",slug:"japan",language:"natural Japanese",cues:"Choose an urban, home, or seasonal setting that fits the brief; use natural Japanese and leave room for typesetting.",alt:"「{greeting}」の文字を添え、{subject}を描いた{event}のイラスト。"},us:{name:"United States / English market",slug:"english-market",language:"English",cues:"Choose a setting that fits the audience and brief; avoid assuming one image represents everyone.",alt:"A {event} illustration of {subject} with the greeting “{greeting}.”"}},
      style:{playful:"playful illustration",editorial:"editorial illustration",minimal:"minimal graphic"},channel:{blog:"website article hero",social:"social post",email:"email banner"},prompt:"Create an original {style} for a {market} audience about {event}. Main subject: {subject}. Local visual cues: {details}. If text appears, use only “{greeting}” and render it clearly in {language}. Intended placement: {channel}. Leave safe space for layout. Do not use unlicensed brands, characters, or trademarks, and do not treat one cultural symbol as representative of an entire region.",
      concept:"Suggested scene: {details} Greeting: {greeting}. Adapt the idea to the actual audience; this is not a universal cultural rule.",altNote:"Draft alt text (verify it against the finished image)",filename:"Suggested filename",copyPrompt:"Copy image prompt",copyMeta:"Copy alt text and filename",copied:"Copied",copyFail:"Could not copy; select the text manually.",customEvent:"Custom event",customGreeting:"Custom greeting",fallbackSubject:{tw:"節慶送禮場景",jp:"贈り物を届ける場面",us:"a seasonal gift-giving scene"},emptyGreeting:"Enter a greeting in the destination language"
    },
    ja: {
      event:{christmas:{title:{tw:"聖誕節",jp:"クリスマス",us:"Christmas"},greeting:{tw:"聖誕快樂",jp:"メリークリスマス",us:"Merry Christmas"},slug:"christmas"},newyear:{title:{tw:"農曆新年",jp:"お正月",us:"New Year"},greeting:{tw:"新年快樂",jp:"あけましておめでとうございます",us:"Happy New Year"},slug:"new-year"},summer:{title:{tw:"夏季活動",jp:"夏のイベント",us:"Summer"},greeting:{tw:"夏日愉快",jp:"夏を楽しもう",us:"Enjoy the summer"},slug:"summer"},custom:{title:{tw:"自訂節日",jp:"カスタムイベント",us:"Custom event"},greeting:{tw:"",jp:"",us:""},slug:"custom"}},
      market:{tw:{name:"台湾",slug:"taiwan",language:"繁体字中国語",cues:"日常の街並みや、受け手になじみのある乗り物・生活用品を選びます。実際の読者に合う要素を追加してください。",alt:"「{greeting}」の文字を添え、{subject}を描いた{event}のイラスト。"},jp:{name:"日本",slug:"japan",language:"自然な日本語",cues:"街・家庭・季節の場面から企画に合うものを選び、文字を入れる余白を確保します。",alt:"「{greeting}」の文字を添え、{subject}を描いた{event}のイラスト。"},us:{name:"米国／英語圏",slug:"english-market",language:"英語",cues:"読者と企画に合う場面を選び、ひとつのイメージで地域全体を代表させないようにします。",alt:"A {event} illustration of {subject} with the greeting “{greeting}.”"}},
      style:{playful:"親しみやすいイラスト",editorial:"エディトリアルイラスト",minimal:"シンプルなグラフィック"},channel:{blog:"ウェブ記事のメイン画像",social:"SNS投稿",email:"メール用バナー"},prompt:"{market}の読者向けに、{event}をテーマにしたオリジナルの{style}を作成してください。主題：{subject}。地域に合わせた視覚要素：{details}。文字を入れる場合は「{greeting}」だけを{language}で正確に読みやすく表示してください。用途：{channel}。文字の安全な余白を確保し、許諾のないブランド・キャラクター・商標を使わず、ひとつの文化的モチーフを地域全体の代表として扱わないでください。",
      concept:"場面の案：{details} 祝賀の言葉：{greeting}。実際の読者に合わせて調整してください。すべての人に共通する文化的ルールではありません。",altNote:"代替テキスト案（完成した画像と照合してください）",filename:"推奨ファイル名",copyPrompt:"画像プロンプトをコピー",copyMeta:"代替テキストとファイル名をコピー",copied:"コピーしました",copyFail:"コピーできません。テキストを手動で選択してください。",customEvent:"カスタムイベント",customGreeting:"カスタムメッセージ",fallbackSubject:{tw:"季節の贈り物を届ける場面",jp:"贈り物を届けるサンタクロース",us:"a seasonal gift-giving scene"},emptyGreeting:"対象言語のメッセージを入力してください"
    }
  };
  const t=m[lang],holiday=$("holiday"),market=$("market"),subject=$("subject"),details=$("details"),style=$("style"),channel=$("channel"),greeting=$("greeting"),customEvent=$("custom-event");
  const out={concept:$("concept"),prompt:$("prompt"),alt:$("alt"),filename:$("filename")};
  function fill(s,v){return s.replace(/\{(\w+)\}/g,(_,k)=>v[k]||"")}
  function update(event){
    const r=t.market[market.value],e=t.event[holiday.value],eventName=holiday.value==="custom"?(customEvent.value.trim()||t.customEvent):e.title[market.value],g=greeting.value.trim()||e.greeting[market.value],what=subject.value.trim()||t.fallbackSubject[market.value],local=details.value.trim()||r.cues,sty=t.style[style.value],place=t.channel[channel.value];
    out.concept.textContent=fill(t.concept,{details:local,greeting:g});
    out.prompt.value=fill(t.prompt,{market:r.name,event:eventName,subject:what,details:local,style:sty,channel:place,language:r.language,greeting:g||t.emptyGreeting});
    out.alt.value=fill(r.alt,{event:eventName,subject:what,greeting:g||t.emptyGreeting});
    out.filename.value="garbagetools-"+e.slug+"-"+r.slug+"-seasonal-image.webp";
    if(event)window.gtMetric?.("tool_complete");
  }
  function copy(value){navigator.clipboard.writeText(value).then(()=>status.textContent=t.copied).catch(()=>status.textContent=t.copyFail)}
  document.querySelectorAll("#localizer-form input,#localizer-form textarea,#localizer-form select").forEach(el=>{el.addEventListener("input",update);el.addEventListener("change",update)});
  $("copy-prompt").addEventListener("click",()=>copy(out.prompt.value));
  $("copy-meta").addEventListener("click",()=>copy(out.alt.value+"\n"+out.filename.value));
  $("localizer-form").addEventListener("reset",()=>setTimeout(update,0));
  update();
})();

