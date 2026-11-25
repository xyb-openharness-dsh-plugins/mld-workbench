# 临床参考数据与试验快照说明（CLINICAL-DATA）

- **项目**：小髓宝 MldPal · 异染性脑白质营养不良工作台（Metachromatic Leukodystrophy, MLD · 国家第一批罕见病目录 #49）
- **快照日期**：`2026-11-25`
- **研究与临床核实声明**：**0 患者访谈 / 0 临床审核**。本文档记录的指南索引、基因与临床指标口径及临床试验快照均来自公开渠道，尚未经儿科/成人神经遗传科、造血干细胞移植科及肝胆外科医师审校，所有数据均为「未核实」静态参考，一切以主治医生及官方登记页为准。

---

## 1. 权威医学规范与指南参考索引（公开目录）

| 机构 | 文件名称 | 版本 / 年份 | 原件获取状态 | 本台用途 |
|---|---|---|---|---|
| European MLD Initiative / 国际专家组 | European Consensus-Based Recommendations for Diagnosis, Treatment and Follow-up of Metachromatic Leukodystrophy (MLD) | 2021–2024 欧洲与国际专家共识框架（Fumagalli F,kehrer C, Groeschel S, Boelens JJ 等） | 据公开指南框架整理 | *ARSA* 基因突变与尿硫苷脂排除假性缺乏、三大临床分型（晚期婴儿型/青少年型/成人型）、GMFC-MLD 与 MRI Loes 评分、Atidarsagene autotemcel 基因治疗与异基因 HSCT 窗口期及胆囊超声随访框架 |
| 国家卫生健康委员会 | 《罕见病诊疗指南》第 49 号：异染性脑白质营养不良（Metachromatic Leukodystrophy） | 2019 版公开目录（第一批罕见病目录 #49） | 据公开目录整理 | 国内 MLD 临床分型诊断路径（白细胞 ARSA 活性 + 尿硫苷脂 + *ARSA*/*PSAP* 基因检测）、头颅 MRI 脑白质「虎纹征」与肌电图周围神经脱髓鞘评估框架 |
| 神经影像与运动分级文献 | Gross Motor Function Classification in MLD (GMFC-MLD) & MLD-Modified Loes MRI Score | Kehrer C 等（GMFC-MLD 0–6 级）及 Eichler F / Groeschel S 等（改良 Loes 0–34 分）公开文献 | 据公开文献摘要整理 | `GMFC_MLD_LEVEL`（0–6 级）与 `MRI_LOES_SCORE`（0–34 分）评估结构 |
| EMA / FDA 公开审评摘要 | Atidarsagene autotemcel (Libmeldy / Lenmeldy, OTL-200) EPAR & Prescribing Information | 2020（EMA Libmeldy）/ 2024（FDA Lenmeldy）公开监管批件摘要 | 据公开审评摘要整理 | 自体 CD34+ 造血干细胞慢病毒基因治疗适用人群（症状前晚期婴儿型 LI-MLD、症状前早发青少年型 EJ-MLD、早期症状性早发青少年型 GMFC-MLD 0–1 级且 IQ≥85）及白消安清髓后随访结构 |

> 说明：未取得完整授权原件的指南仅用于字段结构设计与术语命名对齐，不在工作台内引用具体处方条文、个体化剂量或推荐等级。

---

## 2. 专科病理机制、窗口期禁忌与胆囊监测基准

