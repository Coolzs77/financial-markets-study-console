// TypeScript interfaces for Financial Markets Study Console (《金融市场学》第1–7章，排除第8章)

export type QuestionSourceCategory =
  | 'syllabus_focus'
  | 'course_ppt'
  | 'textbook_core'
  | 'university_bank';

export const QUESTION_SOURCE_LABELS: Record<QuestionSourceCategory, string> = {
  syllabus_focus: '老师重点',
  course_ppt: '课堂课件',
  textbook_core: '配套教材',
  university_bank: '高校题库',
};

export interface ChapterMeta {
  id: number;
  title: string;
  totalQuestions: number;
  totalPoints: number;
  sections: {
    id: string;
    title: string;
    questionCount: number;
    points: number;
  }[];
}

export interface EViewsTableRow {
  variable: string;
  coef: string;
  stdError: string;
  tStat: string;
  prob: string;
  highlightBlank?: boolean;
}

export interface EViewsTableData {
  title?: string;
  dependentVar: string;
  method?: string;
  sample?: string;
  includedObs: string;
  extraNote?: string;
  rows: EViewsTableRow[];
  statsLeft: [string, string][];
  statsRight: [string, string][];
}

export type MultiOptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

/**
 * Multi-choice scoring rule matching 《金融市场学》 final exam:
 * - Empty or contains any wrong option => 0 points
 * - Exact match => maxPoints (default 2)
 * - Strict non-empty subset of correct keys (漏选且无错选) => partialPoints (default 1)
 */
export function scoreMultiChoice(
  selected: string[],
  correct: string[],
  maxPoints = 2,
  partialPoints = 1
): number {
  const selSet = new Set(selected.map((x) => x.toUpperCase()).filter(Boolean));
  const corSet = new Set(correct.map((x) => x.toUpperCase()).filter(Boolean));
  if (selSet.size === 0 || corSet.size === 0) return 0;
  for (const k of selSet) {
    if (!corSet.has(k)) return 0;
  }
  return selSet.size === corSet.size ? maxPoints : partialPoints;
}

export interface UserMasteryState {
  memorized: number[];
  starred: number[];
  homeworkCompleted: number[];
  termMemorized: number[];
  termStarred?: number[];
  choiceMemorized?: number[];
  choiceStarred?: number[];
  multiMemorized?: number[];
  multiStarred?: number[];
  tfMemorized?: number[];
  tfStarred?: number[];
  calcMemorized?: number[];
  calcStarred?: number[];
  fillMemorized?: number[];
  fillStarred?: number[];
  shortMemorized?: number[];
  shortStarred?: number[];
  essayMemorized?: number[];
  essayStarred?: number[];
  practiceChoiceAnswers?: Record<number, 'A' | 'B' | 'C' | 'D'>;
  practiceChoiceWrongCounts?: Record<number, number>;
  practiceMultiAnswers?: Record<number, string[]>;
  practiceMultiWrongCounts?: Record<number, number>;
  practiceTfAnswers?: Record<number, boolean>;
  practiceTfWrongCounts?: Record<number, number>;
  practiceAttempted?: {
    terms?: number[];
    fill?: number[];
    choice?: number[];
    multi?: number[];
    tf?: number[];
    calc?: number[];
    short?: number[];
    essay?: number[];
  };
  examHistory: ExamRecord[];
}

export interface RecitationQuestion {
  id: number;
  chapterId: number;
  chapterTitle: string;
  sectionId: string;
  sectionTitle: string;
  title: string;
  points: number;
  content: string;
  isCore?: boolean;
  keywords?: string[];
  handbookAnchor?: string;
}

export interface HomeworkQuestion {
  id: number;
  chapterId: number;
  chapterTitle: string;
  question: string;
  answer: string;
  points: number;
  keywords?: string[];
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
  eviewsTables?: EViewsTableData[];
}

