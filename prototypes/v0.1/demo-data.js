/* 小髓宝 MldPal · 异染性脑白质营养不良（MLD · 罕见病 #49）模拟数据
 * 重要声明：全部为虚构合成模拟示例（0 患者访谈 · 0 临床审核），用于展示 4 组 8 项指标、
 * 自体 HSC 基因治疗（Atidarsagene autotemcel）与异基因 HSCT 随访、胆囊息肉监测及 33 条真实临床试验快照。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-25'

  var METRIC_GROUPS = [
    { key: 'enzyme_metabolite', title: '酶活性与底物代谢', desc: '白细胞 ARSA 酶活性与尿硫苷脂排泄比值' },
    { key: 'brain_motor', title: '脑白质影像与运动功能', desc: '头颅 MRI Loes 评分与 GMFC-MLD 粗大运动分级' },
    { key: 'nerve_gallbladder', title: '周围神经与胆囊监测', desc: '正中神经运动传导速度 MCV 与胆囊壁/息肉超声径' },
    { key: 'therapy_symptom', title: '基因/移植嵌合与日常照护', desc: '供者嵌合率/修饰比例与肌张力痉挛吞咽自评（离散节点）' }
  ]

  var METRIC_DEFS = [
    {
      key: 'ARSA_ENZYME_ACTIVITY',
      title: '白细胞 ARSA 酶活性',
      shortTitle: 'ARSA 酶活性',
      category: 'enzyme_metabolite',
      unit: 'nmol/h/mg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#1e566e',
      ctcaeTerm: null,
      refNote: '参考窗约 45–160 nmol/h/mg（因实验室底物法不同需同机构纵向对照）。',
      note: '外周血白细胞芳基硫酸酯酶 A 活性；同实验室同底物方法可比，基因治疗或移植后用于随访酶学重建。'
    },
    {
      key: 'URINE_SULFATIDE_RATIO',
      title: '尿硫苷脂 / 肌酐比值',
      shortTitle: '尿硫苷脂比值',
      category: 'enzyme_metabolite',
      unit: 'μmol/mmol Cr',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2a7b8c',
      ctcaeTerm: null,
      refNote: '参考上限 <0.50 μmol/mmol Cr；确诊排除伪缺陷与随访底物清除的核心生化指标。',
      note: 'LC-MS/MS 尿硫苷脂定量排泄；确诊与排除伪缺陷等位基因的关键底物指标，随访观察蓄积下降趋势。'
    },
    {
      key: 'MRI_LOES_SCORE',
      title: '头颅 MRI Loes 评分',
      shortTitle: 'MRI Loes 评分',
      category: 'brain_motor',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#143c4d',
      ctcaeTerm: null,
      refNote: '量程 0–34 分；仅原话照录影像科评分，用于纵向观察白质脱髓鞘是否趋于稳定。',
      note: '0–34 分脑白质脱髓鞘影像评分；仅照录神经影像科报告原话数值，评估白质病变是否趋稳。'
    },
    {
      key: 'GMFC_MLD_LEVEL',
      title: 'GMFC-MLD 粗大运动分级',
      shortTitle: 'GMFC-MLD 分级',
      category: 'brain_motor',
      unit: '级',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b45309',
      ctcaeTerm: null,
      refNote: '量程 0–6 级（0 级同龄正常行走，1 级独立行走平衡受限，6 级完全丧失头控）。',
      note: '0 级为同龄正常行走，1 级为独立行走但平衡/跑步受限，6 级为完全丧失头部与躯干控制；仅照录门诊评估原话。'
    },
    {
      key: 'MEDIAN_MCV_MS',
      title: '正中神经传导速度 MCV',
      shortTitle: '正中神经 MCV',
      category: 'nerve_gallbladder',
      unit: 'm/s',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#0f766e',
      ctcaeTerm: '周围运动神经病变',
      refNote: '儿童/成人正常下限约 45–48 m/s；反映周围神经髓鞘传导功能随访趋势。',
      note: '肌电图正中神经运动传导速度；反映周围神经髓鞘受累与随访稳定性。'
    },
    {
      key: 'GB_WALL_POLYP_MM',
      title: '胆囊壁厚 / 息肉最大径',
      shortTitle: '胆囊壁/息肉径',
      category: 'nerve_gallbladder',
      unit: 'mm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9a3412',
      ctcaeTerm: '胆囊壁增厚 / 胆囊息肉',
      refNote: '正常壁厚 ≤3.0 mm；MLD 易伴胆囊乳头状息肉，增大或右上腹痛需肝胆外科随访。',
      note: '硫苷脂易在胆囊上皮沉积引起乳头状瘤/息肉或壁厚；定期腹部超声随访，增大或伴右上腹痛需肝胆外科评估。'
    },
    {
      key: 'DONOR_CHIMERISM_VCN',
      title: '供者嵌合率 / 修饰细胞比例',
      shortTitle: '嵌合率 / 修饰比',
      category: 'therapy_symptom',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3b6998',
      ctcaeTerm: null,
      refNote: '异基因 HSCT 随访 STR 供者嵌合率（%），自体基因治疗随访修饰比例（%）及 VCN。',
      note: '异基因 HSCT 随访 STR 供者嵌合率（%），自体 HSC 基因治疗随访外周血基因修饰单核/髓系细胞比例（%）并备注 VCN。'
    },
    {
      key: 'SPASTICITY_DYSPHAGIA_GRADE',
      title: '肌张力痉挛与吞咽困扰自评',
      shortTitle: '痉挛吞咽自评',
      category: 'therapy_symptom',
      unit: '级',
      decimals: 0,
      chartMode: 'discrete_node',
      changeMode: 'abs',
      color: '#7c3aed',
      ctcaeTerm: '肌痉挛 / 吞咽困难',
      refNote: '0 无困扰 · 1 轻度紧绷 · 2 中度需稠化/辅助 · 3 明显疼痛或频呛 · 4 需急诊；离散节点不连线。',
      note: '0 无困扰 · 1 轻度紧绷偶呛咳 · 2 中度痉挛需稠化/辅助 · 3 明显痉挛疼痛或频呛 · 4 需急诊评估；离散节点不连线。'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-25',
    source: 'ClinicalTrials.gov API v2',
    total: 33,
    chinaCount: 2,
    note: '登记状态一律「未核实」，是否可入组以官方登记页与主诊医生现场核实为准。'
  }

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT07046338',
      nctId: 'NCT07046338',
      title: 'Lentiviral Hematopoietic Stem Cell Gene Therapy for MLD',
      fullTitle: 'Lentiviral Hematopoietic Stem Cell Gene Therapy for MLD',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'NOT_YET_RECRUITING',
      phases: [],
      conditions: ['Metachromatic Leukodystrophy (MLD)'],
      interventions: ['Lentiviral TYF-ARSA correction of patient autologous HSCs'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isMldSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT07046338',
      statusNote: 'NOT_YET_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT03725670',
      nctId: 'NCT03725670',
      title: 'Direct Lentiviral Injection Gene Therapy for MLD',
      fullTitle: 'Direct Lentiviral Injection Gene Therapy for MLD',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'NOT_YET_RECRUITING',
      phases: [],
      conditions: ['Metachromatic Leukodystrophy (MLD)'],
      interventions: ['Intrathecal and intravenous LV gene therapy'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isMldSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03725670',
      statusNote: 'NOT_YET_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT02254863',
      nctId: 'NCT02254863',
      title: 'UCB Transplant of Inherited Metabolic Diseases With Administration of Intrathecal UCB Derived Oligodendrocyte-Like Cells',
      fullTitle: 'UCB Transplant of Inherited Metabolic Diseases With Administration of Intrathecal UCB Derived Oligodendrocyte-Like Cells',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1'],
      conditions: ['Leukodystrophy, Metachromatic', 'Inherited Metabolic Diseases'],
      interventions: ['DUOC-01', 'Umbilical Cord Blood Transplant'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isMldSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02254863',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT03047369',
      nctId: 'NCT03047369',
      title: 'The Myelin Disorders Biorepository Project',
      fullTitle: 'The Myelin Disorders Biorepository Project',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: [],
      conditions: ['Metachromatic Leukodystrophy', 'MLD', 'Leukodystrophy'],
      interventions: ['Natural History & Biorepository'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isMldSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03047369',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT04925349',
      nctId: 'NCT04925349',
      title: 'Modeling Macrophages Activation Pattern in X-linked Adrenoleukodystrophy, Metachromatic Leukodystrophy and Adult Onset Leukoencephalopathy',
      fullTitle: 'Modeling Macrophages Activation Pattern in X-linked Adrenoleukodystrophy, Metachromatic Leukodystrophy and Adult Onset Leukoencephalopathy',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: [],
      conditions: ['Metachromatic Leukodystrophy', 'Adult-Onset Leukoencephalopathy'],
      interventions: ['Blood sample collection'],
      countries: ['France'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isMldSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04925349',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT03392987',
      nctId: 'NCT03392987',
      title: 'A Safety and Efficacy Study of Cryopreserved Formulation of OTL-200 (Atidarsagene Autotemcel) in Metachromatic Leukodystrophy',
      fullTitle: 'A Safety and Efficacy Study of Cryopreserved Formulation of OTL-200 (Atidarsagene Autotemcel) in Metachromatic Leukodystrophy',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Metachromatic Leukodystrophy'],
      interventions: ['Atidarsagene autotemcel (OTL-200)'],
      countries: ['Italy'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isMldSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03392987',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    }
  ]

  var profiles = [
    {
      id: 'chenchen',
      name: '晨晨（模拟档案 A）',
      ageYears: 6,
      tag: '6 岁 · 早发青少年型 MLD · ARSA 复合杂合 · 自体 HSC 基因治疗随访',
      headline: 'GMFC-MLD 1 级窗口期完成自体 HSC 基因治疗（Atidarsagene autotemcel），白细胞 ARSA 活性重建至 118.5 nmol/h/mg，MRI Loes 稳定 6 分',
      anchorDate: '2025-11-18',
      anchorLabel: '自体 HSC 基因治疗回输起点',
      actionPlan: '【神经内科与基因治疗中心原话照录】每 3–6 个月复查外周血白细胞 ARSA 酶活性、载体拷贝数/修饰比例及尿硫苷脂；每 6 个月复查 3.0T 头颅 MRI（Loes 评分）与 GMFC-MLD 评估；每年复查肌电图与腹部胆囊超声；坚持居家下肢牵伸、AFO 矫形器佩戴及慢饮防呛咳。',
      dashKeys: ['ARSA_ENZYME_ACTIVITY', 'URINE_SULFATIDE_RATIO', 'MRI_LOES_SCORE', 'GMFC_MLD_LEVEL'],
      isDemo: true,
      genetics: {
        reportDate: '2025-08-12',
        geneSymbol: 'ARSA',
        variantText: 'c.465+1G>A（父源，致病剪接变异）/ c.1283C>T p.Pro426Leu（母源，致病错义变异）',
        zygosityText: '复合杂合（父母 Sanger 家系验证确认反式排列）',
        pseudodeficiencyNote: '已同步检测排除单纯 ARSA 伪缺陷等位基因（c.1055A>G / c.*96A>G）；尿硫苷脂显著升高支持真实酶学缺乏。',
        clinicalSubtypeText: '病历原话：早发青少年型异染性脑白质营养不良（Early-Juvenile MLD），评估时 GMFC-MLD 1 级。',
        baselineArsaText: '基线白细胞 ARSA 活性 4.2 nmol/h/mg（实验室参考范围 45.0–160.0 nmol/h/mg）。',
        baselineSulfatideText: '基线尿硫苷脂 / 肌酐比值 8.60 μmol/mmol Cr（参考上限 <0.50）。',
        testingOrg: '示范儿童神经遗传实验室（模拟）',
        reportRef: 'GEN-MLD-2025-0812'
      },
      mriLoesAssessments: [
        {
          id: 'mri-a1',
          assessedOn: '2025-08-20',
          timepointLabel: 'baseline',
          loesScoreVal: 5,
          wmRegionsText: '双侧侧脑室三角区周围深部白质及胼胝体压部可见对称性 T2/FLAIR 高信号，U 型纤维保留。',
          tigroidPatternText: '初见轻度条纹状改变，未见皮层萎缩及脑干锥体束受累。',
          gmfcAtScan: 1,
          mriNoteVerbatim: '【影像原话】符合 MLD 早期白质脱髓鞘表现，Loes 评分 5 分，符合早期干预窗口期评估记录。',
          scanOrg: '示范儿童医学中心影像科（模拟）',
          note: '基因治疗前基线头颅 3.0T MRI'
        },
        {
          id: 'mri-a2',
          assessedOn: '2026-05-22',
          timepointLabel: 'post_gt_6m',
          loesScoreVal: 6,
          wmRegionsText: '双侧侧脑室后角周围白质高信号范围较前略显清晰，胼胝体压部信号相仿，额叶深部未见新发累及。',
          tigroidPatternText: '轻度虎纹征样改变，脑室大小正常，无脑萎缩。',
          gmfcAtScan: 1,
          mriNoteVerbatim: '【影像原话】基因治疗后 6 个月随访：Loes 评分 6 分（较基线 +1 分），白质病变范围大致稳定。',
          scanOrg: '示范儿童医学中心影像科（模拟）',
          note: '回输后 6 个月复查'
        },
        {
          id: 'mri-a3',
          assessedOn: '2026-11-12',
          timepointLabel: 'post_gt_12m',
          loesScoreVal: 6,
          wmRegionsText: '双侧顶枕叶侧脑室旁白质信号与 2026-05 片对比无明显进展，内囊后肢及小脑白质未见异常。',
          tigroidPatternText: '白质条纹形态稳定，皮层厚度正常。',
          gmfcAtScan: 1,
          mriNoteVerbatim: '【影像原话】基因治疗后 12 个月随访：Loes 评分稳定 6 分，较半年前未见新发脱髓鞘进展。',
          scanOrg: '示范儿童医学中心影像科（模拟）',
          note: '回输后 1 年关键随访'
        }
      ],
      treatments: [
        {
          id: 'tr-a1',
          courseKind: 'hsc_gene_therapy',
          title: '白消安清髓预处理',
          regimenText: '静脉白消安（Busulfan）AUC 个体化监测清髓预处理 4 天，伴预防性抗惊厥与肝窦阻塞综合征监测。',
          startDate: '2025-11-12',
          endDate: '2025-11-16',
          sessionCount: 4,
          cycleCount: 1,
          cumulativeNote: '按血药浓度 AUC 调整剂量，顺利完成预处理',
          statusText: '已完成',
          org: '示范基因治疗与移植中心（模拟）',
          note: '预处理期无严重肝静脉闭塞表现'
        },
        {
          id: 'tr-a2',
          courseKind: 'hsc_gene_therapy',
          title: '自体 HSC 基因治疗回输',
          regimenText: 'Atidarsagene autotemcel（慢病毒 ARSA 修饰自体 CD34+ 造血干细胞）单次静脉回输。',
          startDate: '2025-11-18',
          endDate: '2025-11-18',
          sessionCount: 1,
          cycleCount: 1,
          cumulativeNote: '回输顺利，D+16 中性粒细胞植活，D+22 血小板恢复',
          statusText: '已完成',
          org: '示范基因治疗与移植中心（模拟）',
          note: '进入长期酶活性与神经功能随访'
        },
        {
          id: 'tr-a3',
          courseKind: 'spasticity_med',
          title: '小剂量巴氯芬 + 康复牵伸',
          regimenText: '口服巴氯芬 5mg bid（随体重调整），配合每周 3 次物理治疗与日间踝足矫形器（AFO）佩戴。',
          startDate: '2026-02-01',
          endDate: null,
          sessionCount: null,
          cycleCount: null,
          cumulativeNote: '改善小腿后群肌紧绷与足尖着地，无明显嗜睡',
          statusText: '进行中',
          org: '示范儿童康复科（模拟）',
          note: '严禁突然停用巴氯芬'
        }
      ],
      labs: [
        /* ARSA 酶活性 */
        { id: 'la-1', metricKey: 'ARSA_ENZYME_ACTIVITY', date: '2025-08-12', carePhase: '确诊基线期', value: 4.2, unit: 'nmol/h/mg', refLow: 45, refHigh: 160, method: '外周血白细胞荧光底物法', org: '示范神经遗传实验室', note: '确诊基线极低' },
        { id: 'la-2', metricKey: 'ARSA_ENZYME_ACTIVITY', date: '2026-02-20', carePhase: '基因治疗回输后', value: 68.4, unit: 'nmol/h/mg', refLow: 45, refHigh: 160, method: '外周血白细胞荧光底物法', org: '示范神经遗传实验室', note: '回输后 3 个月酶活性达正常范围' },
        { id: 'la-3', metricKey: 'ARSA_ENZYME_ACTIVITY', date: '2026-05-22', carePhase: '基因治疗回输后', value: 104.0, unit: 'nmol/h/mg', refLow: 45, refHigh: 160, method: '外周血白细胞荧光底物法', org: '示范神经遗传实验室', note: '回输后 6 个月持续上升' },
        { id: 'la-4', metricKey: 'ARSA_ENZYME_ACTIVITY', date: '2026-11-12', carePhase: '基因治疗回输后', value: 118.5, unit: 'nmol/h/mg', refLow: 45, refHigh: 160, method: '外周血白细胞荧光底物法', org: '示范神经遗传实验室', note: '回输后 12 个月稳定高水平表达' },
        /* 尿硫苷脂 */
        { id: 'la-5', metricKey: 'URINE_SULFATIDE_RATIO', date: '2025-08-12', carePhase: '确诊基线期', value: 8.60, unit: 'μmol/mmol Cr', refLow: 0, refHigh: 0.50, method: 'LC-MS/MS尿硫苷脂', org: '示范神经遗传实验室', note: '确诊基线明显升高' },
        { id: 'la-6', metricKey: 'URINE_SULFATIDE_RATIO', date: '2026-02-20', carePhase: '基因治疗回输后', value: 4.15, unit: 'μmol/mmol Cr', refLow: 0, refHigh: 0.50, method: 'LC-MS/MS尿硫苷脂', org: '示范神经遗传实验室', note: '回输后 3 个月显著下降' },
        { id: 'la-7', metricKey: 'URINE_SULFATIDE_RATIO', date: '2026-05-22', carePhase: '基因治疗回输后', value: 2.08, unit: 'μmol/mmol Cr', refLow: 0, refHigh: 0.50, method: 'LC-MS/MS尿硫苷脂', org: '示范神经遗传实验室', note: '回输后 6 个月继续下降' },
        { id: 'la-8', metricKey: 'URINE_SULFATIDE_RATIO', date: '2026-11-12', carePhase: '基因治疗回输后', value: 1.42, unit: 'μmol/mmol Cr', refLow: 0, refHigh: 0.50, method: 'LC-MS/MS尿硫苷脂', org: '示范神经遗传实验室', note: '回输后 12 个月大幅回落' },
        /* MRI Loes */
        { id: 'la-9', metricKey: 'MRI_LOES_SCORE', date: '2025-08-20', carePhase: '确诊基线期', value: 5, unit: '分', refLow: 0, refHigh: 34, method: '3.0T头颅MRI-Loes', org: '示范儿童医学中心', note: '基线 Loes 5 分' },
        { id: 'la-10', metricKey: 'MRI_LOES_SCORE', date: '2026-05-22', carePhase: '基因治疗回输后', value: 6, unit: '分', refLow: 0, refHigh: 34, method: '3.0T头颅MRI-Loes', org: '示范儿童医学中心', note: '回输后 6 个月 Loes 6 分' },
        { id: 'la-11', metricKey: 'MRI_LOES_SCORE', date: '2026-11-12', carePhase: '基因治疗回输后', value: 6, unit: '分', refLow: 0, refHigh: 34, method: '3.0T头颅MRI-Loes', org: '示范儿童医学中心', note: '回输后 12 个月 Loes 稳定 6 分' },
        /* GMFC-MLD */
        { id: 'la-12', metricKey: 'GMFC_MLD_LEVEL', date: '2025-08-20', carePhase: '确诊基线期', value: 1, unit: '级', refLow: 0, refHigh: 6, method: '临床GMFC-MLD', org: '示范儿童医学中心', note: '可独立行走，跑步平衡略弱' },
        { id: 'la-13', metricKey: 'GMFC_MLD_LEVEL', date: '2026-05-22', carePhase: '基因治疗回输后', value: 1, unit: '级', refLow: 0, refHigh: 6, method: '临床GMFC-MLD', org: '示范儿童医学中心', note: '保持 1 级，步态稳健' },
        { id: 'la-14', metricKey: 'GMFC_MLD_LEVEL', date: '2026-11-12', carePhase: '基因治疗回输后', value: 1, unit: '级', refLow: 0, refHigh: 6, method: '临床GMFC-MLD', org: '示范儿童医学中心', note: '1 年随访维持 GMFC-MLD 1 级' },
        /* 正中神经 MCV */
        { id: 'la-15', metricKey: 'MEDIAN_MCV_MS', date: '2025-08-22', carePhase: '确诊基线期', value: 38.2, unit: 'm/s', refLow: 45, refHigh: 65, method: '肌电图MCV', org: '示范儿童医学中心', note: '轻度传导减慢' },
        { id: 'la-16', metricKey: 'MEDIAN_MCV_MS', date: '2026-05-25', carePhase: '基因治疗回输后', value: 40.8, unit: 'm/s', refLow: 45, refHigh: 65, method: '肌电图MCV', org: '示范儿童医学中心', note: '传导速度趋稳略改善' },
        { id: 'la-17', metricKey: 'MEDIAN_MCV_MS', date: '2026-11-14', carePhase: '基因治疗回输后', value: 42.5, unit: 'm/s', refLow: 45, refHigh: 65, method: '肌电图MCV', org: '示范儿童医学中心', note: '周围神经传导保持稳定' },
        /* 胆囊壁/息肉 */
        { id: 'la-18', metricKey: 'GB_WALL_POLYP_MM', date: '2025-08-25', carePhase: '确诊基线期', value: 2.2, unit: 'mm', refLow: 1.0, refHigh: 3.0, method: '腹部超声', org: '示范儿童医学中心', note: '胆囊壁光滑，未见息肉' },
        { id: 'la-19', metricKey: 'GB_WALL_POLYP_MM', date: '2026-11-14', carePhase: '基因治疗回输后', value: 2.4, unit: 'mm', refLow: 1.0, refHigh: 3.0, method: '腹部超声', org: '示范儿童医学中心', note: '壁厚 2.4mm，未见乳头状隆起' },
        /* 基因修饰细胞比例 */
        { id: 'la-20', metricKey: 'DONOR_CHIMERISM_VCN', date: '2026-02-20', carePhase: '基因治疗回输后', value: 82.0, unit: '%', refLow: 50, refHigh: 100, method: '载体修饰比例/ddPCR', org: '示范基因治疗中心', note: 'VCN 2.1 copies/dg' },
        { id: 'la-21', metricKey: 'DONOR_CHIMERISM_VCN', date: '2026-05-22', carePhase: '基因治疗回输后', value: 85.4, unit: '%', refLow: 50, refHigh: 100, method: '载体修饰比例/ddPCR', org: '示范基因治疗中心', note: 'VCN 2.3 copies/dg' },
        { id: 'la-22', metricKey: 'DONOR_CHIMERISM_VCN', date: '2026-11-12', carePhase: '基因治疗回输后', value: 86.5, unit: '%', refLow: 50, refHigh: 100, method: '载体修饰比例/ddPCR', org: '示范基因治疗中心', note: 'VCN 2.3 copies/dg，长期稳定' },
        /* 痉挛吞咽自评（离散节点） */
        { id: 'la-23', metricKey: 'SPASTICITY_DYSPHAGIA_GRADE', date: '2025-09-10', carePhase: '确诊基线期', value: 2, unit: '级', refLow: 0, refHigh: 4, method: '家长自评记录', org: '本人/家长自录', note: '小腿紧绷易绊倒，急饮水偶有呛咳' },
        { id: 'la-24', metricKey: 'SPASTICITY_DYSPHAGIA_GRADE', date: '2026-05-22', carePhase: '基因治疗回输后', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '家长自评记录', org: '本人/家长自录', note: '戴 AFO 走路更稳，慢饮无呛咳' },
        { id: 'la-25', metricKey: 'SPASTICITY_DYSPHAGIA_GRADE', date: '2026-11-18', carePhase: '基因治疗回输后', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '家长自评记录', org: '本人/家长自录', note: '晚间偶见小腿微紧，拉伸后缓解' }
      ],
      motorSpasticityLogs: [
        {
          id: 'ms-a1',
          loggedOn: '2026-11-18',
          symptomLevel: 1,
          gmfcLevelVal: 1,
          spasticityDetail: '上幼儿园大班可独立平路行走 800 米，下午走久后双侧跟腱略紧，拉伸 10 分钟缓解。',
          swallowAspiration: '软食与常温饮水顺畅，使用吸管杯小口慢饮无呛咳。',
          seizureAlertFlag: false,
          medAdherenceNote: '巴氯芬 5mg bid 按时服用，未漏服。',
          note: '整体精神与语言表达活跃'
        },
        {
          id: 'ms-a2',
          loggedOn: '2026-05-22',
          symptomLevel: 1,
          gmfcLevelVal: 1,
          spasticityDetail: '穿 AFO 矫形器上下楼梯需扶栏杆，未出现跌倒。',
          swallowAspiration: '偶有大口喝汤微咳，已改为小勺慢喂。',
          seizureAlertFlag: false,
          medAdherenceNote: '巴氯芬按医嘱规律口服。',
          note: '半年复查同期记录'
        }
      ],
      nerveGallbladderLogs: [
        {
          id: 'ng-a1',
          assessedOn: '2026-11-14',
          medianMcvMs: 42.5,
          peronealMcvMs: 36.8,
          gbWallPolypMm: 2.4,
          gbUltrasoundText: '胆囊大小形态正常，壁厚 2.4mm，内壁光滑，未见明显息肉样隆起及胆泥。',
          abdominalPainFlag: false,
          org: '示范儿童医学中心',
          note: '年度神经电生理与腹部超声均平稳'
        }
      ],
      engraftmentSafetyLogs: [
        {
          id: 'eg-a1',
          assessedOn: '2026-11-12',
          therapyModalityText: '自体 HSC 基因治疗（Atidarsagene autotemcel）回输后 12 个月',
          chimerismPct: 86.5,
          vcnPerGenome: 2.3,
          arsaActivityVal: 118.5,
          gvhdInfectionFlag: false,
          clinicalNote: '血常规三系正常，载体插入位点监测多克隆稳定，无克隆优势提示。',
          org: '示范基因治疗与移植中心',
          note: '继续每 6 个月随访'
        }
      ],
      rehabNutritionLogs: [
        {
          id: 'rn-a1',
          loggedOn: '2026-11-20',
          ptOtNote: '每日晚间跟腱与腘绳肌温和牵伸 15 分钟，白天穿戴 AFO 6 小时。',
          speechSwallowNote: '言语清晰，能完整讲故事；饮水坚持小口慢饮。',
          nutritionWeightNote: '体重 20.5 kg，身高 116 cm，经口均衡饮食。',
          sleepComfortNote: '夜间睡眠安稳，无痛性肌痉挛惊醒。',
          caregiverNote: '父母与外婆轮班接送康复，周末户外平路散步。',
          note: '日常照护节奏良好'
        }
      ],
      meds: [
        { id: 'med-a1', name: '巴氯芬片（Baclofen）', scheduleText: '5mg 口服，每日 2 次（早晚饭后），不可突然停药', sinceOn: '2026-02-01', note: '缓解下肢肌张力增高' },
        { id: 'med-a2', name: '维生素 D3 滴剂', scheduleText: '800 IU 口服，每日 1 次', sinceOn: '2025-12-01', note: '儿童骨骼健康常规补充' }
      ],
      visitPrep: [
        { id: 'vp-a1', itemKind: 'question', content: '回输满 1 年后，白细胞 ARSA 活性稳定在 118.5，下次头颅 MRI 可否延长至每年复查一次？', sourceRef: 'ARSA 酶活性与 Loes 评分', selectedForExport: true, addedOn: '2026-11-20', answeredOn: null },
        { id: 'vp-a2', itemKind: 'question', content: '晨晨身高体重增加后，AFO 矫形器何时需要重新取模？巴氯芬剂量是否需要按体重微调？', sourceRef: '康复与痉挛记录', selectedForExport: true, addedOn: '2026-11-21', answeredOn: null },
        { id: 'vp-a3', itemKind: 'checklist', content: '携带 2025-08 与 2026-11 两份头颅 MRI DICOM 光盘及载体插入位点监测报告', sourceRef: '复诊必备清单', selectedForExport: true, addedOn: '2026-11-22', answeredOn: null }
      ],
      feelings: [
        { id: 'fl-a1', kind: 'mri_anxiety', notedOn: '2026-11-10', topic: '复查 MRI 前的紧张', body: '每次等头颅 MRI 报告出结果前两晚都睡不踏实，看到 Loes 还是 6 分没涨才真正松了一口气。', author: '晨晨妈妈', private: true },
        { id: 'fl-a2', kind: 'family', notedOn: '2026-11-19', topic: '孩子能继续上幼儿园很欣慰', body: '看到晨晨戴着矫形器跟小朋友一起画画做手工，觉得这一年奔波治疗都值了。', author: '晨晨爸爸', private: true }
      ],
      reports: [
        { id: 'rp-a1', reportKey: 'mld-gen-a1', title: 'ARSA 基因家系验证与白细胞酶活性确诊报告', kind: '基因与ARSA酶学报告', reportedOn: '2025-08-12', sourceState: '原件已登记', keyFinding: 'ARSA c.465+1G>A / c.1283C>T 复合杂合，排除伪缺陷，基线 ARSA 4.2 nmol/h/mg' },
        { id: 'rp-a2', reportKey: 'mld-mri-a3', title: '基因治疗后 12 个月 3.0T 头颅 MRI 与 Loes 评估', kind: '头颅MRI与Loes评估', reportedOn: '2026-11-12', sourceState: '原件已登记', keyFinding: 'Loes 评分稳定 6 分，双侧顶枕叶白质高信号较半年前无进展' },
        { id: 'rp-a3', reportKey: 'mld-ng-a1', title: '正中/腓神经肌电图与腹部胆囊超声报告', kind: '肌电图与胆囊超声', reportedOn: '2026-11-14', sourceState: '原件已登记', keyFinding: '正中神经 MCV 42.5 m/s，胆囊壁厚 2.4mm 无息肉' }
      ],
      docs: [
        { id: 'doc-a1', name: '2025-08-12_ARSA基因与酶学确诊报告.pdf', docType: '基因酶学原件', docDate: '2025-08-12', state: '已核对' },
        { id: 'doc-a2', name: '2026-11-12_基因治疗12个月MRI与嵌合小结.pdf', docType: '随访小结', docDate: '2026-11-12', state: '已核对' }
      ],
      hospitals: [
        { id: 'h-a1', name: '示范儿童医学中心', dept: '小儿神经内科 / 罕见病 MDT', contact: '门诊楼 4 层神经罕见病专病门诊' },
        { id: 'h-a2', name: '示范基因治疗与移植中心', dept: '血液与细胞基因治疗科', contact: '住院部 B 座 9 层随访护士站' }
      ],
      savedTrials: ['NCT07046338', 'NCT03392987']
    },
    {
      id: 'linyue',
      name: '林悦（模拟档案 B）',
      ageYears: 22,
      tag: '22 岁 · 成人型 MLD · ARSA p.Pro426Leu 纯合 · Allo-HSCT 移植后与胆囊息肉随访',
      headline: '异基因 HSCT 术后 18 个月供者嵌合率稳定 96.4%、Loes 评分稳定 11 分；胆囊息肉最大径 6.2mm 需每 6 个月超声重点随访',
      anchorDate: '2025-05-10',
      anchorLabel: '异基因造血干细胞移植回输起点',
      actionPlan: '【血液移植科与肝胆外科原话照录】每 3 个月监测 STR 供者嵌合率、白细胞 ARSA 活性与尿硫苷脂；每 6 个月复查腹部超声密切监测胆囊息肉大小（目前 6.2mm，若达 ≥8–10mm 或出现右上腹绞痛需肝胆外科讨论腹腔镜胆囊切除）；每年复查头颅 MRI Loes 评分与神经传导。',
      dashKeys: ['DONOR_CHIMERISM_VCN', 'GB_WALL_POLYP_MM', 'MRI_LOES_SCORE', 'ARSA_ENZYME_ACTIVITY'],
      isDemo: true,
      genetics: {
        reportDate: '2024-11-08',
        geneSymbol: 'ARSA',
        variantText: 'c.1283C>T (p.Pro426Leu) 纯合变异',
        zygosityText: '纯合（父母均为杂合携带者）',
        pseudodeficiencyNote: '已排除 ARSA 伪缺陷干扰；尿硫苷脂基线 5.80 μmol/mmol Cr，头颅 MRI 典型白质对称脱髓鞘。',
        clinicalSubtypeText: '病历原话：成人型异染性脑白质营养不良（Adult-onset MLD），起病以注意力下降、轻度步态不稳伴周围神经传导减慢表现。',
        baselineArsaText: '基线白细胞 ARSA 活性 7.8 nmol/h/mg（残余活性低，参考范围 45.0–160.0）。',
        baselineSulfatideText: '基线尿硫苷脂 / 肌酐比值 5.80 μmol/mmol Cr（参考上限 <0.50）。',
        testingOrg: '示范成人神经遗传中心（模拟）',
        reportRef: 'GEN-MLD-2024-1108'
      },
      mriLoesAssessments: [
        {
          id: 'mri-b1',
          assessedOn: '2025-02-15',
          timepointLabel: 'baseline',
          loesScoreVal: 10,
          wmRegionsText: '双侧额顶叶侧脑室旁深部白质及胼胝体膝部/压部对称性融合状高信号，轻度脑室扩大。',
          tigroidPatternText: '可见典型虎纹征表现。',
          gmfcAtScan: 1,
          mriNoteVerbatim: '【影像原话】移植前基线 Loes 评分 10 分，符合成人型 MLD 脑白质脱髓鞘表现。',
          scanOrg: '示范大学附属医院影像科（模拟）',
          note: 'Allo-HSCT 术前基线'
        },
        {
          id: 'mri-b2',
          assessedOn: '2026-05-14',
          timepointLabel: 'post_hsct_12m',
          loesScoreVal: 11,
          wmRegionsText: '双侧额叶深部白质信号略显边界清晰，胼胝体及内囊后肢较术前基本稳定。',
          tigroidPatternText: '虎纹征同前，无明显进展性皮层萎缩。',
          gmfcAtScan: 1,
          mriNoteVerbatim: '【影像原话】移植后 12 个月 Loes 评分 11 分，提示中枢白质病变进入平台期。',
          scanOrg: '示范大学附属医院影像科（模拟）',
          note: '移植后 1 年随访'
        },
        {
          id: 'mri-b3',
          assessedOn: '2026-11-06',
          timepointLabel: 'post_hsct_24m',
          loesScoreVal: 11,
          wmRegionsText: '与 2026-05 片对比，双侧脑室旁白质病灶范围及信号强度无新增进展。',
          tigroidPatternText: '形态稳定。',
          gmfcAtScan: 1,
          mriNoteVerbatim: '【影像原话】移植后 18 个月复查 Loes 评分稳定 11 分。',
          scanOrg: '示范大学附属医院影像科（模拟）',
          note: '移植后 18 个月稳定'
        }
      ],
      treatments: [
        {
          id: 'tr-b1',
          courseKind: 'allo_hsct',
          title: '非血缘全相合 Allo-HSCT 移植',
          regimenText: '白消安 + 氟达拉滨 + ATG 预处理后回输 HLA 10/10 全相合非血缘供者外周血造血干细胞。',
          startDate: '2025-05-02',
          endDate: '2025-06-15',
          sessionCount: 1,
          cycleCount: 1,
          cumulativeNote: 'D+14 粒系植活，无重度急性 GVHD',
          statusText: '已完成',
          org: '示范大学附属医院血液移植科（模拟）',
          note: '移植后 10 个月顺利停用免疫抑制剂'
        },
        {
          id: 'tr-b2',
          courseKind: 'gallbladder_care',
          title: '胆囊息肉定期超声随访',
          regimenText: '每 6 个月空腹腹部超声测量胆囊壁厚度及最大息肉径，清淡饮食，警惕右上腹痛。',
          startDate: '2025-11-10',
          endDate: null,
          sessionCount: null,
          cycleCount: null,
          cumulativeNote: '息肉由 4.8mm 缓慢增至 6.2mm，暂未达手术阈值，继续严密随访',
          statusText: '进行中',
          org: '示范大学附属医院肝胆外科（模拟）',
          note: '已纳入复诊重点问题清单'
        }
      ],
      labs: [
        { id: 'lb-1', metricKey: 'ARSA_ENZYME_ACTIVITY', date: '2024-11-08', carePhase: '确诊基线期', value: 7.8, unit: 'nmol/h/mg', refLow: 45, refHigh: 160, method: '外周血白细胞荧光底物法', org: '示范成人神经遗传中心', note: '基线偏低' },
        { id: 'lb-2', metricKey: 'ARSA_ENZYME_ACTIVITY', date: '2025-11-12', carePhase: 'Allo-HSCT移植后', value: 58.6, unit: 'nmol/h/mg', refLow: 45, refHigh: 160, method: '外周血白细胞荧光底物法', org: '示范成人神经遗传中心', note: '供者造血重建至正常范围' },
        { id: 'lb-3', metricKey: 'ARSA_ENZYME_ACTIVITY', date: '2026-11-06', carePhase: 'Allo-HSCT移植后', value: 64.2, unit: 'nmol/h/mg', refLow: 45, refHigh: 160, method: '外周血白细胞荧光底物法', org: '示范成人神经遗传中心', note: '稳定正常' },
        { id: 'lb-4', metricKey: 'URINE_SULFATIDE_RATIO', date: '2024-11-08', carePhase: '确诊基线期', value: 5.80, unit: 'μmol/mmol Cr', refLow: 0, refHigh: 0.50, method: 'LC-MS/MS尿硫苷脂', org: '示范成人神经遗传中心', note: '基线升高' },
        { id: 'lb-5', metricKey: 'URINE_SULFATIDE_RATIO', date: '2025-11-12', carePhase: 'Allo-HSCT移植后', value: 3.10, unit: 'μmol/mmol Cr', refLow: 0, refHigh: 0.50, method: 'LC-MS/MS尿硫苷脂', org: '示范成人神经遗传中心', note: '移植后 6 个月下降' },
        { id: 'lb-6', metricKey: 'URINE_SULFATIDE_RATIO', date: '2026-11-06', carePhase: 'Allo-HSCT移植后', value: 2.15, unit: 'μmol/mmol Cr', refLow: 0, refHigh: 0.50, method: 'LC-MS/MS尿硫苷脂', org: '示范成人神经遗传中心', note: '继续平稳下降' },
        { id: 'lb-7', metricKey: 'MRI_LOES_SCORE', date: '2025-02-15', carePhase: '确诊基线期', value: 10, unit: '分', refLow: 0, refHigh: 34, method: '3.0T头颅MRI-Loes', org: '示范大学附属医院', note: '术前基线 10 分' },
        { id: 'lb-8', metricKey: 'MRI_LOES_SCORE', date: '2026-05-14', carePhase: 'Allo-HSCT移植后', value: 11, unit: '分', refLow: 0, refHigh: 34, method: '3.0T头颅MRI-Loes', org: '示范大学附属医院', note: '术后 12 个月 11 分' },
        { id: 'lb-9', metricKey: 'MRI_LOES_SCORE', date: '2026-11-06', carePhase: 'Allo-HSCT移植后', value: 11, unit: '分', refLow: 0, refHigh: 34, method: '3.0T头颅MRI-Loes', org: '示范大学附属医院', note: '术后 18 个月稳定 11 分' },
        { id: 'lb-10', metricKey: 'GMFC_MLD_LEVEL', date: '2025-02-15', carePhase: '确诊基线期', value: 1, unit: '级', refLow: 0, refHigh: 6, method: '临床GMFC-MLD', org: '示范大学附属医院', note: '独立行走，长距离微乏力' },
        { id: 'lb-11', metricKey: 'GMFC_MLD_LEVEL', date: '2026-11-06', carePhase: 'Allo-HSCT移植后', value: 1, unit: '级', refLow: 0, refHigh: 6, method: '临床GMFC-MLD', org: '示范大学附属医院', note: '维持 1 级，可自主通勤' },
        { id: 'lb-12', metricKey: 'MEDIAN_MCV_MS', date: '2025-02-18', carePhase: '确诊基线期', value: 33.4, unit: 'm/s', refLow: 48, refHigh: 65, method: '肌电图MCV', org: '示范大学附属医院', note: '周围神经脱髓鞘减慢' },
        { id: 'lb-13', metricKey: 'MEDIAN_MCV_MS', date: '2026-11-06', carePhase: 'Allo-HSCT移植后', value: 34.8, unit: 'm/s', refLow: 48, refHigh: 65, method: '肌电图MCV', org: '示范大学附属医院', note: '无进一步恶化' },
        { id: 'lb-14', metricKey: 'GB_WALL_POLYP_MM', date: '2025-02-20', carePhase: '确诊基线期', value: 4.8, unit: 'mm', refLow: 1.0, refHigh: 3.0, method: '腹部超声', org: '示范大学附属医院', note: '胆囊颈部见 4.8mm 偏强回声息肉' },
        { id: 'lb-15', metricKey: 'GB_WALL_POLYP_MM', date: '2026-05-14', carePhase: 'Allo-HSCT移植后', value: 5.5, unit: 'mm', refLow: 1.0, refHigh: 3.0, method: '腹部超声', org: '示范大学附属医院', note: '复查略增至 5.5mm，无腹痛' },
        { id: 'lb-16', metricKey: 'GB_WALL_POLYP_MM', date: '2026-11-08', carePhase: 'Allo-HSCT移植后', value: 6.2, unit: 'mm', refLow: 1.0, refHigh: 3.0, method: '腹部超声', org: '示范大学附属医院', note: '最大径 6.2mm，建议 6 个月后复查超声' },
        { id: 'lb-17', metricKey: 'DONOR_CHIMERISM_VCN', date: '2025-08-10', carePhase: 'Allo-HSCT移植后', value: 98.2, unit: '%', refLow: 90, refHigh: 100, method: 'STR嵌合检测', org: '示范大学附属医院', note: '完全供者嵌合' },
        { id: 'lb-18', metricKey: 'DONOR_CHIMERISM_VCN', date: '2026-05-14', carePhase: 'Allo-HSCT移植后', value: 97.1, unit: '%', refLow: 90, refHigh: 100, method: 'STR嵌合检测', org: '示范大学附属医院', note: '稳定高嵌合' },
        { id: 'lb-19', metricKey: 'DONOR_CHIMERISM_VCN', date: '2026-11-06', carePhase: 'Allo-HSCT移植后', value: 96.4, unit: '%', refLow: 90, refHigh: 100, method: 'STR嵌合检测', org: '示范大学附属医院', note: '术后 18 个月稳定 96.4%' },
        { id: 'lb-20', metricKey: 'SPASTICITY_DYSPHAGIA_GRADE', date: '2025-03-01', carePhase: '确诊基线期', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '本人自评记录', org: '本人自录', note: '下肢轻度发紧，吞咽正常' },
        { id: 'lb-21', metricKey: 'SPASTICITY_DYSPHAGIA_GRADE', date: '2026-11-15', carePhase: 'Allo-HSCT移植后', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '本人自评记录', org: '本人自录', note: '久站后小腿微酸，无呛咳' }
      ],
      motorSpasticityLogs: [
        {
          id: 'ms-b1',
          loggedOn: '2026-11-15',
          symptomLevel: 1,
          gmfcLevelVal: 1,
          spasticityDetail: '独立行走及乘地铁上班，步态略慢，无明显剪刀步。',
          swallowAspiration: '经口进食饮水正常，无呛咳。',
          seizureAlertFlag: false,
          medAdherenceNote: '甲钴胺规律服用。',
          note: '维持居家核心肌群与平衡练习'
        }
      ],
      nerveGallbladderLogs: [
        {
          id: 'ng-b1',
          assessedOn: '2026-11-08',
          medianMcvMs: 34.8,
          peronealMcvMs: 30.2,
          gbWallPolypMm: 6.2,
          gbUltrasoundText: '胆囊壁略毛糙厚 3.4mm，体部见一约 6.2×4.1mm 稍强回声息肉样隆起，基底不宽，未见血流信号。',
          abdominalPainFlag: false,
          org: '示范大学附属医院',
          note: '较半年前（5.5mm）微增 0.7mm，预约 6 个月后复查'
        }
      ],
      engraftmentSafetyLogs: [
        {
          id: 'eg-b1',
          assessedOn: '2026-11-06',
          therapyModalityText: '非血缘全相合 Allo-HSCT 术后 18 个月',
          chimerismPct: 96.4,
          vcnPerGenome: null,
          arsaActivityVal: 64.2,
          gvhdInfectionFlag: false,
          clinicalNote: '免疫抑制剂已停用 8 个月，无慢性 GVHD 表现，肝肾功正常。',
          org: '示范大学附属医院血液移植科',
          note: '每 3 个月常规随访'
        }
      ],
      rehabNutritionLogs: [
        {
          id: 'rn-b1',
          loggedOn: '2026-11-18',
          ptOtNote: '每周 3 次普拉提平衡训练与下肢拉伸，每次 30 分钟。',
          speechSwallowNote: '言语流畅，注意工作间隙减压休息。',
          nutritionWeightNote: '低脂清淡饮食以配合胆囊息肉随访，体重稳定 54 kg。',
          sleepComfortNote: '23 点前入睡，睡眠质量良好。',
          caregiverNote: '本人独立记录为主，复查 MRI 由家人陪同。',
          note: '生活工作节律平稳'
        }
      ],
      meds: [
        { id: 'med-b1', name: '甲钴胺片（Mecobalamin）', scheduleText: '0.5mg 口服，每日 3 次', sinceOn: '2025-07-01', note: '周围神经支持用药' }
      ],
      visitPrep: [
        { id: 'vp-b1', itemKind: 'question', content: '胆囊息肉一年内从 4.8mm 增至 6.2mm，是否需要在下次复查时加做上腹部增强 MRI 或提前预约肝胆外科评估？', sourceRef: '胆囊超声监测', selectedForExport: true, addedOn: '2026-11-10', answeredOn: null },
        { id: 'vp-b2', itemKind: 'question', content: '供者嵌合率目前 96.4% 较半年前 97.1% 略微波动，是否属于实验室正常检测波动范围？', sourceRef: 'STR 嵌合随访', selectedForExport: true, addedOn: '2026-11-12', answeredOn: null }
      ],
      feelings: [
        { id: 'fl-b1', kind: 'feel', notedOn: '2026-11-09', topic: '担心胆囊息肉继续长大', body: '看到超声报告写 6.2mm 心里有点发紧，虽然医生说还没到手术线，还是想下次把肝胆外科的意见问清楚。', author: '林悦本人', private: true }
      ],
      reports: [
        { id: 'rp-b1', reportKey: 'mld-gen-b1', title: 'ARSA c.1283C>T 纯合确诊基因报告', kind: '基因与ARSA酶学报告', reportedOn: '2024-11-08', sourceState: '原件已登记', keyFinding: 'ARSA p.Pro426Leu 纯合，基线 ARSA 7.8 nmol/h/mg' },
        { id: 'rp-b2', reportKey: 'mld-gb-b1', title: '移植后 18 个月腹部胆囊超声与 STR 嵌合报告', kind: '肌电图与胆囊超声', reportedOn: '2026-11-08', sourceState: '原件已登记', keyFinding: '供者嵌合 96.4%，胆囊息肉 6.2mm，Loes 稳定 11 分' }
      ],
      docs: [
        { id: 'doc-b1', name: '2024-11-08_ARSA基因纯合确诊报告.pdf', docType: '基因酶学原件', docDate: '2024-11-08', state: '已核对' },
        { id: 'doc-b2', name: '2026-11-08_腹部胆囊超声与嵌合报告.pdf', docType: '随访原件', docDate: '2026-11-08', state: '已核对' }
      ],
      hospitals: [
        { id: 'h-b1', name: '示范大学附属医院', dept: '血液移植科 / 神经内科', contact: '移植随访门诊 3 层 2 号诊室' },
        { id: 'h-b2', name: '示范大学附属医院', dept: '肝胆胰外科', contact: '门诊楼 2 层胆道专病门诊' }
      ],
      savedTrials: ['NCT04925349', 'NCT03047369']
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
