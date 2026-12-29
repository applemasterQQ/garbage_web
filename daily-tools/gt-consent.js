(() => {
  const navigation = document.createElement('script')
  navigation.src = '/site-nav.js'
  document.head.append(navigation)
  try {
    for (const key of Object.keys(localStorage)) if (/^gt_tool_/.test(key)||key==='gt_recent') localStorage.removeItem(key)
  } catch {}
  if(/^zh/i.test(document.documentElement.lang)){
    const asset=document.createElement('script')
    asset.src='/return-tools.js'
    document.head.append(asset)
  }
  // Keep third-party scripts out of local document, personal and location workflows.
  const isPrivate=p=>/^\/(?:short-links|tarot|points|kits\/(?:digital|rent|seller|school|wedding)|extras\/(?:image-studio|pdf-studio|business-forms|batch-money|holiday-cards|kana-converter|random-picker)|live\/(?:waste|traffic|facilities))\/?$/.test(p.replace(/^\/(?:en|ja|es|pt|vi|id|th)\//,'/').replace(/\.html$/,''))
  const id='G-602ZEJ0Q75', key='gt.analytics.v2'
  if(location.hostname!=='garbagetools.com'||document.getElementById('gt-privacy')) return
  const url=document.querySelector('link[rel=canonical]')?.href
  if(!url?.startsWith('https://garbagetools.com/')) return
  const privatePage=isPrivate(location.pathname)||isPrivate(new URL(url).pathname)||!!document.querySelector('input[type=file]')
  const copy={
  "zh": [
    "流量分析設定",
    "拒絕分析",
    "同意分析",
    "Google 隱私權政策",
    "同意後才會載入 Google Analytics 並用 Cookie 統計瀏覽、來源、裝置與操作（試算、錯誤、下載、優惠碼複製、連結點擊及查無結果）。自訂事件不傳輸輸入值、搜尋文字或檔案內容。拒絕不影響使用，可在頁尾變更。"
  ],
  "en": [
    "Analytics settings",
    "Decline",
    "Allow analytics",
    "Google privacy policy",
    "Only with consent, Google Analytics uses cookies to measure visits, referrals, devices, tool use, errors, downloads, coupon copies, link clicks and empty searches. Custom events exclude input values, search text and file contents. Declining does not affect tools. Change your choice in the footer."
  ],
  "ja": [
    "アクセス解析設定",
    "拒否する",
    "解析に同意する",
    "Google のプライバシーポリシー",
    "同意後のみ Google Analytics の Cookie で閲覧、参照元、端末、ツール利用、エラー、ダウンロード、クーポンのコピー、リンクのクリック、検索結果なしを計測します。独自イベントには入力値、検索語、ファイル内容を含めません。拒否しても利用でき、ページ下部で変更できます。"
  ],
  "es": [
    "Preferencias de análisis",
    "Rechazar",
    "Aceptar",
    "Privacidad de Google",
    "Con tu permiso, Google Analytics usa cookies para medir visitas, procedencia, dispositivos, uso de herramientas, errores, descargas, copias de cupones, clics y búsquedas sin resultados. Los eventos personalizados excluyen datos introducidos, consultas y contenido de archivos. Puedes rechazar sin perder funciones y cambiar tu opción al pie."
  ],
  "pt": [
    "Preferências de análise",
    "Recusar",
    "Aceitar",
    "Privacidade do Google",
    "Com seu consentimento, o Google Analytics usa cookies para medir visitas, origens, dispositivos, uso de ferramentas, erros, downloads, cópias de cupons, cliques e buscas sem resultados. Eventos personalizados excluem valores digitados, buscas e conteúdo dos arquivos. Recusar não afeta as ferramentas. Altere a escolha no rodapé."
  ],
  "vi": [
    "Cài đặt phân tích",
    "Từ chối",
    "Đồng ý",
    "Quyền riêng tư của Google",
    "Nếu bạn đồng ý, Google Analytics dùng cookie để đo lượt xem, nguồn truy cập, thiết bị, thao tác, lỗi, lượt tải, sao chép mã, nhấp liên kết và tìm kiếm không có kết quả. Sự kiện tùy chỉnh không chứa dữ liệu nhập, từ khóa hay nội dung tệp. Từ chối không ảnh hưởng đến công cụ. Có thể thay đổi ở cuối trang."
  ],
  "id": [
    "Pengaturan analitik",
    "Tolak",
    "Setuju",
    "Privasi Google",
    "Dengan persetujuan Anda, Google Analytics memakai cookie untuk mengukur kunjungan, sumber, perangkat, penggunaan alat, kesalahan, unduhan, penyalinan kupon, klik dan pencarian tanpa hasil. Peristiwa khusus tidak memuat isian, kata pencarian atau isi berkas. Menolak tidak memengaruhi alat. Ubah pilihan di bagian bawah."
  ],
  "th": [
    "การตั้งค่าการวิเคราะห์",
    "ปฏิเสธ",
    "ยินยอม",
    "ความเป็นส่วนตัวของ Google",
    "เมื่อยินยอม Google Analytics จะใช้คุกกี้วัดการเข้าชม แหล่งที่มา อุปกรณ์ การใช้เครื่องมือ ข้อผิดพลาด การดาวน์โหลด การคัดลอกคูปอง การคลิก และการค้นหาที่ไม่พบผลลัพธ์ เหตุการณ์ที่กำหนดเองไม่ส่งค่าที่กรอก คำค้น หรือเนื้อหาไฟล์ การปฏิเสธไม่กระทบการใช้งาน เปลี่ยนได้ที่ท้ายหน้า"
  ]
}
  const locale=document.documentElement.lang.split('-')[0]
  const [settings,no,yes,policy,description]=copy[locale]||copy.en
  const path=new URL(url).pathname.replace(/^\/(?:en|ja|es|pt|vi|id|th)\//,'/')
  const basic=new Set('mortgage compound stock deposit saving salary overtime power sale fuel health due cycle vaccine units roc age pet workdays amount area'.split(' '))
  const isTool=p=>['/games','/ai','/cars','/entertainment','/ski','/agriculture','/countdown-2027','/geo'].includes(p)||/^\/(?:extras|kits|live)\/[a-z0-9-]+$/.test(p)||basic.has(p.slice(1))
  const article=/^\/(guide-|blog\/)/.test(path)
  const tool=isTool(path)
  const events=new Set(['tool_start','tool_complete','tool_error','file_export','card_download','coupon_copy','article_to_tool','affiliate_click','search_no_result'])
  const once=new Set()
  let active=false, choice, searchTimer
  try {
    choice=localStorage.getItem(key)
    if(!choice && localStorage.getItem('gt.analytics.v1')==='no') choice='no'
  } catch {}
  function gtag(){ window.dataLayer.push(arguments) }
  // A campaign is an editorial tag, not proof of the visitor's identity.
  // Never copy arbitrary query strings, referrer paths or hashes into GA.
  function socialCampaign(){
    const landing = new URL(url)
    if (location.pathname !== landing.pathname) return {}
    const campaign = new Map([
      ['/extras/tpass-compare','tpass_2027'], ['/extras/qingan','qingan_2027'],
      ['/extras/nhi-premium','nhi_2027'], ['/countdown-2027','countdown_2027'],
      ['/taiwan','deals_2027'], ['/travel','travel_2027'], ['/geo','geo_2027']
    ]).get(landing.pathname)
    if (!campaign) return {}
    landing.search = location.search || ''
    const tags = landing.searchParams
    const exact = (key,value) => tags.getAll(key).length === 1 && tags.get(key) === value
    if (!exact('utm_source','threads') || !exact('utm_medium','social') || !exact('utm_campaign',campaign)) return {}
    return {campaign_source:'threads',campaign_medium:'social',campaign_name:campaign}
  }
  function start(){
    if(active || privatePage) return
    window.dataLayer=window.dataLayer||[]
    active=true
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
    gtag('js',new Date())
    let source=''
    try { source=new URL(document.referrer).origin } catch {}
    gtag('config',id,{...socialCampaign(),page_location:url,page_referrer:source,page_title:document.title,allow_google_signals:false,allow_ad_personalization_signals:false})
    const tag=document.createElement('script')
    tag.async=true
    tag.referrerPolicy='no-referrer'
    tag.src='https://www.googletagmanager.com/gtag/js?id='+id
    document.head.append(tag)
  }
  // Never forward a caller payload. Only a canonical route and fixed event names.
  window.gtMetric=name=>{
    if(!active||!events.has(name)||window['ga-disable-'+id]) return
    if(name.startsWith('tool_')){
      if(!tool||once.has(name)||(name!=='tool_start'&&!once.has('tool_start'))) return
      once.add(name)
    }
    gtag('event',name,{send_to:id,page_location:url,transport_type:'beacon'})
  }
  function observe(e){
    if(!e.isTrusted||!active||!e.target.closest('main')) return
    const el=e.target
    if(e.type==='submit' && el.dataset.preview) return
    if(e.type==='click'){
      const a=el.closest('a[href]')
      if(a){
        const target=new URL(a.href,location.href)
        if(article && target.origin===location.origin && isTool(target.pathname.replace(/^\/(?:en|ja|es|pt|vi|id|th)\//,'/'))) window.gtMetric('article_to_tool')
        if(target.protocol==='https:' && target.origin!==location.origin && a.matches('[data-affiliate], [rel~="sponsored"]')) window.gtMetric('affiliate_click')
        return
      }
      const button=el.closest('button')
      if(!button||button.type==='reset'||/reset|clear|example/i.test(button.id)) return
    }
    if(tool) window.gtMetric('tool_start')
    if(e.type==='input' && el.matches('.hero input[type=search]')){
      clearTimeout(searchTimer)
      searchTimer=setTimeout(()=>{
        const empty=document.getElementById('empty')
        if(empty&&!empty.hidden&&el.value.trim())window.gtMetric('search_no_result')
      },1000)
    }
  }
  for(const type of ['input','change','click','submit','drop']) document.addEventListener(type,observe,true)
  const panel=document.createElement('div')
  panel.id='gt-privacy'
  panel.style.cssText='margin:12px auto 28px;max-width:960px;font:15px/1.6 system-ui;color:#153c34;background:#f3f7f4;border:1px solid #bccdc5;padding:12px 16px;border-radius:14px;box-sizing:border-box;overflow-wrap:anywhere'
  document.body.append(panel)
  function button(text,fn){
    const b=document.createElement('button')
    b.type='button'; b.textContent=text; b.onclick=fn
    b.style.cssText='font:inherit;color:#124339;background:white;border:1px solid #637f70;border-radius:10px;cursor:pointer;padding:6px 12px;margin:4px;width:auto'
    panel.append(b)
  }
  function apply(v){
    choice=v
    if(v==='yes') start()
    else {
      const wasActive=active
      active=false
      clearTimeout(searchTimer)
      window['ga-disable-'+id]=true
      for(const n of ['_ga','_ga_'+id.slice(2)]) for(const domain of ['', '; Domain=garbagetools.com']) document.cookie=n+'=; Max-Age=0; Path=/'+domain
      if(wasActive){location.reload();return}
    }
    render(false)
  }
  function save(v){
    try {localStorage.setItem(key,v);localStorage.setItem('gt.analytics.v1','no')} catch {}
    if(v==='yes')window['ga-disable-'+id]=false
    apply(v)
  }
  window.addEventListener('storage',e=>{
    if((e.key===key||e.key===null)&&e.newValue!=='yes')apply('no')
  })
  // A page restored from the back/forward cache can miss a withdrawal in a different tab.
  window.addEventListener('pageshow',event=>{
    if(!event.persisted || !active) return
    let current=null
    try {current=localStorage.getItem(key)} catch {}
    if(current!=='yes')apply('no')
  })
  function render(open){
    panel.replaceChildren()
    if(!open)return button(settings+' · '+(choice==='yes'?yes:no),()=>render(true))
    panel.append(description+' ')
    const a=document.createElement('a')
    a.href='https://policies.google.com/privacy'; a.textContent=policy; a.style.textDecoration='underline'
    panel.append(a,document.createElement('br'))
    button(no,()=>save('no')); button(yes,()=>save('yes'))
  }
  render(!['yes','no'].includes(choice))
  if(choice==='yes')start()
})()
