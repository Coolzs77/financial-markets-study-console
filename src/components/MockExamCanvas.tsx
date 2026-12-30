import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { MathText, MarkdownViewer } from './common/MarkdownViewer';
import { StylusOverlay } from './common/StylusOverlay';
import {
  Award,
  Timer,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Send,
  ArrowLeft,
  Calculator,
  Check,
  X,
} from 'lucide-react';
import {
  ExamPaper,
  ExamRecord,
  MultiOptionKey,
  scoreMultiChoice,
} from '../data/types';
import { generateMockExamPaper } from '../data/examData';

interface MockExamCanvasProps {
  onFinishExam?: (record: ExamRecord) => void;
}

interface MockExamAnswers {
  terms: Record<number, string>;
  choices: Record<number, 'A' | 'B' | 'C' | 'D'>;
  multiChoices: Record<number, string[]>;
  trueFalse: Record<number, boolean>;
  calculations: Record<number, string>;
  essay: string;
}

interface MockExamSubjectiveScores {
  termScores: Record<number, number>; // qId -> 0..4
  calcScores: Record<number, number>; // qId -> 0..7 or 0..8
  essayScores: [number, number, number]; // 3 sub-questions, each 0..5
}

const MOCK_EXAM_DRAFT_KEY = 'fm_mock_exam_draft';
const EXAM_DURATION_SECONDS = 120 * 60;

function emptyAnswers(): MockExamAnswers {
  return {
    terms: {},
    choices: {},
    multiChoices: {},
    trueFalse: {},
    calculations: {},
    essay: '',
  };
}

function emptyScores(): MockExamSubjectiveScores {
  return {
    termScores: {},
    calcScores: {},
    essayScores: [0, 0, 0],
  };
}

