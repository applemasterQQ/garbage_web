(()=>{
const ntpc = 'https://data.ntpc.gov.tw/datasets/'
const join = (...parts) => parts.filter(x=>x && String(x).trim()).join(' · ')
registerLive('toilets',{
  title:'新北公廁與無障礙廁所',
  intro:'按行政區、路名或場所找新北列管公廁，也可輸入「無障礙」或「親子」。清冊不含即時開放狀態與座標，請留意樓層及現場指示。',
  source:ntpc+'3a43d9d0-bc7f-4f8f-9940-080005f6ac8c',
  data:'/api/toilets',
  parse:rows=>rows.filter(x=>x.name).map(x=>({name:x.name,detail:join(x.area,x.address),address:x.address||x.name})),
  links:[['全台找公廁（環境部）','https://esms.moenv.gov.tw/ToiletFinder']]
})
registerLive('aed',{
  title:'新北公共場所 AED 清冊',
  intro:'供平時事先確認位置。從場所名稱或地址查詢，並核對樓層及放置說明。資料不表示設備可立即取用，也無法保證場館開放。',
  source:ntpc+'61b29f27-219a-4394-9722-af97a5707598',
  data:'/api/aed',
  parse:rows=>rows.filter(x=>x.organizer||x.hosp_addr).map(x=>({
    name:x.organizer||x.hosp_addr,detail:join(x.hosp_addr,x.location),address:x.hosp_addr||x.organizer
  })),
  links:[['衛福部全國 AED 位置資料','https://dep.mohw.gov.tw/DOMA/cp-2710-41728-106.html']]
})
registerLive('wifi',{
  title:'新北免費 Wi-Fi 熱點',
  intro:'依地區、場所或機關查詢 NewTaipei 熱點。點位清冊無法顯示當下連線狀況，請向現場人員核對網路名稱。',
  source:ntpc+'04958686-1b92-4b74-889d-9f34409b272b',
  data:'/api/wifi',
  parse:rows=>rows.filter(x=>x.spot_name||x.apparatus_name).map(x=>({
    name:x.spot_name||x.apparatus_name,detail:join(x.district,x.address,x.type,x.apparatus_name===x.spot_name?'':x.apparatus_name),address:x.address||x.spot_name,
    ...(Number(x.longitude)>120&&Number(x.longitude)<123&&Number(x.latitude)>24&&Number(x.latitude)<26?{lat:Number(x.latitude),lng:Number(x.longitude)}:{})
  })),
  links:[['iTaiwan 熱點查詢','https://itaiwan.gov.tw/hotspotQuery.php']]
})
const groups=[
  ['飲水機與直飲臺',['飲水機','直飲臺','飲水站'],'場館內的機器可能限入館者使用，先核對樓層、開館時間及維護告示。','臺北市公共場所飲水機','https://data.gov.tw/dataset/130230'],
  ['公共運動場館',['國民運動中心','公立游泳池','籃球場','羽球場','田徑場'],'先查場地是否開放散客，再確認是否須預約、收費與休館日。','全國運動場館資訊網','https://iplay.sports.gov.tw/'],
  ['寵物友善場所',['寵物公園','寵物友善餐廳','寵物友善住宿'],'請向店家確認體型、外出籠、牽繩及室內入場要求。','新北寵物友善場域說明','https://www.ntpc.gov.tw/ch/home.jsp?dataserno=3417178144296b21abc42d1a9c7465c9&id=e8ca970cde5c00e1'],
  ['親子遊戲場',['共融遊戲場','特色公園','親子館','兒童遊戲場'],'依孩子年齡找合適設施，雨天另確認地墊與開放狀態。','政府親子景點彙整','https://www.gov.tw/News_Content_37_671122'],
  ['無障礙設施',['無障礙廁所','無障礙電梯','無障礙停車位','無障礙出入口'],'搜尋結果不保證全程無障礙，出發前請確認電梯、出入口與坡道可用性。','臺北市交通資訊無障礙網','https://atis.taipei.gov.tw/']
]
registerLive('facilities',{
  title:'飲水、運動、親子、寵物與無障礙地圖搜尋',
  intro:'輸入台灣地名或車站，選擇要找的設施。點選搜尋才會將地名與設施類型帶往 Google 地圖，請另以官方資訊核對。',
  source:'https://www.gov.tw/News_Content_37_671122',
  links:groups.map(([,,,label,url])=>[label,url]),
  mount:d=>{
    const area=document.createElement('input')
    area.type='search';area.placeholder='例如：板橋車站';area.maxLength=80
    const label=document.createElement('label')
    label.append('行政區、車站或地標',area)
    const group=document.createElement('select')
    group.setAttribute('aria-label','設施分類')
    groups.forEach(([name],i)=>group.add(new Option(name,String(i))))
    const hint=document.createElement('p'),actions=document.createElement('div')
    actions.style.cssText='display:flex;flex-wrap:wrap;gap:14px'
    function update(){
      const [,terms,info,title,url]=groups[Number(group.value)]
      const place=area.value.trim()
      hint.textContent=info
      actions.replaceChildren()
      for(const term of terms){
        const a=document.createElement('a')
        a.textContent='搜尋'+term+' ↗'
        a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(['台灣',place,term].filter(Boolean).join(' '))
        a.target='_blank';a.rel='noopener noreferrer'
        actions.append(a)
      }
      const official=document.createElement('a')
      official.href=url;official.textContent=title+' ↗';official.target='_blank';official.rel='noopener noreferrer'
      actions.append(official)
    }
    d.append(label,group,hint,actions)
    area.oninput=group.onchange=update
    update()
  }
})
})()
