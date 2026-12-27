// Append only. Run from anywhere inside this checkout with Node 24.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const root = path.resolve(__dirname, '..')
const [agent, state, task, checks, next, ...rest] = process.argv.slice(2)
const fields = [agent, state, task, checks, next]
if (agent === '--help' || rest.length || fields.some(s => !s?.trim() || /[\r\n]/.test(s)) ||
    !['開始','完成','待續','阻塞'].includes(state)) {
  console.log('node scripts/handoff.cjs "Codex 或 Gemini" "開始|完成|待續|阻塞" "工作與檔案" "驗證結果" "下一步"')
  process.exit(agent === '--help' ? 0 : 1)
}
const git = (...args) => execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
const branch = git('branch','--show-current') || 'detached'
const head = git('rev-parse','--short','HEAD')
const now = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',dateStyle:'short',timeStyle:'short'}).format(new Date())
const note = [
  '', '### '+now+' 台北時間 · '+agent+' · '+state,
  '', '- 記錄時版本 '+branch+' @ '+head,
  '- 工作與範圍　'+task, '- 檢查結果　'+checks, '- 下一步　'+next, ''
].join('\n')
const file = path.join(root,'docs','HANDOFF.md')
if (!fs.existsSync(file)) throw Error('Missing docs/HANDOFF.md')
fs.appendFileSync(file,note,'utf8')
console.log('已追加 docs/HANDOFF.md')