1. **分子遗传与生化脱髓鞘机制**：
   - 绝大多数 MLD 由位于 22q13.33 的 ***ARSA* 基因双等位基因致病突变**引起，导致溶酶体**芳基硫酸酯酶 A（Arylsulfatase A, ARSA）**缺乏（极少数由 10q22.1 的 *PSAP* 基因突变引起辅激活蛋白 Saposin B 缺乏）。
   - ARSA 缺乏使髓鞘重要组分 **3-O-硫酸半乳糖神经酰胺（硫苷脂，Sulfatide）** 无法脱硫酸降解，在中枢神经系统少突胶质细胞、周围神经系统雪旺细胞（Schwann cells）以及胆囊黏膜上皮、肝胆管、肾远曲小管中大量蓄积（甲苯胺蓝或结晶紫染色呈异染性褐黄色颗粒），导致**中枢脑白质与周围神经双重进行性脱髓鞘**。
   - **假性缺乏（Pseudodeficiency）鉴别红线**：普通人群中约 1%–2% 携带 *ARSA* 假性缺乏等位基因（如 `c.1049A>G` 与 `*96A>G`），其体外测得的白细胞 ARSA 活性亦可低至正常均值的 10%–15%，但体内硫苷脂代谢正常、终身不发生脑白质病；因此**确诊 MLD 必须同时具备尿硫苷脂排泄显著升高（`URINE_SULFATIDE_RATIO`）与双等位基因致病突变确认**。
2. **三大临床分型与基因型-表型关联**：
   - **晚期婴儿型（Late-Infantile MLD, LI-MLD，占 50%–60%）**：≤30 个月发病，常携带两个 0 型（Null）无效等位基因（如 `c.459+1G>A`），几乎无残余酶活性；以步态不稳、肌张力低下（周围神经受累先导）迅速转为四肢痉挛性瘫痪、构音吞咽障碍与认知视神经退化。
   - **青少年型（Juvenile MLD，占 20%–30%）**：分为**早发青少年型（Early-Juvenile, EJ-MLD，30 个月–6 岁发病）**与**晚发青少年型（Late-Juvenile, LJ-MLD，6–16 岁发病）**，常携带一个 0 型等位基因与一个保留微量活性的 R 型等位基因（或两个 R 型），以步态共济失调、学业退步、粗大运动与周围神经传导减慢起病。
   - **成人型（Adult MLD，>16 岁发病，占 15%–20%）**：常携带两个 R 型错义突变（典型如 `c.1277C>T (p.Pro426Leu)` 或 `c.542T>G (p.Ile181Ser)`），早期常表现为执行功能下降、情绪或精神行为异常，随后出现锥体束痉挛、周围神经病与尿便障碍，病程相对迁延。
3. **基因治疗与造血干细胞移植窗口期及禁忌基准**：
   - **自体 CD34+ HSC 慢病毒基因治疗（Atidarsagene autotemcel / Libmeldy / Lenmeldy / OTL-200）**：经慢病毒载体在体外将功能性 *ARSA* cDNA 导入患者自体 CD34+ 造血干细胞，经白消安（Busulfan）清髓预处理后回输，使造血后代细胞及进入脑内的单核源性小胶质细胞表达超生理水平 ARSA 酶。获批适应证严格锁定在：**症状前晚期婴儿型（PS-LI）**、**症状前早发青少年型（PS-EJ）**及**早期症状性早发青少年型（ES-EJ，需满足尚能独立行走 GMFC-MLD 0–1 级且认知未明显衰退 IQ≥85）**。
   - **异基因造血干细胞/脐血移植（Allo-HSCT / UCBT）**：主要用于**症状前或早期轻症晚发青少年型与成人型 MLD**。由于供者细胞在中枢神经系统完成小胶质细胞更替与酶交叉校正需 **6–12 个月滞后期**，对于已出现明显运动症状的晚期婴儿型或已进入快速退化期（`GMFC-MLD ≥ 2–3 级`、头颅 MRI Loes 评分高）的患者，清髓预处理与移植不仅无法阻止脱髓鞘，反而会加速神经功能恶化（临床禁忌）。
4. **硫苷脂沉积性胆囊病变监测基准**：
   - 胆汁排泄的高浓度硫苷脂在胆囊黏膜沉积，导致 MLD 患者高频出现**胆囊壁增厚、胆泥淤积、高回声或乳头状胆囊息肉（`GB_WALL_POLYP_MM`）**、胆囊炎及血胆症，且发生肠化生、不典型增生乃至早发**胆囊腺癌**的风险显著高于同龄人；国际共识推荐定期行腹部肝胆超声随访胆囊壁厚度与息肉直径（当息肉 ≥ 5–10 mm 或快速增大时需肝胆外科评估）。

