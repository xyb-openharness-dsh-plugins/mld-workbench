/* 36 号 · 疾病概要（异染性脑白质营养不良 MLD · 小髓宝 MldPal · 罕见病 #49）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '异染性脑白质营养不良（Metachromatic Leukodystrophy · MLD · ICD-10: E75.25 · ORPHA:512）',
  brand: '小髓宝 MldPal',
  updated: '2026-11-25',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '异染性脑白质营养不良（MLD）是一种常染色体隐性遗传的溶酶体贮积症，主要由 ARSA 基因变异引起芳基硫酸酯酶 A（ARSA）缺乏（极少数由 PSAP 基因变异引起鞘脂激活蛋白 B 缺乏），导致硫苷脂（Sulfatide）在中枢及周围神经髓鞘和胆囊上皮进行性蓄积。',
      points: [
        '三联生化与基因确诊口径：临床确诊需同时结合外周血白细胞 ARSA 酶活性显著降低、尿硫苷脂排泄显著升高，以及 ARSA/PSAP 基因双等位变异检测，以排除单纯 ARSA 伪缺陷等位基因（Pseudodeficiency）干扰。',
        '常见临床起病分型（仅原话照录）：按起病年龄临床常分为晚发婴儿型（<30 月龄）、早发青少年型（2.5–6 岁）、晚发青少年型（7–16 岁）及成人型（>16 岁）；本工作台仅照录病历原话，绝不自动推算分型或预后。',
        '多系统核心随访维度：除头颅 MRI 脑白质脱髓鞘（Loes 评分 0–34 分）与粗大运动功能（GMFC-MLD 0–6 级）外，周围神经传导速度（正中神经 MCV）与胆囊壁增厚/息肉超声监测也是贯穿全病程的关键环节。'
      ],
      sources: [
        {
          org: 'Orphanet / European Reference Network (ERN-RND)',
          doc: 'Metachromatic Leukodystrophy (ORPHA:512) Disease Overview',
          version: '公开条目',
          original: false,
          secondaryUrl: 'https://www.orpha.net/en/disease/detail/512',
          note: 'Orphanet 罕见病官方疾病条目'
        },
        {
          org: 'GeneReviews (NCBI Bookshelf)',
          doc: 'Arylsulfatase A Deficiency (Metachromatic Leukodystrophy)',
          version: '公开综述',
          original: false,
          secondaryUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1130/',
          note: 'NCBI GeneReviews 遗传学、酶学与伪缺陷排除权威综述'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威共识与监管审评资料整理客观字段结构，明确标注来源与原件取得状态，所有酶学、影像、神经电生理及治疗窗口评估均归神经内科/血液移植科主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['NCBI GeneReviews', 'Arylsulfatase A Deficiency (NBK1130)', '公开持续更新', { url: 'https://www.ncbi.nlm.nih.gov/books/NBK1130/', kind: 'hub', text: '官方综述入口 ↗', note: '对齐 ARSA 酶活性、尿硫苷脂、伪缺陷排除与家系遗传咨询口径' }, '确立基因与酶学原话照录字段及伪缺陷排除提示'],
          ['MLD 国际共识', 'Loes MRI 评分（0–34 分）与 GMFC-MLD（0–6 级）量表', '国际共识口径', { nolink: true, text: '公开文献口径已核', note: '对齐脑室周围白质/胼胝体 Loes 评分与粗大运动 GMFC-MLD 记录口径' }, '明确 4 组 8 项监测指标、一图秀曲线与头颅 MRI 随访表单'],
          ['EMA / FDA', 'Atidarsagene autotemcel（Libmeldy / Lenmeldy）公开审评摘要', '2020–2024', { url: 'https://www.ema.europa.eu/en/medicines/human/EPAR/libmeldy', kind: 'hub', text: 'EMA 官方审评页 ↗', note: '公开适应症窗口与长期随访指标参考，不构成个体治疗推荐' }, '对齐自体 HSC 基因治疗历程、载体拷贝数/嵌合率与长期监测字段'],
          ['ClinicalTrials.gov', 'API v2 离线快照（33 条，含中国 2 条）', '2026-11-25', { url: 'https://clinicaltrials.gov/search?cond=Metachromatic+Leukodystrophy', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'NCBI GeneReviews',
          doc: 'Arylsulfatase A Deficiency (NBK1130)',
          version: '官方入口',
          entry: true,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1130/',
          note: 'NCBI 官方公开综述页面'
        },
        {
          org: 'EMA',
          doc: 'Libmeldy (atidarsagene autotemcel) EPAR',
          version: 'EPAR',
          entry: true,
          url: 'https://www.ema.europa.eu/en/medicines/human/EPAR/libmeldy',
          note: 'EMA 官方药品公开审评页面'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1130/',
        rationale: '严格按照 GeneReviews 与国际临床共识顺序，依次呈现自体造血干细胞基因治疗、异基因造血干细胞移植（Allo-HSCT）、在研鞘内酶替代与多学科对症支持照护，不作个体排序推荐。'
      },
      intro: 'MLD 的疾病修饰治疗高度依赖早期识别与窗口期评估；同时，解痉、防误吸、营养支持与胆囊超声定期随访对所有阶段的患者和家庭均至关重要。',
      points: [
        '自体造血干细胞基因治疗（Atidarsagene autotemcel）：通过慢病毒载体将功能性 ARSA 基因导入患者自体 CD34+ 造血干细胞并经白消安预处理回输，临床主要用于症状前晚发婴儿型、症状前或极早期（如 GMFC-MLD 0–1 级）早发青少年型，术后需长期监测白细胞 ARSA 活性、载体拷贝数/修饰比例与 MRI Loes 评分。',
        '异基因造血干细胞移植（Allo-HSCT）：在晚发青少年型与成人型症状前或早期阶段，临床常与移植科讨论异基因造血干细胞移植以期稳定中枢神经脱髓鞘进程，术后需持续监测供者嵌合率、抗感染/移植物抗宿主病（GVHD）及胆囊息肉变化。',
        '4 组 8 项核心监测：酶活性与底物（ARSA_ENZYME_ACTIVITY、URINE_SULFATIDE_RATIO）、脑白质与运动（MRI_LOES_SCORE、GMFC_MLD_LEVEL）、周围神经与胆囊（MEDIAN_MCV_MS、GB_WALL_POLYP_MM）及嵌合与照护自评（DONOR_CHIMERISM_VCN、SPASTICITY_DYSPHAGIA_GRADE 离散节点）。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体治疗窗口、预处理方案与解痉营养调整需要问你的医生。'
      ],
      sources: [
        {
          org: 'NCBI GeneReviews',
          doc: 'Arylsulfatase A Deficiency — Management',
          version: '2024–2026',
          original: false,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1130/',
          secondaryUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1130/',
          note: '基因治疗、异基因移植与多学科对症支持循证综述'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与长期随访照护',
      intro: '近年 MLD 临床研究围绕新生儿筛查与症状前干预、慢病毒造血干细胞基因治疗（含中国深圳中心登记研究）、鞘内重组芳基硫酸酯酶 A（rhASA）替代治疗及自然病程生物标志物队列展开。',
      points: [
        '国内与国际基因治疗随访研究：当前离线快照收录 33 项 MLD 相关临床研究（含中国研究中心 2 项），涵盖自体慢病毒 HSC 基因治疗、脐血/异基因移植优化与长期神经发育随访队列。',
        '居家安全与多学科专护：规范管理下肢痉挛与关节挛缩（如巴氯芬、物理牵伸与 AFO 矫形器）、进食饮水防误吸（稠化剂与体位管理）、定期腹部超声随访胆囊壁/息肉（警惕右上腹痛或出血），是家庭长期照护的基石。',
        '本台临床试验检索采用「研究目的 / 给药方式 / 用药方案与关键入排」三要素展示，并严格执行健康人群/预防性疫苗红线排除（直接判定「硬性条件不满足」pct: 0）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Metachromatic Leukodystrophy Studies Snapshot (33 Studies)',
          version: 'API v2',
          entry: true,
          url: 'https://clinicaltrials.gov/search?cond=Metachromatic+Leukodystrophy',
          note: '公开试验检索入口，具体入组资格以研究中心现场核实为准'
        }
      ]
    }
  ]
};
