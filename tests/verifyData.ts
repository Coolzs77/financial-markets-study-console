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
import { RECITATION_PPT_REFS, HOMEWORK_PPT_REFS, CALC_PPT_REFS } from '../src/data/pptRefs';

let pass = 0;
function check(cond: boolean, msg: string) {
  assert.ok(cond, msg);
  console.log(`  [PASS] ${msg}`);
  pass++;
}

console.log('=== verifyData.ts ===');

// 1. Syllabus boundary: strictly 7 chapters (Ch1–Ch7), zero Ch8 leaks
check(chapters.length === 7, `Strictly 7 chapters (got ${chapters.length})`);
check(
  chapters.every((c, idx) => c.id === idx + 1),
  'Chapter IDs are strictly continuous 1..7'
);
check(HANDBOOK_SECTIONS.length === 10, `Handbook sections count === 10 (got ${HANDBOOK_SECTIONS.length})`);

const ch8Forbidden = /可贷资金|流动性偏好理论|市场分割理论|预期理论|利率的期限结构|利率的风险结构|第\s*8\s*章|第八章/;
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
check(
  allContentStrings.every((s) => !ch8Forbidden.test(s)),
  'Zero Chapter 8 content leaks across all 8 data banks'
);

// 2. Homework curation: exactly 14 items, 2 per chapter
check(homeworkQuestions.length === 14, `Homework has 14 exemplary items (got ${homeworkQuestions.length})`);
for (let ch = 1; ch <= 7; ch++) {
  const cnt = homeworkQuestions.filter((h) => h.chapterId === ch).length;
  check(cnt === 2, `Chapter ${ch} has exactly 2 homework items (got ${cnt})`);
}

// 2b. Recitation ID continuity (1..77) & pptRefs coverage & clean body opening
check(
  recitationQuestions.length === 77 && recitationQuestions.every((q, i) => q.id === i + 1),
  `Recitation IDs are strictly continuous 1..77 (got ${recitationQuestions.length})`
);
check(
  recitationQuestions.every((q) => Boolean(RECITATION_PPT_REFS[q.id])),
  'RECITATION_PPT_REFS covers all 77 recitation items'
);
check(
  homeworkQuestions.every((q) => Boolean(HOMEWORK_PPT_REFS[q.id])),
  'HOMEWORK_PPT_REFS covers all 14 homework items'
);
check(
  calculationQuestions.every((q) => Boolean(CALC_PPT_REFS[q.id])),
  'CALC_PPT_REFS covers all 18 calculation items'
);
check(
  recitationQuestions.every((q) => !/^根据课件/.test(q.content.trim())) &&
    homeworkQuestions.every((q) => !/^根据课件/.test(q.answer.trim())) &&
    calculationQuestions.every((q) => !/^根据课件/.test(q.sampleAnswer.trim())),
  'Zero leading "根据课件" lines left inside recitation/homework/calc bodies'
);

// 3. Practice bank minimum coverage & source metadata hygiene
const banks = [
  { name: 'terms', arr: terminologyQuestions, min: 35 },
  { name: 'choice', arr: singleChoiceQuestions, min: 56 },
  { name: 'multi', arr: multiChoiceQuestions, min: 28 },
  { name: 'tf', arr: trueFalseQuestions, min: 70 },
  { name: 'calc', arr: calculationQuestions, min: 16 },
  { name: 'essay', arr: essayQuestions, min: 8 },
];

for (const b of banks) {
  check(b.arr.length >= b.min, `${b.name} bank has >= ${b.min} items (got ${b.arr.length})`);
  const missingSource = b.arr.filter((x: any) => !x.sourceCategory || !x.sourceLabel);
  check(missingSource.length === 0, `${b.name} 100% sourceCategory & sourceLabel coverage`);
  const badLabels = b.arr.filter(
    (x: any) => /全书速记|源自/.test(x.sourceLabel || '') || /第\s*$/.test(x.sourceLabel || '')
  );
  check(badLabels.length === 0, `${b.name} zero polluted/truncated sourceLabels`);
  const ids = b.arr.map((x: any) => x.id);
  check(new Set(ids).size === ids.length, `${b.name} IDs are unique`);
}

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
