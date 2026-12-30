# 《金融市场学》期末复习控制台 研发日志 (DEV_JOURNAL)

---

## 第 1 轮 [2026-12-30 16:40]：从零构建 Ch1–Ch7 复习控制台、判断题一等支持与 Style 1 分章讲义

### 1. 本轮需求与目标 (User Intent & Goal)
- 用户提供了彭艳玲老师《金融市场与机构》课件目录（`ch0`–`ch8` 共 9 份 PPTX 及张亦春第 6 版参考教材 PDF）和课堂划重点笔记（`E:\Markdown\Obsidian\二学位\05 金融市场学\金融市场学.md`），要求参考 `course-study-console` 规范构建复习控制台与零基础分章讲义，并同步输出离线汇总 Markdown 文件（明确**不需要 PDF 讲义**，且不改动原有 Obsidian 笔记）。
- 考核硬边界：仅覆盖第 1–7 章（365 页），严格排除第 8 章《利率的决定》（28 页）；期末 100 分结构固定为：名词解释 5×4=20、单选 6×2=12、多选 4×2=8（错选不得分、漏选得 1 分）、判断 15×2=30、计算 2 题（7+8=15）、论述 1 题（3 小问=15），可带计算器。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **阶段 0 课件无损抽取与验算**：编写临时 Python 脚本递归解析 `ch0`–`ch7` 的顶层文本框、`GROUP` 组合图形（`shape_type == 6`，共 246 页）、表格、SmartArt（`ppt/diagrams/data1.xml`）和 OMML 原生公式（50 页），导出低文字图片页并人工核对 `ch3 P15`、`ch4 P13/14/16/40/42`、`ch5 P39`、`ch7 P22/26/28/29/52`；并用 Python 独立验算全部计算例题，登记 7 处 PPT 笔误。
- **独立命名空间与存储隔离**：基于 [`actuarial-study-console`](file:///e:/workspace/actuarial-study-console) v1.7.0 骨架复制到 [`e:\workspace\financial-markets-study-console`](file:///e:/workspace/financial-markets-study-console)，完整隔离存储键：`fm_study_v1`（[`useStudyState.ts`](file:///e:/workspace/financial-markets-study-console/src/hooks/useStudyState.ts)）、`fm_stylus_v1:`（[`annotationStorage.ts`](file:///e:/workspace/financial-markets-study-console/src/services/annotationStorage.ts)）、`FINMKT:` / `fm_study_v1:`（[`syncService.ts`](file:///e:/workspace/financial-markets-study-console/src/services/syncService.ts)）、`hb_text_anno_v1:financial-markets:`（[`handbook-annotations.js`](file:///e:/workspace/financial-markets-study-console/public/handbook/handbook-annotations.js)）、`fm_mock_exam_draft`、`fm_practice_view_mode`、`fm_practice_exam_mode`。
- **单一数据源（331 项）**：
  - [`types.ts`](file:///e:/workspace/financial-markets-study-console/src/data/types.ts)：定义 `scoreMultiChoice(selected, correct, 2, 1)` 实现漏选得 1 分、错选/空选 0 分；
  - [`chapters.ts`](file:///e:/workspace/financial-markets-study-console/src/data/chapters.ts) 与 [`handbookSections.ts`](file:///e:/workspace/financial-markets-study-console/src/data/handbookSections.ts)（7 章 / 10 节讲义）；
  - [`recitation.ts`](file:///e:/workspace/financial-markets-study-console/src/data/recitation.ts)（77 题）、[`homework.ts`](file:///e:/workspace/financial-markets-study-console/src/data/homework.ts)（14 题，每章 2 题）、[`terminology.ts`](file:///e:/workspace/financial-markets-study-console/src/data/terminology.ts)（38 题）；
  - [`examChoice.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examChoice.ts)（63 题）、[`examMulti.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examMulti.ts)（35 题）、[`examTf.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examTf.ts)（77 题）、[`examCalc.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examCalc.ts)（18 题）、[`examEssay.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examEssay.ts)（9 题，均按背景材料 + 3 小问 = 15 分编制）；
  - [`examData.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examData.ts)：实现按章节均衡抽取 33 题合计 100 分的 `generateMockExamPaper()`。
- **前端画布适配与升级**：重写 [`MockExamCanvas.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/MockExamCanvas.tsx)、[`PracticePaperView.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/PracticePaperView.tsx)、[`PracticeCanvas.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/PracticeCanvas.tsx)、[`RightSidebar.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/RightSidebar.tsx)、[`App.tsx`](file:///e:/workspace/financial-markets-study-console/src/App.tsx)，完整激活判断题 (`tf`) 单题/整卷/错题累加/云同步与多选题漏选计分，保持全站零原生 `<select>`。
- **Style 1 分章静态讲义**：编写 [`scripts/build_handbook.mjs`](file:///e:/workspace/financial-markets-study-console/scripts/build_handbook.mjs) 与内容模块，以本地 KaTeX `0.16.21` 静态预渲染生成 10 个 `public/handbook/sections/*.html` 及合并版 `index.html`，接入 5 套正交讲义主题、划词眉批纸及纯矢量 `<svg class="hb-stylus-svg">` 手写层。
- **离线 Markdown 汇总**：编写并执行 [`scripts/export_review_md.ts`](file:///e:/workspace/financial-markets-study-console/scripts/export_review_md.ts)，输出 84,805 字到 `docs/` 与 Obsidian 目录。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
1. **问题现象**：`build_handbook.mjs` 静态渲染 `ch3.html` 时抛 `KaTeX parse error: Expected 'EOF', got '&' at position 5: y_D &lt; y_{BE}`。
   - **根因 (RCA)**：讲义正文 HTML 字符串中预先将 `<` 写为 HTML 实体 `&lt;`，直接传入 `katex.renderToString()` 导致 KaTeX 把 `&` 解析为对齐符而非小于号。
   - **解法**：在 `renderStaticMath()` 前增加 `unescapeMathEntities()` 还原 `&lt;` / `&gt;` / `&amp;` 后再调用 KaTeX。
2. **问题现象**：`verify_suite.mjs` 报告 `intro.html: leaked ch8 content`。
   - **根因 (RCA)**：`intro.html` 的排除说明里写了原章关键词“可贷资金理论/利率风险结构与期限结构”，触发了防泄露正则。
   - **解法**：改为不含关键词的客观排除声明“第 8 章《利率的决定》明确不考，本控制台与讲义已全站严格剔除该章全部内容”，确保静态正则对正文保持零容忍。
3. **问题现象**：真机 Chrome 检查出现 1 条控制台 404（`http://localhost:4173/favicon.ico`），且看图发现移动端 `375px` 卡片数字 `1.` 贴近道林考卷装订孔、模考吸顶条在 `main` 滚动容器内 `sticky top-14` 偏移了 56px。
   - **根因 (RCA)**：`index.html` 缺少 favicon 声明；`main` 自身为独立滚动容器时 `sticky` 应相对容器顶部 `top-0` 而非视口 Header；道林纸装订孔位于卡片左侧约 14–18px。
   - **解法**：在 `index.html` 添加内联 SVG favicon；`MockExamCanvas.tsx` 顶栏改为 `sticky top-0`；`PracticeCanvas.tsx` 与 `PracticePaperView.tsx` 移动端内边距调整为 `pl-7 pr-4 py-5 sm:p-7`。
4. **问题现象**：`verifyData.ts` 提示 2 条 KaTeX `unicodeTextInMathMode` 警告（`3000万`、`60万`）。
   - **解法**：在 `src/data/examChoice.ts` 改为 `3000\text{万}` 与 `60\text{万}`，消除全部警告。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

#### 4.1 端到端数据与交付流水线
```mermaid
flowchart LR
    A["ch0–ch7 PPTX<br/>(GROUP + SmartArt + OMML)"] --> B["scratch/ppt_full_dump.md<br/>+ 图片视觉核验"]
    B --> C["Python 例题独立验算<br/>(检出7处笔误)"]
    C --> D["src/data/*<br/>331项单一真理源"]
    D --> E["docs/全书汇总.md<br/>+ Obsidian 副本"]
    D --> F["React 控制台<br/>(6题型 + 100分模考)"]
    G["build_handbook.mjs<br/>KaTeX 0.16 静态预渲染"] --> H["sections/*.html (10节)<br/>+ index.html"]
    H -->|iframe postMessage| F
```
**机制解析**：上游课件经过递归 XML 提取与 Python 独立数值验算后沉淀为单一数据源 `src/data/*`，同步驱动在线控制台、离线 Markdown 汇总与 100 分模考；静态讲义在构建期完成公式预渲染并通过本地 20 个 `.woff2` 字体离线运行，彻底消除 CDN 失败与运行时渲染抖动。

#### 4.2 客观题作答、漏选计分与只增不减错题状态机
```mermaid
stateDiagram-v2
    [*] --> 未作答
    未作答 --> 已作答正确: 单选/判断命中 或 多选全对(+2分)
    未作答 --> 已作答错题: 单选/判断错 或 多选错选(0分)/漏选(+1分)
    已作答错题 --> 未作答: 点击「重做本题」(保留错 N 次)
    已作答正确 --> 未作答: 点击「重做本题」
    已作答错题 --> 已作答正确: 重新答对(仍保留历史错 N 次)
```
**机制解析**：`useStudyState.ts` 将当前作答（`practice*Answers`）与历史错题计数（`practice*WrongCounts`）彻底解耦。用户点击「重做本题」或「清空本页签作答」只清除作答选择，严禁清零历史错题计数，保证错题本追踪真实可靠。同时 `syncService.ts` 将 `tf` 与 `multi` 全部字段纳入 `FINMKT:` 紧凑编解码，实现跨端同步无损往返。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- 桌面端 `1440×900` 刷题工具栏保持严格单行：`topDiff = 0px`、`scrollW = clientW = 784px`、全部 Scheme-1 按钮高度精准 `28px`；
- L4 统一卡头将来源、错题计数、`重做本题` 与 `批注` 置于同一行，真机实测作答前后题干相对位移 `before = 89px, after = 89px`（严格 `0px`）；
- 分章讲义 `ch5.html` 实测 `0` `<canvas>`、`1` SVG 手写层、行高比 `1.98`、`420px → 1440px` 缩放底部尾白 `105px < 120px`。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
```powershell
npx tsc --noEmit                         # 0 errors
npx tsx scripts/export_review_md.ts      # 84805 chars, 0 leftover \(/\), balanced $
npx tsx tests/verifyData.ts              # 43 passed, 0 failed (327 KaTeX formulas OK)
npx tsx tests/verifyHomeworkHierarchy.ts # 14 passed, 0 failed
npx tsx tests/verifyPracticeUI.tsx       # 35 passed, 0 failed
node verify_suite.mjs                    # 10 passed, 0 failed
npm run build                            # built in ~10s
```
- 真机 Chrome 双端 E2E 验收脚本：初跑 26/27 通过（唯一失败为 `/favicon.ico` 404），修补 favicon、移动端装订孔内边距与模考吸顶偏移后重测复核。
