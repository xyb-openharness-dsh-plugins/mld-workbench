#!/usr/bin/env node
/**
 * fetch-mld-trials-2026.mjs
 * 从 ClinicalTrials.gov API v2 拉取异染性脑白质营养不良
 * （Metachromatic Leukodystrophy / ARSA / Arylsulfatase A / Atidarsagene autotemcel / Libmeldy）
 * 临床试验快照，产出：
 *   - research/mld/trials.jsonl
 *   - research/mld/trials.sqlite
 *   - research/mld/SUMMARY.md
 *   - research/mld/manifest.json
 *   - research/trials-snapshot.json
 *
 * 规则：
 *   - 针对罕见病 MLD（罕见病 #49），优先检索活动状态（RECRUITING / NOT_YET_RECRUITING / ACTIVE_NOT_RECRUITING / ENROLLING_BY_INVITATION / AVAILABLE），
 *     同时纳入已完成的核心基因治疗（OTL-200 / Atidarsagene autotemcel / Libmeldy）、鞘内重组芳基硫酸酯酶 A（rhASA / SHP611 / TAK-611 / HGT-1110）、
 *     造血干细胞移植（HSCT）及自然病程登记研究，以保证罕见病临床试验库完备性。
 *   - 排除健康受试者专收（healthyVolunteers === true 且非 MLD 适应症）及与 MLD/ARSA 无关的异质研究
 *   - 校验：node scripts/check-trial-snapshot.mjs .
 */
import { createHash } from 'node:crypto'
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const OUT_DIR = join(ROOT, 'research', 'mld')
const SNAPSHOT_JSON = join(ROOT, 'research', 'trials-snapshot.json')

const SNAPSHOT_DATE = '2026-11-25'
const SOURCE_ID = 'clinicaltrials_gov'
const API_BASE = 'https://clinicaltrials.gov/api/v2/studies'
const TARGET_STATUSES = [
  'RECRUITING',
  'NOT_YET_RECRUITING',
  'ACTIVE_NOT_RECRUITING',
  'ENROLLING_BY_INVITATION',
  'AVAILABLE',
  'COMPLETED',
]

const QUERIES = [
  { param: 'query.cond', value: 'Metachromatic Leukodystrophy' },
  { param: 'query.cond', value: 'Arylsulfatase A Deficiency' },
  { param: 'query.term', value: 'Atidarsagene autotemcel MLD' },
  { param: 'query.term', value: 'OTL-200 Metachromatic Leukodystrophy' },
  { param: 'query.term', value: 'ARSA Metachromatic Leukodystrophy' },
]

const RELEVANT_RE =
  /\bmetachromatic\s+leukodystrophy\b|\bmld\b|\barylsulfatase\s*a\b|\barsa\b|\batidarsagene\s+autotemcel\b|\blibmeldy\b|\blenmeldy\b|\botl-?200\b|\bgsk2696274\b|\bshp611\b|\btak-?611\b|\bhgt-?1110\b|\brhasa\b|\bsulfatide\b|\bsaposin\s*b\b|\bpsap\b/i

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')

async function fetchQuery({ param, value }) {
  const studies = []
  let pageToken = null
  let totalCount = 0
  let page = 0
  const maxPages = 5

  while (page < maxPages) {
    const params = new URLSearchParams({
      [param]: value,
      'filter.overallStatus': TARGET_STATUSES.join(','),
      pageSize: '100',
      countTotal: 'true',
    })
    if (pageToken) params.set('pageToken', pageToken)

    const url = `${API_BASE}?${params.toString()}`
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'MldPal-Research/0.1' },
    })
    if (!res.ok) {
      throw new Error(`ClinicalTrials.gov API error ${res.status} for query="${value}"`)
    }
    const data = await res.json()
    if (page === 0) totalCount = Number(data.totalCount ?? 0)
    if (Array.isArray(data.studies)) studies.push(...data.studies)
    pageToken = data.nextPageToken || null
    page += 1
    if (!pageToken) break
  }

  return { query: value, totalCount, studies }
}