export interface TerminologyQuestion {
  id: number;
  term: string;
  definition: string;
  nature?: string;
  functionOrFeature?: string;
  totalPoints?: number;
  chapterId: number;
  chapterTitle: string;
  source?: string;
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
}

export interface FillInQuestion {
  id: number;
  stem: string;
  answers: string[];
  explanation?: string;
  chapterId: number;
  chapterTitle?: string;
  recitationQuestionId?: number;
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
}

export interface SingleChoiceQuestion {
  id: number;
  stem: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctKey: 'A' | 'B' | 'C' | 'D';
  rationale: string;
  chapterId: number;
  chapterTitle?: string;
  recitationQuestionId?: number;
  source?: string;
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
}

export interface MultiChoiceQuestion {
  id: number;
  stem: string;
  options: Partial<Record<MultiOptionKey, string>> & {
    A: string;
    B: string;
    C: string;
    D?: string;
  };
  correctKeys: MultiOptionKey[];
  rationale: string;
  points: number;
  chapterId: number;
  chapterTitle?: string;
  recitationQuestionId?: number;
  source?: string;
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
}

export interface TrueFalseQuestion {
  id: number;
  stem: string;
  isTrue: boolean;
  rationale: string;
  chapterId: number;
  chapterTitle?: string;
  recitationQuestionId?: number;
  source?: string;
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
}

export interface CalculationQuestion {
  id: number;
  title?: string;
  question: string;
  sampleAnswer: string;
  rubricPoints: string[];
  totalPoints: number;
  chapterId: number;
  chapterTitle?: string;
  recitationQuestionId?: number;
  eviewsTables?: EViewsTableData[];
  source?: string;
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
}

export interface ShortAnswerQuestion {
  id: number;
  title?: string;
  question: string;
  sampleAnswer: string;
  rubricPoints: string[];
  totalPoints: number;
  chapterId: number;
  chapterTitle?: string;
  recitationQuestionId?: number;
  eviewsTables?: EViewsTableData[];
  source?: string;
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
}

export interface EssayQuestion {
  id: number;
  title: string;
  question: string;
  sampleAnswer: string;
  rubric: string[];
  totalPoints: number;
  chapterRange: string;
  topicCategory: string;
  eviewsTables?: EViewsTableData[];
  source?: string;
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  handbookAnchor?: string;
}

export interface ExamTermItem {
  id: number;
  term: string;
  definition: string;
  nature?: string;
  functionOrFeature?: string;
  chapterId: number;
  points: number;
}

export interface ExamCalcItem {
  id: number;
  title?: string;
  question: string;
  sampleAnswer: string;
  rubricPoints: string[];
  chapterId: number;
  points: number;
}

export interface ExamPaper {
  id: string;
  title: string;
  generatedAt: number;
  terms: ExamTermItem[]; // 5 x 4 = 20
  choices: SingleChoiceQuestion[]; // 6 x 2 = 12
  multiChoices: MultiChoiceQuestion[]; // 4 x 2 = 8 (partial credit 1)
  trueFalse: TrueFalseQuestion[]; // 15 x 2 = 30
  calculations: ExamCalcItem[]; // 2 items: 7 + 8 = 15
  essay: EssayQuestion; // 1 item (3 sub-questions) = 15
  totalPoints: 100;
}

export interface ExamRecord {
  id: string;
  date: number;
  score: number;
  totalPoints: number;
  durationSeconds: number;
  termScore: number;
  choiceScore: number;
  multiScore: number;
  tfScore: number;
  calcScore: number;
  essayScore: number;
  missedTerms?: string[];
  missedChoices?: number[];
  missedMultiChoices?: number[];
  missedTf?: number[];
}

export type StudyMode = 'recitation' | 'homework' | 'practice' | 'mock-exam' | 'handbook';
export type PracticeTab = 'terms' | 'choice' | 'multi' | 'tf' | 'calc' | 'essay';
