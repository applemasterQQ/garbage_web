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
    if(!open) return button('Analytics settings · '+(choice==='yes'?'Allowed':'Declined'),()=>render(true));
    panel.append('Allow Google Analytics? With permission, cookies measure page views, referring sites and device information. Calculator inputs are not sent as events. Declining does not affect the tools. Change your choice in the footer.');
    const a=document.createElement('a');
    a.href='https://policies.google.com/privacy?hl=en'; a.textContent='Google privacy policy'; a.style.textDecoration='underline';
    panel.append(a,document.createElement('br'));
    button('Decline',()=>save('no')); button('Allow analytics',()=>save('yes'));
  }
  render(!['yes','no'].includes(choice));
  if(choice==='yes') start();
})();