# 《金融市场学》期末复习控制台

![Version](https://img.shields.io/badge/version-1.2.0-0284c7)
![Updated](https://img.shields.io/badge/updated-2026--12--30-059669)
![Stack](https://img.shields.io/badge/stack-React%2018%20%7C%20Vite%206%20%7C%20TypeScript%20%7C%20KaTeX-4f46e5)
![Scope](https://img.shields.io/badge/scope-Ch1--Ch7%20(排除Ch8)-d97706)

基于彭艳玲老师授课课件（`ch0`–`ch7`，共 365 页）、张亦春等《金融市场学（第 6 版）》课后原题与公开高校期末/作业题库整理的纯前端期末复习控制台与零基础分章讲义。**已全面清除 AI 自编题，并严格隔离第 8 章《利率的决定》及超纲内容**。

- 在线访问：https://coolzs77.github.io/financial-markets-study-console/
- 离线单文件汇总：[`docs/金融市场学_期末复习全书汇总.md`](docs/金融市场学_期末复习全书汇总.md)（共 95,154 字，已同步备份至 Obsidian 目录且未改动原有笔记 `金融市场学.md`）

## 系统架构与数据流

```mermaid
flowchart LR
    PPT["ch0–ch7 PPTX (365页)<br/>递归提取组合图形/OMML/图片"] --> Data["src/data/* 单一数据源<br/>速记77 · 作业14 · 6题型题库"]
    Note["课堂笔记 & 张亦春第6版"] --> Data
    Data --> MD["scripts/export_review_md.ts<br/>离线 Markdown 全书汇总"]
    Data --> App["React 18 复习控制台<br/>速记 / 作业 / 6题型专项 / 100分模考"]
    HBScript["scripts/build_handbook.mjs<br/>KaTeX 0.16 静态预渲染"] --> HB["public/handbook/sections/*.html<br/>10节 Style 1 分章讲义 + 5套主题"]
    HB -->|iframe + postMessage| App
    App --> Sync["dweet.cc 云同步 (FINMKT:) + 本地手写SVG"]
```

## 题库与 100 分模考分布

| 模块 / 题型 | 题库量 | 真实来源构成 | 模考题量 | 模考分值 | 评分与交互 |
| :--- | :---: | :--- | :---: | :---: | :--- |
| 全书速记 | 77 题 | 课件原文 | — | — | 默认无遮罩，按 `Space` 切换下划线填空遮罩 |
| 精选作业 | 14 题（每章 2 题） | 课件例题/思考题 | — | — | 覆盖课件课后题及核心计算例题 |
| 1. 名词解释 | 38 题 | 老师重点 26 · 课堂课件 12 | 5 题 | **20 分** | 居中闪卡点击翻转；模考使用胶囊按钮自评 |
| 2. 单选题 | 78 题 | 课件 1 · 教材 5 · 高校题库 72 | 6 题 | **12 分** | 自动判分、答案记忆、错题次数只增不减 |
| 3. 多选题 | 52 题 | 高校题库 52（支持 A–D/A–E） | 4 题 | **8 分** | 全对 2 分、漏选无错选得 1 分、错选 0 分 |
| 4. 判断题 | 60 题 | 课件 1 · 教材 9 · 高校题库 50 | 15 题 | **30 分** | 全卷最高权重；支持单题/整卷与错题追踪 |
| 5. 计算题 | 34 题 | 重点/课件 15 · 教材 18 · 高校案例 1 | 2 题 | **15 分（7+8）** | 可带计算器；含 Markdown 表格与 Python 核验步骤 |
| 6. 论述题 | 13 题 | 教材 4 · 高校题库 9 | 1 题 | **15 分** | 全部来自教材/期末问答/案例，配 15 分踩点评分标准 |

## 实机界面截图

### 全书速记（桌面端 1440×900）
![全书速记桌面端](docs/images/recitation-desktop.png)

### 判断题专项（T2 耳签 + 单行 28px 工具栏 + L4 零位移卡头）
![判断题专项桌面端](docs/images/practice-tf-desktop.png)

### 100 分全真模拟试卷
![期末模考桌面端](docs/images/mock-exam-desktop.png)

### Style 1 零基础分章讲义（5 套正交主题 + 划词眉批 + 纯 SVG 手写层）
![分章讲义桌面端](docs/images/handbook-style1-desktop.png)

### 高频计算公式与符号速查表（`formulas.html`）
![公式速查桌面端](docs/images/handbook-formulas-desktop.png)

### 移动端适配（375×812）
![移动端375](docs/images/mobile-375.png)

## 原课件 7 处已核验笔误勘误

1. `ch4 P02` 目录编号：后两节均误标为 `4.4`，正确为 `4.4 中国债券市场介绍` 与 `4.5 债券价值分析`。
2. `ch4 P62` 估值不等式：误写“净现值 > 0，P > V，低估”，正确为 `NPV = V − P > 0` 即 `P < V` 时低估买入。
3. `ch5 P73` 市盈率公式标注：分母中文误标 `r(盈利增速) - g(贴现率)`，正确为 `r(贴现率) - g(盈利增速)`。
4. `ch5 P74–77` 例题文字混淆：算式变化的是贴现率 `r`（0.20 → 0.18，g 保持 0.16），而非题干所写盈利增速。
5. `ch7 P30` 多头套保措辞：“出售”应为“采购/购买”。
6. `ch2 P16` 表 2-1 行标题：标“每季/每月/每周/每天连续复利”，实际数值为对应频次下的有效年利率。
7. `ch3 P49` 定存利率对比：“1 年期定存基准利率 4.25%”应为 3 年期。

## 本地开发与验证命令

```powershell
npm install
npm run dev
npm run export:md
npm run build:handbook
npx tsc --noEmit
npx tsx tests/verifyData.ts
npx tsx tests/verifyHomeworkHierarchy.ts
npx tsx tests/verifyPracticeUI.tsx
node verify_suite.mjs
npm run build
npm run deploy
```

## 系统边界说明

- **题库真实性边界**：`v1.2.0` 起已彻底移除 `mock_synthesis`（考纲仿真/AI 自编题），全部 366 条记录仅来自：① 彭艳玲老师 `ch0`–`ch7` 授课课件与例题；② 本地张亦春《金融市场学（第 6 版）》课后习题；③ 两篇公开高校题库（知乎 `p/530640512` 期末复习题与 `p/453046743` 作业/复习重点原图），并经逐题去重、考纲过滤与错答勘误。
- **考纲排除边界**：严格排除第 8 章《利率的决定》、债券久期/凸性专章（保留课件第 7 章例 7-5）、资产证券化、权证、投资组合/CAPM、有效市场假说（EMH）及 B-S 期权定价。
- **云端同步边界**：基于 `https://dweet.cc` 与 `FINMKT:` 离线同步码，手写笔迹（`fm_stylus_v1:*`）与划词批注（`hb_text_anno_v1:financial-markets:*`）仅保存在当前浏览器本地，不会上传到公共 KV。
- **未生成 PDF 讲义**：按用户确认，本仓库仅交付 Web 控制台、分章离线 HTML 讲义与汇总 Markdown 文件。

## 更新日志 (Changelog)

| 版本 | 日期 | 主要变更 |
| :--- | :--- | :--- |
| `v1.2.0` | 2026-12-30 | **彻底清除全部 AI 自编题并接入三大真实题源**：移除 `mock_synthesis` 来源类别，新增 `university_bank`（高校题库，teal 配色）；清空并重建 5 套专项题库（单选 78、多选 52、判断 60、计算 34、论述 13，连同速记 77 / 作业 14 / 名词 38 共 366 项真实记录）；全部 18 道教材计算题与三角套汇案例均经 Python 独立验算，并纠正原帖多处答案笔误；同步重写 `pptRefs.ts`、加强 `verifyData.ts`（70/70 通过，370 条 KaTeX 零报错）、更新 Markdown 汇总（95,154 字）。 |
| `v1.1.0` | 2026-12-30 | 全面对齐标准控制台母版（精算 v1.7.0 / 宏观 v2.4.0）：修复 24 处无效 `data-active` 为 `.is-active`；重构 `App.tsx` / `RightSidebar.tsx`（三标签+6列矩阵+模考6大题锚点）/ `PracticeCanvas.tsx`（T2统计+5图标导航+全快捷键+L4 0px位移）/ `PracticePaperView.tsx` / `MockExamCanvas.tsx`（单张连续实体试卷+全宽顶栏）；速记 ID 重排为 `1..77` 并补齐 `pptRefs.ts`（清理正文首行出处）；补强 Ch1–Ch7 `<h3>`/推导块/例题与 `formulas.html` 23 条公式及符号表；修复 `1440px` 模考顶栏挤压、独立讲义 FAB 重叠及 `justify-between` 题干位移；真机 Chrome E2E 30/30 通过。 |
| `v1.0.0` | 2026-12-30 | 首发上线：完成 ch0–ch7 全量抽取与例题验算、331 项单一数据源题库、判断题一等支持与多选题漏选计分、100 分全真模考、10 节 Style 1 分章静态讲义及自动化/真机双端验收。 |
