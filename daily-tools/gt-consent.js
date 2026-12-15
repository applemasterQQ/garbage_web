(() => {
  if (location.hostname !== 'garbagetools.com') return;
  const id='G-602ZEJ0Q75', key='gt.analytics.v1';
  const url=document.querySelector('link[rel=canonical]')?.href;
  if(!url?.startsWith('https://garbagetools.com/')) return;
  let choice, active=false;
  try { choice=localStorage.getItem(key); } catch {}
  function start(){
    if(active) return;
    active=true;
    window.dataLayer=window.dataLayer||[];
    function gtag(){window.dataLayer.push(arguments)}
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    let source='';
    try { source=new URL(document.referrer).origin } catch {}
    gtag('config',id,{page_location:url,page_referrer:source,page_title:document.title,allow_google_signals:false,allow_ad_personalization_signals:false});
    const tag=document.createElement('script');
    tag.async=true;
    tag.referrerPolicy='no-referrer';
    tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(tag);
  }
  const panel=document.createElement('div');
  panel.style.cssText='margin:12px auto 28px;max-width:960px;font:15px/1.6 system-ui;color:#153c34;background:#f3f7f4;border:1px solid #bccdc5;padding:12px 16px;border-radius:14px;box-sizing:border-box';
  document.body.append(panel);
  function button(text,fn){
    const b=document.createElement('button');
    b.type='button'; b.textContent=text; b.onclick=fn;
    b.style.cssText='font:inherit;color:#124339;background:white;border:1px solid #637f70;border-radius:10px;cursor:pointer;padding:6px 12px;margin:4px;width:auto';
    panel.append(b);
  }
  function save(v){
    choice=v;
    try { localStorage.setItem(key,v) } catch {}
    if(v==='yes') start();
    else if(active){
      window['ga-disable-'+id]=true;
      for(const n of ['_ga','_ga_'+id.slice(2)]) for(const domain of ['', '; Domain=garbagetools.com']) document.cookie=n+'=; Max-Age=0; Path=/'+domain;
      location.reload();
      return;
    }
    render(false);
  }
  function render(open){
    panel.replaceChildren();
    if(!open) return button('流量分析設定 · '+(choice==='yes'?'已同意':'已拒絕'),()=>render(true));
    panel.append('同意使用 Google Analytics 嗎？同意後才會使用 Cookie 統計頁面瀏覽、來源網站與裝置資訊。計算器輸入值不會作為事件傳送。拒絕不影響使用。選擇保存在此瀏覽器，可在頁尾變更。');
    const a=document.createElement('a');
    a.href='https://policies.google.com/privacy?hl=zh-TW'; a.textContent='Google 隱私權政策'; a.style.textDecoration='underline';
    panel.append(a,document.createElement('br'));
    button('拒絕分析',()=>save('no')); button('同意分析',()=>save('yes'));
  }
  render(!['yes','no'].includes(choice));
  if(choice==='yes') start();
})();