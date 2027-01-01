const groups = [
  ['money', '買房理財', '/kits/money#journey-guide', '從頭期款算到月付', 'M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10', [
    ['/extras/qingan', '新青安房貸', '比較補貼前後月付'],
    ['/mortgage', '房貸攤還', '查看每期本金和利息'],
    ['/extras/rent-vs-buy', '租屋或買房', '比較租買總成本'],
    ['/area', '坪數換算', '平方公尺換台坪']
  ]],
  ['travel', '日本旅遊', '/kits/flight#journey-guide', '從訂房準備到分帳', 'M3 9h18v12H3zM8 9V5h8v4M7 9v12m10-12v12', [
    ['/extras/kana-converter', '日文假名轉換', '查詢訂房姓名讀音'],
    ['/extras/tax-refund', '日本退稅', '估算購物退稅金額'],
    ['/extras/luggage-allowance', '行李尺寸換算', '核對重量與長寬高'],
    ['/extras/currency-split', '多幣別分帳', '分攤旅費和代墊款']
  ]],
  ['work', '薪資行政', '/#focus-work', '核對所得與休假', 'M8 5H4v16h16V5h-4M8 3h8v5H8zM8 14l3 3 5-6', [
    ['/extras/nhi-premium', '二代健保', '查補充保費扣多少'],
    ['/extras/income-tax-tw', '綜合所得稅', '試算綜所稅額'],
    ['/extras/annual-leave', '特休天數', '依到職日算年資'],
    ['/overtime', '加班費', '分平日和假日試算']
  ]],
  ['daily', '日常文件', '/kits/digital', '整理照片與檔案', 'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4', [
    ['/live/waste', '垃圾清運', '查垃圾車時刻與地點'],
    ['/extras/image-studio', '圖片壓縮轉檔', '設定容量與尺寸'],
    ['/extras/pdf-studio', 'PDF 合併拆分', '合併文件或擷取頁面'],
    ['/extras/number-to-chinese', '數字轉中文大寫', '填寫收據金額']
  ]]
]

module.exports = function render() {
  const paths = groups.map(([id, title, href, hint, path]) =>
    `<a class="focus-${id}" href="${href}"><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg><b>${title}</b><small>${hint}</small></a>`
  ).join('')
  const tools = groups.map(([id, title, , , , rows]) =>
    `<div id="focus-${id}" class="focus-group focus-${id}" data-cat="${id}"><h2>${title}</h2><div class="grid">${rows.map(([href,name,hint]) =>
      `<a class="card" href="${href}"><b>${name}</b><small>${hint}</small></a>`
    ).join('')}</div></div>`
  ).join('')
  return `<div class="path-home"><h2>按情境找工具</h2><div class="path-cards">${paths}</div></div><div class="focus-tools">${tools}</div><div class="focus-all"><a href="/toolbox">瀏覽全部工具 <span aria-hidden="true">→</span></a></div>`
}
