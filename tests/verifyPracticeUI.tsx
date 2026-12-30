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
import { MathText } from '../src/components/common/MarkdownViewer';
import { encodeSyncCode, decodeSyncCode, syncService } from '../src/services/syncService';

let pass = 0;
function check(cond: boolean, msg: string) {
  assert.ok(cond, msg);
  console.log(`  [PASS] ${msg}`);
  pass++;
}

console.log('=== verifyPracticeUI.tsx ===');

// 1. Zero native <select> and zero QuestionNoteModal across entire src/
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

// 2. Paper themes & Handbook themes count
check(PAPER_THEMES.length === 9, `PAPER_THEMES.length === 9 (got ${PAPER_THEMES.length})`);
check(
  PAPER_THEMES.some((p) => p.id === 'hobonichi-grid') && PAPER_THEMES.some((p) => p.id === 'warm-lined'),
  'PAPER_THEMES includes hobonichi-grid and warm-lined'
);
check(HANDBOOK_THEMES.length === 5, `HANDBOOK_THEMES.length === 5 (got ${HANDBOOK_THEMES.length})`);

// 3. PracticeCanvas SSR renders all 6 T2 tabs incl. 判断题 (tf) and 多选题 (multi)
const noop = () => {};
for (const tab of ['terms', 'choice', 'multi', 'tf', 'calc', 'essay'] as const) {
  const html = renderToStaticMarkup(
    <PracticeCanvas
      activeTab={tab}
      onChangeTab={noop}
      chapters={chapters}
      selectedChapterId={null}
      onSelectChapter={noop}
      currentIndex={0}
      onJumpToIndex={noop}
      terms={terminologyQuestions}
      choices={singleChoiceQuestions}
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
    />
  );
  check(html.includes('paper-t2-tab'), `PracticeCanvas[${tab}] renders T2 folder tabs`);
  check(html.includes('判断题') && html.includes('30分'), `PracticeCanvas[${tab}] shows 判断题 30分 tab`);
  check(html.includes('data-stylus-toolbar="true"'), `PracticeCanvas[${tab}] renders L4 StylusOverlay toolbar`);
  if (tab === 'tf') {
    check(html.includes('错 3 次') && html.includes('重做本题'), 'PracticeCanvas[tf] displays 错 N 次 & 重做本题 in L4 bar');
  }
  if (tab === 'multi') {
    check(html.includes('漏选') && html.includes('选对'), 'PracticeCanvas[multi] displays partial credit 选对/漏选 labels');
  }
}

// 4. Recitation default unmasked + filterPills above ClayQuestionNav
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

// 5. Homework renders cleanly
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

// 6. HandbookCanvas SSR check
const hbHtml = renderToStaticMarkup(
  <HandbookCanvas anchor="ch1" paperTheme="ivory" fontTheme="system" fontSize={17} />
);
check(hbHtml.includes('切换讲义主题') || hbHtml.includes('主题'), 'HandbookCanvas renders theme switcher');
check(hbHtml.includes('打开划词批注清单') || hbHtml.includes('划词'), 'HandbookCanvas renders 划词 drawer trigger');

// 7. MockExamCanvas cover SSR check
const mockHtml = renderToStaticMarkup(<MockExamCanvas />);
check(mockHtml.includes('15 题') && mockHtml.includes('30 分') && mockHtml.includes('100 分'), 'MockExamCanvas cover reflects 100-pt 6-section blueprint');

// 8. MathText inline bold check
const boldHtml = renderToStaticMarkup(<MathText text="核心为**直接融资与间接融资**。" />);
check(/<strong[^>]*>直接融资与间接融资<\/strong>/.test(boldHtml), 'MathText parses **bold** into <strong>');

// 9. Cloud sync round-trip including tf & multi fields
const sampleState = {
  memorized: [101, 102],
  starred: [101],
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