---

## 3. 4 组 8 项核心指标临床数据口径

| 分组 | 字段键 | 显示名称 | 常见单位 / 范围 | 数据来源 | 边界说明 |
|---|---|---|---|---|---|
| 酶学与硫苷脂代谢 | `ARSA_ENZYME_ACTIVITY` | 芳基硫酸酯酶 A 活性 (ARSA) | nmol/h/mg | 外周血白细胞酶学检验单 | 原样记录检验单数值，追踪基线缺乏及基因治疗/HSCT 后酶重建水平，不单凭低酶活性下诊断 |
| 酶学与硫苷脂代谢 | `URINE_SULFATIDE_RATIO` | 尿硫苷脂排泄比值 (Sulfatide/Cr) | nmol/mmol Cr | 尿液质谱/生化检验单 | 原样记录尿硫苷脂与肌酐比值，确证底物蓄积（排除假性缺乏）并观察治疗后下降趋势 |
| 中枢髓鞘与粗大运动 | `MRI_LOES_SCORE` | 头颅 MRI 脱髓鞘 Loes 评分 | 0–34 分 | 头颅 MRI 影像评估报告 | 量化脑室旁白质、胼胝体、内囊、小脑脱髓鞘与脑萎缩范围，原样记录医生分值 |
| 中枢髓鞘与粗大运动 | `GMFC_MLD_LEVEL` | MLD 粗大运动分级 (GMFC-MLD) | 0–6 级 | 神经科门诊运动量表评估 | 0=正常行走，1=独走步态不稳，2=需扶持行走，3=仅能独坐，4=坐需支撑，5=仅保头控，6=丧头控 |
| 周围神经与胆囊监测 | `MEDIAN_MCV_MS` | 正中神经运动传导速度 (MCV) | m/s | 肌电图与神经传导检查 (NCS) | 反映周围神经雪旺细胞脱髓鞘导致的传导减慢程度 |
| 周围神经与胆囊监测 | `GB_WALL_POLYP_MM` | 胆囊壁厚度/息肉最大径 | mm | 肝胆腹部超声检查报告 | 监测硫苷脂在胆囊沉积引起的胆囊壁增厚或息肉最大径（mm），防范胆道并发症 |
| 基因/移植重建与症状自评 | `DONOR_CHIMERISM_VCN` | 供者嵌合率% / 基因载体拷贝数 | %（或 VCN 折算） | 移植科 STR 嵌合率或 qPCR 报告 | 记录异基因 HSCT 供者嵌合百分比（0–100%）或自体基因治疗外周血载体拷贝数指标 |
| 基因/移植重建与症状自评 | `SPASTICITY_DYSPHAGIA_GRADE` | 肌张力痉挛与吞咽困难等级 | 0–3 级（离散节点） | 患者/照护者日常症状自评 | 0=无痉挛且吞咽顺畅，1=轻度肌张力高/偶呛咳，2=中度痉挛/糊状食，3=重度痛性痉挛或鼻饲/PEG（离散节点呈现） |

---

## 4. 临床试验快照实测报告（M4 · 2026-11-25）

