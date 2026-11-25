/* 小髓宝 MldPal · 异染性脑白质营养不良（MLD · 罕见病 #49）交互工作台
 * 一图秀采用全期独立归一化平滑曲线、顶部独立治疗泳道与 194px 3D 翻转指标卡；
 * 分类/主观自评（肌张力痉挛与吞咽困扰自评 SPASTICITY_DYSPHAGIA_GRADE）在一图秀仅画离散节点不连线；
 * 私密记录（is_private=1）通过 filterPublicRecords 在看板摘要、导出、AI 上下文三出口代码级隔离。
 */
;(function (global) {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }

  var PAGES = [
    ['dashboard', '看板', ['overview', 'alerts']],
    ['metrics', '核心指标', ['cards', 'table', 'manage']],
    ['timeline', '病情一图秀', ['chart', 'tracks']],
    ['treatment', '基因分型与治疗', ['genetics', 'mri_loes', 'regimen_plan']],
    ['care', '专科随访与专护', ['motor_log', 'nerve_gb', 'engraftment', 'rehab_care']],
    ['trials', '临床研究', ['match', 'search', 'saved']],
    ['records', '资料与报告', ['docs', 'mineru', 'candidates']],
    ['visits', '复诊与私密', ['prep', 'feelings', 'hospitals']],
    ['settings', '本机设置', ['workspace', 'mineru', 'snapshot']]
  ]

  var SUB_LABELS = {
    overview: '总览与状态卡',
    alerts: '近期变动与急诊安全预警',
    cards: '4 组 8 项翻转卡',
    table: '完整生化与影像明细表',
    manage: '录入与指标管理',
    chart: '多指标一图秀',
    tracks: '痉挛与吞咽自评轨',
    genetics: 'ARSA/PSAP 基因与酶学原话',
    mri_loes: '头颅 MRI 与 Loes 评分随访',
    regimen_plan: '基因治疗 / 移植 / 解痉历程',
    motor_log: 'GMFC-MLD 运动与防误吸随访',
    nerve_gb: '周围神经传导与胆囊超声',
    engraftment: '嵌合率 / VCN 与移植安全',
    rehab_care: '康复牵伸与营养照护',
    match: '三要素与粗筛匹配',
    search: '全库快照检索',
    saved: '已收藏试验',
    docs: '资料库与报告原文',
    mineru: 'MinerU 文档解析',
    candidates: '待核对候选队列',
    prep: '复诊问题与导出',
    feelings: '私密记录区',
    hospitals: '就诊医院与团队',
    workspace: '本机安全资料目录',
    snapshot: '临床试验快照状态'
  }

  /* 全量 26 条叶子路由清单（供 scripts/check-probe-coverage.mjs 校验） */
  var ROUTES = [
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
    'settings/snapshot'
  ]

  var $ = function (s, root) { return (root || document).querySelector(s) }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec === 0 ? String(Math.round(n)) : n.toFixed(dec == null ? 1 : dec)
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00')
    var b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  /* 三出口私密隔离唯一过滤函数（看板摘要 / 复诊导出 / AI 上下文共用） */
  function filterPublicRecords(rows) {
    return (rows || []).filter(function (row) {
      return !row.private && !row.is_private
    })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [
      prof.feelings, prof.labs, prof.motorSpasticityLogs, prof.nerveGallbladderLogs,
      prof.engraftmentSafetyLogs, prof.rehabNutritionLogs, prof.visitPrep, prof.reports, prof.docs
    ]
    var n = 0
    buckets.forEach(function (list) {
      (list || []).forEach(function (item) {
        if (item && (item.private || item.is_private)) n++
      })
    })
    return n
  }

  var HOME_EXACT_RE = /^(\/Users\/[^/]+|\/home\/[^/]+|\/root|[A-Za-z]:\\Users\\[^\\]+)$/i
  var FORBIDDEN_DIR_RE = /((Desktop|桌面)$|(Downloads?|下载(夹)?)$|^(\/tmp|\/private\/tmp|\/var\/folders\/|\/private\/var\/folders\/))/i
  function isForbiddenDir(dir) {
    var clean = String(dir || '').trim()
    if (!clean) return true
    return HOME_EXACT_RE.test(clean) || FORBIDDEN_DIR_RE.test(clean)
  }

  var state = {
    profileId: '',
    page: 'dashboard',
    sub: {},
    theme: 'healing-paper',
    largeFont: false,
    range: 'all',
    zoom: 100,
    sel: ['ARSA_ENZYME_ACTIVITY', 'URINE_SULFATIDE_RATIO', 'MRI_LOES_SCORE', 'SPASTICITY_DYSPHAGIA_GRADE'],
    showEpisodes: true,
    flipped: {},
    pinnedPoint: null,
    trialKw: '',
    trialType: 'all',
    trialRegion: 'all',
    trialSubtype: 'all',
    trialRecords: null,
    trialSnapshotTotal: null,
    candidates: [],
    batchRowId: null,
    mineruConfigured: false,
    mineruMasked: null,
    dataDir: '',
    dirMsg: ''
  }

  function data() { return global.DEMO_DATA || { TODAY: '2026-11-25', METRIC_GROUPS: [], METRIC_DEFS: [], TRIAL_SAMPLES: [], profiles: [] } }
  function profiles() { return data().profiles || [] }
  function curProfile() {
    var list = profiles()
    return list.find(function (p) { return p.id === state.profileId }) || list[0] || { id: 'empty', name: '未建档', labs: [] }
  }
  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricByKey(k) { return metricDefs().find(function (m) { return m.key === k }) || null }
  function curSub(pageId) {
    var p = PAGES.find(function (x) { return x[0] === pageId })
    if (!p) return ''
    var chosen = state.sub[pageId]
    return p[2].indexOf(chosen) >= 0 ? chosen : p[2][0]
  }

  function apiUrl(path) {
    var base = typeof global.MLD_API_BASE === 'string' ? global.MLD_API_BASE : ''
    return base + path
  }

  function toast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(toast._t)
    toast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function sendDraftToAgent(text) {
    var clean = String(text || '').trim()
    if (!clean) return
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'mld:agent-draft', prompt: clean }, window.location.origin)
      toast('已送入右侧原生 AI 会话草稿（未自动发送）')
      return
    }
    var pane = $('#agent-pane')
    var input = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (input) {
      input.value = clean
      input.focus()
    }
    toast('已填入右侧 AI 草稿框（只填不自动发送）')
  }

  function labsFor(prof, key, rangeKey) {
    var today = data().TODAY || '2026-11-25'
    var rows = filterPublicRecords(prof.labs).filter(function (r) { return r.metricKey === key && r.date })
    rows.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) })
    if (rangeKey && rangeKey !== 'all') {
      var days = rangeKey === '3m' ? 92 : (rangeKey === '6m' ? 185 : 366)
      rows = rows.filter(function (r) {
        var gap = dayDiff(r.date, today)
        return gap == null || gap <= days
      })
    }
    return rows
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i === 0 ? i : i - 1]
      var p1 = pts[i]
      var p2 = pts[i + 1]
      var p3 = pts[i + 2 < pts.length ? i + 2 : i + 1]
      var c1x = p1.x + (p2.x - p0.x) / 6
      var c1y = p1.y + (p2.y - p0.y) / 6
      var c2x = p2.x - (p3.x - p1.x) / 6
      var c2y = p2.y - (p3.y - p1.y) / 6
      d += ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' + p2.x.toFixed(1) + ',' + p2.y.toFixed(1)
    }
    return d
  }

  function renderProfileSelect() {
    var sel = $('#profile-select')
    var meta = $('#profile-meta')
    if (!sel) return
    var list = profiles()
    sel.innerHTML = list.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === curProfile().id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
    }).join('')
    var cur = curProfile()
    if (meta) {
      meta.textContent = cur.tag || '个人随访档案'
    }
  }

  function renderNav() {
    var nav = $('#nav')
    if (!nav) return
    nav.innerHTML = PAGES.map(function (p) {
      var active = state.page === p[0]
      return '<button type="button" class="nav-item' + (active ? ' active' : '') + '" data-page="' + esc(p[0]) + '">' +
        '<span>' + esc(p[1]) + '</span>' +
        '<span class="nav-count">' + p[2].length + '</span>' +
      '</button>'
    }).join('')
  }

  function renderTopAndSubtabs() {
    var p = PAGES.find(function (x) { return x[0] === state.page }) || PAGES[0]
    var sub = curSub(p[0])
    var title = $('#page-title')
    var subEl = $('#page-sub')
    if (title) title.textContent = p[1]
    if (subEl) subEl.textContent = SUB_LABELS[sub] || sub
    var tabs = $('#subtabs')
    if (tabs) {
      tabs.innerHTML = p[2].map(function (sid) {
        var active = sid === sub
        return '<button type="button" role="tab" aria-selected="' + active + '" class="subtab' + (active ? ' active' : '') + '" data-sub="' + esc(sid) + '">' + esc(SUB_LABELS[sid] || sid) + '</button>'
      }).join('')
    }
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = latest.value - prev.value
      if (def.changeMode === 'pct' && prev.value !== 0) {
        var pct = (diff / Math.abs(prev.value)) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var badge = ''
    if (latest && def.key === 'ARSA_ENZYME_ACTIVITY') {
      badge = latest.value >= 45 ? '<span class="tag ok">参考窗内</span>' : '<span class="tag warn">偏低关注</span>'
    } else if (latest && def.key === 'GB_WALL_POLYP_MM') {
      badge = latest.value >= 5 ? '<span class="tag warn">息肉随访关注</span>' : '<span class="tag ok">壁厚平稳</span>'
    } else if (latest && def.key === 'DONOR_CHIMERISM_VCN') {
      badge = latest.value >= 80 ? '<span class="tag ok">高嵌合/修饰</span>' : '<span class="tag warn">密切随访</span>'
    } else if (latest && def.key === 'GMFC_MLD_LEVEL') {
      badge = latest.value <= 1 ? '<span class="tag ok">独立行走</span>' : '<span class="tag warn">需辅具照护</span>'
    } else if (def.chartMode === 'discrete_node') {
      badge = '<span class="tag">离散自评节点</span>'
    }

    var spark = ''
    if (rows.length >= 2 && def.chartMode !== 'discrete_node') {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals)
      var maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        var x = 8 + (i / (rows.length - 1)) * 164
        var y = 34 - ((Number(r.value) - minV) / span) * 26
        return { x: x, y: y }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 12 + (i / (rows.length - 1)) * 156
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var historyHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(def.shortTitle || def.title) + '</span>' + badge + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refNote || def.note || '') + (def.ctcaeTerm ? ' · ' + esc(def.ctcaeTerm) : '') + '</p>' +
          '<ul class="fc-hist">' + historyHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-25'
    var anchorDays = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var publicLabs = filterPublicRecords(prof.labs)
    var arsa = labsFor(prof, 'ARSA_ENZYME_ACTIVITY', 'all').pop()
    var sulf = labsFor(prof, 'URINE_SULFATIDE_RATIO', 'all').pop()
    var loes = labsFor(prof, 'MRI_LOES_SCORE', 'all').pop()
    var gmfc = labsFor(prof, 'GMFC_MLD_LEVEL', 'all').pop()
    var gb = labsFor(prof, 'GB_WALL_POLYP_MM', 'all').pop()
    var chim = labsFor(prof, 'DONOR_CHIMERISM_VCN', 'all').pop()
    var gen = prof.genetics || {}

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>近期变动与急诊安全预警</h2><p>仅汇总非私密客观记录，解读与方案调整归主诊医生</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>ARSA 基因与酶活性</span><strong>' + (arsa ? fmtNum(arsa.value, 1) + ' nmol/h/mg' : '—') + '</strong><small>' + esc(gen.geneSymbol || 'ARSA') + ' · 尿硫苷脂 ' + (sulf ? fmtNum(sulf.value, 2) : '—') + '</small></div>' +
          '<div class="stat-box"><span>MRI Loes / GMFC-MLD</span><strong>' + (loes ? fmtNum(loes.value, 0) + ' 分 · ' : '— · ') + (gmfc ? fmtNum(gmfc.value, 0) + ' 级' : '—') + '</strong><small>仅原话照录影像与运动分级</small></div>' +
          '<div class="stat-box"><span>嵌合率 / 胆囊息肉径</span><strong>' + (chim ? fmtNum(chim.value, 1) + '%' : '—') + '</strong><small>胆囊壁/息肉：' + (gb ? fmtNum(gb.value, 1) + ' mm' : '—') + '</small></div>' +
        '</div>' +
        '<div class="quote-box" style="margin-top:14px"><strong>居家安全提醒（不替代急诊）：</strong>严禁突然停用巴氯芬等解痉药；出现突发呛咳呼吸困难、持续惊厥、高热感染或右上腹剧痛/黑便时，请立即前往急诊评估。</div>' +
        '<h3 class="sub-h3">待问门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (v) {
          return '<li><div><strong>' + esc(v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['ARSA_ENZYME_ACTIVITY', 'URINE_SULFATIDE_RATIO', 'MRI_LOES_SCORE', 'GMFC_MLD_LEVEL']
    var cards = dashKeys.map(function (k) {
      var def = metricByKey(k)
      return def ? metricCardHtml(prof, def) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<span class="pill-tag">' + esc((gen.geneSymbol || 'ARSA') + ' · 异染性脑白质营养不良 MLD') + '</span>' +
          '<h2>' + esc(prof.name) + ' · ' + esc(prof.tag || '个人随访档案') + '</h2>' +
          '<p class="hero-lead">' + esc(prof.headline || '已建立本机随访档案，可录入 ARSA 酶活性、尿硫苷脂、MRI Loes 评分、GMFC-MLD、正中神经 MCV、胆囊超声及基因治疗/移植历程。') + '</p>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn-primary" data-action="add-lab">＋ 记录化验/评估</button>' +
          '<button type="button" class="btn-ghost" data-open="report">查看基因/MRI报告</button>' +
          '<button type="button" class="btn-ghost" data-open="labs">监测明细</button>' +
          '<button type="button" class="btn-ghost" data-open="chart">全屏一图秀</button>' +
          '<button type="button" class="btn-ghost" data-action="go-page" data-to="timeline">查看一图秀</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid-4">' +
        '<div class="stat-box"><span>距离' + esc(prof.anchorLabel || '建档锚点') + '</span><strong>' + (anchorDays != null ? anchorDays + ' 天' : '—') + '</strong><small>' + esc(prof.anchorDate || '未设锚点') + '</small></div>' +
        '<div class="stat-box"><span>公开监测条数</span><strong>' + publicLabs.length + ' 条</strong><small>私密记录已隔离（' + privCount + ' 条）</small></div>' +
        '<div class="stat-box"><span>Loes / GMFC-MLD</span><strong>' + (loes ? fmtNum(loes.value, 0) + ' 分 · ' : '— · ') + (gmfc ? fmtNum(gmfc.value, 0) + ' 级' : '—') + '</strong><small>胆囊超声 ' + (gb ? fmtNum(gb.value, 1) + ' mm' : '—') + '</small></div>' +
        '<div class="stat-box"><span>已收藏试验</span><strong>' + (prof.savedTrials || []).length + ' 项</strong><small>登记状态未核实</small></div>' +
      '</div>' +
    '</section>' +
    '<section class="card"><div class="card-head"><div><h2>核心 4 项快速状态卡（点击可 3D 翻转）</h2><p>完整 4 组 8 项请在「核心指标」查看</p></div>' +
    '<button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 8 项 →</button></div>' +
    '<div class="cards-grid">' + cards + '</div></section>'
  }

  function renderMetrics(prof, sub) {
    var groups = data().METRIC_GROUPS || []
    var defs = metricDefs()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''))
      })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>完整生化与影像明细表</h2><p>仅展示公开记录（私密记录已隔离）；同方法同机构纵向可比</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 录入新记录</button></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>阶段</th><th>方法</th><th>机构</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = metricByKey(r.metricKey) || { title: r.metricKey, decimals: 1, unit: r.unit || '' }
          return '<tr><td>' + esc(r.date) + '</td><td>' + esc(d.title) + '</td><td><b>' + fmtNum(r.value, d.decimals) + '</b> ' + esc(r.unit || d.unit) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc(r.method || '—') + '</td><td>' + esc(r.org || '—') + '</td><td>' + esc(r.note || '') + '</td></tr>'
        }).join('') || '<tr><td colspan="7" class="muted">暂无记录</td></tr>') +
        '</tbody></table></div></section>'
    }
    if (sub === 'manage') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>录入与 8 项指标字典管理</h2><p>涵盖酶活性与底物、脑白质与运动、周围神经与胆囊、嵌合与照护自评 4 组</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 录入化验/评估</button></div>' +
        '<ul class="list">' + defs.map(function (d) {
          return '<li><div><strong>' + esc(d.title) + '（' + esc(d.key) + '）</strong><small>' + esc(d.unit) + ' · ' + (d.chartMode === 'discrete_node' ? '离散节点不连线' : '平滑曲线') + ' · ' + esc(d.note || '') + '</small></div></li>'
        }).join('') + '</ul></section>'
    }
    return groups.map(function (g) {
      var groupDefs = defs.filter(function (d) { return d.category === g.key })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>' + esc(g.desc || '') + '</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab">＋ 录入</button></div>' +
        '<div class="cards-grid">' + groupDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')
  }

  function swimColor(kind) {
    if (kind === 'hsc_gene_therapy') return '#1e566e'
    if (kind === 'allo_hsct') return '#143c4d'
    if (kind === 'intrathecal_ert') return '#2a7b8c'
    if (kind === 'spasticity_med') return '#7c3aed'
    if (kind === 'gallbladder_care') return '#9a3412'
    if (kind === 'rehab_program') return '#0f766e'
    return '#4e6975'
  }

  function renderOneChart(prof) {
    var defs = metricDefs()
    var picked = state.sel.filter(function (k) { return metricByKey(k) })
    var series = picked.map(function (k) {
      var def = metricByKey(k)
      var rows = labsFor(prof, k, state.range)
      return { def: def, rows: rows }
    })

    var allDates = []
    series.forEach(function (s) {
      s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) })
    })
    ;(prof.treatments || []).forEach(function (t) {
      if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
      if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
    })
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-25']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 820, H = 310
    var padL = 46, padR = 58, padT = 64, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 2) * 20
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="11" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(8, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.22" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#d0e0e7" stroke-dasharray="2,3"/>'
    }).join('')

    var endLabels = []
    var curvesHtml = series.map(function (s) {
      var def = s.def
      var rows = s.rows
      if (!rows.length) return ''
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = def.chartMode === 'discrete_node' ? 0 : Math.min.apply(null, vals)
      var maxV = def.chartMode === 'discrete_node' ? 4 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return {
          x: xOf(r.date),
          y: padT + (1 - norm) * plotH,
          row: r
        }
      })
      var pathEl = ''
      if (def.chartMode !== 'discrete_node' && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.6" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = def.chartMode === 'discrete_node' ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc((def.shortTitle || def.title) + ' ' + pt.row.date + ': ' + pt.row.value + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endLabels.push({ x: lastPt.x + 8, y: lastPt.y + 3.5, color: def.color, text: fmtNum(lastPt.row.value, def.decimals) })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')
    endLabels.sort(function (a, b) { return a.y - b.y })
    for (var li = 1; li < endLabels.length; li++) {
      if (endLabels[li].y - endLabels[li - 1].y < 14) endLabels[li].y = endLabels[li - 1].y + 14
    }
    var endLabelsHtml = '<g data-end-labels="1">' + endLabels.map(function (lb) {
      return '<text x="' + lb.x.toFixed(1) + '" y="' + lb.y.toFixed(1) + '" font-size="11" font-weight="600" fill="' + esc(lb.color) + '">' + esc(lb.text) + '</text>'
    }).join('') + '</g>'

    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#4e6975" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(d.shortTitle || d.title) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(d.shortTitle || d.title) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (d.chartMode === 'discrete_node' ? ' · 离散不连线' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          var color = swimColor(t.courseKind)
          return '<span><i style="background:' + color + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(d.shortTitle || d.title) + (d.chartMode === 'discrete_node' ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = ''
    if (state.pinnedPoint) {
      var pp = state.pinnedPoint
      pinBox = '<div class="pin-box"><strong>已固定点位：' + esc(pp.title) + '</strong> · ' + esc(pp.date) + ' · <b>' + esc(pp.value) + ' ' + esc(pp.unit) + '</b>（' + esc(pp.org || '本人/门诊') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原始报告</button></div>'
    }

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标病情一图秀</h2><p>各指标按全期范围独立归一化（0–100% 相对走势），顶部泳道展示自体 HSC 基因治疗 / Allo-HSCT / 解痉与胆囊随访；痉挛吞咽自评仅画离散节点不连线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示治疗泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="MLD 多指标一图秀">' +
        swimHtml + gridHtml + curvesHtml + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 每条数值线按该指标全期范围独立归一化（0–100%），不代表不同指标数值可比；点击圆点可固定查看来源</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTimeline(prof, sub) {
    if (sub === 'tracks') {
      var gradeRows = labsFor(prof, 'SPASTICITY_DYSPHAGIA_GRADE', 'all')
      return '<section class="card">' +
        '<div class="card-head"><div><h2>痉挛与吞咽自评轨（离散节点）</h2><p>肌张力痉挛与吞咽困扰自评（0–4 级）为离散状态记录，不在曲线上强行连续插值</p></div></div>' +
        '<ul class="list">' + (gradeRows.map(function (r) {
          return '<li><div><strong>' + esc(r.date) + ' · ' + esc(r.value) + ' 级</strong><small>' + esc(r.note || r.carePhase || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无自评节点记录</li>') + '</ul></section>'
    }
    return renderOneChart(prof)
  }

  function renderTreatment(prof, sub) {
    if (sub === 'genetics') {
      var g = prof.genetics || {}
      return '<section class="card">' +
        '<div class="card-head"><div><h2>ARSA / PSAP 基因与酶学确诊原话</h2><p>仅照录基因检测与生化实验室原话，工作台绝不推算分型或预后</p></div>' +
        '<button type="button" class="btn-ghost" data-open="report">查看原件摘录</button></div>' +
        '<div class="grid-2">' +
          '<div class="stat-box"><span>致病基因与变异位点</span><strong>' + esc(g.geneSymbol || 'ARSA') + '</strong><small>' + esc(g.variantText || '待录入') + '</small></div>' +
          '<div class="stat-box"><span>合子型与家系验证</span><strong>' + esc(g.zygosityText || '待补充') + '</strong><small>报告日期：' + esc(g.reportDate || '—') + '</small></div>' +
        '</div>' +
        '<div class="quote-box" style="margin-top:14px"><strong>伪缺陷等位基因排除原话：</strong>' + esc(g.pseudodeficiencyNote || '暂无记录') + '</div>' +
        '<div class="quote-box" style="margin-top:10px"><strong>临床亚型病历原话：</strong>' + esc(g.clinicalSubtypeText || '暂无记录') + '</div>' +
        '<ul class="list" style="margin-top:12px">' +
          '<li><div><strong>基线白细胞 ARSA 酶活性</strong><small>' + esc(g.baselineArsaText || '—') + '</small></div></li>' +
          '<li><div><strong>基线尿硫苷脂排泄</strong><small>' + esc(g.baselineSulfatideText || '—') + '</small></div></li>' +
          '<li><div><strong>检测机构与报告号</strong><small>' + esc((g.testingOrg || '—') + ' · ' + (g.reportRef || '—')) + '</small></div></li>' +
        '</ul></section>'
    }
    if (sub === 'mri_loes') {
      var scans = prof.mriLoesAssessments || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>头颅 MRI 白质脱髓鞘与 Loes 评分随访</h2><p>仅原话照录神经影像科 Loes 评分（0–34 分）及虎纹征/白质受累描述</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-mri">＋ 登记 MRI Loes 评估</button></div>' +
        '<ul class="list">' + (scans.map(function (m) {
          return '<li><div><strong>' + esc(m.assessedOn) + ' · Loes ' + fmtNum(m.loesScoreVal, 0) + ' 分（GMFC-MLD ' + fmtNum(m.gmfcAtScan, 0) + ' 级）</strong>' +
            '<p style="margin:4px 0">' + esc(m.wmRegionsText || '') + ' ' + esc(m.tigroidPatternText || '') + '</p>' +
            '<small>' + esc(m.mriNoteVerbatim || '') + ' · ' + esc(m.scanOrg || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无头颅 MRI 评估记录</li>') + '</ul></section>'
    }
    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>基因治疗 / 移植 / 解痉治疗历程</h2><p>登记自体 HSC 基因治疗、异基因 HSCT、解痉药与胆囊随访方案，自动同步一图秀顶部治疗泳道</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 登记治疗历程</button></div>' +
      (prof.actionPlan ? '<div class="quote-box" style="margin-bottom:14px">' + esc(prof.actionPlan) + '</div>' : '') +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '记录') + '</span>' +
          '<p style="margin:4px 0">' + esc(t.regimenText || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(t.org || '') + (t.cumulativeNote ? ' · ' + esc(t.cumulativeNote) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无治疗历程记录</li>') + '</ul>' +
      '<div style="margin-top:14px;display:flex;justify-content:flex-end">' +
        '<button type="button" class="btn-ghost" data-action="add-treatment">＋ 追加一条治疗或随访方案</button>' +
      '</div></section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'nerve_gb') {
      var rows = filterPublicRecords(prof.nerveGallbladderLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>周围神经传导（MCV）与胆囊超声随访</h2><p>MLD 易累及周围神经髓鞘与胆囊上皮（胆囊壁增厚/息肉），定期记录 MCV 与超声最大径</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-nerve-gb">＋ 登记神经/胆囊检查</button></div>' +
        '<ul class="list">' + (rows.map(function (r) {
          return '<li><div><strong>' + esc(r.assessedOn) + ' · 正中神经 ' + fmtNum(r.medianMcvMs, 1) + ' m/s · 胆囊 ' + fmtNum(r.gbWallPolypMm, 1) + ' mm</strong>' +
            '<p style="margin:4px 0">' + esc(r.gbUltrasoundText || '') + '</p>' +
            '<small>腓总神经 ' + fmtNum(r.peronealMcvMs, 1) + ' m/s · ' + esc(r.org || '') + (r.abdominalPainFlag ? ' · ⚠ 有右上腹痛提示' : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无周围神经与胆囊监测记录</li>') + '</ul></section>'
    }
    if (sub === 'engraftment') {
      var eRows = filterPublicRecords(prof.engraftmentSafetyLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>嵌合率 / 载体拷贝数（VCN）与移植安全随访</h2><p>追踪基因治疗修饰细胞比例/VCN 或异基因 HSCT 供者嵌合率、ARSA 酶学重建及感染/GVHD 提示</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-engraftment">＋ 登记嵌合/安全随访</button></div>' +
        '<ul class="list">' + (eRows.map(function (e) {
          return '<li><div><strong>' + esc(e.assessedOn) + ' · 嵌合/修饰 ' + fmtNum(e.chimerismPct, 1) + '%' + (e.vcnPerGenome != null ? ' · VCN ' + fmtNum(e.vcnPerGenome, 2) : '') + '</strong>' +
            '<p style="margin:4px 0">' + esc(e.therapyModalityText || '') + ' — ' + esc(e.clinicalNote || '') + '</p>' +
            '<small>同期 ARSA 活性 ' + fmtNum(e.arsaActivityVal, 1) + ' nmol/h/mg · ' + esc(e.org || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无嵌合与移植安全随访记录</li>') + '</ul></section>'
    }
    if (sub === 'rehab_care') {
      var rRows = filterPublicRecords(prof.rehabNutritionLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>康复牵伸、矫形器与营养照护日志</h2><p>记录物理牵伸、AFO 穿戴、喂养安全与居家照护安排</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-rehab">＋ 登记康复照护</button></div>' +
        '<ul class="list">' + (rRows.map(function (r) {
          return '<li><div><strong>' + esc(r.loggedOn) + '</strong>' +
            '<p style="margin:4px 0">康复/矫形：' + esc(r.ptOtNote || '—') + '；言语/吞咽：' + esc(r.speechSwallowNote || '—') + '</p>' +
            '<small>营养体重：' + esc(r.nutritionWeightNote || '—') + ' · 照护：' + esc(r.caregiverNote || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无康复照护日志</li>') + '</ul></section>'
    }
    var mRows = filterPublicRecords(prof.motorSpasticityLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>GMFC-MLD 运动能力、痉挛与防误吸随访</h2><p>记录日常步态、肌张力痉挛、饮水呛咳及解痉药依从性（严禁自行骤停巴氯芬）</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-motor">＋ 登记运动/痉挛日志</button></div>' +
      '<ul class="list">' + (mRows.map(function (s) {
        return '<li><div><strong>' + esc(s.loggedOn) + ' · 自评 ' + fmtNum(s.symptomLevel, 0) + ' 级 · GMFC-MLD ' + fmtNum(s.gmfcLevelVal, 0) + ' 级</strong>' +
          '<p style="margin:4px 0">' + esc(s.spasticityDetail || '') + ' / 吞咽：' + esc(s.swallowAspiration || '') + '</p>' +
          '<small>' + esc(s.medAdherenceNote || '') + (s.seizureAlertFlag ? ' · ⚠ 触发惊厥/误吸警示' : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无运动与痉挛吞咽日志</li>') + '</ul></section>'
  }

  function renderTrials(prof, sub) {
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var total = state.trialSnapshotTotal || (data().TRIAL_SNAPSHOT_META && data().TRIAL_SNAPSHOT_META.total) || records.length
    var meta = data().TRIAL_SNAPSHOT_META || { snapshotDate: '2026-11-25' }
    var defaultSubtype = prof.id === 'linyue' ? 'mld_hsct_adult' : 'mld_gene_therapy'
    var prefs = {
      type: state.trialType,
      region: state.trialRegion,
      subtype: state.trialSubtype === 'all' ? defaultSubtype : state.trialSubtype
    }
    var kw = String(state.trialKw || '').trim().toLowerCase()
    var savedSet = new Set(prof.savedTrials || [])

    var list = records.map(function (r) {
      var evalItems = global.MldTrialMatch ? global.MldTrialMatch.items(r, prefs) : []
      var sc = global.MldTrialMatch ? global.MldTrialMatch.score(evalItems) : { pct: null, ok: 0, m: 0, unknown: 1, tier: '需补充信息', reason: '' }
      return { r: r, items: evalItems, sc: sc }
    })

    if (sub === 'saved') {
      list = list.filter(function (x) { return savedSet.has(x.r.nctId) })
    }
    if (kw) {
      list = list.filter(function (x) {
        var hay = (x.r.nctId + ' ' + (x.r.title || '') + ' ' + (x.r.fullTitle || '') + ' ' + (x.r.conditions || []).join(' ') + ' ' + (x.r.interventions || []).join(' ')).toLowerCase()
        return hay.indexOf(kw) >= 0
      })
    }

    var toolbar = '<div class="toolbar">' +
      '<input id="trial-kw" type="search" value="' + esc(state.trialKw) + '" placeholder="检索 NCT 号 / 干预词（如 MLD、Lentiviral、OTL-200、HSCT、China）">' +
      '<select id="trial-type" aria-label="研究类型">' +
        '<option value="all"' + (state.trialType === 'all' ? ' selected' : '') + '>全部研究类型</option>' +
        '<option value="interventional"' + (state.trialType === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
        '<option value="observational"' + (state.trialType === 'observational' ? ' selected' : '') + '>观察性研究</option>' +
      '</select>' +
      '<select id="trial-region" aria-label="地区偏好">' +
        '<option value="all"' + (state.trialRegion === 'all' ? ' selected' : '') + '>全球研究中心</option>' +
        '<option value="china"' + (state.trialRegion === 'china' ? ' selected' : '') + '>优先中国/港澳台中心</option>' +
      '</select>' +
      '<select id="trial-subtype" aria-label="临床情景">' +
        '<option value="all"' + (state.trialSubtype === 'all' ? ' selected' : '') + '>按当前档案情景自动匹配</option>' +
        '<option value="mld_gene_therapy"' + (state.trialSubtype === 'mld_gene_therapy' ? ' selected' : '') + '>自体慢病毒 HSC 基因治疗（早发青少年/症状前）</option>' +
        '<option value="mld_hsct_adult"' + (state.trialSubtype === 'mld_hsct_adult' ? ' selected' : '') + '>异基因造血干细胞移植 / 成人型随访</option>' +
        '<option value="mld_ert_registry"' + (state.trialSubtype === 'mld_ert_registry' ? ' selected' : '') + '>鞘内酶替代（rhASA）或自然病程登记队列</option>' +
      '</select>' +
    '</div>'

    var cards = list.map(function (entry) {
      var r = entry.r
      var sc = entry.sc
      var isSaved = savedSet.has(r.nctId)
      var scoreCls = sc.pct == null ? 'yellow' : (sc.pct >= 75 ? '' : (sc.pct === 0 ? 'rose' : 'yellow'))
      var pctText = sc.pct == null ? '—' : (sc.pct + '%')
      var stars = sc.pct == null ? '需补充' : (sc.pct >= 75 ? '★★★' : (sc.pct >= 40 ? '★★☆' : '☆☆☆'))
      var evHtml = entry.items.map(function (it) {
        return '<li><span class="ev-st">' + esc(it.state) + '</span><div><strong>' + esc(it.label) + '</strong><small>' + esc(it.got) + '</small></div></li>'
      }).join('')
      var purposeTxt = r.purposeSummary || r.purpose || ('评估 ' + ((r.interventions && r.interventions.length) ? r.interventions.join(' / ') : '研究干预方案') + ' 在异染性脑白质营养不良（MLD）中的安全性与长期神经发育结局（以官方登记页为准）')
      var routeTxt = r.routeSummary || r.route || (r.rawStudyType === 'OBSERVATIONAL' ? '非干预性自然病程队列、生物样本库与影像随访' : '见官方登记页给药途径说明（自体 CD34+ 基因修饰回输 / 造血干细胞移植 / 鞘内注射等）')
      var regTxt = r.regimenSummary || r.regimenAndKeyCriteria || ('干预/药物：' + ((r.interventions && r.interventions.length) ? r.interventions.join('、') : '见原登记页') + '；具体入排标准见下方三态证据链')

      return '<article class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head">' +
            '<span class="pill-tag">' + esc(r.nctId) + '</span>' +
            '<span class="tag">' + esc(r.overallStatus || r.status || '未知') + ' · 未核实</span>' +
            (r.hasChinaSite ? '<span class="tag ok">含中国中心</span>' : '') +
            '<button type="button" class="btn-mini" data-toggle-trial="' + esc(r.nctId) + '">' + (isSaved ? '★ 已收藏' : '☆ 收藏') + '</button>' +
          '</div>' +
          '<h3>' + esc(r.title || r.fullTitle) + '</h3>' +
          '<div class="trial-three-elements">' +
            '<div><strong>① 研究目的</strong><p>' + esc(purposeTxt) + '</p></div>' +
            '<div><strong>② 给药方式</strong><p>' + esc(routeTxt) + '</p></div>' +
            '<div><strong>③ 用药方案与关键入排</strong><p>' + esc(regTxt) + '</p></div>' +
          '</div>' +
          '<ul class="ev-list">' + evHtml + '</ul>' +
        '</div>' +
        '<div class="tc-score ' + scoreCls + '">' +
          '<small>登记字段符合度</small>' +
          '<b>' + esc(pctText) + '</b>' +
          '<small>' + esc(stars + ' · ' + sc.tier) + '</small>' +
          '<small class="denom">' + esc(sc.ok + ' / ' + sc.m + ' 项对得上') + '</small>' +
          '<small>待确认 ' + esc(sc.unknown) + ' 项</small>' +
          '<small>不是入组资格 · 未核实</small>' +
        '</div>' +
      '</article>'
    }).join('') || '<p class="muted">当前筛选条件下暂无匹配记录（快照共 ' + total + ' 条）。</p>'

    return '<section class="card">' +
      '<div class="card-head"><div><h2>MLD 临床试验快照对账</h2><p>快照 ' + esc(meta.snapshotDate) + ' · 库内共 ' + esc(total) + ' 条（含中国中心 2 条 · 当前展示 ' + list.length + ' 条）· 登记状态未核实，不是入组资格，严格排除健康人群/预防性疫苗试验</p></div></div>' +
      toolbar +
      '<div class="trial-list">' + cards + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 文档解析闭环</h2><p>上传 ARSA 基因报告、白细胞酶活性/尿硫苷脂化验单、头颅 MRI Loes 报告或腹部超声 PDF，抽取后进入待核对候选队列，人工确认才落库</p></div></div>' +
        '<p class="muted">当前 Token 状态：' + (state.mineruConfigured ? '已配置（' + esc(state.mineruMasked) + '）' : '未配置（可在「本机设置 → MinerU 文档解析」保存）') + '</p>' +
        '<div class="toolbar">' +
          '<textarea id="local-extract-text" rows="4" style="width:100%" placeholder="粘贴报告文本试抽（例：2026-11-20 ARSA酶活性: 120.4 nmol/h/mg；尿硫苷脂比值: 1.35；正中神经MCV: 43.0 m/s）"></textarea>' +
          '<button type="button" class="btn-primary" data-action="extract-local">本机抽取进待核对队列</button>' +
        '</div></section>'
    }
    if (sub === 'candidates') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>待核对候选队列（in_use=0）</h2><p>所有自动抽取结果仅作候选，核对勾选后才会写入正式化验表；重复记录自动进冲突清单</p></div>' +
        '<button type="button" class="btn-primary" data-action="verify-cands">核对入库已选</button></div>' +
        '<ul class="list">' + (state.candidates.map(function (c) {
          return '<li><div><strong>' + esc(c.sourceText || c.metricCode) + '</strong><small>日期：' + esc(c.occurredAt || '未知') + ' · 通道：' + esc(c.channel || 'local') + '</small></div></li>'
        }).join('') || '<li class="muted">当前无待核对候选；可先在「MinerU 文档解析」粘贴报告文本抽取</li>') + '</ul></section>'
    }
    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>资料库与报告原文</h2><p>仅展示公开报告，私密记录在三出口自动隔离</p></div>' +
      '<button type="button" class="btn-ghost" data-open="report">大页阅读首份报告</button></div>' +
      '<ul class="list">' + (reps.map(function (r, i) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag">' + esc(r.kind || '报告') + '</span><p style="margin:4px 0">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.sourceState || '') + '</small></div>' +
          '<button type="button" class="btn-mini" data-open-report-idx="' + i + '">阅读</button></li>'
      }).join('') || '<li class="muted">暂无报告记录</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原始文件（' + docs.length + ' 份）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + ' · ' + esc(d.state || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原始文件登记</li>') + '</ul></section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card priv-card">' +
        '<div class="card-head"><div><h2>私密记录区（仅本机可见）</h2><p>默认 is_private=1，绝对不会进入看板摘要、复诊导出或 AI 对话上下文</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条私密感受</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '私密记录') + '</strong> <span class="tag">私密</span><p style="margin:4px 0">' + esc(f.body) + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul></section>'
    }
    if (sub === 'hospitals') {
      var hosps = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与随访团队</h2><p>记录神经内科、血液移植科、肝胆外科及康复团队信息</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 添加就诊医院</button></div>' +
        '<ul class="list">' + (hosps.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + ' · ' + esc(h.contact || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院信息</li>') + '</ul></section>'
    }
    var preps = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>复诊问题清单与脱敏导出</h2><p>仅导出非私密客观问题与最新指标，供门诊高效沟通</p></div>' +
      '<div class="toolbar">' +
        '<button type="button" class="btn-ghost" data-action="add-prep">＋ 添加复诊问题</button>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理复诊提纲</button>' +
      '</div></div>' +
      '<ul class="list">' + (preps.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul></section>'
  }

  function renderSettings(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 云解析令牌设置</h2><p>Token 保存在本机用户密钥文件（0600 权限），绝不写入数据库或日志</p></div></div>' +
        '<p class="muted">当前状态：' + (state.mineruConfigured ? '已配置（' + esc(state.mineruMasked) + '）' : '未配置') + '</p>' +
        '<div class="toolbar">' +
          '<input id="mineru-token-input" type="password" placeholder="粘贴 MinerU API Token">' +
          '<button type="button" class="btn-primary" data-action="save-mineru-token">保存到本机密钥文件</button>' +
        '</div></section>'
    }
    if (sub === 'snapshot') {
      var meta = data().TRIAL_SNAPSHOT_META || { snapshotDate: '2026-11-25', total: 33, chinaCount: 2 }
      return '<section class="card">' +
        '<div class="card-head"><div><h2>临床试验离线快照状态</h2><p>ClinicalTrials.gov API v2 本地只读镜像，所有登记状态均为「未核实」</p></div></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>快照日期</span><strong>' + esc(meta.snapshotDate) + '</strong><small>离线快照会过期，需核官网</small></div>' +
          '<div class="stat-box"><span>有效试验数</span><strong>' + esc(state.trialSnapshotTotal || meta.total) + ' 条</strong><small>已过滤非 MLD 与健康受试者研究</small></div>' +
          '<div class="stat-box"><span>含中国中心</span><strong>' + esc(meta.chinaCount || 2) + ' 条</strong><small>具体开组状态以中心核实为准</small></div>' +
        '</div></section>'
    }
    return '<section class="card">' +
      '<div class="card-head"><div><h2>本机安全资料目录</h2><p>所有档案与 SQLite 库均落盘在你指定的专用目录，拒绝主目录本身 / 桌面 / 下载根目录 / tmp</p></div></div>' +
      '<p class="muted">当前资料目录：<code>' + esc(state.dataDir || '默认安全目录（config.root）') + '</code></p>' +
      '<div class="toolbar">' +
        '<input id="data-dir-input" type="text" value="' + esc(state.dataDir) + '" placeholder="输入绝对路径（如 /Users/you/Documents/mld-data）">' +
        '<button type="button" class="btn-primary" data-action="save-data-dir">校验并切换目录</button>' +
      '</div>' +
      (state.dirMsg ? '<p class="muted" style="margin-top:8px">' + esc(state.dirMsg) + '</p>' : '') +
    '</section>'
  }

  function render() {
    var prof = curProfile()
    renderProfileSelect()
    renderNav()
    renderTopAndSubtabs()
    var main = $('#main')
    if (!main) return
    var sub = curSub(state.page)
    var html = ''
    if (state.page === 'dashboard') html = renderDashboard(prof, sub)
    else if (state.page === 'metrics') html = renderMetrics(prof, sub)
    else if (state.page === 'timeline') html = renderTimeline(prof, sub)
    else if (state.page === 'treatment') html = renderTreatment(prof, sub)
    else if (state.page === 'care') html = renderCare(prof, sub)
    else if (state.page === 'trials') html = renderTrials(prof, sub)
    else if (state.page === 'records') html = renderRecords(prof, sub)
    else if (state.page === 'visits') html = renderVisits(prof, sub)
    else if (state.page === 'settings') html = renderSettings(prof, sub)
    main.innerHTML = html
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog')
    var t = $('#dialog-title')
    var b = $('#dialog-body')
    if (!dlg || !t || !b) return
    t.textContent = title
    b.innerHTML = bodyHtml
    dlg._onSubmit = onSubmit
    if (typeof dlg.showModal === 'function') dlg.showModal()
    else dlg.setAttribute('open', '')
  }

  function closeDialog() {
    var dlg = $('#dialog')
    if (!dlg) return
    if (typeof dlg.close === 'function') dlg.close()
    else dlg.removeAttribute('open')
  }

  function postRecord(kind, payload, isPrivate) {
    var prof = curProfile()
    if (!global.MLD_LIVE_API) return Promise.resolve({ ok: true, local: true })
    return fetch(apiUrl('/api/records'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload, private: Boolean(isPrivate) })
    }).then(function (r) {
      return r.json().then(function (body) {
        if (!r.ok) throw new Error(body.error || body.detail || ('HTTP ' + r.status))
        return body
      })
    })
  }

  function openAddTreatmentDialog() {
    var today = data().TODAY || '2026-11-25'
    openDialog('登记 MLD 治疗或随访方案',
      '<label>方案类别<select name="courseKind">' +
        '<option value="hsc_gene_therapy">自体 HSC 基因治疗（Atidarsagene autotemcel）</option>' +
        '<option value="allo_hsct">异基因造血干细胞移植（Allo-HSCT）</option>' +
        '<option value="intrathecal_ert">鞘内酶替代临床研究（rhASA）</option>' +
        '<option value="spasticity_med">解痉与神经支持用药（如巴氯芬）</option>' +
        '<option value="gallbladder_care">胆囊息肉随访或外科干预</option>' +
        '<option value="rehab_program">物理/吞咽康复与矫形器方案</option>' +
      '</select></label>' +
      '<label>方案名称（显示在一图秀泳道）<input name="title" required placeholder="如 自体 HSC 基因治疗回输 / 巴氯芬解痉"></label>' +
      '<label>开始日期<input name="startDate" type="date" required value="' + esc(today) + '"></label>' +
      '<label>结束日期（进行中留空）<input name="endDate" type="date"></label>' +
      '<label>完整方案原话<textarea name="regimenText" rows="3" placeholder="照录出院小结或门诊医嘱原话"></textarea></label>' +
      '<label>实施机构<input name="org" placeholder="医院与科室"></label>',
      function (fd) {
        var payload = {
          courseKind: fd.get('courseKind'),
          title: String(fd.get('title') || '').trim(),
          startDate: fd.get('startDate'),
          endDate: fd.get('endDate') || null,
          regimenText: String(fd.get('regimenText') || '').trim(),
          org: String(fd.get('org') || '').trim(),
          statusText: fd.get('endDate') ? '已完成' : '进行中'
        }
        if (!payload.title || !payload.startDate) { toast('请填写名称与开始日期'); return }
        postRecord('treatment', payload, false).then(function () {
          var prof = curProfile()
          prof.treatments = prof.treatments || []
          prof.treatments.push(payload)
          closeDialog()
          render()
          toast('治疗历程已保存并同步一图秀泳道')
        }).catch(function (e) { toast('保存失败：' + e.message) })
      })
  }

  function openNewProfileDialog() {
    openDialog('新建个人 MLD 随访档案',
      '<label>档案昵称<input name="name" required maxlength="40" placeholder="如 小安（个人档案）"></label>' +
      '<label>年龄（岁，可选）<input name="ageYears" type="number" min="0" max="120" placeholder="如 5"></label>' +
      '<label>档案备注（如分型/基因型原话）<input name="meta" placeholder="如 ARSA 变异 · 随访档案"></label>',
      function (fd) {
        var name = String(fd.get('name') || '').trim()
        var meta = String(fd.get('meta') || '').trim()
        var ageRaw = fd.get('ageYears')
        var ageYears = ageRaw ? Number(ageRaw) : null
        if (!name) { toast('请填写档案昵称'); return }
        var done = function (key) {
          var list = profiles()
          var created = {
            id: key, name: name, ageYears: ageYears, tag: meta || '个人随访档案',
            headline: '新建个人本机随访档案，可开始录入 ARSA 酶活性、尿硫苷脂、MRI Loes 评分与治疗历程。',
            isDemo: false, labs: [], treatments: [], mriLoesAssessments: [],
            motorSpasticityLogs: [], nerveGallbladderLogs: [], engraftmentSafetyLogs: [],
            rehabNutritionLogs: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          list.push(created)
          state.profileId = key
          closeDialog()
          render()
          toast('已新建档案：' + name)
        }
        if (global.MLD_LIVE_API) {
          fetch(apiUrl('/api/subjects'), {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: name, meta: meta, ageYears: ageYears })
          }).then(function (r) { return r.json() }).then(function (res) {
            if (res && res.profileKey) done(res.profileKey)
            else toast('新建档案失败')
          }).catch(function (e) { toast('新建档案失败：' + e.message) })
        } else {
          done('local-' + Date.now().toString(36))
        }
      })
  }

  function openAddLabDialog() {
    var today = data().TODAY || '2026-11-25'
    var opts = metricDefs().map(function (d) {
      return '<option value="' + esc(d.key) + '">' + esc(d.title) + '（' + esc(d.unit) + '）</option>'
    }).join('')
    openDialog('录入化验 / 影像 / 评估指标',
      '<label>指标项目<select name="metricKey">' + opts + '</select></label>' +
      '<label>日期<input name="date" type="date" required value="' + esc(today) + '"></label>' +
      '<label>测量数值<input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
      '<label>机构<input name="org" placeholder="检验科 / 影像科 / 本人自录"></label>' +
      '<label>备注<input name="note" placeholder="可选备注"></label>',
      function (fd) {
        var mKey = fd.get('metricKey')
        var def = metricByKey(mKey) || { unit: '' }
        var val = Number(fd.get('value'))
        var dt = fd.get('date')
        if (!dt || !isFinite(val)) { toast('请填写有效日期与数值'); return }
        var payload = {
          metricKey: mKey, date: dt, value: val, unit: def.unit,
          org: String(fd.get('org') || '').trim() || '本人自录',
          note: String(fd.get('note') || '').trim()
        }
        postRecord('lab', payload, false).then(function () {
          var prof = curProfile()
          prof.labs = prof.labs || []
          prof.labs.push(payload)
          closeDialog()
          render()
          toast('指标记录已保存')
        }).catch(function (e) { toast('保存失败：' + e.message) })
      })
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var t = ev.target
      var navBtn = t.closest('[data-page]')
      if (navBtn) {
        state.page = navBtn.getAttribute('data-page')
        var sb = $('#sidebar')
        if (sb) sb.classList.remove('open')
        render()
        return
      }
      var subBtn = t.closest('[data-sub]')
      if (subBtn) {
        state.sub[state.page] = subBtn.getAttribute('data-sub')
        render()
        return
      }
      var goBtn = t.closest('[data-action="go-page"]')
      if (goBtn) {
        state.page = goBtn.getAttribute('data-to')
        render()
        return
      }
      var flipEl = t.closest('[data-flip]')
      if (flipEl) {
        var fk = flipEl.getAttribute('data-flip')
        state.flipped[fk] = !state.flipped[fk]
        render()
        return
      }
      var dotEl = t.closest('[data-pin-metric]')
      if (dotEl) {
        var pk = dotEl.getAttribute('data-pin-metric')
        var pi = Number(dotEl.getAttribute('data-pin-idx'))
        var def = metricByKey(pk)
        var rows = labsFor(curProfile(), pk, state.range)
        if (def && rows[pi]) {
          state.pinnedPoint = { title: def.title, date: rows[pi].date, value: rows[pi].value, unit: def.unit, org: rows[pi].org }
          render()
        }
        return
      }
      var openBtn = t.closest('[data-open]')
      if (openBtn && pv) {
        pv.open(openBtn.getAttribute('data-open'))
        return
      }
      var repBtn = t.closest('[data-open-report-idx]')
      if (repBtn && pv) {
        var idx = Number(repBtn.getAttribute('data-open-report-idx'))
        state._pvReport = filterPublicRecords(curProfile().reports)[idx] || null
        pv.open('report')
        return
      }
      var favBtn = t.closest('[data-toggle-trial]')
      if (favBtn) {
        var nct = favBtn.getAttribute('data-toggle-trial')
        var prof = curProfile()
        prof.savedTrials = prof.savedTrials || []
        var pos = prof.savedTrials.indexOf(nct)
        if (pos >= 0) prof.savedTrials.splice(pos, 1)
        else prof.savedTrials.push(nct)
        render()
        toast(pos >= 0 ? '已取消收藏 ' + nct : '已收藏 ' + nct)
        return
      }
      var actBtn = t.closest('[data-action]')
      if (!actBtn) return
      var act = actBtn.getAttribute('data-action')
      if (act === 'create-subject') openNewProfileDialog()
      else if (act === 'add-lab') openAddLabDialog()
      else if (act === 'add-treatment') openAddTreatmentDialog()
      else if (act === 'add-mri') {
        openDialog('登记头颅 MRI 与 Loes 评分',
          '<label>检查日期<input name="assessedOn" type="date" required value="' + esc(data().TODAY || '2026-11-25') + '"></label>' +
          '<label>Loes 评分（0–34）<input name="loesScoreVal" type="number" min="0" max="34" required></label>' +
          '<label>同期 GMFC-MLD 分级（0–6）<input name="gmfcAtScan" type="number" min="0" max="6"></label>' +
          '<label>影像报告原话<textarea name="mriNoteVerbatim" rows="3" required></textarea></label>',
          function (fd) {
            var payload = {
              assessedOn: fd.get('assessedOn'), timepointLabel: 'followup',
              loesScoreVal: Number(fd.get('loesScoreVal')),
              gmfcAtScan: fd.get('gmfcAtScan') ? Number(fd.get('gmfcAtScan')) : null,
              mriNoteVerbatim: String(fd.get('mriNoteVerbatim') || '').trim()
            }
            postRecord('mri_loes', payload, false).then(function () {
              curProfile().mriLoesAssessments.push(payload)
              closeDialog(); render(); toast('MRI Loes 评估已保存')
            }).catch(function (e) { toast('保存失败：' + e.message) })
          })
      } else if (act === 'add-motor') {
        openDialog('登记运动与痉挛吞咽日志',
          '<label>日期<input name="loggedOn" type="date" required value="' + esc(data().TODAY || '2026-11-25') + '"></label>' +
          '<label>痉挛吞咽自评（0–4）<input name="symptomLevel" type="number" min="0" max="4" value="1"></label>' +
          '<label>GMFC-MLD 参考级（0–6）<input name="gmfcLevelVal" type="number" min="0" max="6" value="1"></label>' +
          '<label>肌张力与步态记录<input name="spasticityDetail" placeholder="步态/痉挛/矫形器情况"></label>' +
          '<label>吞咽与防误吸记录<input name="swallowAspiration" placeholder="饮水呛咳/稠化剂使用"></label>',
          function (fd) {
            var payload = {
              loggedOn: fd.get('loggedOn'), symptomLevel: Number(fd.get('symptomLevel')),
              gmfcLevelVal: Number(fd.get('gmfcLevelVal')),
              spasticityDetail: String(fd.get('spasticityDetail') || '').trim(),
              swallowAspiration: String(fd.get('swallowAspiration') || '').trim()
            }
            postRecord('motor_spasticity', payload, false).then(function () {
              curProfile().motorSpasticityLogs.unshift(payload)
              closeDialog(); render(); toast('运动与痉挛日志已保存')
            }).catch(function (e) { toast('保存失败：' + e.message) })
          })
      } else if (act === 'add-nerve-gb') {
        openDialog('登记周围神经传导与胆囊超声',
          '<label>检查日期<input name="assessedOn" type="date" required value="' + esc(data().TODAY || '2026-11-25') + '"></label>' +
          '<label>正中神经 MCV（m/s）<input name="medianMcvMs" type="number" step="0.1"></label>' +
          '<label>胆囊壁厚/息肉最大径（mm）<input name="gbWallPolypMm" type="number" step="0.1"></label>' +
          '<label>胆囊超声原话<textarea name="gbUltrasoundText" rows="2"></textarea></label>',
          function (fd) {
            var payload = {
              assessedOn: fd.get('assessedOn'),
              medianMcvMs: fd.get('medianMcvMs') ? Number(fd.get('medianMcvMs')) : null,
              gbWallPolypMm: fd.get('gbWallPolypMm') ? Number(fd.get('gbWallPolypMm')) : null,
              gbUltrasoundText: String(fd.get('gbUltrasoundText') || '').trim()
            }
            postRecord('nerve_gallbladder', payload, false).then(function () {
              curProfile().nerveGallbladderLogs.unshift(payload)
              closeDialog(); render(); toast('神经与胆囊监测已保存')
            }).catch(function (e) { toast('保存失败：' + e.message) })
          })
      } else if (act === 'add-engraftment') {
        openDialog('登记嵌合率 / VCN 随访',
          '<label>检查日期<input name="assessedOn" type="date" required value="' + esc(data().TODAY || '2026-11-25') + '"></label>' +
          '<label>供者嵌合率/修饰比例（%）<input name="chimerismPct" type="number" step="0.1" required></label>' +
          '<label>载体拷贝数 VCN（可选）<input name="vcnPerGenome" type="number" step="0.01"></label>' +
          '<label>同期 ARSA 活性（nmol/h/mg）<input name="arsaActivityVal" type="number" step="0.1"></label>' +
          '<label>医生备注原话<input name="clinicalNote"></label>',
          function (fd) {
            var payload = {
              assessedOn: fd.get('assessedOn'), chimerismPct: Number(fd.get('chimerismPct')),
              vcnPerGenome: fd.get('vcnPerGenome') ? Number(fd.get('vcnPerGenome')) : null,
              arsaActivityVal: fd.get('arsaActivityVal') ? Number(fd.get('arsaActivityVal')) : null,
              clinicalNote: String(fd.get('clinicalNote') || '').trim()
            }
            postRecord('engraftment_safety', payload, false).then(function () {
              curProfile().engraftmentSafetyLogs.unshift(payload)
              closeDialog(); render(); toast('嵌合安全随访已保存')
            }).catch(function (e) { toast('保存失败：' + e.message) })
          })
      } else if (act === 'add-rehab') {
        openDialog('登记康复与营养照护',
          '<label>日期<input name="loggedOn" type="date" required value="' + esc(data().TODAY || '2026-11-25') + '"></label>' +
          '<label>物理牵伸与矫形器<input name="ptOtNote"></label>' +
          '<label>吞咽与营养体重<input name="nutritionWeightNote"></label>',
          function (fd) {
            var payload = {
              loggedOn: fd.get('loggedOn'),
              ptOtNote: String(fd.get('ptOtNote') || '').trim(),
              nutritionWeightNote: String(fd.get('nutritionWeightNote') || '').trim()
            }
            postRecord('rehab_nutrition', payload, false).then(function () {
              curProfile().rehabNutritionLogs.unshift(payload)
              closeDialog(); render(); toast('康复照护记录已保存')
            }).catch(function (e) { toast('保存失败：' + e.message) })
          })
      } else if (act === 'add-feeling') {
        openDialog('写一条私密感受（is_private=1）',
          '<label>主题<input name="topic" placeholder="如 复查前的心情"></label>' +
          '<label>内容（仅本机私密区可见）<textarea name="body" rows="4" required></textarea></label>',
          function (fd) {
            var payload = { notedOn: data().TODAY || '2026-11-25', topic: String(fd.get('topic') || '').trim(), body: String(fd.get('body') || '').trim(), author: '家长/本人' }
            if (!payload.body) { toast('请填写内容'); return }
            postRecord('feelings', payload, true).then(function () {
              curProfile().feelings.unshift(Object.assign({ private: true }, payload))
              closeDialog(); render(); toast('私密记录已保存（已隔离）')
            }).catch(function (e) { toast('保存失败：' + e.message) })
          })
      } else if (act === 'add-prep') {
        openDialog('添加复诊问题',
          '<label>想问医生的问题<textarea name="content" rows="3" required></textarea></label>' +
          '<label>关联指标或来源<input name="sourceRef" placeholder="如 MRI Loes / 胆囊息肉"></label>',
          function (fd) {
            var payload = { content: String(fd.get('content') || '').trim(), sourceRef: String(fd.get('sourceRef') || '').trim(), addedOn: data().TODAY || '2026-11-25' }
            if (!payload.content) { toast('请填写问题'); return }
            postRecord('visit_prep', payload, false).then(function () {
              curProfile().visitPrep.push(payload)
              closeDialog(); render(); toast('复诊问题已保存')
            }).catch(function (e) { toast('保存失败：' + e.message) })
          })
      } else if (act === 'add-hospital') {
        openDialog('添加就诊医院',
          '<label>医院名称<input name="name" required></label>' +
          '<label>科室<input name="dept" placeholder="如 小儿神经内科 / 血液移植科"></label>' +
          '<label>诊室或备注<input name="contact"></label>',
          function (fd) {
            var payload = { profileKey: curProfile().id, name: String(fd.get('name') || '').trim(), dept: String(fd.get('dept') || '').trim(), contact: String(fd.get('contact') || '').trim() }
            if (!payload.name) { toast('请填写医院名称'); return }
            var done = function () { curProfile().hospitals.push(payload); closeDialog(); render(); toast('医院信息已保存') }
            if (global.MLD_LIVE_API) {
              fetch(apiUrl('/api/hospitals'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
                .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); done() })
                .catch(function (e) { toast('保存失败：' + e.message) })
            } else done()
          })
      } else if (act === 'draft-visit') {
        var prof = curProfile()
        var preps = filterPublicRecords(prof.visitPrep).map(function (v, i) { return (i + 1) + '. ' + v.content }).join('\n')
        var draft = '【小髓宝 MldPal · 复诊公开摘要（已过滤私密记录）】\n档案：' + prof.name + '（' + (prof.tag || '') + '）\n摘要：' + (prof.headline || '') + '\n待问清单：\n' + (preps || '暂无') + '\n请帮我把以上公开记录整理成 3 分钟门诊沟通用语，不要做诊断或推荐用药。'
        sendDraftToAgent(draft)
      } else if (act === 'save-data-dir') {
        var inp = $('#data-dir-input')
        var dir = inp ? String(inp.value || '').trim() : ''
        if (isForbiddenDir(dir)) {
          state.dirMsg = '拒绝该目录：主目录本身 / 桌面 / 下载根目录 / tmp 不能作为资料目录。'
          render(); return
        }
        if (global.MLD_LIVE_API) {
          fetch(apiUrl('/api/root'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ dir: dir }) })
            .then(function (r) { return r.json().then(function (b) { if (!r.ok) throw new Error(b.error || '切换失败'); return b }) })
            .then(function (b) { state.dataDir = b.dir; state.dirMsg = '已切换到：' + b.dir; render() })
            .catch(function (e) { state.dirMsg = e.message; render() })
        } else {
          state.dataDir = dir; state.dirMsg = '原型校验通过（宿主态将写入 SQLite 设置）'; render()
        }
      } else if (act === 'save-mineru-token') {
        var ti = $('#mineru-token-input')
        var tk = ti ? String(ti.value || '').trim() : ''
        if (!tk) { toast('请输入 Token'); return }
        if (global.MLD_LIVE_API) {
          fetch(apiUrl('/api/mineru/token'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: tk }) })
            .then(function (r) { return r.json() })
            .then(function (res) {
              if (res.ok) { state.mineruConfigured = true; state.mineruMasked = res.masked; toast('Token 已保存（0600 掩码显示）'); render() }
              else toast(res.error || '保存失败')
            }).catch(function (e) { toast('保存失败：' + e.message) })
        } else {
          state.mineruConfigured = true; state.mineruMasked = '****' + tk.slice(-4); toast('原型已保存掩码'); render()
        }
      }
    })

    document.addEventListener('change', function (ev) {
      if (ev.target.id === 'profile-select') {
        state.profileId = ev.target.value
        state.pinnedPoint = null
        render()
      } else if (ev.target.id === 'chart-range') {
        state.range = ev.target.value
        render()
      } else if (ev.target.id === 'toggle-episodes') {
        state.showEpisodes = ev.target.checked
        render()
      } else if (ev.target.hasAttribute('data-pick-metric')) {
        var k = ev.target.getAttribute('data-pick-metric')
        if (ev.target.checked) {
          if (state.sel.length >= 4) {
            ev.target.checked = false
            toast('一图秀最多同屏对比 4 项指标')
            return
          }
          if (state.sel.indexOf(k) < 0) state.sel.push(k)
        } else {
          state.sel = state.sel.filter(function (x) { return x !== k })
        }
        render()
      } else if (ev.target.id === 'trial-type') {
        state.trialType = ev.target.value
        render()
      } else if (ev.target.id === 'trial-region') {
        state.trialRegion = ev.target.value
        render()
      } else if (ev.target.id === 'trial-subtype') {
        state.trialSubtype = ev.target.value
        render()
      }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') {
        state.trialKw = ev.target.value
        render()
      }
    })

    var dlgForm = $('#dialog-form')
    if (dlgForm) {
      dlgForm.addEventListener('submit', function (ev) {
        ev.preventDefault()
        var dlg = $('#dialog')
        if (dlg && typeof dlg._onSubmit === 'function') dlg._onSubmit(new FormData(dlgForm))
      })
    }
    var dlgClose = $('#dialog-close')
    var dlgCancel = $('#dialog-cancel')
    if (dlgClose) dlgClose.addEventListener('click', closeDialog)
    if (dlgCancel) dlgCancel.addEventListener('click', closeDialog)

    var btnTheme = $('#btn-theme')
    if (btnTheme) btnTheme.addEventListener('click', function () {
      state.theme = state.theme === 'healing-paper' ? 'clinical-sage' : 'healing-paper'
      document.documentElement.setAttribute('data-theme', state.theme)
    })
    var btnFont = $('#btn-font')
    if (btnFont) btnFont.addEventListener('click', function () {
      state.largeFont = !state.largeFont
      document.documentElement.style.setProperty('--font', state.largeFont ? '17px' : '15px')
    })
    var btnMenu = $('#btn-menu')
    if (btnMenu) btnMenu.addEventListener('click', function () {
      var sb = $('#sidebar')
      if (sb) sb.classList.toggle('open')
    })
    var btnPrimer = $('#btn-primer')
    if (btnPrimer) btnPrimer.addEventListener('click', function () {
      if (global.DiseasePrimer && typeof global.DiseasePrimer.open === 'function') global.DiseasePrimer.open()
    })
    var agToggle = $('#agent-toggle')
    var agClose = $('#btn-agent-close')
    if (agToggle) agToggle.addEventListener('click', function () {
      var p = $('#agent-pane')
      if (p) p.classList.toggle('collapsed')
    })
    if (agClose) agClose.addEventListener('click', function () {
      var p = $('#agent-pane')
      if (p) p.classList.add('collapsed')
    })
  }

  var pv = null
  function initPageView() {
    if (typeof global.createPageView !== 'function') return
    pv = global.createPageView({ crumbRoot: '看板' })
    pv.define({
      key: 'report',
      title: '病理报告',
      render: function (el) {
        var rep = state._pvReport || filterPublicRecords(curProfile().reports)[0] || {}
        el.innerHTML = '<div class="card"><h2>' + esc(rep.title || 'ARSA 基因与头颅 MRI Loes 报告') + '</h2>' +
          '<p class="muted">报告日期：' + esc(rep.reportedOn || '—') + ' · 来源状态：' + esc(rep.sourceState || '原件已登记') + '</p>' +
          '<div class="quote-box"><strong>关键摘录：</strong>' + esc(rep.keyFinding || '暂无摘录') + '</div>' +
          '<p style="margin-top:12px"><button type="button" class="pv-btn" data-pv-raw="1">查看报告原文 →</button></p></div>'
        var rawBtn = el.querySelector('[data-pv-raw]')
        if (rawBtn) rawBtn.addEventListener('click', function () { pv.open('report_raw') })
      }
    })
    pv.define({
      key: 'report_raw',
      title: '报告原文',
      render: function (el) {
        var rep = state._pvReport || filterPublicRecords(curProfile().reports)[0] || {}
        el.innerHTML = '<div class="card"><h2>' + esc(rep.title || '报告原文') + '</h2>' +
          '<pre style="white-space:pre-wrap;line-height:1.7">' + esc(rep.fullText || rep.keyFinding || '暂无原文') + '</pre></div>'
      }
    })
    pv.define({
      key: 'chart',
      title: '多指标病情一图秀',
      render: function (el) {
        el.innerHTML = renderOneChart(curProfile())
      }
    })
    pv.define({
      key: 'labs',
      title: '化验记录',
      render: function (el) {
        el.innerHTML = renderMetrics(curProfile(), 'table')
      }
    })
    pv.openFromHash()
  }

  function boot() {
    var list = profiles()
    if (list.length) state.profileId = list[0].id
    initPageView()
    bindEvents()
    render()
  }

  global.MLD_APP = {
    APP_INFO: APP_INFO,
    PAGES: PAGES,
    ROUTES: ROUTES,
    state: state,
    render: render,
    filterPublicRecords: filterPublicRecords,
    countPrivateRecords: countPrivateRecords
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})(typeof window !== 'undefined' ? window : globalThis)


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.MLD_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.MLD_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    var app = window.MLD_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[mldpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.MLD_APP) {
      window.MLD_APP.state.trialRecords = t.records
      if (t.total) window.MLD_APP.state.trialSnapshotTotal = t.total
      if (window.MLD_APP.state.page === 'trials') window.MLD_APP.render()
    }
  }).catch(function () {})
})()
