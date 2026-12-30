import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  chapters,
  recitationQuestions,
  homeworkQuestions,
  terminologyQuestions,
  singleChoiceQuestions,
  multiChoiceQuestions,
  trueFalseQuestions,
  calculationQuestions,
  essayQuestions,
} from '../src/data';
import { PAPER_THEMES } from '../src/data/appearance';
import { HANDBOOK_THEMES } from '../src/data/handbookThemes';
import { PracticeCanvas } from '../src/components/PracticeCanvas';
import { RecitationCanvas } from '../src/components/RecitationCanvas';
import { HomeworkCanvas } from '../src/components/HomeworkCanvas';
import { HandbookCanvas } from '../src/components/HandbookCanvas';
import { MockExamCanvas } from '../src/components/MockExamCanvas';
import { RightSidebar } from '../src/components/RightSidebar';
import { MathText } from '../src/components/common/MarkdownViewer';
import { encodeSyncCode, decodeSyncCode, syncService } from '../src/services/syncService';

let pass = 0;
function check(cond: boolean, msg: string) {
  assert.ok(cond, msg);
  console.log(`  [PASS] ${msg}`);
  pass++;
}

console.log('=== verifyPracticeUI.tsx ===');

// 1. Zero native <select>, zero QuestionNoteModal, zero data-active across src/
const srcFiles: string[] = [];
function walk(dir: string) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(ent.name)) srcFiles.push(full);
  }
}
walk(path.join(process.cwd(), 'src'));
const selectHits = srcFiles.filter((f) => /<select\b/.test(fs.readFileSync(f, 'utf-8')));
check(selectHits.length === 0, `Zero native <select> elements across src/ (${selectHits.join(', ')})`);
const noteModalHits = srcFiles.filter((f) => fs.readFileSync(f, 'utf-8').includes('QuestionNoteModal'));
check(noteModalHits.length === 0, 'Zero QuestionNoteModal references across src/');
const dataActiveHits = srcFiles.filter((f) => /data-active\s*=/.test(fs.readFileSync(f, 'utf-8')));
check(dataActiveHits.length === 0, `Zero invalid data-active attributes across src/ (${dataActiveHits.join(', ')})`);

// 2. Paper themes & Handbook themes count
check(PAPER_THEMES.length === 9, `PAPER_THEMES.length === 9 (got ${PAPER_THEMES.length})`);
check(
  PAPER_THEMES.some((p) => p.id === 'hobonichi-grid') && PAPER_THEMES.some((p) => p.id === 'warm-lined'),
  'PAPER_THEMES includes hobonichi-grid and warm-lined'
);
check(HANDBOOK_THEMES.length === 5, `HANDBOOK_THEMES.length === 5 (got ${HANDBOOK_THEMES.length})`);