function loadDraft(): {
  examStatus: 'idle' | 'testing' | 'submitted';
  timeLeft: number;
  paper: ExamPaper | null;
  answers: MockExamAnswers;
  subjectiveScores: MockExamSubjectiveScores;
} | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(MOCK_EXAM_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.paper && (parsed.examStatus === 'testing' || parsed.examStatus === 'submitted')) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export const MockExamCanvas: React.FC<MockExamCanvasProps> = ({ onFinishExam }) => {
  const initialDraft = useMemo(() => loadDraft(), []);

  const [examStatus, setExamStatus] = useState<'idle' | 'testing' | 'submitted'>(
    initialDraft?.examStatus || 'idle'
  );
  const [timeLeft, setTimeLeft] = useState<number>(initialDraft?.timeLeft ?? EXAM_DURATION_SECONDS);
  const [paper, setPaper] = useState<ExamPaper | null>(initialDraft?.paper || null);
  const [answers, setAnswers] = useState<MockExamAnswers>(initialDraft?.answers || emptyAnswers());
  const [subjectiveScores, setSubjectiveScores] = useState<MockExamSubjectiveScores>(
    initialDraft?.subjectiveScores || emptyScores()
  );
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [savedRecordFlag, setSavedRecordFlag] = useState(false);

  // Persist draft
  useEffect(() => {
    if (!paper || examStatus === 'idle') return;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(
          MOCK_EXAM_DRAFT_KEY,
          JSON.stringify({ examStatus, timeLeft, paper, answers, subjectiveScores })
        );
      }
    } catch {
      // ignore
    }
  }, [examStatus, timeLeft, paper, answers, subjectiveScores]);

  // Countdown timer
  useEffect(() => {
    if (examStatus !== 'testing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setExamStatus('submitted');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examStatus]);

  const startNewExam = () => {
    const nextPaper = generateMockExamPaper();
    setPaper(nextPaper);
    setAnswers(emptyAnswers());
    setSubjectiveScores(emptyScores());
    setTimeLeft(EXAM_DURATION_SECONDS);
    setSavedRecordFlag(false);
    setExamStatus('testing');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearDraftAndReturn = () => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(MOCK_EXAM_DRAFT_KEY);
    } catch {
      // ignore
    }
    setPaper(null);
    setAnswers(emptyAnswers());
    setSubjectiveScores(emptyScores());
    setTimeLeft(EXAM_DURATION_SECONDS);
    setExamStatus('idle');
    setLeaveConfirmOpen(false);
  };

  const handleBackToCover = () => {
    if (examStatus === 'testing') {
      setLeaveConfirmOpen(true);
    } else {
      clearDraftAndReturn();
    }
  };

  const toggleMultiOption = (qId: number, key: MultiOptionKey) => {
    if (examStatus !== 'testing') return;
    setAnswers((prev) => {
      const cur = new Set(prev.multiChoices[qId] || []);
      if (cur.has(key)) cur.delete(key);
      else cur.add(key);
      return {
        ...prev,
        multiChoices: { ...prev.multiChoices, [qId]: Array.from(cur).sort() },
      };
    });
  };

  // Auto scoring for objective sections
  const scoring = useMemo(() => {
    if (!paper) {
      return {
        choiceScore: 0,
        multiScore: 0,
        tfScore: 0,
        termScore: 0,
        calcScore: 0,
        essayScore: 0,
        totalScore: 0,
        missedChoices: [] as number[],
        missedMultiChoices: [] as number[],
        missedTf: [] as number[],
        missedTerms: [] as string[],
      };
    }

    let choiceScore = 0;
    const missedChoices: number[] = [];
    for (const q of paper.choices) {
      if (answers.choices[q.id] === q.correctKey) choiceScore += 2;
      else missedChoices.push(q.id);
    }

    let multiScore = 0;
    const missedMultiChoices: number[] = [];
    for (const q of paper.multiChoices) {
      const pts = scoreMultiChoice(answers.multiChoices[q.id] || [], q.correctKeys, 2, 1);
      multiScore += pts;
      if (pts < 2) missedMultiChoices.push(q.id);
    }

    let tfScore = 0;
    const missedTf: number[] = [];
    for (const q of paper.trueFalse) {
      if (answers.trueFalse[q.id] === q.isTrue) tfScore += 2;
      else missedTf.push(q.id);
    }

    let termScore = 0;
    const missedTerms: string[] = [];
    for (const t of paper.terms) {
      const sc = subjectiveScores.termScores[t.id] ?? 0;
      termScore += sc;
      if (sc < t.points) missedTerms.push(t.term);
    }

    let calcScore = 0;
    for (const c of paper.calculations) {
      calcScore += subjectiveScores.calcScores[c.id] ?? 0;
    }

    const essayScore = subjectiveScores.essayScores[0] + subjectiveScores.essayScores[1] + subjectiveScores.essayScores[2];
    const totalScore = choiceScore + multiScore + tfScore + termScore + calcScore + essayScore;

    return {
      choiceScore,
      multiScore,
      tfScore,
      termScore,
      calcScore,
      essayScore,
      totalScore,
      missedChoices,
      missedMultiChoices,
      missedTf,
      missedTerms,
    };
  }, [paper, answers, subjectiveScores]);

  const answeredObjectiveCount = useMemo(() => {
    if (!paper) return 0;
    const c = paper.choices.filter((q) => answers.choices[q.id] !== undefined).length;
    const m = paper.multiChoices.filter((q) => (answers.multiChoices[q.id] || []).length > 0).length;
    const tf = paper.trueFalse.filter((q) => answers.trueFalse[q.id] !== undefined).length;
    return c + m + tf;
  }, [paper, answers]);

  const handleSaveRecord = () => {
    if (!paper || !onFinishExam || savedRecordFlag) return;
    onFinishExam({
      id: `fm-rec-${Date.now()}`,
      date: Date.now(),
      score: scoring.totalScore,
      totalPoints: 100,
      durationSeconds: Math.max(1, EXAM_DURATION_SECONDS - timeLeft),
      termScore: scoring.termScore,
      choiceScore: scoring.choiceScore,
      multiScore: scoring.multiScore,
      tfScore: scoring.tfScore,
      calcScore: scoring.calcScore,
      essayScore: scoring.essayScore,
      missedTerms: scoring.missedTerms,
      missedChoices: scoring.missedChoices,
      missedMultiChoices: scoring.missedMultiChoices,
      missedTf: scoring.missedTf,
    });
    setSavedRecordFlag(true);
  };

  // Cover View
  if (examStatus === 'idle' || !paper) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-2 mb-8 px-1">
        <div className="book-page rounded-2xl p-6 sm:p-10 shadow-sm border border-stone-200/80 dark:border-stone-700/70">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
              <Award className="w-6 h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              《金融市场学》期末全真模拟试卷
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              严格对齐考试题型与分值结构，均衡覆盖第 1–7 章（已排除第 8 章）。建议携带计算器限时 120 分钟独立完成。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {[
              { label: '一、名词解释', detail: '5 题 · 每题 4 分 · 共 20 分（自评胶囊按钮）' },
              { label: '二、单选题', detail: '6 题 · 每题 2 分 · 共 12 分（自动判分）' },
              { label: '三、多选题', detail: '4 题 · 每题 2 分 · 共 8 分（漏选 1 分，错选 0 分）' },
              { label: '四、判断题', detail: '15 题 · 每题 2 分 · 共 30 分（自动判分）' },
              { label: '五、计算题', detail: '2 题 · 7 分 + 8 分 · 共 15 分（写清公式与步骤）' },
              { label: '六、材料论述题', detail: '1 题 · 3 小问 · 共 15 分（结合材料 + 个人观点）' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-0.5 px-4 py-3 rounded-xl border border-stone-200/80 dark:border-stone-700/70 bg-white/55 dark:bg-slate-900/35"
              >
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{row.label}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{row.detail}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 rounded-xl px-4 py-2.5 mb-7">
            <Calculator className="w-4 h-4 shrink-0" />
            <span>考试提示：可携带计算器；总分 100 分（客观题 50 分系统自动批改，主观题 50 分采用胶囊按钮对照踩分点自评）。</span>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={startNewExam}
              className="paper-btn px-6 h-10 text-sm font-semibold rounded-xl cursor-pointer"
              data-active="true"
              data-tone="amber"
            >
              生成 100 分试卷并开始计时
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto mt-1 mb-10 px-1 space-y-5">
      {/* Top sticky action bar */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border border-stone-200/85 dark:border-stone-700/75 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBackToCover}
            className="paper-btn px-2.5 cursor-pointer inline-flex items-center gap-1"
            aria-label="返回模考封面"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回模考封面</span>
          </button>
          <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <Timer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            {formatClock(timeLeft)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {examStatus === 'testing' ? (
            <>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums hidden sm:inline">
                客观已答 {answeredObjectiveCount}/25
              </span>
              <button
                type="button"
                onClick={() => setSubmitConfirmOpen(true)}
                className="paper-btn px-3 cursor-pointer inline-flex items-center gap-1"
                data-active="true"
                data-tone="green"
              >
                <Send className="w-3.5 h-3.5" />
                <span>交卷批改</span>
              </button>
            </>
          ) : (
            <>
              <span className="text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                当前总分 {scoring.totalScore} / 100
              </span>
              <button
                type="button"
                onClick={handleSaveRecord}
                disabled={savedRecordFlag}
                className="paper-btn px-3 cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
                data-active={!savedRecordFlag ? 'true' : undefined}
                data-tone="blue"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savedRecordFlag ? '已记入成绩单' : '保存本次成绩'}</span>
              </button>
              <button
                type="button"
                onClick={startNewExam}
                className="paper-btn px-2.5 cursor-pointer inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重抽新卷</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Submitted summary card */}
      {examStatus === 'submitted' && (
        <div className="book-page rounded-2xl p-5 border border-emerald-200 dark:border-emerald-800/60">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                成绩汇总（主观题请点击下方胶囊按钮对照踩分点自评）
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                客观题 50 分已自动判分；多选题按“全对 2 分 / 漏选无错选 1 分 / 错选 0 分”规则核算。
              </p>
            </div>
            <div className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {scoring.totalScore} <span className="text-sm font-normal text-slate-500">/ 100</span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
            {[
              { name: '名词解释', val: `${scoring.termScore}/20` },
              { name: '单选题', val: `${scoring.choiceScore}/12` },
              { name: '多选题', val: `${scoring.multiScore}/8` },
              { name: '判断题', val: `${scoring.tfScore}/30` },
              { name: '计算题', val: `${scoring.calcScore}/15` },
              { name: '论述题', val: `${scoring.essayScore}/15` },
            ].map((it) => (
              <div
                key={it.name}
                className="px-2.5 py-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/60 flex flex-col items-center"
              >
                <span className="text-slate-500 dark:text-slate-400">{it.name}</span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {it.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 1: 名词解释 (5 x 4 = 20) */}
      <section className="book-page rounded-2xl p-5 sm:p-7">
        <StylusOverlay scopeKey={`mock:${paper.id}:terms`} headerLeft={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">一、名词解释（5 题 × 4 分 = 20 分）</span>}>
          <div className="space-y-5 mt-3">
            {paper.terms.map((t, idx) => (
              <div key={t.id} className="pb-4 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0">
                <div className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100 mb-2">
                  {idx + 1}. <strong>{t.term}</strong>（4 分）
                </div>
                <textarea
                  rows={2}
                  disabled={examStatus === 'submitted'}
                  value={answers.terms[t.id] || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      terms: { ...prev.terms, [t.id]: e.target.value },
                    }))
                  }
                  placeholder="写下核心定义、属性或特点…"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-stone-700 bg-white/70 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
                {examStatus === 'submitted' && (
                  <div className="mt-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                    <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      <strong>参考答案：</strong>
                      <MathText text={t.definition} />
                      {t.functionOrFeature && (
                        <>
                          {' '}
                          <MathText text={t.functionOrFeature} />
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">本题自评：</span>
                      {[0, 1, 2, 3, 4].map((sc) => {
                        const active = (subjectiveScores.termScores[t.id] ?? 0) === sc;
                        return (
                          <button
                            key={sc}
                            type="button"
                            onClick={() =>
                              setSubjectiveScores((prev) => ({
                                ...prev,
                                termScores: { ...prev.termScores, [t.id]: sc },
                              }))
                            }
                            data-active={active ? 'true' : undefined}
                            data-tone="green"
                            className="paper-btn px-2.5 text-xs tabular-nums cursor-pointer"
                          >
                            {sc} 分
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </StylusOverlay>
      </section>

      {/* Section 2: 单选题 (6 x 2 = 12) */}
      <section className="book-page rounded-2xl p-5 sm:p-7">
        <StylusOverlay scopeKey={`mock:${paper.id}:choice`} headerLeft={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">二、单选题（6 题 × 2 分 = 12 分）</span>}>
          <div className="space-y-5 mt-3">
            {paper.choices.map((q, idx) => {
              const userAns = answers.choices[q.id];
              const isSubmitted = examStatus === 'submitted';
              return (
                <div key={q.id} className="pb-4 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0">
                  <div className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100 mb-2">
                    {idx + 1}. <MathText text={q.stem} />
                  </div>
                  <div className="paper-mcq-list">
                    {(['A', 'B', 'C', 'D'] as const).map((k) => {
                      const selected = userAns === k;
                      const isRight = q.correctKey === k;
                      const grade = isSubmitted
                        ? isRight
                          ? 'correct'
                          : selected
                          ? 'wrong'
                          : undefined
                        : undefined;
                      return (
                        <button
                          key={k}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              choices: { ...prev.choices, [q.id]: k },
                            }))
                          }
                          data-selected={selected ? 'true' : undefined}
                          data-grade={grade}
                          className="paper-mcq-opt w-full text-left flex items-start gap-2.5 cursor-pointer disabled:cursor-default"
                        >
                          <span className="paper-mcq-badge shrink-0" data-selected={selected ? 'true' : undefined} data-grade={grade}>
                            {isSubmitted && isRight ? <Check className="w-3 h-3" /> : isSubmitted && selected && !isRight ? <X className="w-3 h-3" /> : k}
                          </span>
                          <span className="text-[0.94em] leading-relaxed text-slate-800 dark:text-slate-200">
                            <MathText text={q.options[k]} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {isSubmitted && (
                    <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-1.5">
                      {userAns === q.correctKey ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <span>
                        <strong>答案 {q.correctKey}：</strong>
                        <MathText text={q.rationale} />
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </StylusOverlay>
      </section>

      {/* Section 3: 多选题 (4 x 2 = 8, partial credit 1) */}
      <section className="book-page rounded-2xl p-5 sm:p-7">
        <StylusOverlay scopeKey={`mock:${paper.id}:multi`} headerLeft={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">三、多选题（4 题 × 2 分 = 8 分 · 错选 0 分，漏选得 1 分）</span>}>
          <div className="space-y-5 mt-3">
            {paper.multiChoices.map((q, idx) => {
              const userArr = answers.multiChoices[q.id] || [];
              const isSubmitted = examStatus === 'submitted';
              const earned = isSubmitted ? scoreMultiChoice(userArr, q.correctKeys, 2, 1) : 0;
              return (
                <div key={q.id} className="pb-4 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0">
                  <div className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100 mb-2">
                    {idx + 1}. <MathText text={q.stem} />
                    {isSubmitted && (
                      <span
                        className={`ml-2 text-xs font-semibold tabular-nums ${
                          earned === 2
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : earned === 1
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {earned === 2 ? '全对 +2分' : earned === 1 ? '漏选 +1分' : '得 0分'}
                      </span>
                    )}
                  </div>
                  <div className="paper-mcq-list">
                    {(['A', 'B', 'C', 'D', 'E'] as const)
                      .filter((k) => Boolean(q.options[k]))
                      .map((k) => {
                        const selected = userArr.includes(k);
                        const isRight = q.correctKeys.includes(k);
                        const grade = isSubmitted
                          ? selected && isRight
                            ? 'correct'
                            : selected && !isRight
                            ? 'wrong'
                            : !selected && isRight
                            ? 'missed'
                            : undefined
                          : undefined;
                        return (
                          <button
                            key={k}
                            type="button"
                            disabled={isSubmitted}
                            onClick={() => toggleMultiOption(q.id, k)}
                            data-selected={selected ? 'true' : undefined}
                            data-grade={grade}
                            className="paper-mcq-opt w-full text-left flex items-start gap-2.5 cursor-pointer disabled:cursor-default"
                          >
                            <span className="paper-mcq-badge shrink-0" data-selected={selected ? 'true' : undefined} data-grade={grade}>
                              {k}
                            </span>
                            <span className="text-[0.94em] leading-relaxed text-slate-800 dark:text-slate-200 flex-1">
                              <MathText text={q.options[k] || ''} />
                            </span>
                            {isSubmitted && grade && (
                              <span
                                className={`text-[11px] font-medium shrink-0 ${
                                  grade === 'correct'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : grade === 'missed'
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {grade === 'correct' ? '选对' : grade === 'missed' ? '漏选' : '错选'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                  </div>
                  {isSubmitted && (
                    <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>正确答案 {q.correctKeys.join('')}：</strong>
                      <MathText text={q.rationale} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </StylusOverlay>
      </section>

      {/* Section 4: 判断题 (15 x 2 = 30) */}
      <section className="book-page rounded-2xl p-5 sm:p-7">
        <StylusOverlay scopeKey={`mock:${paper.id}:tf`} headerLeft={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">四、判断题（15 题 × 2 分 = 30 分）</span>}>
          <div className="space-y-4 mt-3">
            {paper.trueFalse.map((q, idx) => {
              const userVal = answers.trueFalse[q.id];
              const isSubmitted = examStatus === 'submitted';
              const isCorrect = isSubmitted && userVal === q.isTrue;
              return (
                <div key={q.id} className="pb-3.5 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100 flex-1">
                      {idx + 1}. <MathText text={q.stem} />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                      {[
                        { label: '√ 正确', val: true },
                        { label: '× 错误', val: false },
                      ].map((opt) => {
                        const selected = userVal === opt.val;
                        const tone = isSubmitted
                          ? q.isTrue === opt.val
                            ? 'green'
                            : selected
                            ? 'rose'
                            : undefined
                          : selected
                          ? 'blue'
                          : undefined;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            disabled={isSubmitted}
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                trueFalse: { ...prev.trueFalse, [q.id]: opt.val },
                              }))
                            }
                            data-active={selected || (isSubmitted && q.isTrue === opt.val) ? 'true' : undefined}
                            data-tone={tone}
                            className="paper-btn px-2.5 text-xs cursor-pointer disabled:cursor-default whitespace-nowrap"
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {isSubmitted && (
                    <div className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-1.5">
                      {isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <span>
                        <strong>{q.isTrue ? '正确' : '错误'}：</strong>
                        <MathText text={q.rationale} />
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </StylusOverlay>
      </section>

      {/* Section 5: 计算题 (2 items: 7 + 8 = 15) */}
      <section className="book-page rounded-2xl p-5 sm:p-7">
        <StylusOverlay scopeKey={`mock:${paper.id}:calc`} headerLeft={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">五、计算题（2 题：7 分 + 8 分 = 15 分）</span>}>
          <div className="space-y-6 mt-3">
            {paper.calculations.map((c, idx) => (
              <div key={c.id} className="pb-5 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0">
                <div className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100 mb-2">
                  {idx + 1}. <strong>（{c.points} 分）</strong>
                  <MarkdownViewer content={c.question} />
                </div>
                <textarea
                  rows={4}
                  disabled={examStatus === 'submitted'}
                  value={answers.calculations[c.id] || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      calculations: { ...prev.calculations, [c.id]: e.target.value },
                    }))
                  }
                  placeholder="草稿与答题步骤（写上公式、代入过程与最终结果）…"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-stone-700 bg-white/70 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
                {examStatus === 'submitted' && (
                  <div className="mt-3 p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">参考解答</div>
                    <MarkdownViewer content={c.sampleAnswer} />
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-emerald-500/15">
                      <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">本题自评（满分 {c.points} 分）：</span>
                      {Array.from({ length: c.points + 1 }, (_, sc) => {
                        const active = (subjectiveScores.calcScores[c.id] ?? 0) === sc;
                        return (
                          <button
                            key={sc}
                            type="button"
                            onClick={() =>
                              setSubjectiveScores((prev) => ({
                                ...prev,
                                calcScores: { ...prev.calcScores, [c.id]: sc },
                              }))
                            }
                            data-active={active ? 'true' : undefined}
                            data-tone="green"
                            className="paper-btn px-2 text-xs tabular-nums cursor-pointer"
                          >
                            {sc}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </StylusOverlay>
      </section>

      {/* Section 6: 论述题 (1 item, 3 sub-questions = 15) */}
      <section className="book-page rounded-2xl p-5 sm:p-7">
        <StylusOverlay scopeKey={`mock:${paper.id}:essay`} headerLeft={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">六、材料论述题（1 题 3 小问 = 15 分）</span>}>
          <div className="mt-3 space-y-3">
            <div className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
              <MarkdownViewer content={paper.essay.question} />
            </div>
            <textarea
              rows={7}
              disabled={examStatus === 'submitted'}
              value={answers.essay}
              onChange={(e) => setAnswers((prev) => ({ ...prev, essay: e.target.value }))}
              placeholder="分小问作答，第 3 问请结合课程原理明确写出你的个人观点…"
              className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-stone-700 bg-white/70 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            {examStatus === 'submitted' && (
              <div className="mt-3 p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">参考要点与踩分说明</div>
                <MarkdownViewer content={paper.essay.sampleAnswer} />
                <div className="pt-2 border-t border-emerald-500/15 space-y-2">
                  {[0, 1, 2].map((qIdx) => (
                    <div key={qIdx} className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-slate-600 dark:text-slate-300 mr-1">
                        第 {qIdx + 1} 小问自评（0–5 分）：
                      </span>
                      {[0, 1, 2, 3, 4, 5].map((sc) => {
                        const active = subjectiveScores.essayScores[qIdx] === sc;
                        return (
                          <button
                            key={sc}
                            type="button"
                            onClick={() =>
                              setSubjectiveScores((prev) => {
                                const next: [number, number, number] = [...prev.essayScores] as [number, number, number];
                                next[qIdx] = sc;
                                return { ...prev, essayScores: next };
                              })
                            }
                            data-active={active ? 'true' : undefined}
                            data-tone="green"
                            className="paper-btn px-2 text-xs tabular-nums cursor-pointer"
                          >
                            {sc}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </StylusOverlay>
      </section>

      {/* Portal Submit Confirmation Modal */}
      {submitConfirmOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-portal-modal="true"
            className="fixed inset-0 z-[9999] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-stone-700 p-5 shadow-xl">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm mb-2">
                <AlertTriangle className="w-4 h-4" />
                确认交卷批改？
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                客观题已完成 {answeredObjectiveCount} / 25 题。交卷后将锁定作答并自动批改客观题（50 分），主观题可对照踩分点自评。
              </p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSubmitConfirmOpen(false)} className="paper-btn px-3 cursor-pointer">
                  继续作答
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitConfirmOpen(false);
                    setExamStatus('submitted');
                    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  data-active="true"
                  data-tone="green"
                  className="paper-btn px-3 cursor-pointer"
                >
                  确认交卷
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Portal Leave / Return-to-Cover Confirmation Modal */}
      {leaveConfirmOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-portal-modal="true"
            className="fixed inset-0 z-[9999] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-stone-700 p-5 shadow-xl">
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold text-sm mb-2">
                <ArrowLeft className="w-4 h-4" />
                返回模考封面
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                当前试卷尚未交卷，你可以暂存草稿返回，或放弃本次作答并重置封面。
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => setLeaveConfirmOpen(false)} className="paper-btn px-3 cursor-pointer">
                  继续作答
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLeaveConfirmOpen(false);
                    setExamStatus('idle');
                  }}
                  data-active="true"
                  data-tone="blue"
                  className="paper-btn px-3 cursor-pointer"
                >
                  暂存草稿返回
                </button>
                <button
                  type="button"
                  onClick={clearDraftAndReturn}
                  data-active="true"
                  data-tone="rose"
                  className="paper-btn px-3 cursor-pointer"
                >
                  放弃并重置
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