function detectSubtypes(text) {
  const tags = []
  if (/late-?\s*infantile|limld|infantile/i.test(text)) {
    tags.push('Late-Infantile MLD (晚期婴儿型 LI-MLD)')
  }
  if (/early-?\s*juvenile|ejmld|late-?\s*juvenile|juvenile/i.test(text)) {
    tags.push('Juvenile MLD (青少年型 EJ/LJ-MLD)')
  }
  if (/adult-?\s*onset|adult\s+mld|adult\s+form/i.test(text)) {
    tags.push('Adult MLD (成人型 MLD)')
  }
  if (/pre-?\s*symptomatic|early-?\s*symptomatic|gmfc-?mld/i.test(text)) {
    tags.push('Pre-/Early-Symptomatic Window (症状前/早期干预窗口期)')
  }
  if (/registry|natural\s+history|observational|longitudinal|newborn\s+screening/i.test(text)) {
    tags.push('Natural History / Registry (自然病程与筛查登记)')
  }
  if (!tags.length) {
    tags.push('MLD General (异染性脑白质营养不良全分型)')
  }
  return tags
}

function detectBiomarkers(text) {
  const tags = []
  if (/atidarsagene\s+autotemcel|libmeldy|lenmeldy|otl-?200|gsk2696274|lentiviral|autologous\s+cd34|gene\s+therapy|aav/i.test(text)) {
    tags.push('自体CD34+HSC慢病毒/AAV基因治疗(Atidarsagene autotemcel/OTL-200等)')
  }
  if (/shp611|tak-?611|hgt-?1110|rhasa|recombinant\s+human\s+arylsulfatase|enzyme\s+replacement|intrathecal/i.test(text)) {
    tags.push('鞘内重组芳基硫酸酯酶A酶替代治疗(rhASA/SHP611/TAK-611)')
  }
  if (/hematopoietic\s+stem\s+cell|hsct|bone\s+marrow\s+transplant|cord\s+blood|allogeneic|busulfan/i.test(text)) {
    tags.push('异基因造血干细胞/脐血移植(Allo-HSCT/UCBT)')
  }
  if (/loes\s+score|mri|gmfc-?mld|nerve\s+conduction|mcv|gallbladder/i.test(text)) {
    tags.push('头颅MRI Loes脱髓鞘评分与GMFC-MLD运动分级评估')
  }
  if (/arsa|arylsulfatase\s*a|sulfatide/i.test(text)) {
    tags.push('ARSA酶活性与尿硫苷脂(Sulfatide)生物标志物监测')
  }
  if (!tags.length) {
    tags.push('ARSA酶活性与中枢/周围神经脱髓鞘随访')
  }
  return tags
}