### 4.1 抓取方法与产出物
- **抓取脚本**：[fetch-mld-trials-2026.mjs](file:///Users/qinxiaoqiang/Downloads/mld-workbench/scripts/fetch-mld-trials-2026.mjs)
- **数据源**：ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）
- **快照日期**：`2026-11-25`
- **检索式（5 组）**：`Metachromatic Leukodystrophy`、`Arylsulfatase A Deficiency`、`Atidarsagene autotemcel MLD`、`OTL-200 Metachromatic Leukodystrophy`、`ARSA Metachromatic Leukodystrophy`
- **排除规则**：排除健康受试者专收（`healthyVolunteers === true` 且非 MLD 适应症）及与 MLD/ARSA 无关的异质研究（共排除 4 条）。
- **产出文件**：
  - [manifest.json](file:///Users/qinxiaoqiang/Downloads/mld-workbench/research/mld/manifest.json)（SHA-256 校验清单与统计元数据）
  - [trials.jsonl](file:///Users/qinxiaoqiang/Downloads/mld-workbench/research/mld/trials.jsonl)（33 条标准化 JSONL 记录）
  - [trials.sqlite](file:///Users/qinxiaoqiang/Downloads/mld-workbench/research/mld/trials.sqlite)（`trials` 表 33 行 + `source_statuses` 表 5 行，已通过 `node scripts/check-trial-snapshot.mjs .` 校验）
  - [SUMMARY.md](file:///Users/qinxiaoqiang/Downloads/mld-workbench/research/mld/SUMMARY.md)（统计汇总）
  - [trials-snapshot.json](file:///Users/qinxiaoqiang/Downloads/mld-workbench/research/trials-snapshot.json)（前端/后端直接读取的离线聚合包）

### 4.2 实测统计数据（共 33 条有效 MLD 研究）
- **检索式召回**：
  - `Metachromatic Leukodystrophy`：34 条
  - `Arylsulfatase A Deficiency`：37 条
  - `Atidarsagene autotemcel MLD`：1 条
  - `OTL-200 Metachromatic Leukodystrophy`：3 条
  - `ARSA Metachromatic Leukodystrophy`：13 条
  - 合并去重后 37 条 → 过滤排除 4 条 → **有效入库 33 条**。
- **状态分布**：活动状态 12 条（`RECRUITING` 6 条、`ACTIVE_NOT_RECRUITING` 3 条、`NOT_YET_RECRUITING` 2 条、`ENROLLING_BY_INVITATION` 1 条） + 已完成核心 MLD 试验/自然病程队列 21 条（`COMPLETED` 21 条）。
- **研究类型**：干预性（`INTERVENTIONAL`）24 条 / 观察性（`OBSERVATIONAL`）9 条。
- **临床分期（可跨多期）**：`NA` 15 条 / `PHASE2` 14 条 / `PHASE1` 8 条 / `PHASE3` 2 条。
- **治疗机制/生物标志物标签（关键词粗标）**：
  - `异基因造血干细胞/脐血移植(Allo-HSCT/UCBT)`：16 条
  - `ARSA酶活性与尿硫苷脂(Sulfatide)生物标志物监测`：15 条
  - `头颅MRI Loes脱髓鞘评分与GMFC-MLD运动分级评估`：12 条
  - `鞘内重组芳基硫酸酯酶A酶替代治疗(rhASA/SHP611/TAK-611)`：8 条（含 `NCT01510028`、`NCT01887938`、`NCT03771898` 等）
  - `自体CD34+HSC慢病毒/AAV基因治疗(Atidarsagene autotemcel/OTL-200等)`：7 条（含 OTL-200 关键试验 `NCT01560182`、冷冻制剂研究 `NCT03392987`、晚发青少年型研究 `NCT04283227`、AAV 脑内基因治疗 `NCT01801709` 等）
- **中国大陆研究中心（2 条）**：
  1. **[NCT03725670](https://clinicaltrials.gov/study/NCT03725670)**（`NOT_YET_RECRUITING`）：评估慢病毒基因治疗在异染性脑白质营养不良（MLD）中的安全性与有效性（深圳站点）；
  2. **[NCT07046338](https://clinicaltrials.gov/study/NCT07046338)**（`NOT_YET_RECRUITING`）：慢病毒造血干细胞基因治疗 MLD 临床研究（深圳 Geno-Immune Medical Institute 站点）。

### 4.3 刷新与核实策略
- 本快照为离线静态快照，前端与设置页固定显示 `快照日期：2026-11-25 · 未核实`。
- 如需更新，可再次运行 `node scripts/fetch-mld-trials-2026.mjs` 并执行 `node scripts/check-trial-snapshot.mjs .` 校验一致性；拉取成功不等于医学核实，所有入排条件与招募状态仍须以官方登记页及研究医生确认为准。
