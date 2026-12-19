function calendar(label,source,dates){
 return {label,source,holidays:dates.split(' ').map(d=>'2027-'+d),workdays:[]}
}
window.CALENDARS={
 TW:calendar('台灣政府行政機關','https://www.dgpa.gov.tw/information?pid=12983&uid=2','01-01 02-04 02-05 02-06 02-07 02-08 02-09 02-10 02-28 03-01 04-04 04-05 04-06 04-30 05-01 06-09 09-15 09-28 10-10 10-11 10-25 12-24 12-25 12-31'),
 JP:calendar('日本國民祝日與補假','https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html','01-01 01-11 02-11 02-23 03-21 03-22 04-29 05-03 05-04 05-05 07-19 08-11 09-20 09-23 10-11 11-03 11-23'),
 US:calendar('美國聯邦機關週一至五班表（含隔年元旦補休）','https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/','01-01 01-18 02-15 05-31 06-18 07-05 09-06 10-11 11-11 11-25 12-24 12-31')
}
