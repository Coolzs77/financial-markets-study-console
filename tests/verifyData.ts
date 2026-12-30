import assert from 'node:assert/strict';
import katex from 'katex';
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
  generateMockExamPaper,
  scoreMultiChoice,
  HANDBOOK_SECTIONS,
} from '../src/data';
import {
  RECITATION_PPT_REFS,
  HOMEWORK_PPT_REFS,
  TERM_PPT_REFS,
  CHOICE_PPT_REFS,
  MULTI_PPT_REFS,
  TF_PPT_REFS,
  CALC_PPT_REFS,
  ESSAY_PPT_REFS,
} from '../src/data/pptRefs';

let pass = 0;
function check(cond: boolean, msg: string) {
  assert.ok(cond, msg);
  console.log(`  [PASS] ${msg}`);
  pass++;
}

console.log('=== verifyData.ts ===');

// 1. Syllabus boundary: strictly 7 chapters (Ch1–Ch7), zero Ch8 or out-of-syllabus leaks
check(chapters.length === 7, `Strictly 7 chapters (got ${chapters.length})`);
check(
  chapters.every((c, idx) => c.id === idx + 1),
  'Chapter IDs are strictly continuous 1..7'
);
check(HANDBOOK_SECTIONS.length === 10, `Handbook sections count === 10 (got ${HANDBOOK_SECTIONS.length})`);

const ch8Forbidden =
  /可贷资金理论|流动性偏好理论|市场分割理论|预期理论|利率的期限结构|利率的风险结构|第\s*8\s*章|第八章|资本资产定价模型|CAPM|有效市场假说|马科维茨|布莱克-斯科尔斯|Black-Scholes|资产证券化业务|特殊目的机构|SPV|信用增级|备兑权证|股本权证|马考勒久期/;
const allContentStrings = [
  ...recitationQuestions.map((x) => `${x.title} ${x.content}`),
  ...homeworkQuestions.map((x) => `${x.question} ${x.answer}`),
  ...terminologyQuestions.map((x) => `${x.term} ${x.definition}`),
  ...singleChoiceQuestions.map((x) => `${x.stem} ${Object.values(x.options).join(' ')} ${x.rationale}`),
  ...multiChoiceQuestions.map((x) => `${x.stem} ${Object.values(x.options).join(' ')} ${x.rationale}`),
  ...trueFalseQuestions.map((x) => `${x.stem} ${x.rationale}`),
  ...calculationQuestions.map((x) => `${x.title || ''} ${x.question} ${x.sampleAnswer}`),
  ...essayQuestions.map((x) => `${x.title} ${x.question} ${x.sampleAnswer}`),
];
const leakHits = allContentStrings.filter((s) => ch8Forbidden.test(s));
check(
  leakHits.length === 0,
  `Zero Ch8/out-of-syllabus leaks across all 8 data banks (hits=${leakHits.length})`
);

// 2. Homework curation: exactly 14 items, 2 per chapter
check(homeworkQuestions.length === 14, `Homework has 14 exemplary items (got ${homeworkQuestions.length})`);
for (let ch = 1; ch <= 7; ch++) {
  const cnt = homeworkQuestions.filter((h) => h.chapterId === ch).length;
  check(cnt === 2, `Chapter ${ch} has exactly 2 homework items (got ${cnt})`);
}