// 3. PracticeCanvas SSR renders all 6 aligned T2 tabs + .is-active + L4 + stats + zero duplicate star footer
const noop = () => {};
for (const tab of ['terms', 'choice', 'multi', 'tf', 'calc', 'essay'] as const) {
  const html = renderToStaticMarkup(
    <PracticeCanvas
      activePracticeTab={tab}
      onPracticeTabChange={noop}
      selectedChapterId={null}
      onSelectChapter={noop}
      terms={terminologyQuestions}
      singleChoices={singleChoiceQuestions}
      multiChoices={multiChoiceQuestions}
      trueFalse={trueFalseQuestions}
      calculations={calculationQuestions}
      essays={essayQuestions}
      termMemorized={[]}
      termStarred={[]}
      choiceMemorized={[]}
      choiceStarred={[]}
      multiMemorized={[]}
      multiStarred={[]}
      tfMemorized={[]}
      tfStarred={[]}
      calcMemorized={[]}
      calcStarred={[]}
      essayMemorized={[]}
      essayStarred={[]}
      choiceAnswers={tab === 'choice' ? { 1: 'A' } : {}}
      choiceWrongCounts={tab === 'choice' ? { 1: 2 } : {}}
      multiAnswers={tab === 'multi' ? { 1: ['A', 'B'] } : {}}
      multiWrongCounts={tab === 'multi' ? { 1: 1 } : {}}
      tfAnswers={tab === 'tf' ? { 1: true } : {}}
      tfWrongCounts={tab === 'tf' ? { 1: 3 } : {}}
      onToggleTermMemorized={noop}
      onToggleTermStarred={noop}
      onToggleChoiceMemorized={noop}
      onToggleChoiceStarred={noop}
      onToggleMultiMemorized={noop}
      onToggleMultiStarred={noop}
      onToggleTfMemorized={noop}
      onToggleTfStarred={noop}
      onToggleCalcMemorized={noop}
      onToggleCalcStarred={noop}
      onToggleEssayMemorized={noop}
      onToggleEssayStarred={noop}
      onSetChoiceAnswer={noop}
      onClearChoiceAnswer={noop}
      onClearAllChoiceAnswers={noop}
      onSetMultiAnswer={noop}
      onClearMultiAnswer={noop}
      onClearAllMultiAnswers={noop}
      onSetTfAnswer={noop}
      onClearTfAnswer={noop}
      onClearAllTfAnswers={noop}
      isImmersive={false}
      onToggleImmersive={noop}
      onOpenHandbook={noop}
    />
  );
  check(html.includes('paper-t2-tab is-active'), `PracticeCanvas[${tab}] uses .paper-t2-tab.is-active`);
  check(html.includes('paper-btn paper-btn-compact is-active'), `PracticeCanvas[${tab}] uses .paper-btn.is-active`);
  check(html.includes('paper-seg-item is-active'), `PracticeCanvas[${tab}] uses .paper-seg-item.is-active`);
  check(html.includes('已掌握:') && html.includes('已收藏:'), `PracticeCanvas[${tab}] renders T2 right stats`);
  check(html.includes('data-stylus-toolbar="true"'), `PracticeCanvas[${tab}] renders L4 StylusOverlay toolbar`);
  if (tab === 'terms') {
    check(
      html.includes('查看定义') && !html.includes('查看参考定义') && html.includes('名词解释 #'),
      'PracticeCanvas[terms] uses centered flashcard style (no blue reveal button)'
    );
  }
  if (tab === 'calc') {
    check(html.includes('展开分步解答与公式推导'), 'PracticeCanvas[calc] uses dashed full-width reveal bar');
  }
  if (tab === 'essay') {
    check(html.includes('展开参考答案'), 'PracticeCanvas[essay] uses dashed full-width reveal bar');
  }
  if (tab === 'tf') {
    check(html.includes('错 3 次') && html.includes('重做本题'), 'PracticeCanvas[tf] displays 错 N 次 & 重做本题 in L4 bar');
  }
  if (tab === 'multi') {
    check(html.includes('漏选') && html.includes('选对'), 'PracticeCanvas[multi] displays partial credit 选对/漏选 labels');
  }
}

// 4. RightSidebar renders 3 tabs + exam 6-section anchors
const rsPracticeHtml = renderToStaticMarkup(
  <RightSidebar
    currentMode="practice"
    recitationQuestions={recitationQuestions}
    currentRecitationQuestionId={1}
    onSelectRecitationQuestionId={noop}
    memorizedList={[]}
    starredList={[]}
    homeworkQuestions={homeworkQuestions}
    currentHomeworkQuestionId={1}
    onSelectHomeworkQuestionId={noop}
    homeworkCompletedList={[]}
    selectedHomeworkChapter={null}
    onSelectHomeworkChapter={noop}
    terminologyList={terminologyQuestions}
    currentTermId={1}
    onSelectTermId={noop}
    termMemorizedList={[]}
    practiceTab="tf"
    tfCount={trueFalseQuestions.length}
    chapters={chapters}
  />
);
check(
  rsPracticeHtml.includes('题号') && rsPracticeHtml.includes('大纲') && rsPracticeHtml.includes('名词'),
  'RightSidebar renders 题号 / 大纲 / 名词 3 tabs'
);
check(rsPracticeHtml.includes('grid-cols-6'), 'RightSidebar uses 6-column matrix grid');

const rsExamHtml = renderToStaticMarkup(
  <RightSidebar
    currentMode="exam"
    recitationQuestions={recitationQuestions}
    currentRecitationQuestionId={1}
    onSelectRecitationQuestionId={noop}
    memorizedList={[]}
    starredList={[]}
    homeworkQuestions={homeworkQuestions}
    currentHomeworkQuestionId={1}
    onSelectHomeworkQuestionId={noop}
    homeworkCompletedList={[]}
    selectedHomeworkChapter={null}
    onSelectHomeworkChapter={noop}
    terminologyList={terminologyQuestions}
    currentTermId={1}
    onSelectTermId={noop}
    termMemorizedList={[]}
    chapters={chapters}
  />
);
check(
  rsExamHtml.includes('试卷大题跳转') &&
    rsExamHtml.includes('四、判断题') &&
    rsExamHtml.includes('15题 · 30分'),
  'RightSidebar[exam] renders 6-section jump list incl. 30pt TF'
);

// 5. MockExamCanvas source contains single .book-page and exact 6 sec-* anchors matching RightSidebar
const mockSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/MockExamCanvas.tsx'), 'utf-8');
for (const anchor of ['sec-terms', 'sec-choice', 'sec-multi', 'sec-tf', 'sec-calc', 'sec-essay']) {
  check(mockSrc.includes(`id="${anchor}"`), `MockExamCanvas defines id="${anchor}" matching RightSidebar`);
}
const mockHtml = renderToStaticMarkup(<MockExamCanvas />);
check(
  mockHtml.includes('15题 · 30分') && mockHtml.includes('满分 100 分') && mockHtml.includes('生成试卷'),
  'MockExamCanvas cover reflects 100-pt 6-section blueprint'
);

