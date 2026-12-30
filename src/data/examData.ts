import {
  ExamPaper,
  ExamTermItem,
  ExamCalcItem,
  CalculationQuestion,
  SingleChoiceQuestion,
  MultiChoiceQuestion,
  TrueFalseQuestion,
  EssayQuestion,
} from './types';
import { terminologyQuestions } from './terminology';
import { singleChoiceQuestions } from './examChoice';
import { multiChoiceQuestions } from './examMulti';
import { trueFalseQuestions } from './examTf';
import { calculationQuestions } from './examCalc';
import { essayQuestions } from './examEssay';

export {
  singleChoiceQuestions,
  multiChoiceQuestions,
  trueFalseQuestions,
  calculationQuestions,
  essayQuestions,
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Pick items spreading across distinct chapters first so mock exams cover the whole syllabus (Ch1–Ch7). */
function pickBalancedByChapter<T extends { chapterId: number }>(pool: T[], count: number): T[] {
  const byCh = new Map<number, T[]>();
  for (const item of shuffle(pool)) {
    const arr = byCh.get(item.chapterId) || [];
    arr.push(item);
    byCh.set(item.chapterId, arr);
  }
  const chIds = shuffle(Array.from(byCh.keys()));
  const picked: T[] = [];
  let round = 0;
  while (picked.length < count && round < 20) {
    let addedInRound = false;
    for (const cid of chIds) {
      if (picked.length >= count) break;
      const arr = byCh.get(cid) || [];
      if (arr.length > 0) {
        picked.push(arr.shift()!);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round++;
  }
  return picked;
}

/**
 * Generates a 100-point final mock exam paper strictly matching the teacher's syllabus:
 * 1. 名词解释: 5 × 4 = 20
 * 2. 单选题:   6 × 2 = 12
 * 3. 多选题:   4 × 2 = 8  (漏选无错选得 1 分，错选 0 分)
 * 4. 判断题:  15 × 2 = 30
 * 5. 计算题:   2 题 (7 + 8) = 15
 * 6. 论述题:   1 题 (3 小问) = 15
 * Total = 33 questions, 100 points.
 */
export function generateMockExamPaper(seqLabel?: string): ExamPaper {
  const terms: ExamTermItem[] = pickBalancedByChapter(terminologyQuestions, 5).map((t) => ({
    id: t.id,
    term: t.term,
    definition: t.definition,
    nature: t.nature,
    functionOrFeature: t.functionOrFeature,
    chapterId: t.chapterId,
    points: 4,
  }));

  const choices: SingleChoiceQuestion[] = pickBalancedByChapter(singleChoiceQuestions, 6);
  const multiChoices: MultiChoiceQuestion[] = pickBalancedByChapter(multiChoiceQuestions, 4);
  const trueFalse: TrueFalseQuestion[] = pickBalancedByChapter(trueFalseQuestions, 15);

  const calcPicked = pickBalancedByChapter(calculationQuestions, 2);
  const calculations: ExamCalcItem[] = calcPicked.map((c: CalculationQuestion, idx: number) => ({
    id: c.id,
    title: c.title,
    question: c.question,
    sampleAnswer: c.sampleAnswer,
    rubricPoints: c.rubricPoints,
    chapterId: c.chapterId,
    points: idx === 0 ? 7 : 8,
  }));

  const essayPool = shuffle(essayQuestions);
  const essay: EssayQuestion = { ...essayPool[0], totalPoints: 15 };

  return {
    id: `fm-exam-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: seqLabel ? `《金融市场学》全真模拟卷 · ${seqLabel}` : '《金融市场学》期末全真模拟试卷',
    generatedAt: Date.now(),
    terms,
    choices,
    multiChoices,
    trueFalse,
    calculations,
    essay,
    totalPoints: 100,
  };
}
