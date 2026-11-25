/* 35 号 · 异染性脑白质营养不良（MLD）临床试验粗筛纯函数（小髓宝 MldPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"或"疗效预测"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-25」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /metachromatic\s+leukodystrophy|\bmld\b|arylsulfatase\s*a|\barsa\b|atidarsagene|libmeldy|lenmeldy|otl-200|saposin\s*b|leukodystrophy|异染性脑白质/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var intervs = Array.isArray(facts && facts.interventions) ? facts.interventions.join(' / ') : String((facts && facts.interventions) || '')
    var haystack = title + ' ' + conds + ' ' + intervs
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isMldSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（异染性脑白质营养不良 MLD / ARSA 缺乏）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Metachromatic Leukodystrophy / MLD / Arylsulfatase A / ARSA 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是 MLD 患者治疗试验 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|subject|women|men)s?|健康(人群|志愿者|女性|男性|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/therapeutic|treatment of|metachromatic|leukodystrophy|治疗性/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为 MLD 患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照 MLD 患者治疗/随访类研究；健康人群或预防性疫苗试验不适用已确诊患者'
      })
    }

    /* ② 研究类型偏好（建档确认后参与对照） */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ 临床情景/分型关键词（仅当患者建档确认了情景） */
    if (prefSubtype === 'mld_gene_therapy') {
      var mentionsGt = /gene\s+therapy|lentiviral|atidarsagene|libmeldy|lenmeldy|otl-200|tyf-arsa|cd34|基因治疗/i.test(haystack)
      out.push({
        state: mentionsGt ? '✓' : '?',
        label: '登记词条涉及慢病毒 HSC 基因治疗 / Atidarsagene autotemcel',
        hard: false,
        got: mentionsGt ? '标题/干预含慢病毒或自体 HSC 基因治疗相关词条（具体入排需核方案原文）' : '快照摘要未结构化标注基因治疗干预，标为待确认',
        req: '档案已确认早发青少年型/症状前基因治疗关注情景，实际入排条件以研究方案原文为准'
      })
    } else if (prefSubtype === 'mld_hsct_adult') {
      var mentionsHsct = /stem\s+cell|transplant|hsct|ucbt|bmt|adult|juvenile|allogeneic|移植/i.test(haystack)
      out.push({
        state: mentionsHsct ? '✓' : '?',
        label: '登记词条涉及造血干细胞移植（Allo-HSCT / UCBT）或成人/晚发青少年型随访',
        hard: false,
        got: mentionsHsct ? '标题/干预含造血干细胞移植或成人型相关词条' : '快照摘要未结构化标注移植或成人型要求，标为待确认',
        req: '档案已确认成人型/异基因移植随访关注情景，实际入排条件以方案原文为准'
      })
    } else if (prefSubtype === 'mld_ert_registry') {
      var mentionsErt = /intrathecal|rhasa|shp611|tak-611|registry|natural\s+history|biorepository|酶替代|自然病程/i.test(haystack)
      out.push({
        state: mentionsErt ? '✓' : '?',
        label: '登记词条涉及鞘内酶替代（rhASA）或自然病程/登记队列',
        hard: false,
        got: mentionsErt ? '标题/干预含鞘内酶替代或自然病程登记相关词条' : '快照摘要未结构化标注酶替代或自然病程队列，标为待确认',
        req: '档案已确认鞘内酶替代或自然病程登记关注，实际入排条件以方案原文为准'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-25）',
      req: '实时在招且符合全部入排标准——以 ClinicalTrials.gov 官方登记页与研究中心核实为准'
    })

    return out
  }

  function score(itemList) {
    var list = itemList || []
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      return {
        pct: 0,
        ok: 0,
        m: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: '未满足硬性条件（疾病相关性或受试人群为 MLD 患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-25'
      }
    }
    if (comparable.length < 2) {
      return {
        pct: null,
        ok: comparable.filter(function (i) { return i.state === '✓' }).length,
        m: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-25'
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    return {
      pct: pct,
      ok: ok,
      m: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-25'
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  global.MldTrialMatch = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }
})(typeof window !== 'undefined' ? window : globalThis)