// 2b. Recitation ID continuity (1..77) & all 8 pptRefs coverage & clean body opening
check(
  recitationQuestions.length === 77 && recitationQuestions.every((q, i) => q.id === i + 1),
  `Recitation IDs are strictly continuous 1..77 (got ${recitationQuestions.length})`
);
check(
  recitationQuestions.every((q) => Boolean(RECITATION_PPT_REFS[q.id])) &&
    Object.keys(RECITATION_PPT_REFS).length === recitationQuestions.length,
  `RECITATION_PPT_REFS 100% covers ${recitationQuestions.length} items`
);
check(
  homeworkQuestions.every((q) => Boolean(HOMEWORK_PPT_REFS[q.id])) &&
    Object.keys(HOMEWORK_PPT_REFS).length === homeworkQuestions.length,
  `HOMEWORK_PPT_REFS 100% covers ${homeworkQuestions.length} items`
);
check(
  terminologyQuestions.every((q) => Boolean(TERM_PPT_REFS[q.id])) &&
    Object.keys(TERM_PPT_REFS).length === terminologyQuestions.length,
  `TERM_PPT_REFS 100% covers ${terminologyQuestions.length} items`
);
check(
  singleChoiceQuestions.every((q) => Boolean(CHOICE_PPT_REFS[q.id])) &&
    Object.keys(CHOICE_PPT_REFS).length === singleChoiceQuestions.length,
  `CHOICE_PPT_REFS 100% covers ${singleChoiceQuestions.length} items`
);
check(
  multiChoiceQuestions.every((q) => Boolean(MULTI_PPT_REFS[q.id])) &&
    Object.keys(MULTI_PPT_REFS).length === multiChoiceQuestions.length,
  `MULTI_PPT_REFS 100% covers ${multiChoiceQuestions.length} items`
);
check(
  trueFalseQuestions.every((q) => Boolean(TF_PPT_REFS[q.id])) &&
    Object.keys(TF_PPT_REFS).length === trueFalseQuestions.length,
  `TF_PPT_REFS 100% covers ${trueFalseQuestions.length} items`
);
check(
  calculationQuestions.every((q) => Boolean(CALC_PPT_REFS[q.id])) &&
    Object.keys(CALC_PPT_REFS).length === calculationQuestions.length,
  `CALC_PPT_REFS 100% covers ${calculationQuestions.length} items`
);
check(
  essayQuestions.every((q) => Boolean(ESSAY_PPT_REFS[q.id])) &&
    Object.keys(ESSAY_PPT_REFS).length === essayQuestions.length,
  `ESSAY_PPT_REFS 100% covers ${essayQuestions.length} items`
);
check(
  recitationQuestions.every((q) => !/^根据课件/.test(q.content.trim())) &&
    homeworkQuestions.every((q) => !/^根据课件/.test(q.answer.trim())) &&
    calculationQuestions.every((q) => !/^根据课件/.test(q.sampleAnswer.trim())),
  'Zero leading "根据课件" lines left inside recitation/homework/calc bodies'
);

// 3. Practice bank minimum coverage & strictly authentic source categories (zero mock_synthesis)
const validSources = new Set(['syllabus_focus', 'course_ppt', 'textbook_core', 'university_bank']);
const banks = [
  { name: 'terms', arr: terminologyQuestions, min: 35 },
  { name: 'choice', arr: singleChoiceQuestions, min: 60 },
  { name: 'multi', arr: multiChoiceQuestions, min: 40 },
  { name: 'tf', arr: trueFalseQuestions, min: 55 },
  { name: 'calc', arr: calculationQuestions, min: 30 },
  { name: 'essay', arr: essayQuestions, min: 10 },
];

for (const b of banks) {
  check(b.arr.length >= b.min, `${b.name} bank has >= ${b.min} items (got ${b.arr.length})`);
  const missingSource = b.arr.filter((x: any) => !x.sourceCategory || !x.sourceLabel);
  check(missingSource.length === 0, `${b.name} 100% sourceCategory & sourceLabel coverage`);
  const badSource = b.arr.filter((x: any) => !validSources.has(x.sourceCategory));
  check(badSource.length === 0, `${b.name} strictly uses authentic sources (zero mock_synthesis/AI)`);
  const badLabels = b.arr.filter(
    (x: any) => /全书速记|源自|考纲仿真|考纲压轴/.test(x.sourceLabel || '') || /第\s*$/.test(x.sourceLabel || '')
  );
  check(badLabels.length === 0, `${b.name} zero polluted/truncated/AI sourceLabels`);
  const ids = b.arr.map((x: any) => x.id);
  check(new Set(ids).size === ids.length, `${b.name} IDs are unique`);
  check(
    b.arr.every((x: any, idx: number) => x.id === idx + 1),
    `${b.name} IDs are strictly continuous 1..${b.arr.length}`
  );
}

// 3b. Cross-bank authentic source presence
const allPracticeItems = [
  ...terminologyQuestions,
  ...singleChoiceQuestions,
  ...multiChoiceQuestions,
  ...trueFalseQuestions,
  ...calculationQuestions,
  ...essayQuestions,
];
const textbookCount = allPracticeItems.filter((x) => x.sourceCategory === 'textbook_core').length;
const univCount = allPracticeItems.filter((x) => x.sourceCategory === 'university_bank').length;
check(textbookCount >= 30, `textbook_core count >= 30 (got ${textbookCount})`);
check(univCount >= 150, `university_bank count >= 150 (got ${univCount})`);

