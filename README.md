# 小髓宝 MldPal · 异染性脑白质营养不良工作台（`@xyb-community/mld-workbench`）

> 面向异染性脑白质营养不良（Metachromatic Leukodystrophy · MLD · 罕见病 #49 · ORPHA:512）患儿家长、成人型患者本人及授权照护者的**本机优先**全流程整理工作台。
> **重要边界声明**：当前为 `v0.1.0`（0 患者访谈 · 0 临床审核），内置 A/B 双档案均为虚构合成模拟示例；本工作台仅做本机数据整理与复诊沟通准备，不做诊断、不推算分型或预后、不推荐处方用药，所有医疗解读均归主诊医生。

## 疾病概要

### 1. 定义

异染性脑白质营养不良（MLD，ICD-10: E75.25）是一种常染色体隐性遗传的溶酶体贮积症，主要由 *ARSA* 基因双等位变异导致芳基硫酸酯酶 A（ARSA）缺乏（极少数由 *PSAP* 基因变异引起鞘脂激活蛋白 B 缺乏），造成硫苷脂（Sulfatide）在中枢神经白质、周围神经髓鞘及胆囊上皮持续蓄积。临床确诊通常需要外周血白细胞 ARSA 酶活性降低、尿硫苷脂排泄显著升高与 *ARSA*/*PSAP* 基因变异检测三者相互印证，以排除单纯 ARSA 伪缺陷等位基因干扰。

### 2. 医学资料规范和指南情况

- **NCBI GeneReviews — Arylsulfatase A Deficiency (NBK1130)**：对齐 *ARSA*/*PSAP* 基因型原话照录、伪缺陷排除、酶学与尿硫苷脂检测口径。
- **MLD 国际共识量表**：对齐头颅 MRI 白质脱髓鞘 Loes 评分（0–34 分）与粗大运动功能分级 GMFC-MLD（0–6 级），界面仅原话照录，绝不自动推算。
- **EMA / FDA 公开审评摘要（Atidarsagene autotemcel）**：对齐自体 HSC 基因治疗回输随访、载体拷贝数（VCN）与长期监测字段。
- **ClinicalTrials.gov API v2 离线快照（2026-11-25）**：收录 33 条 MLD 相关研究（含中国深圳研究中心 2 条），全部标注「登记状态未核实」。

### 3. 目前治疗全景概要

MLD 的疾病修饰干预高度关注早期窗口期（症状前或极早期阶段），包括自体造血干细胞基因治疗（Atidarsagene autotemcel）与异基因造血干细胞移植（Allo-HSCT），同时贯穿全病程的解痉（如巴氯芬，严禁骤停）、防误吸、营养支持与胆囊超声随访同样关键。本台聚焦 **4 组 8 项** 核心指标：

1. **酶活性与底物代谢**：白细胞 ARSA 酶活性（`ARSA_ENZYME_ACTIVITY`）、尿硫苷脂 / 肌酐比值（`URINE_SULFATIDE_RATIO`）
2. **脑白质影像与运动功能**：头颅 MRI Loes 评分（`MRI_LOES_SCORE`）、GMFC-MLD 粗大运动分级（`GMFC_MLD_LEVEL`）
3. **周围神经与胆囊监测**：正中神经传导速度 MCV（`MEDIAN_MCV_MS`）、胆囊壁厚 / 息肉最大径（`GB_WALL_POLYP_MM`）
4. **基因 / 移植嵌合与日常照护**：供者嵌合率 / 修饰细胞比例（`DONOR_CHIMERISM_VCN`）、肌张力痉挛与吞咽困扰自评（`SPASTICITY_DYSPHAGIA_GRADE`，一图秀离散节点不连线）

### 4. 发展趋势

近年国际与中国研究中心持续推进慢病毒造血干细胞基因治疗（如深圳中心登记研究 NCT07046338 / NCT03725670）、鞘内重组芳基硫酸酯酶 A（rhASA）替代研究及自然病程生物标志物队列。本台临床研究模块提供三要素卡片与 35 号粗筛评分方块，严格排除健康人群与预防性疫苗试验（硬性条件不满足 `pct: 0`）。

## 界面实渲截图墙（`v0.1.0`）

| 1. 看板总览（档案 A 晨晨 · 基因治疗随访） | 2. 4 组 8 项 194px 3D 翻转指标卡（档案 B 林悦） |
| :---: | :---: |
| ![看板总览](docs/shots/v0.1/01-dashboard-overview.png) | ![翻转指标卡](docs/shots/v0.1/02-metrics-cards-flip.png) |
| **3. 多指标病情一图秀（曲线 + 泳道 + 离散节点）** | **4. 治疗历程与专科新增弹窗** |
| ![一图秀](docs/shots/v0.1/03-timeline-chart.png) | ![治疗历程弹窗](docs/shots/v0.1/04-treatment-dialog.png) |
| **5. ARSA / PSAP 基因与酶学确诊原话** | **6. 周围神经传导与胆囊息肉超声随访** |
| ![基因与酶学原话](docs/shots/v0.1/05-mld-genetics-arsa.png) | ![神经与胆囊随访](docs/shots/v0.1/06-care-nerve-gallbladder.png) |
| **7. 临床试验三要素与 35 号粗筛匹配** | **8. 资料库与报告原文** |
| ![临床试验匹配](docs/shots/v0.1/07-trials-match.png) | ![资料库](docs/shots/v0.1/08-records-docs.png) |
| **9. 复诊问题与私密隔离区（is_private=1）** | **10. 疾病概要四段科普抽屉（36 号）** |
| ![私密隔离区](docs/shots/v0.1/09-visits-private.png) | ![疾病概要](docs/shots/v0.1/10-disease-primer.png) |

## 开发与校验命令

```bash
# 构建版本、客户端外壳与 public/ 定点移植
npm run build

# 全量静态门禁（双门禁前置）与 17 项单元测试
npm run check

# 规范一致性审计（44/45 通过）
npm run audit

# 真实无头浏览器探针与 10 张截图墙
node scripts/probe-mld-m2.mjs
node scripts/capture-shots.mjs

# 打包 DSH 插件产物
npm pack
```
