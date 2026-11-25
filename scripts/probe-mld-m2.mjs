#!/usr/bin/env node
/**
 * 异染性脑白质营养不良（MLD · 小髓宝 MldPal · 罕见病 #49）M2/M3 真机渲染全量探针
 * 覆盖：
 *   1. 全量 26 条叶子路由 × 档案 A（晨晨）/ 档案 B（林悦）0 异常、0 垃圾值；
 *   2. 病情一图秀：数值平滑曲线（pathLength="1"）、治疗泳道（关闭开关时曲线 d 不变）、
 *      分类自评（SPASTICITY_DYSPHAGIA_GRADE）仅画离散节点不连线、选第 5 项 checkbox 回弹、点选 Pin；
 *   3. 4 组 8 项 194px 3D 翻转指标卡；
 *   4. 治疗历程创建按钮 [data-action="add-treatment"] + <dialog id="dialog"> 表单；
 *   5. 临床研究三要素 + 35 号 .tc-score 评分方块 + .denom 分母行 + 防挤压；
 *   6. 私密记录三出口隔离（看板摘要绝不出现私密感受正文）；
 *   7. 390px 窄屏 0 横向溢出。
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const argOf = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null }
const PORT = Number(argOf('--port') || 0)

const LEAF_ROUTES = [
  'dashboard/overview',
  'dashboard/alerts',
  'metrics/cards',
  'metrics/table',
  'metrics/manage',
  'timeline/chart',
  'timeline/tracks',
  'treatment/genetics',
  'treatment/mri_loes',
  'treatment/regimen_plan',
  'care/motor_log',
  'care/nerve_gb',
  'care/engraftment',
  'care/rehab_care',
  'trials/match',
  'trials/search',
  'trials/saved',
  'records/docs',
  'records/mineru',
  'records/candidates',
  'visits/prep',
  'visits/feelings',
  'visits/hospitals',
  'settings/workspace',
  'settings/mineru',
  'settings/snapshot',
]

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
}

function serve() {
  return new Promise((res) => {
    const server = createServer(async (req, rsp) => {
      const path = decodeURIComponent((req.url || '/').split('?')[0])
      if (path === '/favicon.ico') { rsp.writeHead(204).end(); return }
      const file = join(ROOT, normalize(path).replace(/^([/\\])+/, ''))
      if (!file.startsWith(ROOT)) { rsp.writeHead(403).end(); return }
      try {
        const body = await readFile(file)
        rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(body)
      } catch { rsp.writeHead(404).end('not found') }
    })
    server.listen(PORT, '127.0.0.1', () => res(server))
  })
}

function findChrome() {
  return [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean).find(existsSync) || null
}

const results = []
const check = (id, name, ok, detail = '') => {
  results.push({ id, name, ok: !!ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'} [${id}] ${name}${detail ? ' — ' + detail : ''}`)
}

const chrome = findChrome()
if (!chrome) {
  console.error('未找到 Chrome/Chromium')
  process.exit(2)
}

let puppeteer
try {
  puppeteer = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/')('puppeteer-core')
} catch {
  puppeteer = createRequire(import.meta.url)('puppeteer-core')
}

const server = await serve()
const actualPort = server.address().port
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 860 })
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e)))

const url = `http://127.0.0.1:${actualPort}/prototypes/v0.1/index.html`
try {
  await page.goto(url, { waitUntil: 'networkidle0' })
  await page.waitForSelector('.brand-name')

  // 1. 26 条叶子路由 × A/B 档案遍历
  let badRoutes = []
  for (const pid of ['chenchen', 'linyue']) {
    for (const r of LEAF_ROUTES) {
      const [p, s] = r.split('/')
      const res = await page.evaluate((profileId, pg, sb) => {
        window.MLD_APP.state.profileId = profileId
        window.MLD_APP.state.page = pg
        window.MLD_APP.state.sub[pg] = sb
        window.MLD_APP.render()
        const text = document.getElementById('main')?.innerText || ''
        return { len: text.trim().length, bad: /undefined|NaN|\[object Object\]/.test(text) }
      }, pid, p, s)
      if (!res.len || res.bad) badRoutes.push(`${pid}:${r}`)
    }
  }
  check('R1', '26 条叶子路由 × A/B 档案全遍历无异常无垃圾值', badRoutes.length === 0 && pageErrors.length === 0,
    badRoutes.length ? badRoutes.join(', ') : `52 次渲染 0 异常`)

  // 2. 4 组 8 项 194px 3D 翻转指标卡
  const cardInfo = await page.evaluate(() => {
    window.MLD_APP.state.profileId = 'chenchen'
    window.MLD_APP.state.page = 'metrics'
    window.MLD_APP.state.sub.metrics = 'cards'
    window.MLD_APP.render()
    const cards = [...document.querySelectorAll('.flip-card')]
    const heights = cards.map((c) => Math.round(c.getBoundingClientRect().height))
    cards[0]?.click()
    const flipped = document.querySelector('.flip-card.flipped') != null
    return { count: cards.length, heights, flipped }
  })
  check('R2', '4 组 8 项 194px 定高 3D 翻转指标卡', cardInfo.count === 8 && cardInfo.flipped && cardInfo.heights.every((h) => h >= 190 && h <= 200),
    `cards=${cardInfo.count}, flipped=${cardInfo.flipped}, heights=${cardInfo.heights.join('/')}`)

  // 3. 一图秀：曲线、离散节点、泳道开关不影响曲线 d、选第 5 项回弹、点位 Pin
  const chartInfo = await page.evaluate(() => {
    window.MLD_APP.state.profileId = 'chenchen'
    window.MLD_APP.state.sel = ['ARSA_ENZYME_ACTIVITY', 'URINE_SULFATIDE_RATIO', 'MRI_LOES_SCORE', 'SPASTICITY_DYSPHAGIA_GRADE']
    window.MLD_APP.state.page = 'timeline'
    window.MLD_APP.state.sub.timeline = 'chart'
    window.MLD_APP.render()
    const curvesBefore = [...document.querySelectorAll('.curve-path')].map((p) => p.getAttribute('d'))
    const discretePath = document.querySelector('.curve-path[data-metric="SPASTICITY_DYSPHAGIA_GRADE"]')
    const discreteDots = document.querySelectorAll('g[data-series="SPASTICITY_DYSPHAGIA_GRADE"] .chart-dot').length
    const ep = document.getElementById('toggle-episodes')
    ep.click()
    const curvesAfter = [...document.querySelectorAll('.curve-path')].map((p) => p.getAttribute('d'))
    const fifth = document.querySelector('input[data-pick-metric="MEDIAN_MCV_MS"]')
    fifth.click()
    const fifthChecked = fifth.checked
    document.querySelector('.chart-dot')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    const pinned = document.querySelector('.pin-box') != null
    return {
      curveCount: curvesBefore.length,
      sameD: JSON.stringify(curvesBefore) === JSON.stringify(curvesAfter),
      discreteNoLine: !discretePath && discreteDots >= 2,
      rebound: !fifthChecked,
      pinned,
    }
  })
  check('R3', '一图秀平滑曲线/离散节点不连线/泳道隔离/5项回弹/Pin',
    chartInfo.curveCount === 3 && chartInfo.sameD && chartInfo.discreteNoLine && chartInfo.rebound && chartInfo.pinned,
    JSON.stringify(chartInfo))

  // 4. 治疗历程顶/底新增按钮与 dialog
  const treatInfo = await page.evaluate(() => {
    window.MLD_APP.state.page = 'treatment'
    window.MLD_APP.state.sub.treatment = 'regimen_plan'
    window.MLD_APP.render()
    const btns = document.querySelectorAll('[data-action="add-treatment"]').length
    document.querySelector('[data-action="add-treatment"]')?.click()
    const open = document.getElementById('dialog')?.open === true
    document.getElementById('dialog-cancel')?.click()
    return { btns, open }
  })
  check('R4', '治疗历程顶/底新增按钮与专科 dialog', treatInfo.btns >= 2 && treatInfo.open, JSON.stringify(treatInfo))

  // 5. 临床试验三要素 + .tc-score + .denom
  const trialInfo = await page.evaluate(() => {
    window.MLD_APP.state.page = 'trials'
    window.MLD_APP.state.sub.trials = 'match'
    window.MLD_APP.render()
    const cards = document.querySelectorAll('.trial-card').length
    const scores = document.querySelectorAll('.tc-score').length
    const denoms = document.querySelectorAll('.tc-score .denom').length
    return { cards, scores, denoms }
  })
  check('R5', '临床研究三要素 + .tc-score + .denom 分母行', trialInfo.cards >= 3 && trialInfo.scores === trialInfo.cards && trialInfo.denoms === trialInfo.cards,
    JSON.stringify(trialInfo))

  // 6. 私密三出口隔离（看板不含私密感受正文）
  const privClean = await page.evaluate(() => {
    window.MLD_APP.state.profileId = 'chenchen'
    window.MLD_APP.state.page = 'dashboard'
    window.MLD_APP.state.sub.dashboard = 'overview'
    window.MLD_APP.render()
    const dashText = document.getElementById('main')?.innerText || ''
    return !dashText.includes('前两晚都睡不踏实')
  })
  check('R6', '私密记录三出口隔离（看板摘要不含私密感受）', privClean)

  // 7. 390px 窄屏无横向溢出
  await page.setViewport({ width: 390, height: 844 })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  check('R7', '390px 窄屏无横向溢出', overflow <= 2, `overflow=${overflow}px`)
} finally {
  await browser.close()
  server.close()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${failed.length ? 'FAIL' : 'PASS'}  probe-mld-m2: ${results.length - failed.length}/${results.length}`)
process.exit(failed.length ? 1 : 0)
