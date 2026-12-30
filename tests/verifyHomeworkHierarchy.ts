import assert from 'node:assert/strict';
import { homeworkQuestions } from '../src/data';

console.log('=== verifyHomeworkHierarchy.ts ===');
for (const hw of homeworkQuestions) {
  assert.ok(/\*（[一二三四五六]）[^*]+\*/.test(hw.answer), `HW #${hw.id} missing emerald subheading`);
  assert.ok(/^\s{2}-\s+/m.test(hw.answer), `HW #${hw.id} missing indented bullet list`);
  assert.ok(Array.isArray(hw.keywords) && hw.keywords.length >= 3, `HW #${hw.id} must have >= 3 keywords`);
  console.log(`  [PASS] HW #${hw.id} (Ch${hw.chapterId}, ${hw.keywords!.length} keywords)`);
}
console.log(`\nALL ${homeworkQuestions.length} HOMEWORK HIERARCHY CHECKS PASSED.`);