// 3c. Structural integrity per question type
check(
  singleChoiceQuestions.every((q) => ['A', 'B', 'C', 'D'].includes(q.correctKey) && q.options.A && q.options.B && q.options.C && q.options.D),
  'Every single-choice question has A-D options and valid correctKey'
);
check(
  multiChoiceQuestions.every(
    (q) =>
      q.correctKeys.length >= 2 &&
      new Set(q.correctKeys).size === q.correctKeys.length &&
      q.correctKeys.every((k) => Boolean(q.options[k]))
  ),
  'Every multi-choice question has >=2 unique valid correctKeys present in options'
);
check(
  essayQuestions.every((q) => q.totalPoints === 15 && Array.isArray(q.rubric) && q.rubric.length >= 2),
  'Every essay question is 15 pts with >=2 rubric points'
);

// 4. Multi-choice partial credit scoring unit tests
check(scoreMultiChoice(['A', 'B', 'C'], ['A', 'B', 'C'], 2, 1) === 2, 'scoreMultiChoice exact match => 2');
check(scoreMultiChoice(['B', 'A'], ['A', 'B', 'C'], 2, 1) === 1, 'scoreMultiChoice strict subset (漏选) => 1');
check(scoreMultiChoice(['A', 'D'], ['A', 'B', 'C'], 2, 1) === 0, 'scoreMultiChoice contains wrong option (错选) => 0');
check(scoreMultiChoice([], ['A', 'B'], 2, 1) === 0, 'scoreMultiChoice empty selection => 0');
check(scoreMultiChoice(['a', 'b'], ['A', 'B', 'C'], 2, 1) === 1, 'scoreMultiChoice case-insensitive subset => 1');

// 5. Mock exam 100-point blueprint verification (run 5 times for stability)
for (let i = 0; i < 5; i++) {
  const paper = generateMockExamPaper(`Test-${i + 1}`);
  const sum =
    paper.terms.reduce((s, x) => s + x.points, 0) +
    paper.choices.length * 2 +
    paper.multiChoices.length * 2 +
    paper.trueFalse.length * 2 +
    paper.calculations.reduce((s, x) => s + x.points, 0) +
    paper.essay.totalPoints;
  const count =
    paper.terms.length +
    paper.choices.length +
    paper.multiChoices.length +
    paper.trueFalse.length +
    paper.calculations.length +
    1;
  assert.equal(sum, 100, `Mock exam total must equal 100 (got ${sum})`);
  assert.equal(count, 33, `Mock exam question count must equal 33 (got ${count})`);
  assert.equal(paper.terms.length, 5);
  assert.equal(paper.choices.length, 6);
  assert.equal(paper.multiChoices.length, 4);
  assert.equal(paper.trueFalse.length, 15);
  assert.equal(paper.calculations.length, 2);
  assert.deepEqual(paper.calculations.map((c) => c.points), [7, 8]);
}
check(true, 'Mock exam generator produces 33 items summing to exactly 100 pts (5/5 trials)');

// 6. KaTeX formula strict compilation check
let formulaCount = 0;
const mathErrors: string[] = [];
for (const text of allContentStrings) {
  for (const m of text.matchAll(/\$\$([\s\S]*?)\$\$/g)) {
    formulaCount++;
    try {
      katex.renderToString(m[1].trim(), { displayMode: true, throwOnError: true });
    } catch (e: any) {
      mathErrors.push(`display: ${m[1].slice(0, 40)} -> ${e.message}`);
    }
  }
  for (const m of text.matchAll(/\\\(([\s\S]*?)\\\)/g)) {
    formulaCount++;
    try {
      katex.renderToString(m[1].trim(), { displayMode: false, throwOnError: true });
    } catch (e: any) {
      mathErrors.push(`inline: ${m[1].slice(0, 40)} -> ${e.message}`);
    }
  }
}
check(mathErrors.length === 0, `All ${formulaCount} KaTeX formulas compile with throwOnError: true (${mathErrors.slice(0, 3).join('; ')})`);

console.log(`\nALL ${pass} DATA CHECKS PASSED.`);
