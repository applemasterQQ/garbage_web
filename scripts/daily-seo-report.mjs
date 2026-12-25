import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const SITE_URL = process.env.GSC_SITE_URL || 'sc-domain:garbagetools.com'
const TZ = 'Asia/Taipei'

function formatDate(d) {
  return d.toISOString().slice(0, 10)
}

function getDateRanges() {
  // GSC final data typically lags ~2-3 days
  const now = new Date()
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 3))
  const start = new Date(end.getTime() - 6 * 86400000)
  const prevEnd = new Date(start.getTime() - 86400000)
  const prevStart = new Date(prevEnd.getTime() - 6 * 86400000)
  return {
    current: { startDate: formatDate(start), endDate: formatDate(end) },
    previous: { startDate: formatDate(prevStart), endDate: formatDate(prevEnd) }
  }
}

function base64url(input) {
  return Buffer.from(input).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

async function getGoogleAccessToken(saJson) {
  const sa = JSON.parse(saJson)
  const iat = Math.floor(Date.now() / 1000)
  const exp = iat + 3600
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claim = base64url(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat,
    exp
  }))
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(`${header}.${claim}`)
  const sig = signer.sign(sa.private_key, 'base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const assertion = `${header}.${claim}.${sig}`

  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion
    })
  })
  if (!res.ok) throw new Error(`Google OAuth failed: ${res.status} ${await res.text()}`)
  const data = await res.json()
  return data.access_token
}

async function queryGSC(token, body) {
  const encoded = encodeURIComponent(SITE_URL)
  const res = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encoded}/searchAnalytics/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(`GSC query failed: ${res.status} ${await res.text()}`)
  return res.json()
}

function sumRows(rows = []) {
  const totals = rows.reduce((acc, r) => ({
    clicks: acc.clicks + (r.clicks || 0),
    impressions: acc.impressions + (r.impressions || 0),
    posSum: acc.posSum + (r.position || 0) * (r.impressions || 0)
  }), { clicks: 0, impressions: 0, posSum: 0 })
  return {
    clicks: totals.clicks,
    impressions: totals.impressions,
    ctr: totals.impressions ? ((totals.clicks / totals.impressions) * 100).toFixed(2) + '%' : '0%',
    position: totals.impressions ? (totals.posSum / totals.impressions).toFixed(1) : '-'
  }
}

async function generateSummaryWithLLM(payloadText) {
  const prompt = [
    '你是 GarbageTools 的唯讀 SEO 分析師。請根據以下 Google Search Console 摘要數據，用繁體中文產出一份精簡的每日 SEO 日報（約 300–500 字，Markdown 格式）。',
    '要求：',
    '1. 比較近 7 日與前 7 日的曝光、點擊、CTR、平均排名變化。',
    '2. 列出值得注意的 2–3 個關鍵字或頁面優化建議（只給建議，不假裝已修改網站）。',
    '3. 不編造數據中沒有出現的數字。',
    '',
    payloadText
  ].join('\n')

  if (process.env.GEMINI_API_KEY) {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    })
    if (!res.ok) throw new Error(`Gemini API failed: ${res.status} ${await res.text()}`)
    const data = await res.json()
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || payloadText
  }

  if (process.env.OPENAI_API_KEY) {
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2
      })
    })
    if (!res.ok) throw new Error(`OpenAI API failed: ${res.status} ${await res.text()}`)
    const data = await res.json()
    return data.choices?.[0]?.message?.content?.trim() || payloadText
  }

  return payloadText
}

async function main() {
  const saJson = process.env.GSC_SERVICE_ACCOUNT_JSON
  if (!saJson) {
    throw new Error('Missing GSC_SERVICE_ACCOUNT_JSON secret')
  }

  const todayTw = new Intl.DateTimeFormat('zh-TW', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date()).replaceAll('/', '-')

  const ranges = getDateRanges()
  const token = await getGoogleAccessToken(saJson)

  const [currDays, prevDays, topQueries, topPages, topCountries] = await Promise.all([
    queryGSC(token, { ...ranges.current, dimensions: ['date'] }),
    queryGSC(token, { ...ranges.previous, dimensions: ['date'] }),
    queryGSC(token, { ...ranges.current, dimensions: ['query'], rowLimit: 20 }),
    queryGSC(token, { ...ranges.current, dimensions: ['page'], rowLimit: 10 }),
    queryGSC(token, { ...ranges.current, dimensions: ['country'], rowLimit: 8 })
  ])

  const curr = sumRows(currDays.rows)
  const prev = sumRows(prevDays.rows)

  const rawLines = [
    `# GarbageTools 每日 SEO 報告（${todayTw}）`,
    '',
    `統計區間（GSC 延遲約 3 天）：近 7 日 ${ranges.current.startDate} ~ ${ranges.current.endDate} vs 前 7 日 ${ranges.previous.startDate} ~ ${ranges.previous.endDate}`,
    '',
    '| 指標 | 近 7 日 | 前 7 日 |',
    '| :--- | :--- | :--- |',
    `| 曝光 | ${curr.impressions} | ${prev.impressions} |`,
    `| 點擊 | ${curr.clicks} | ${prev.clicks} |`,
    `| CTR | ${curr.ctr} | ${prev.ctr} |`,
    `| 平均排名 | ${curr.position} | ${prev.position} |`,
    '',
    '## 前 20 筆關鍵字',
    ...(topQueries.rows || []).map(r => `- ${r.keys[0]}：曝光 ${r.impressions} / 點擊 ${r.clicks} / 排名 ${r.position.toFixed(1)}`),
    '',
    '## 前 10 筆頁面',
    ...(topPages.rows || []).map(r => `- ${r.keys[0]}：曝光 ${r.impressions} / 點擊 ${r.clicks} / 排名 ${r.position.toFixed(1)}`),
    '',
    '## 前 8 個國家',
    ...(topCountries.rows || []).map(r => `- ${r.keys[0]}：曝光 ${r.impressions} / 點擊 ${r.clicks} / 排名 ${r.position.toFixed(1)}`)
  ]
  const rawReport = rawLines.join('\n')
  const summary = await generateSummaryWithLLM(rawReport)
  const finalReport = `${summary}\n\n---\n\n${rawReport}\n`

  const outDir = path.resolve(process.cwd(), 'docs/reports')
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, 'latest.md'), finalReport, 'utf8')

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, finalReport + '\n', 'utf8')
  }

  console.log('Daily SEO report generated successfully.')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
