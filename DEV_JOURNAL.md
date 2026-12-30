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

---

## 第 2 轮 [2026-12-30 17:40]：全面对齐标准控制台母版（修复 6 大类偏离与 3 处真机视觉瑕疵）

### 1. 本轮需求与目标 (User Intent & Goal)
- 用户检查上线后的 `v1.0.0` 发现“整体很乱、很没有规范”，明确要求对照同工作区既有标准控制台（`actuarial-study-console` v1.7.0、`macroeconomics-study-console` v2.4.0、`econometrics-study-console` v2.5.0）和 `course-study-console` 规范逐项排查差异并全面重构对齐；
- 确认事项：`recitation.ts` ID 由 `101..711` 重排为连续 `1..77`；补强 Ch1–Ch7 与 `formulas.html` 讲义深度；继续**不生成 PDF 讲义**，且不修改原有 Obsidian 笔记 `金融市场学.md`；
- 过程中用户追问“为什么第一版会出那么多错误”，要求如实复盘根因并沉淀入错题本。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **数据层规范化**：
  - [`src/data/recitation.ts`](file:///e:/workspace/financial-markets-study-console/src/data/recitation.ts)：77 道速记 ID 规范重排为连续 `1..77`，移除正文首行 `根据课件（...）`；
  - [`src/data/homework.ts`](file:///e:/workspace/financial-markets-study-console/src/data/homework.ts) 与 [`src/data/examCalc.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examCalc.ts)：提取 14 道作业与 17 道计算题首行 `根据课件（...）`，正文直接以 `*（一）...*` 起笔；
  - [`src/data/pptRefs.ts`](file:///e:/workspace/financial-markets-study-console/src/data/pptRefs.ts)：补齐全部 8 张页码映射表（`RECITATION_PPT_REFS` 77、`HOMEWORK_PPT_REFS` 14、`TERM_PPT_REFS` 38、`CHOICE_PPT_REFS` 63、`MULTI_PPT_REFS` 35、`TF_PPT_REFS` 77、`CALC_PPT_REFS` 18、`ESSAY_PPT_REFS` 9），对齐 `stripTrailingPptTag()` 正则；
  - [`src/data/chapters.ts`](file:///e:/workspace/financial-markets-study-console/src/data/chapters.ts) 与 [`src/data/index.ts`](file:///e:/workspace/financial-markets-study-console/src/data/index.ts)：补导出 `chaptersMeta`。
- **五大核心组件回归精算母版**：
  - [`src/components/RightSidebar.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/RightSidebar.tsx)：恢复 747 行级三标签（`题号 | 大纲 | 名词`）、`w-80` 宽度、6 列实心蓝/绿/黄题号矩阵、7 章 37 节大纲进度树、38 条名词实时搜索与相关置顶、模考 6 大题跳转（`sec-terms`、`sec-choice`、`sec-multi`、`sec-tf`、`sec-calc`、`sec-essay`）；
  - [`src/components/PracticeCanvas.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/PracticeCanvas.tsx)：适配 6 大题型（`terms | choice | multi | tf | calc | essay`），全部 `data-active` 改为 `.is-active`，恢复 T2 耳签右统计（`已掌握 / 已收藏`）、`ClayQuestionNav` 5 图标（含绿眼显隐与沉浸按钮）、全 6 Tab 键盘快捷键（`←/→/J/K/Space/M/S/F`）、`stemMode` 试卷正文字体、L4 统一卡头（移除底部重复 `☆ 收藏`），并修复卡片与 `StylusOverlay` 去掉 `justify-between`（底栏改 `mt-auto`）实现真正 `0px` 题干位移；
  - [`src/components/PracticePaperView.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/PracticePaperView.tsx)：整卷模式支持 `tf` 与 `multi` 漏选计分（2/1/0），清除全部 `data-active`；
  - [`src/components/MockExamCanvas.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/MockExamCanvas.tsx)：回归单张连续 `.book-page` 实体试卷与全宽固定顶栏（大号倒计时 + `返回模考封面` + 绿色实心 `交卷评分`），精确对齐 6 个 `id="sec-*"` 锚点，并将内联 6 大题提示调整为 `hidden 2xl:flex` 避免 `1440px` 双侧栏下挤压右侧按钮；
  - [`src/App.tsx`](file:///e:/workspace/financial-markets-study-console/src/App.tsx)：恢复 `React.lazy` 懒加载、`{!isImmersiveActive && <Header />}`（按 `F` 真隐藏顶栏）、`<main>` 单层滚动结构、6 Tab 独立索引持久化、当前章节筛选计数与 `LeftSidebar` 快捷筛选联动。
- **Style 1 讲义深度与排版优化**：
  - [`public/handbook/handbook-section.css`](file:///e:/workspace/financial-markets-study-console/public/handbook/handbook-section.css)：新增 `.spec-table td.nowrap` / `.num` 消除 `名词解释`、`20 分` 折行；
  - [`public/handbook/handbook-annotations.css`](file:///e:/workspace/financial-markets-study-console/public/handbook/handbook-annotations.css)：独立页 `.hb-anno-fab` 从 `right: 256px` 调至 `right: 292px`，彻底消除与 `.hb-theme-fab` 的重叠；
  - [`scripts/handbook_chapters_a.mjs`](file:///e:/workspace/financial-markets-study-console/scripts/handbook_chapters_a.mjs) & [`scripts/handbook_chapters_b.mjs`](file:///e:/workspace/financial-markets-study-console/scripts/handbook_chapters_b.mjs)：为 Ch1–Ch7 补足 `<h3>` 小节、`<aside class="intuition-note">`、`<details class="derivation" open>` 分步推导与 3–4 道例题；`formulas.html` 扩充至 23 条公式（`eq-key=16`, `eq-plain=7`）+ 符号速查表 + 计算器 4 大防错口诀。
- **测试套件强化**：更新 [`tests/verifyData.ts`](file:///e:/workspace/financial-markets-study-console/tests/verifyData.ts)（新增 `recitation` `1..77` 与 `pptRefs` 覆盖检查）与 [`tests/verifyPracticeUI.tsx`](file:///e:/workspace/financial-markets-study-console/tests/verifyPracticeUI.tsx)（新增全站 `data-active===0`、`.is-active`、`RightSidebar` 三标签、模考 6 锚点匹配检查）。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
1. **问题现象**：第一版 T2 耳签不凸起、筛选药丸全灰、`单题|整卷` 与 `考场` 激活不变色，右侧栏无大纲/名词/模考跳转，按 `F` 不隐藏顶栏。
   - **根因 (RCA)**：第一版未在 `actuarial` 母版上增量适配，而是推倒重写了 5 个核心组件，丢失了 2,500+ 行标准实现，并凭记忆误把 `src/index.css` 的 `.is-active` 类写成无效的 `data-active="true"`（24 处）。
   - **解法**：直接基于 `actuarial-study-console` v1.7.0 对应文件回归母版架构，仅保留金融市场学 6 题型（含 30 分判断与多选 2/1/0 漏选计分）与 `fm_*` 命名空间，全站清零 `data-active`。
2. **问题现象**：SSR 测试捕获 `PracticeCanvas[multi]` 在已作答状态下首屏未显示 `选对/漏选`。
   - **根因 (RCA)**：`pendingMultiKeys` 仅在 `useEffect` 中从 `multiAnswers` 同步，而 SSR（及切换瞬间首帧）不执行 `useEffect`。
   - **解法**：用 `useState` 惰性初始化同步 `multiAnswers`/`choiceAnswers`/`tfAnswers`，渲染时优先读取 `submittedMultiKeys || pendingMultiKeys`。
3. **问题现象**：真机 E2E 复测捕获 L4 题干展开解析后从 `88px` 移到 `73px`（`-15px`）；人工看图发现 `1440px` 模考顶栏右侧 `交卷评分` 被挤出可视区，独立 `formulas.html` 右下角 `划词 0` 与 `配色: ほぼ日手账` 重叠。
   - **根因 (RCA)**：`StylusOverlay` 上残留 `justify-between` 导致高度变化时题干居中漂移；`MockExamCanvas` 顶栏 `lg:flex` 6 大题文字在双侧栏打开时占宽过多；`.hb-anno-fab` 未留足主题按钮宽度。
   - **解法**：移除 `justify-between` 改用底栏 `mt-auto`；模考内联大题条改为 `hidden 2xl:flex`（`1440px` 由右侧栏承担跳转）；`.hb-anno-fab` 调至 `right: 292px`。复测后题干位移严格 `0px`（`before=73, after=73`），30/30 E2E 全绿。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

#### 4.1 母版对齐前后的核心组件边界图
```mermaid
flowchart LR
    subgraph V1["v1.0.0 偏离状态（从零重写）"]
        A1["App 634行<br/>无 lazy / F不藏Header"] --> R1["RightSidebar 197行<br/>仅简易列表"]
        A1 --> P1["PracticeCanvas 968行<br/>data-active 失效 / 0快捷键"]
        A1 --> M1["MockExamCanvas 943行<br/>碎卡片挡印章"]
    end
    subgraph V2["v1.1.0 对齐精算母版"]
        A2["App 600+行<br/>React.lazy / 沉浸藏Header / 单层滚动"] --> R2["RightSidebar 500+行<br/>题号|大纲|名词 + 6列矩阵 + 6大题锚点"]
        A2 --> P2["PracticeCanvas 950+行<br/>.is-active / 5图标导航 / 快捷键 / L4 0px位移"]
        A2 --> M2["MockExamCanvas 750+行<br/>单张连续实体试卷 / 全宽顶栏 / 6精确sec-*锚点"]
    end
    V1 -.->|"回归母版增量适配"| V2
```
**机制解析**：重构后所有公共交互、视觉类名、容器层级与键盘行为均回到工作区统一基准；金融市场学差异化能力（30 分判断题、多选漏选得 1 分、6 大题 100 分模考）通过受控配置与单一数据源注入，彻底消除“重写丢规范”的问题。

#### 4.2 L4 统一卡头零位移布局机制
```mermaid
flowchart TD
    Card["article.book-page (flex flex-col min-h-300px)"] --> SO["StylusOverlay (flex-1 flex flex-col)"]
    SO --> Row["L4 顶栏 (headerLeft + headerRightExtra + 批注)"]
    SO --> Stem["题干与选项 (自然紧贴顶栏，非 justify-between)"]
    SO --> Exp["条件渲染解析区 (向下生长)"]
    SO --> Foot["底栏直达讲义 (mt-auto 沉底)"]
```
**机制解析**：此前使用 `justify-between` 会使短内容状态下题干被垂直撑开向下浮动，展开解析后突然上跳 `15px`。改为纯流式 `flex-col` 配合底栏 `mt-auto` 后，无论作答前、判错展开后还是点击 `重做本题`，题干相对卡片顶边严格锁定在 `73px`（位移 `0px`）。

#### 4.3 模考双侧栏与锚点联动拓扑
```mermaid
sequenceDiagram
    participant RS as RightSidebar (试卷大题跳转)
    participant ME as MockExamCanvas (单张 .book-page)
    RS->>ME: 点击「四、判断题 (15题·30分)」
    ME->>ME: scrollIntoView(#sec-tf, block: 'start')
    Note over ME: 1440px 顶栏隐藏冗余内联大题条 (hidden 2xl:flex)<br/>保留 [02:00:00] + [返回模考封面] + [交卷评分]
```
**机制解析**：`RightSidebar` 的 `EXAM_SECTIONS` 与 `MockExamCanvas` 的 6 个 `<section id="sec-*">` 保持 1:1 严格同名（修正了精算旧版 `sec-` 与 `section-` 不一致的隐患），在 `1440px` 双侧栏场景下把导航职责清晰交给右侧栏，彻底杜绝顶栏按钮被挤出屏幕。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- `dist/` 恢复 `React.lazy` 代码分割（`index-DK_Dfnvn.js` 391.71 kB、`PracticeCanvas` 53.39 kB、`MockExamCanvas` 33.28 kB、`HandbookCanvas` 15.93 kB、`SyncModal` 13.71 kB）；
- 刷题工具栏严格单行：`topDiff = 0px`、`scrollW = clientW = 776px`、全部按钮高度精准 `28px`；
- `formulas.html` 扩充至 `eq-key = 16`、`eq-plain = 7`（合计 23 条独立公式）+ 符号速查表，独立页右下角 3 个 FAB 完全无重叠；
- `ch5.html` 实测 `0 <canvas>`、`1` SVG 手写层、`h3 = 2`、`derivation = 1`、`examples = 3`、`420→1440px` 尾白 `105px < 120px`。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
```powershell
node scripts/build_handbook.mjs          # 10 sections + index.html (477,077 bytes)
npx tsx scripts/export_review_md.ts      # 82,979 chars, 0 leftover \(/\), balanced $
npx tsc --noEmit                         # 0 errors
npx tsx tests/verifyData.ts              # ALL 48 DATA CHECKS PASSED
npx tsx tests/verifyHomeworkHierarchy.ts # ALL 14 HOMEWORK HIERARCHY CHECKS PASSED
npx tsx tests/verifyPracticeUI.tsx       # ALL 58 UI & SYNC SSR CHECKS PASSED
node verify_suite.mjs                    # 10 passed, 0 failed
npm run build                            # built in 8.12s (index-DK_Dfnvn.js)
node scratch/e2e_v2.mjs                  # E2E SUMMARY: 30 passed, 0 failed
```
- 全部 6 张最新实机截图已通过人工肉眼复核并保存于 `docs/images/`。

---

## 第 3 轮 [2026-12-30 17:52]：对齐主观题卡片样式（名词解释居中闪卡 + 计算/论述双虚线展开条与采分点）

### 1. 本轮需求与目标 (User Intent & Goal)
- 用户上传名词解释页面截图并指出：“名词解释这里还是没有和别的控制台的样式对齐啊”。
- 逐行对照 `actuarial-study-console/src/components/PracticeCanvas.tsx` 后确认：除 `terms`（名词解释）仍是左对齐标题 + 蓝色按钮外，`calc`（计算题）和 `essay`（论述题）也遗漏了母版全宽双虚线点击展开条及采分点列表展示。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- [`src/components/PracticeCanvas.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/PracticeCanvas.tsx)：
  - **名词解释 (`terms`)**：整张 `<article>` 绑定点击翻转（`cursor-pointer select-none group`），`headerLeft` 补齐 `· 名词解释 #{id}`；未翻开时居中大标题 + 柔和灰字 `查看定义`（移除蓝色按钮与标题前序号）；翻开后左侧蓝点 `• <term>` + 分割线 + 释义正文；
  - **计算题 (`calc`)**：未展开改为全宽双虚线点击条 `展开分步解答与公式推导`；展开后在解答下方补渲染 `分步采分点（共 N 分）` 列表（映射 `rubricPoints: string[]`）；
  - **论述题 (`essay`)**：未展开改为全宽双虚线点击条 `展开参考答案`；展开后在参考框架下方补渲染 `分小问采分标准（共 N 分）` 列表（映射 `rubric: string[]`）。
- [`tests/verifyPracticeUI.tsx`](file:///e:/workspace/financial-markets-study-console/tests/verifyPracticeUI.tsx)：新增 `terms` 居中闪卡（不含旧蓝色按钮 `查看参考定义`）、`calc` 与 `essay` 双虚线展开条断言，检查项增至 61 项。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **问题现象**：`v1.1.0` 已对齐 `terms/choice/multi/tf/calc/essay` 的外壳与 L4 顶栏，但主观题卡片正文仍沿用了简化按钮形态，且未渲染既有数据中的 `rubricPoints`/`rubric`。
- **根因 (RCA)**：第 2 轮重写 `PracticeCanvas.tsx` 时重点对齐了工具栏、L4 与选择题，主观题内容区未逐行照抄精算母版的 JSX 交互模板。
- **解法**：严格按 `actuarial-study-console` 对应行号复刻闪卡、双虚线展开条与采分点分隔列表，并在真机 Chrome 截图中逐屏比对确认。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

#### 4.1 名词解释闪卡交互状态流
```mermaid
stateDiagram-v2
    [*] --> 背面未翻开: 居中大标题 + 柔和灰字「查看定义」
    背面未翻开 --> 正面已翻开: 点击整卡 / 绿眼按钮 / Space
    正面已翻开 --> 背面未翻开: 再次点击卡片空白处 / 绿眼 / Space
    正面已翻开 --> 正面已翻开: 选中释义文本(stopPropagation 不误翻转)
```
**机制解析**：将点击翻转挂在整张 `<article>` 上同时在释义正文容器上阻断冒泡（`e.stopPropagation()`），兼顾单手快速翻卡背诵与选中释义划词复制两种高频操作。

#### 4.2 主观题（计算 / 论述）分步揭示与采分结构
```mermaid
flowchart TD
    Stem["题目题干 (stemMode 试卷正文)"] --> Toggle{"是否展开解答"}
    Toggle -- "否" --> Bar["全宽双虚线点击条<br/>(展开分步解答 / 展开参考答案)"]
    Toggle -- "是" --> Ans["参考解答 / 论述框架 (MarkdownViewer)"]
    Ans --> Rubric["虚线分隔采分点列表<br/>(rubricPoints / rubric, 含分值标题)"]
```
**机制解析**：用贴合实体纸卷的双虚线展开条替代高饱和蓝色按钮，减少视觉噪音；展开后同时呈现完整推导和踩分点清单，直接服务考场按点给分的复习习惯。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- `terms`、`calc`、`essay` 三个主观题 Tab 均与精算 / 宏观控制台达到 1:1 视觉一致；
- 复用既有题库 `rubricPoints` 与 `rubric` 数据字段，未引入冗余存储。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
```powershell
npx tsc --noEmit                         # 0 errors
npx tsx tests/verifyData.ts              # ALL 48 DATA CHECKS PASSED
npx tsx tests/verifyHomeworkHierarchy.ts # ALL 14 HOMEWORK HIERARCHY CHECKS PASSED
npx tsx tests/verifyPracticeUI.tsx       # ALL 61 UI & SYNC SSR CHECKS PASSED
node verify_suite.mjs                    # 10 passed, 0 failed
npm run build                            # built in 6.83s (index-DGtOB-HQ.js)
node scratch/cap_subj.mjs                # terms-unflipped / terms-flipped / calc-unexpanded
node scratch/e2e_v2.mjs                  # E2E SUMMARY: 30 passed, 0 failed
```
- 3 张新增主观题截图均已人工复核确认与精算母版一致。

---

## 第 4 轮 [2026-12-30 19:25]：全面清除 AI 自编题并合并导入三大真实题源（v1.2.0）

### 1. 本轮需求与目标 (User Intent & Goal)
- 用户审阅题库来源后指出原版本存在大量 AI 自编题，要求：
  1. 排查并说明公开付费/登录链接的可行性（经管之家 `bbs.pinggu.org` `attachpay` 付费附件、圣才电子书 `reading.sc.zzstep.com` 第 2–15 章锁定、夸克文档 `doc.quark.cn` 2 页混淆试读均按权限边界如实拒绝绕过）；
  2. 对公开免登录的知乎题库 [`p/453046743`](https://zhuanlan.zhihu.com/p/453046743)（9 张 `3983×5637` 三栏题库原图）与 [`p/530640512`](https://zhuanlan.zhihu.com/p/530640512)（19,416 字纯文本期末复习题），连同本地扫描版张亦春《金融市场学》（第 6 版）课后习题，按彭艳玲老师 `ch0–ch7` 课件范围提取、核验、去重并合并导入；
  3. **彻底删除全部 AI 自编题**，不留 `mock_synthesis` 仿真题；仅保留课件原题、教材原题与公开高校题库真题。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **来源枚举与筛选器改造**：
  - [`src/data/types.ts`](file:///e:/workspace/financial-markets-study-console/src/data/types.ts)：移除 `'mock_synthesis'`，新增 `'university_bank'`（`高校题库`），四类真实来源为 `syllabus_focus` / `course_ppt` / `textbook_core` / `university_bank`；
  - [`src/components/common/SourceSelect.tsx`](file:///e:/workspace/financial-markets-study-console/src/components/common/SourceSelect.tsx)：将 `mock_synthesis` 替换为 `university_bank`，复用 [`src/index.css`](file:///e:/workspace/financial-markets-study-console/src/index.css) 原生 `teal` 配色（`data-tone="teal"`）。
- **清零 AI 自编题并重写 5 套专项题库（总计 366 项真实记录）**：
  - [`src/data/examChoice.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examChoice.ts)：删除 62 道 AI 单选，保留课件原题 1 道（`ch1 P15`）+ 张亦春第 6 版 4 选项原题 5 道 + 知乎两篇核验去重单选 72 道 = **78 题**（ID `1..78`）；
  - [`src/data/examMulti.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examMulti.ts)：删除全部 35 道 AI 多选，导入知乎两篇核验多选 **52 题**（支持 A–D / A–E，每题 `correctKeys.length >= 2`）；
  - [`src/data/examTf.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examTf.ts)：删除 76 道 AI 判断，保留课件原题 1 道（`ch1 P23`）+ 张亦春第 6 版第 4 章外汇判断 9 道 + 知乎两篇核验判断 50 道 = **60 题**；
  - [`src/data/examCalc.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examCalc.ts)：删除 3 道非原题（旧 #7 AI 回购、旧 #10 & #15 `mock_synthesis`），保留 15 道彭老师 PPT 原例 + 18 道 Python 独立验算的张亦春第 6 版课后原题（含 Markdown 三线表 `表 2-7`、`表 6-9`、5 家银行外汇报价表）+ 1 道作业三港/英/美三角套汇案例 = **34 题**；
  - [`src/data/examEssay.ts`](file:///e:/workspace/financial-markets-study-console/src/data/examEssay.ts)：删除全部 9 道 AI 材料论述题，替换为张亦春第 6 版课后原题 4 道 + `p/530640512` 期末问答 8 道 + `p/453046743` 中金所案例 1 道 = **13 题**（全部规范为 15 分并配 `rubric` 踩分点）；
  - `recitation.ts`（77 题）、`homework.ts`（14 题）、`terminology.ts`（38 题）均源自彭艳玲老师课件原文，完整保留。
- **出处映射与测试防线升级**：
  - [`src/data/pptRefs.ts`](file:///e:/workspace/financial-markets-study-console/src/data/pptRefs.ts)：根据全部题库自动同步全部 8 张 `*_PPT_REFS` 映射，做到 100% ID 匹配无遗漏；
  - [`tests/verifyData.ts`](file:///e:/workspace/financial-markets-study-console/tests/verifyData.ts)：校验全部 8 张映射覆盖、ID 严格连续 `1..N`、禁用 `mock_synthesis` 与 `考纲仿真/考纲压轴` 标签、校验单选 A–D / 多选 `>=2` 合法项 / 论述 15 分、强制 `textbook_core >= 30` 且 `university_bank >= 150`、扩展超纲词拦截（排除 Ch8 理论、CAPM、EMH、ABS 业务/SPV/信用增级、权证、马考勒久期）。
- **版本与汇总同步**：[`package.json`](file:///e:/workspace/financial-markets-study-console/package.json) 升至 `1.2.0`，同步更新 [`README.md`](file:///e:/workspace/financial-markets-study-console/README.md) 与 [`docs/金融市场学_期末复习全书汇总.md`](file:///e:/workspace/financial-markets-study-console/docs/金融市场学_期末复习全书汇总.md)（95,154 字，Obsidian 副本已同步，原 `金融市场学.md` 未动）。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
1. **问题现象**：`p/453046743` 9 张 `3983×5637` 三栏长图按等宽 `w/3` 切片时左右字缘被截断。
   - **根因 (RCA)**：原图左右页边距不对称，三栏并非严格等距居中。
   - **解法**：使用 `numpy` 统计每列暗像素投影并在 `[27%,39%]` / `[61%,73%]` 区间搜索 `ink=0` 零墨水空白槽（实测 `g1=1465..1470, g2=2422..2425` 全部 `ink=0`），实现无损整栏裁切。
2. **问题现象**：原帖/原卷与旧草稿中检出多处实质错误。
   - **具体勘误与剔除**：
     - `p/530640512` 选择 Q30（银行承兑汇票转让）：原帖误标 `A. 承兑` → 纠正为 `B. 贴现`；
     - `p/530640512` 选择 Q46（股份公司长期融资）：原帖误标 `D` → 纠正为 `B. 股票`；
     - `p/453046743` 作业三单选 Q8（全球最大外汇市场）：原卷误标 `A. 纽约` → 纠正为 `B. 伦敦`；
     - `p/453046743` 作业二判断 Q8（发起设立公司公募）：原卷误标 `√` → 纠正为 `×`；
     - `p/530640512` 问答 Q7（交易所组织形式）：补充我国上交所/深交所为会员制、北交所为公司制；
     - 直接剔除超纲/过时/错漏题（如 Q24 Shibor 16 家、Q75 零息债波动最小、Q92 单选多对、判断 Q26 无形市场无经纪人，以及第 8 章/久期/凸性/CAPM/EMH/ABS/权证/普通基金专章题）；
     - Python 复算修正张亦春第 6 版第 6 章习题 4 的**派息比率**（A=50.00%, B=60.61%）与**留存比率**（A=50.00%, B=39.39%）标签混淆（最终估值 `V_A=33.33 > 27`, `V_B=18.97 < 25` 结论不变）。
3. **问题现象**：首跑 `verifyData.ts` 报两项故障：① `ch8Forbidden` 命中 2 条；② `examCalc.ts` #7 抛 KaTeX `Unexpected end of input`（2 处）。
   - **根因 (RCA)**：① `recitation #35`（课件历史里程碑提到“资产证券化”）与 `tf #27`（普通用语“可贷资金”）触发了过宽正则；② JS 模板字符串内 `\\%` 少写了一个反斜杠变成 `\%`，被 JS 解析后剩下裸 `%` 导致 KaTeX 把后续 `}` 当注释吞掉。
   - **解法**：精确化 `ch8Forbidden` 正则并改写 `tf #27` 为“可用于贷款和投资的资金”；在 `examCalc.ts` #7 补为 `\\%`（复查全量 `exam*.ts` 无其他单反斜杠 `\\%`）。复跑 **70/70 通过，370 条 KaTeX 零报错**。
4. **问题现象**：新增 `e2e_v12_sources.mjs` 中 `multi` 选项断言失败（`optBtnCount=0`）。
   - **根因 (RCA)**：选项按钮 DOM 为字母徽章 `E` + 文本 `企业`（无 `.` 点号），脚本正则 `/^[A-E]\./` 失配。
   - **解法**：复测确认 5 个选项按钮 `["批注","A商业银行","B保险公司","C投资信托公司","D养老金基金","E企业","提交判分","直达讲义"]` 完整渲染，并人工目视复核 `v12-multi-5opts.png` 与 `v12-calc-table.png`。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

#### 4.1 三源题库筛选、勘误与 AI 题清零流水线
```mermaid
flowchart LR
    S1["彭老师 ch0–ch7 PPTX<br/>(保留 130+ 原题/名词/作业)"] --> Filter{"考纲过滤与去重<br/>排除 Ch8 / CAPM / EMH / ABS / 权证"}
    S2["张亦春第 6 版扫描页<br/>(27页识图 + Python 独立验算)"] --> Filter
    S3["知乎 p/530640512 (纯文本)<br/>+ p/453046743 (9图零墨水切栏)"] --> Filter
    Old["旧版 AI 自编题<br/>(mock_synthesis / 仿真)"] -.彻底移除.-> Trash["归零 (0 条)"]
    Filter --> Audit["错答勘误与 KaTeX 校验<br/>(纠错 4 处原卷笔误 · 370 公式零错)"]
    Audit --> Out["src/data/* 单一数据源<br/>366 项纯真实记录 (v1.2.0)"]
```
**机制解析**：把“来源真实性”与“考纲合规性”同时设为硬门槛。所有外部题目必须经过超纲正则排查、跨源题干去重与数值/概念复核；旧版 `mock_synthesis` 类别从类型定义、`SourceSelect` 筛选器到测试断言全面清除，从源头杜绝后续混入自编题。

#### 4.2 四类真实来源在全站 UI 与校验层的一致性映射
```mermaid
flowchart TD
    Types["types.ts: QuestionSourceCategory<br/>syllabus_focus | course_ppt | textbook_core | university_bank"] --> UI["SourceSelect.tsx<br/>重点(rose) | 课件(indigo) | 教材(amber) | 题库(teal)"]
    Types --> Refs["pptRefs.ts<br/>8 张映射表自动同步 100% 覆盖"]
    Types --> Test["verifyData.ts<br/>禁用旧枚举 · 连续 ID · 370 KaTeX 编译"]
    UI --> View["PracticeCanvas / PracticePaperView<br/>支持按来源筛选与 teal/amber 徽标激活"]
```
**机制解析**：以 `QuestionSourceCategory` 为单一类型契约，同步驱动筛选器配色（复用 `src/index.css` 原生 `data-tone="teal"`）、卡片题源徽标、出处映射与回归测试。任何新增题目若缺失 `sourceCategory`/`sourceLabel` 或夹带旧标签，都会在 `verifyData.ts` 直接失败阻断发布。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- 全站题库由 v1.1.0 的 331 项（含大量 AI 编题）调整为 **366 项 100% 真实记录**（速记 77 / 作业 14 / 名词 38 / 单选 78 / 多选 52 / 判断 60 / 计算 34 / 论述 13）；
- 教材计算题 `表 2-7`、`表 6-9` 与 5 家银行外汇报价表均采用标准 Markdown 三线表排版，在桌面端实测清晰易读；
- 离线汇总 Markdown 扩充至 **95,154 字**，公式分隔符与 Obsidian 渲染完全兼容。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
```powershell
npm run export:md                        # 95,154 chars, 0 leftover \(/\), balanced $
npx tsc --noEmit                         # 0 errors
npx tsx tests/verifyData.ts              # ALL 70 DATA CHECKS PASSED (370 KaTeX OK)
npx tsx tests/verifyHomeworkHierarchy.ts # ALL 14 HOMEWORK HIERARCHY CHECKS PASSED
npx tsx tests/verifyPracticeUI.tsx       # ALL 61 UI & SYNC SSR CHECKS PASSED
node verify_suite.mjs                    # 10 passed, 0 failed
npm run build                            # built in 4.63s (index-B87a-vFt.js)
node scratch/e2e_v2.mjs                  # E2E SUMMARY: 30 passed, 0 failed
node scratch/e2e_v12_sources.mjs         # 9/10 (1 script regex fixed & 5 opts verified)
```
- 人工目视复核 `v12-calc-table.png`（`表 2-7` 三线表 + `张亦春第6版 · 第2章习题6`）与 `v12-multi-5opts.png`（`高校题库 · 期末选择1` teal 配色 + A–E 五选项 + 52 题 6 列矩阵）均显示正常，0 控制台/页面错误。