// 6. Recitation default unmasked + Homework 直达讲义 + clean opening
const recHtml = renderToStaticMarkup(
  <RecitationCanvas
    questions={recitationQuestions}
    currentIndex={0}
    onPrev={noop}
    onNext={noop}
    onJumpToIndex={noop}
    memorizedList={[]}
    starredList={[]}
    onToggleMemorized={noop}
    onToggleStar={noop}
    activeFilter="all"
    onSelectFilter={noop}
    chapters={chapters}
    selectedChapterId={null}
    onSelectChapter={noop}
    onOpenHandbook={noop}
  />
);
check(!recHtml.includes('data-masked="true"'), 'RecitationCanvas defaults to unmasked (0 data-masked)');
check(!recHtml.includes('repeating-linear-gradient'), 'RecitationCanvas has 0 diagonal-striped masking tape');
check(recHtml.includes('第1章课件 p3') && !recHtml.includes('101.'), 'RecitationCanvas shows 1. + (第1章课件 p3)');

const hwHtml = renderToStaticMarkup(
  <HomeworkCanvas
    questions={homeworkQuestions}
    currentIndex={0}
    onPrev={noop}
    onNext={noop}
    onJumpToIndex={noop}
    completedList={[]}
    onToggleCompleted={noop}
    activeFilter="all"
    onSelectFilter={noop}
    chapters={chapters}
    selectedChapterId={null}
    onSelectChapter={noop}
    onOpenHandbook={noop}
  />
);
check(hwHtml.includes('直达讲义'), 'HomeworkCanvas renders borderless 直达讲义 link');

// 7. HandbookCanvas SSR check
const hbHtml = renderToStaticMarkup(
  <HandbookCanvas anchor="ch1" paperTheme="ivory" fontTheme="system" fontSize={17} />
);
check(hbHtml.includes('切换讲义主题') || hbHtml.includes('主题'), 'HandbookCanvas renders theme switcher');
check(hbHtml.includes('打开划词批注清单') || hbHtml.includes('划词'), 'HandbookCanvas renders 划词 drawer trigger');

// 8. MathText inline bold check
const boldHtml = renderToStaticMarkup(<MathText text="核心为**直接融资与间接融资**。" />);
check(/<strong[^>]*>直接融资与间接融资<\/strong>/.test(boldHtml), 'MathText parses **bold** into <strong>');

// 9. Cloud sync round-trip including tf & multi fields
const sampleState = {
  memorized: [1, 2],
  starred: [1],
  homeworkCompleted: [1],
  termMemorized: [1, 2],
  tfMemorized: [1, 5],
  tfStarred: [2],
  practiceChoiceAnswers: { 1: 'C' as const },
  practiceChoiceWrongCounts: { 1: 2 },
  practiceMultiAnswers: { 1: ['A', 'B'] },
  practiceMultiWrongCounts: { 2: 1 },
  practiceTfAnswers: { 1: false, 3: true },
  practiceTfWrongCounts: { 1: 3 },
  practiceAttempted: { terms: [1], choice: [1], multi: [1], tf: [1, 3] },
  examHistory: [],
};
const code = encodeSyncCode(sampleState);
check(code.startsWith('FINMKT:'), `encodeSyncCode uses FINMKT: prefix (${code.slice(0, 14)}...)`);
const decoded = decodeSyncCode(code);
assert.ok(decoded, 'decodeSyncCode returned non-null');
check(
  JSON.stringify(decoded!.practiceTfAnswers) === JSON.stringify(sampleState.practiceTfAnswers) &&
    JSON.stringify(decoded!.practiceTfWrongCounts) === JSON.stringify(sampleState.practiceTfWrongCounts) &&
    JSON.stringify(decoded!.practiceMultiAnswers) === JSON.stringify(sampleState.practiceMultiAnswers) &&
    JSON.stringify(decoded!.practiceMultiWrongCounts) === JSON.stringify(sampleState.practiceMultiWrongCounts) &&
    JSON.stringify(decoded!.tfMemorized) === JSON.stringify(sampleState.tfMemorized),
  'Sync code round-trip preserves tf & multi answers, memorized, and wrong counts'
);
const directUrl = syncService.generateMobileDirectUrl(sampleState, 'demo');
check(directUrl.includes('account=demo') && directUrl.includes('FINMKT%3A'), 'generateMobileDirectUrl embeds account and FINMKT code');

console.log(`\nALL ${pass} UI & SYNC SSR CHECKS PASSED.`);