function normalizeStudy(raw, matchedQueries, retrievedAt) {
  const p = raw.protocolSection || {}
  const idMod = p.identificationModule || {}
  const statusMod = p.statusModule || {}
  const sponsorMod = p.sponsorCollaboratorsModule || {}
  const designMod = p.designModule || {}
  const condMod = p.conditionsModule || {}
  const armsMod = p.armsInterventionsModule || {}
  const eligMod = p.eligibilityModule || {}
  const locMod = p.contactsLocationsModule || {}

  const nctId = idMod.nctId
  if (!nctId) return null

  const title = idMod.briefTitle || idMod.officialTitle || nctId
  const officialTitle = idMod.officialTitle || title
  const conditions = Array.isArray(condMod.conditions) ? condMod.conditions : []
  const interventions = Array.isArray(armsMod.interventions)
    ? armsMod.interventions.map((i) => ({
        type: i.type || '',
        name: i.name || '',
      }))
    : []

  const searchBlob = [
    title,
    officialTitle,
    conditions.join(' '),
    interventions.map((i) => i.name).join(' '),
  ].join(' ')
  const eligText = eligMod.eligibilityCriteria || ''
  const fullBlob = `${searchBlob} ${eligText}`

  const isHealthyOnly =
    eligMod.healthyVolunteers === true &&
    !/metachromatic\s+leukodystrophy|arylsulfatase\s*a|leukodystrophy/i.test(conditions.join(' '))
  if (isHealthyOnly) return { excluded: true, reason: 'healthy_volunteers_only', nctId }

  if (!RELEVANT_RE.test(fullBlob)) {
    return { excluded: true, reason: 'not_mld', nctId }
  }

  const locations = Array.isArray(locMod.locations) ? locMod.locations : []
  const countries = [...new Set(locations.map((l) => l.country).filter(Boolean))].sort()
  const chinaSites = locations
    .filter((l) => /china|hong kong|taiwan/i.test(l.country || ''))
    .map((l) => ({
      facility: l.facility || '',
      city: l.city || '',
      state: l.state || '',
      country: l.country || '',
      status: l.status || '',
    }))

  const sponsor = {
    lead: sponsorMod.leadSponsor?.name || 'Unknown',
    leadClass: sponsorMod.leadSponsor?.class || null,
    collaborators: (sponsorMod.collaborators || []).map((c) => c.name).filter(Boolean),
  }

  const registryNumbers = {
    nctId,
    orgStudyId: idMod.orgStudyIdInfo?.id || null,
    secondaryIds: (idMod.secondaryIdInfos || []).map((s) => s.id).filter(Boolean),
  }

  const dates = {
    startDate: statusMod.startDateStruct?.date || null,
    primaryCompletionDate: statusMod.primaryCompletionDateStruct?.date || null,
    completionDate: statusMod.completionDateStruct?.date || null,
    lastUpdatePostDate: statusMod.lastUpdatePostDateStruct?.date || null,
  }

  const phases = Array.isArray(designMod.phases) && designMod.phases.length
    ? designMod.phases
    : ['NA']
  const status = statusMod.overallStatus || 'UNKNOWN'
  const studyType = designMod.studyType || 'UNKNOWN'
  const combinedForTags = `${searchBlob} ${eligText.slice(0, 1200)}`

  return {
    excluded: false,
    record: {
      recordId: nctId,
      mergedSources: [SOURCE_ID],
      sourceId: SOURCE_ID,
      title,
      officialTitle,
      studyType,
      sponsor,
      registryNumbers,
      dates,
      sourceUrl: `https://clinicaltrials.gov/study/${nctId}`,
      retrievedAt,
      statusNote: status,
      snapshotDate: SNAPSHOT_DATE,
      nctId,
      status,
      phases,
      conditions,
      interventions,
      countries,
      hasChinaSite: chinaSites.length > 0,
      chinaSites,
      sex: eligMod.sex || 'ALL',
      minimumAge: eligMod.minimumAge || null,
      maximumAge: eligMod.maximumAge || null,
      healthyVolunteers: Boolean(eligMod.healthyVolunteers),
      eligibilityCriteria: eligText,
      subtypeTags: detectSubtypes(combinedForTags),
      biomarkerTags: detectBiomarkers(combinedForTags),
      matchedQueries: [...matchedQueries].sort(),
    },
  }
}

