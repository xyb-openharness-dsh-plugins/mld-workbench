# 开发实施计划（DEV-PLAN）

- **项目**：小髓宝 MldPal · 异染性脑白质营养不良工作台（`@xyb-community/mld-workbench` · 罕见病 #49）
- **日期**：`2026-11-25`
- **研究与临床核实声明**：**0 患者访谈 / 0 临床审核**。本计划按 M0–M6 阶段拆分交付物、文件边界与验收门禁。

---

## 1. 里程碑与分工矩阵

| 里程碑 | 目标与交付物 | 负责角色 | 文件边界 | 验收门禁 |
|---|---|---|---|---|
| **M0–M1 规格与临床研究文档** | 补全 10 份本病种原创文档（`SPEC`、`DEV-REQUIREMENTS`、`DEV-REQUIREMENTS-2026-11-25`、`DIFF-MATRIX`、`PATIENT-FLOW`、`SCENARIOS`、`USER-RESEARCH`、`INTERACTION-DESIGN`、`CLINICAL-DATA`、`DEV-PLAN`），注明 0 患者访谈/0 临床审核，突出 *ARSA* 基因突变致芳基硫酸酯酶 A 缺乏与硫苷脂蓄积、中枢及周围神经脱髓鞘、临床分型（晚期婴儿型/青少年型/成人型）、GMFC-MLD 粗大运动分级、头颅 MRI Loes 评分、基因治疗（Atidarsagene autotemcel / Libmeldy）与异基因 HSCT 窗口期与禁忌、胆囊壁增厚/胆囊息肉超声监测及 4 组 8 项指标对齐，零他病种残留 | `mld-analyst` | `docs/*.md` | `check-conformance.mjs` 文档项全绿；全局 grep 无他病种残留词 |
| **M4 临床试验快照库** | 编写 `scripts/fetch-mld-trials-2026.mjs`，从 ClinicalTrials.gov API v2 抓取真实 MLD 研究，产出 `research/mld/` 四件套（`manifest.json`, `trials.jsonl`, `trials.sqlite`, `SUMMARY.md`）与 `research/trials-snapshot.json`（实测 **33 条**，含 2 条中国深圳站点） | `mld-analyst` | `scripts/fetch-mld-trials-2026.mjs`, `research/mld/*`, `research/trials-snapshot.json` | `node scripts/check-trial-snapshot.mjs .` 返回 `PASS` |
| **M2 原型基线（v0.1）** | 交付可交互 `prototypes/v0.1/`：温润青金石 / 深海松柏主题（`#1e566e` / `#143c4d` / `#f4f8fa`）、9 大一级菜单、26 条叶子路由、A/B 双档案（A 晨晨 6 岁早发青少年型 MLD，*ARSA* 复合杂合，GMFC-MLD 1 级完成自体 HSC 基因治疗 Atidarsagene autotemcel 后随访；B 林悦 22 岁成人型 MLD，*ARSA* p.Pro426Leu 纯合，异基因造血干细胞移植术后嵌合率与胆囊息肉随访）+新建档案、移植窗口期与胆囊/防误吸置顶警示、4 组 8 项 194px 3D 翻转卡（`ARSA_ENZYME_ACTIVITY`, `URINE_SULFATIDE_RATIO`, `MRI_LOES_SCORE`, `GMFC_MLD_LEVEL`, `MEDIAN_MCV_MS`, `GB_WALL_POLYP_MM`, `DONOR_CHIMERISM_VCN`, `SPASTICITY_DYSPHAGIA_GRADE`）与一图秀、顶/底 `add-treatment` + `<dialog>`、35 号四段临床试验匹配、唯一源 `primer-data.js` | `mld-builder` | `prototypes/v0.1/*` | `probe-mld-m2.mjs`、`probe-disease-primer.mjs`、`probe-page-view.mjs`、`check-css-classes.mjs` |
| **M3 生产装配与后端契约** | 将原型同步提升至 `public/`（全局名 `window.MLD_APP` 与 `[mldpal]`），完善 `dsh/index.js`（API + UI 静态路由）、`src/client.js`（原生直挂 `conversation`）、`lib/trial-match.js`（三态匹配纯函数）及 `README.md` 四段疾病概要与 10 张截图墙 | `mld-builder` | `public/*`, `dsh/*`, `lib/*`, `src/*`, `README.md` | `check-ui-parity.mjs`、`check-trial-chain.mjs`、`check-trial-matching.mjs`、`check-agent-pane-contract.mjs` |
| **M5 测试与全量门禁** | 编写 `test/*.test.mjs` 覆盖档案 CRUD、8 项指标归一化、三态试验匹配（健康人群/非 MLD 异质研究排除 `pct: 0` 与 `<2` 守卫）、私密感受三出口零泄漏、API 路由与 UI 静态服务 | `mld-builder` / `mld-auditor` | `test/*.test.mjs` | `npm run check` + `npm run audit` 全绿 |
| **M6 视觉截图、打包与独立审计** | 运行 `capture-shots.mjs` 生成 10 张 `docs/shots/v0.1/` 截图，`npm pack` 打出 `xyb-community-mld-workbench-0.1.0.tgz`，由 `mld-auditor` 完成独立只读验收 | `mld-builder` / `mld-auditor` | `docs/shots/v0.1/*`, `*.tgz` | 三套探针全过、截图实看无缺陷、0 他病种残留 |

---

## 2. 关键风险与缓解措施

1. **ARSA 假性缺乏误判与基因治疗/HSCT 窗口期禁忌漏警示风险**：普通人群 *ARSA* 假性缺乏等位基因可致体外低酶活性；同时已进入快速运动认知退化期（如 `GMFC-MLD ≥ 2–3 级`）的患者行清髓移植不仅难获益且可能加速脑白质恶化。
   - **缓解**：在总览看板、档案与基因分型、神经与胆囊专护、复诊病历摘要四大核心出口置顶展示「酶活性+尿硫苷脂+基因三位一体核对、严守基因治疗/HSCT 窗口期禁忌与定期胆囊超声监测」，严禁出现任何自动下达诊断或推荐立即移植/切胆囊的误导文案。
2. **试验匹配误导与非 MLD 研究混入风险**：公开数据库中检索溶酶体或脑白质病易混入健康志愿者药代研究或非 MLD 适应症试验。
   - **缓解**：在 `fetch-mld-trials-2026.mjs` 抓取层与 `trial-match.js` 匹配层双重硬性排除健康受试者专收及非 MLD 异质研究（`pct: 0`）；治疗机制标签单列展示不进分母，可对照项 `< 2` 不输出百分数，固定展示「不是入组资格」与快照日期 `2026-11-25`。
3. **跨仓底本残留与私密泄漏风险**：多仓并行开发易出现他病种词残留。
   - **缓解**：私密感受区在导出、打印与 AI 草稿三出口强制隔离并由单测与浏览器探针双重校验；全仓新建文档与代码均以 `check-derivative-leftovers.mjs` 与跨病种禁用词表做硬门禁扫描，确保零命中。
