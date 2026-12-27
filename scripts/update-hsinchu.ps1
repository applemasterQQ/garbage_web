$ErrorActionPreference = "Stop"
$url = "https://7966.hccg.gov.tw/WEB/_IMP/API/CleanWeb/SummaryCsvForOpenData/City/hcc"
$csv = (Invoke-WebRequest -Uri $url -TimeoutSec 30).Content.TrimStart([char]0xfeff)
$rows = @(ConvertFrom-Csv -InputObject $csv | ForEach-Object {
    if ($_.'縣市別代碼' -ne '10018' -or !$_.'清潔公車停置地點' -or !$_.'清運路線名稱') { throw "Unexpected Hsinchu schedule" }
    [ordered]@{stop=$_.'清潔公車停置地點';route=$_.'清運路線名稱';arrival=$_.'預估到達時間';departure=$_.'預估離開時間';recycling=$_.'回收日_星期幾'}
})
if ($rows.Count -lt 100) { throw "Incomplete schedule" }
$date = [TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow,'Taipei Standard Time').ToString('yyyy-MM-dd')
$json = ConvertTo-Json -InputObject ([ordered]@{snapshot=$date; stops=$rows}) -Compress -Depth 4
[IO.File]::WriteAllText((Join-Path $PSScriptRoot '../daily-tools/live/hsinchu.json'),$json)
Write-Output "$date $($rows.Count) stops"