async function main() {
  const retrievedAt = new Date().toISOString()
  const byNct = new Map()
  const queryMatches = new Map()
  const sourceStatuses = []

  console.log(`Fetching MLD trials from ClinicalTrials.gov API v2 (${SNAPSHOT_DATE})...`)
  for (const q of QUERIES) {
    try {
      const res = await fetchQuery(q)
      console.log(`  [${q.value}] totalCount=${res.totalCount}, fetched=${res.studies.length}`)
      sourceStatuses.push({
        query: q.value,
        source_id: SOURCE_ID,
        state: 'ok',
        total_count: res.totalCount,
        fetched_count: res.studies.length,
        retrieved_at: retrievedAt,
      })
      for (const s of res.studies) {
        const nct = s.protocolSection?.identificationModule?.nctId
        if (!nct) continue
        if (!byNct.has(nct)) byNct.set(nct, s)
        if (!queryMatches.has(nct)) queryMatches.set(nct, new Set())
        queryMatches.get(nct).add(q.value)
      }
    } catch (err) {
      console.error(`  [${q.value}] FAILED: ${err.message}`)
      sourceStatuses.push({
        query: q.value,
        source_id: SOURCE_ID,
        state: 'error',
        total_count: 0,
        fetched_count: 0,
        retrieved_at: retrievedAt,
      })
      throw err
    }
  }

  const records = []
  const excluded = []
  for (const [nct, raw] of byNct.entries()) {
    const norm = normalizeStudy(raw, queryMatches.get(nct), retrievedAt)
    if (!norm) continue
    if (norm.excluded) excluded.push(norm)
    else records.push(norm.record)
  }

  records.sort((a, b) => a.recordId.localeCompare(b.recordId))
  console.log(`Unique raw studies: ${byNct.size}, kept: ${records.length}, excluded: ${excluded.length}`)

  await mkdir(OUT_DIR, { recursive: true })

  // 1. trials.jsonl
  const jsonlPath = join(OUT_DIR, 'trials.jsonl')
  const jsonlContent = records.map((r) => JSON.stringify(r)).join('\n') + '\n'
  await writeFile(jsonlPath, jsonlContent, 'utf8')

  // 2. trials.sqlite
  const dbPath = join(OUT_DIR, 'trials.sqlite')
  await rm(dbPath, { force: true })
  const db = new DatabaseSync(dbPath)
  db.exec(`
    CREATE TABLE trials (
      record_id TEXT PRIMARY KEY,
      merged_sources TEXT NOT NULL,
      source_id TEXT NOT NULL,
      title TEXT NOT NULL,
      study_type TEXT NOT NULL,
      sponsors TEXT NOT NULL,
      registry_numbers TEXT NOT NULL,
      dates TEXT NOT NULL,
      source_url TEXT NOT NULL,
      retrieved_at TEXT NOT NULL,
      status_note TEXT NOT NULL,
      snapshot_date TEXT NOT NULL,
      phases TEXT NOT NULL,
      conditions TEXT NOT NULL,
      interventions TEXT NOT NULL,
      countries TEXT NOT NULL,
      has_china_site INTEGER NOT NULL,
      subtype_tags TEXT NOT NULL,
      biomarker_tags TEXT NOT NULL,
      eligibility_criteria TEXT
    );
    CREATE TABLE source_statuses (
      query TEXT NOT NULL,
      source_id TEXT NOT NULL,
      state TEXT NOT NULL,
      total_count INTEGER NOT NULL,
      fetched_count INTEGER NOT NULL,
      retrieved_at TEXT NOT NULL,
      PRIMARY KEY (query, source_id)
    );
  `)

  const insertTrial = db.prepare(`
    INSERT INTO trials (
      record_id, merged_sources, source_id, title, study_type, sponsors,
      registry_numbers, dates, source_url, retrieved_at, status_note, snapshot_date,
      phases, conditions, interventions, countries, has_china_site,
      subtype_tags, biomarker_tags, eligibility_criteria
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const r of records) {
    insertTrial.run(
      r.recordId,
      JSON.stringify(r.mergedSources),
      r.sourceId,
      r.title,
      r.studyType,
      JSON.stringify(r.sponsor),
      JSON.stringify(r.registryNumbers),
      JSON.stringify(r.dates),
      r.sourceUrl,
      r.retrievedAt,
      r.statusNote,
      r.snapshotDate,
      JSON.stringify(r.phases),
      JSON.stringify(r.conditions),
      JSON.stringify(r.interventions),
      JSON.stringify(r.countries),
      r.hasChinaSite ? 1 : 0,
      JSON.stringify(r.subtypeTags),
      JSON.stringify(r.biomarkerTags),
      r.eligibilityCriteria,
    )
  }

  const insertStatus = db.prepare(`
    INSERT INTO source_statuses (query, source_id, state, total_count, fetched_count, retrieved_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  for (const st of sourceStatuses) {
    insertStatus.run(st.query, st.source_id, st.state, st.total_count, st.fetched_count, st.retrieved_at)
  }
  db.close()

  const countBy = (arr, fn) => {
    const m = {}
    for (const item of arr) {
      const keys = fn(item)
      for (const k of Array.isArray(keys) ? keys : [keys]) {
        m[k] = (m[k] || 0) + 1
      }
    }
    return m
  }
  const byStatus = countBy(records, (r) => r.status)
  const byStudyType = countBy(records, (r) => r.studyType)
  const byPhase = countBy(records, (r) => r.phases)
  const bySubtype = countBy(records, (r) => r.subtypeTags)
  const byBiomarker = countBy(records, (r) => r.biomarkerTags)
  const chinaTrials = records.filter((r) => r.hasChinaSite)

  // 3. SUMMARY.md
  const summaryLines = [
    `# 异染性脑白质营养不良（MLD · Metachromatic Leukodystrophy）临床试验快照汇总`,
    ``,
    `- 快照日期：\`${SNAPSHOT_DATE}\``,
    `- 抓取时间：\`${retrievedAt}\``,
    `- 数据源：ClinicalTrials.gov API v2（状态范围：${TARGET_STATUSES.join(' / ')}）`,
    `- 检索去重前研究数：${byNct.size} 条`,
    `- 过滤排除：${excluded.length} 条（健康受试者专收 / 非 MLD 异质研究）`,
    `- 最终入库有效试验数：**${records.length} 条**（其中含中国/港澳台研究中心 **${chinaTrials.length} 条**）`,
    ``,
    `> 声明：本快照仅反映抓取当日 ClinicalTrials.gov 公开登记信息，属于「未核实」静态快照，不构成入组资格判定；具体入排与招募状态以官方登记页及研究医生确认为准。`,
    ``,
    `## 1. 检索式与召回统计`,
    ``,
    `| 检索式 | 状态过滤 | API 返回总数 | 实际抓取条数 | 状态 |`,
    `|---|---|---:|---:|---|`,
    ...sourceStatuses.map(
      (s) => `| \`${s.query}\` | MLD 登记状态 | ${s.total_count} | ${s.fetched_count} | ${s.state} |`,
    ),
    ``,
    `## 2. 招募状态分布`,
    ``,
    `| 状态 | 条数 |`,
    `|---|---:|`,
    ...Object.entries(byStatus)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `## 3. 研究类型与临床分期分布`,
    ``,
    `| 研究类型 | 条数 |`,
    `|---|---:|`,
    ...Object.entries(byStudyType)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `| 分期（Phase） | 条数（一项试验可跨多期） |`,
    `|---|---:|`,
    ...Object.entries(byPhase)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `## 4. 临床分型与常见治疗/评估标签（关键词粗标，仅作检索辅助）`,
    ``,
    `| 临床分型/人群标签 | 覆盖条数 |`,
    `|---|---:|`,
    ...Object.entries(bySubtype)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `| 治疗机制/生物标志物标签 | 覆盖条数 |`,
    `|---|---:|`,
    ...Object.entries(byBiomarker)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `## 5. 含中国/港澳台研究中心试验（${chinaTrials.length} 条）`,
    ``,
    ...(chinaTrials.length
      ? [
          `| NCT 编号 | 状态 | 分期 | 标题 | 中国站点 |`,
          `|---|---|---|---|---|`,
          ...chinaTrials.slice(0, 30).map((t) => {
            const sites = t.chinaSites
              .map((s) => [s.city, s.facility].filter(Boolean).join(' '))
              .slice(0, 3)
              .join('；')
            return `| [${t.nctId}](${t.sourceUrl}) | ${t.status} | ${t.phases.join('/')} | ${t.title.replace(/\|/g, '/')} | ${sites || 'China'} |`
          }),
        ]
      : ['本次快照中暂未检索到中国大陆/港澳台登记研究中心。']),
    ``,
  ]
  const summaryPath = join(OUT_DIR, 'SUMMARY.md')
  await writeFile(summaryPath, summaryLines.join('\n'), 'utf8')

  // 4. manifest.json
  const filesMeta = {}
  for (const fname of ['trials.jsonl', 'trials.sqlite', 'SUMMARY.md']) {
    const buf = await readFile(join(OUT_DIR, fname))
    filesMeta[fname] = { sha256: sha256(buf), bytes: buf.length }
  }
  const manifest = {
    schemaVersion: 1,
    disease: 'Metachromatic Leukodystrophy (MLD / Arylsulfatase A Deficiency)',
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt,
    source: SOURCE_ID,
    activeStatuses: TARGET_STATUSES,
    queries: QUERIES.map((q) => q.value),
    rawUniqueCount: byNct.size,
    excludedCount: excluded.length,
    recordCount: records.length,
    dbCount: records.length,
    sourceStatusRows: sourceStatuses.length,
    chinaSiteCount: chinaTrials.length,
    files: filesMeta,
  }
  await writeFile(join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8')

  // 5. research/trials-snapshot.json
  const snapshotBundle = {
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt,
    source: 'ClinicalTrials.gov API v2',
    disease: '异染性脑白质营养不良（MLD · Metachromatic Leukodystrophy）',
    disclaimer:
      '本快照为离线静态公开登记数据（未核实），不构成入组资格判定；一切以官方登记页与主治医生核实为准。',
    queries: QUERIES.map((q) => q.value),
    activeStatuses: TARGET_STATUSES,
    rawUniqueCount: byNct.size,
    excludedCount: excluded.length,
    count: records.length,
    stats: {
      byStatus,
      byStudyType,
      byPhase,
      bySubtype,
      byBiomarker,
      chinaSiteCount: chinaTrials.length,
    },
    trials: records,
  }
  await writeFile(SNAPSHOT_JSON, JSON.stringify(snapshotBundle, null, 2) + '\n', 'utf8')

  console.log(`Done! Generated research/mld/{manifest.json,trials.jsonl,trials.sqlite,SUMMARY.md} and research/trials-snapshot.json`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
