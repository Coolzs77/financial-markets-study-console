import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { MarkdownViewer, MathText } from './common/MarkdownViewer';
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
} from 'lucide-react';
import {
  ExamPaper,
  ExamRecord,
  MultiOptionKey,
  scoreMultiChoice,
} from '../data/types';
import { generateMockExamPaper } from '../data/examData';
import { chapters } from '../data/chapters';

interface MockExamCanvasProps {
  onFinishExam?: (record: ExamRecord) => void;
}

const MOCK_EXAM_DRAFT_KEY = 'fm_mock_exam_draft';
const EXAM_DURATION_SEC = 120 * 60;

interface MockExamAnswers {
  terms: Record<number, string>;
  choices: Record<number, 'A' | 'B' | 'C' | 'D'>;
  multiChoices: Record<number, MultiOptionKey[]>;
  trueFalse: Record<number, boolean>;
  calculations: Record<number, string>;
  essay: string;
}

interface SubjectiveScores {
  termScores: Record<number, number>;
  calcScores: Record<number, number>;
  essaySubScores: [number, number, number];
}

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

function emptyScores(): SubjectiveScores {
  return {
    termScores: {},
    calcScores: {},
    essaySubScores: [0, 0, 0],
  };
}

function loadMockExamDraft(): {
  examStatus: 'idle' | 'testing' | 'submitted';
  timeLeft: number;
  paper: ExamPaper | null;
  answers: MockExamAnswers;
  subjectiveScores: SubjectiveScores;
} | null {
  try {
    if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') return null;
    const raw = localStorage.getItem(MOCK_EXAM_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.paper && (parsed.examStatus === 'testing' || parsed.examStatus === 'submitted')) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function getChapterName(chapterId: number): string {
  return chapters.find((c) => c.id === chapterId)?.title || `第${chapterId}章`;
}

export const MockExamCanvas: React.FC<MockExamCanvasProps> = ({ onFinishExam }) => {
  const initialDraft = useMemo(() => loadMockExamDraft(), []);

  const [examStatus, setExamStatus] = useState<'idle' | 'testing' | 'submitted'>(
    initialDraft?.examStatus || 'idle'
  );
  const [timeLeft, setTimeLeft] = useState<number>(initialDraft?.timeLeft ?? EXAM_DURATION_SEC);
  const [timerRunning, setTimerRunning] = useState<boolean>(initialDraft?.examStatus === 'testing');
  const [paper, setPaper] = useState<ExamPaper | null>(initialDraft?.paper || null);
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [answers, setAnswers] = useState<MockExamAnswers>(initialDraft?.answers || emptyAnswers());
  const [subjectiveScores, setSubjectiveScores] = useState<SubjectiveScores>(
    initialDraft?.subjectiveScores || emptyScores()
  );

  // Countdown timer
  useEffect(() => {
    if (!timerRunning || examStatus !== 'testing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setExamStatus('submitted');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timerRunning, examStatus]);

  // Persist draft across switches & reloads
  useEffect(() => {
    if (!paper || examStatus === 'idle') return;
    try {
      if (typeof localStorage === 'undefined' || typeof localStorage.setItem !== 'function') return;
      localStorage.setItem(
        MOCK_EXAM_DRAFT_KEY,
        JSON.stringify({ examStatus, timeLeft, paper, answers, subjectiveScores })
      );
    } catch {
      // Ignore storage errors
    }
  }, [examStatus, timeLeft, paper, answers, subjectiveScores]);

  // Escape closes confirmation modals
  useEffect(() => {
    if (!submitConfirmOpen && !leaveConfirmOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSubmitConfirmOpen(false);
        setLeaveConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [submitConfirmOpen, leaveConfirmOpen]);

  const generateNewPaper = () => {
    const newPaper = generateMockExamPaper();
    setPaper(newPaper);
    setTimeLeft(EXAM_DURATION_SEC);
    setTimerRunning(true);
    setAnswers(emptyAnswers());
    setSubjectiveScores(emptyScores());
    setSavedNotice(false);
    setExamStatus('testing');
  };

  const handleBackToCover = () => {
    if (examStatus === 'testing') {
      setLeaveConfirmOpen(true);
      return;
    }
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(MOCK_EXAM_DRAFT_KEY);
    } catch {}
    setTimerRunning(false);
    setPaper(null);
    setExamStatus('idle');
  };

  const handleSaveDraftAndBack = () => {
    if (paper) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(
            MOCK_EXAM_DRAFT_KEY,
            JSON.stringify({ examStatus: 'testing', timeLeft, paper, answers, subjectiveScores })
          );
        }
      } catch {}
    }
    setLeaveConfirmOpen(false);
    setTimerRunning(false);
    setExamStatus('idle');
  };

  const handleDiscardAndBack = () => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(MOCK_EXAM_DRAFT_KEY);
    } catch {}
    setLeaveConfirmOpen(false);
    setTimerRunning(false);
    setPaper(null);
    setAnswers(emptyAnswers());
    setSubjectiveScores(emptyScores());
    setExamStatus('idle');
  };

  const scoreResults = useMemo(() => {
    if (!paper) return null;
    const termScore = paper.terms.reduce((sum, t) => sum + (subjectiveScores.termScores[t.id] ?? 0), 0);
    const choiceScore = paper.choices.reduce(
      (sum, q) => sum + (answers.choices[q.id] === q.correctKey ? 2 : 0),
      0
    );
    const multiScore = paper.multiChoices.reduce(
      (sum, q) => sum + scoreMultiChoice(answers.multiChoices[q.id] || [], q.correctKeys, 2, 1),
      0
    );
    const tfScore = paper.trueFalse.reduce(
      (sum, q) => sum + (answers.trueFalse[q.id] === q.isTrue ? 2 : 0),
      0
    );
    const calcScore = paper.calculations.reduce(
      (sum, c) => sum + (subjectiveScores.calcScores[c.id] ?? 0),
      0
    );
    const essayScore = subjectiveScores.essaySubScores.reduce((sum, v) => sum + v, 0);
    const total = termScore + choiceScore + multiScore + tfScore + calcScore + essayScore;
    const objectiveCount = paper.choices.length + paper.multiChoices.length + paper.trueFalse.length;
    const objectiveAnswered =
      paper.choices.filter((q) => answers.choices[q.id] !== undefined).length +
      paper.multiChoices.filter((q) => (answers.multiChoices[q.id] || []).length > 0).length +
      paper.trueFalse.filter((q) => answers.trueFalse[q.id] !== undefined).length;
    return {
      termScore,
      choiceScore,
      multiScore,
      tfScore,
      calcScore,
      essayScore,
      total,
      objectiveCount,
      objectiveAnswered,
    };
  }, [paper, answers, subjectiveScores]);

  const confirmSubmitExam = () => {
    setSubmitConfirmOpen(false);
    setTimerRunning(false);
    setExamStatus('submitted');
    setSavedNotice(false);
  };

  const handleSaveRecord = () => {
    if (!paper || !scoreResults || !onFinishExam) return;
    onFinishExam({
      id: `rec-${Date.now()}`,
      date: Date.now(),
      score: scoreResults.total,
      totalPoints: 100,
      durationSeconds: Math.max(0, EXAM_DURATION_SEC - timeLeft),
      termScore: scoreResults.termScore,
      choiceScore: scoreResults.choiceScore,
      multiScore: scoreResults.multiScore,
      tfScore: scoreResults.tfScore,
      calcScore: scoreResults.calcScore,
      essayScore: scoreResults.essayScore,
      missedTerms: paper.terms.filter((t) => (subjectiveScores.termScores[t.id] ?? 0) < 4).map((t) => t.term),
      missedChoices: paper.choices.filter((q) => answers.choices[q.id] !== q.correctKey).map((q) => q.id),
      missedMultiChoices: paper.multiChoices
        .filter((q) => scoreMultiChoice(answers.multiChoices[q.id] || [], q.correctKeys, 2, 1) < 2)
        .map((q) => q.id),
      missedTf: paper.trueFalse.filter((q) => answers.trueFalse[q.id] !== q.isTrue).map((q) => q.id),
    });
    setSavedNotice(true);
  };

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // ==================== Cover Screen (idle) ====================
  if (examStatus === 'idle') {
    return (
      <div className="flex-1 w-full h-full overflow-y-auto px-4 py-10 flex flex-col items-center bg-transparent">
        <div className="book-stage w-full max-w-3xl mt-1 mb-6">
          <div className="book-page p-8 sm:p-10 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Award className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              金融市场学 期末模考全真试卷
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto mb-8">
              120 分钟 · 满分 100 分 · 共 33 题（可带计算器）
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 max-w-lg mx-auto mb-8 text-left text-xs border-y border-dashed border-stone-300/80 dark:border-stone-700/80 py-5">
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">一、名词解释</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">5题 · 20分 (每题4分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">二、单项选择题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">6题 · 12分 (每题2分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">三、多项选择题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">4题 · 8分 (漏选得1分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">四、判断题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">15题 · 30分 (每题2分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">五、计算题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">2题 · 15分 (7+8分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">六、论述题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">1题 · 15分 (3小问)</span>
              </div>
            </div>

            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-lg mx-auto mb-6 leading-relaxed">
              严格对齐第 1–7 章考纲结构（已排除第 8 章《利率的决定》）。判断题占 30 分全卷最高权重；多选题错选/空选 0 分、漏选无错选得 1 分、全对得 2 分。
            </p>

            <button
              type="button"
              onClick={generateNewPaper}
              className="px-8 py-3 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-bold text-base transition-colors cursor-pointer"
            >
              生成试卷
            </button>
            {paper && (
              <div className="mt-4 flex items-center justify-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setExamStatus('testing');
                    setTimerRunning(true);
                  }}
                  data-tone="amber"
                  className="paper-btn is-active"
                >
                  继续未交卷草稿
                </button>
                <button
                  type="button"
                  onClick={handleDiscardAndBack}
                  data-tone="rose"
                  className="paper-btn"
                >
                  清除草稿
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!paper) return null;

  return (
    <div className="flex-1 w-full h-full flex flex-col overflow-hidden bg-transparent">
      {/* 1. Full-width Fixed Top Exam Header */}
      <div className="bg-[var(--paper-surface,#fbf8f1)]/95 dark:bg-[#191815]/95 border-b border-stone-300/70 dark:border-stone-800 px-4 sm:px-6 py-3 shrink-0 flex items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-stone-500 dark:text-stone-400 font-medium">期末模考倒计时</div>
            <div
              className={`text-xl font-mono font-bold tabular-nums ${
                timeLeft < 15 * 60
                  ? 'text-red-500 animate-pulse'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {formatCountdown(timeLeft)}
            </div>
          </div>
        </div>

        {/* Clickable Section Indicators (shown on ultra-wide; RightSidebar handles jumps at 1440px) */}
        <div className="hidden 2xl:flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400 font-medium">
          {[
            { id: 'sec-terms', label: '一·名词(20)' },
            { id: 'sec-choice', label: '二·单选(12)' },
            { id: 'sec-multi', label: '三·多选(8)' },
            { id: 'sec-tf', label: '四·判断(30)' },
            { id: 'sec-calc', label: '五·计算(15)' },
            { id: 'sec-essay', label: '六·论述(15)' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToAnchor(s.id)}
              className="px-1.5 py-0.5 rounded hover:bg-stone-200/70 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleBackToCover}
            className="paper-btn"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">返回模考封面</span>
          </button>
          {examStatus === 'testing' ? (
            <button
              type="button"
              onClick={() => setSubmitConfirmOpen(true)}
              data-tone="green"
              className="paper-btn is-active"
            >
              <Send className="w-3.5 h-3.5" />
              <span>交卷评分</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={generateNewPaper}
              data-tone="blue"
              className="paper-btn is-active"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>再练一套新卷</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Scrollable Single Continuous Entity Exam Paper */}
      <div className="flex-1 w-full overflow-y-auto px-3 sm:px-4 py-6">
        <div className="book-stage max-w-4xl mx-auto mb-8">
          <div className="book-page pl-7 pr-5 py-6 sm:p-10 space-y-10">
            {/* Submitted Score Summary */}
            {examStatus === 'submitted' && scoreResults && (
              <div className="pb-6 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      期末模考成绩单
                    </span>
                    <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                      {scoreResults.total.toFixed(1)}{' '}
                      <span className="text-sm font-normal text-stone-500 dark:text-stone-400">/ 100 分</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                    <span>用时：{Math.floor((EXAM_DURATION_SEC - timeLeft) / 60)} 分钟</span>
                    {onFinishExam && (
                      <button
                        type="button"
                        onClick={handleSaveRecord}
                        disabled={savedNotice}
                        data-tone="green"
                        className={`paper-btn${savedNotice ? '' : ' is-active'}`}
                      >
                        {savedNotice ? '已保存本次成绩' : '保存本次成绩'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pt-3 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400 block">一、名词解释</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {scoreResults.termScore} / 20
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400 block">二、单选题</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {scoreResults.choiceScore} / 12
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400 block">三、多选题</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {scoreResults.multiScore} / 8
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400 block">四、判断题</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {scoreResults.tfScore} / 30
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400 block">五、计算题</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {scoreResults.calcScore} / 15
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400 block">六、论述题</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {scoreResults.essayScore} / 15
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Section 1: Terminology (5 x 4 = 20pt) */}
            <section id="sec-terms" className="scroll-mt-4">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-sky-700 dark:text-sky-400">一、</span>
                  名词解释 (共5小题，每小题4分，共20分)
                </h3>
              </div>

              <div className="space-y-6">
                {paper.terms.map((q, idx) => (
                  <div
                    key={q.id}
                    className="pb-6 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                        {idx + 1}. <MathText text={q.term} /> ({q.points}分)
                      </span>
                      <span className="text-xs text-stone-500 dark:text-stone-400 font-mono shrink-0">
                        {getChapterName(q.chapterId)}
                      </span>
                    </div>

                    <textarea
                      value={answers.terms[q.id] || ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          terms: { ...prev.terms, [q.id]: e.target.value },
                        }))
                      }
                      disabled={examStatus === 'submitted'}
                      placeholder="在此输入定义、核心属性与功能/代表..."
                      className="w-full h-24 p-3 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/40 disabled:opacity-80"
                    />

                    {examStatus === 'submitted' && (
                      <div className="mt-3 border-l-2 border-stone-400/60 dark:border-stone-600/60 pl-4 space-y-2.5">
                        <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                          权威参考定义：
                        </div>
                        <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          <MarkdownViewer content={q.definition} maskKeywords={false} />
                        </div>
                        <div className="pt-2 border-t border-dashed border-stone-300/60 dark:border-stone-700/60 flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-medium text-stone-700 dark:text-stone-300">对照核对评分：</span>
                          <div className="flex items-center gap-1 flex-wrap" role="group" aria-label={`名词解释 ${idx + 1} 自评`}>
                            {[0, 1, 2, 3, 4].map((val) => {
                              const active = (subjectiveScores.termScores[q.id] ?? 0) === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() =>
                                    setSubjectiveScores((prev) => ({
                                      ...prev,
                                      termScores: { ...prev.termScores, [q.id]: val },
                                    }))
                                  }
                                  className={`paper-btn paper-btn-compact font-mono${active ? ' is-active' : ''}`}
                                  data-tone="blue"
                                >
                                  {val}分
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Section 2: Single Choice (6 x 2 = 12pt) */}
            <section id="sec-choice" className="scroll-mt-4">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400">二、</span>
                  单项选择题 (共6小题，每小题2分，共12分)
                </h3>
              </div>

              <div className="space-y-6">
                {paper.choices.map((q, idx) => {
                  const userChoice = answers.choices[q.id];
                  const isCorrect = userChoice === q.correctKey;
                  return (
                    <div
                      key={q.id}
                      className="pb-6 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                          <span className="font-mono text-indigo-700 dark:text-indigo-400 mr-1.5">
                            {idx + 1}.
                          </span>
                          <MathText text={q.stem} />
                        </div>
                        <span className="text-[11px] text-stone-400 font-mono shrink-0">
                          {getChapterName(q.chapterId)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                          const isSelected = userChoice === optKey;
                          let optStyle =
                            'bg-transparent text-slate-700 dark:text-slate-300 border-stone-300/70 dark:border-stone-700 hover:bg-stone-100/50 dark:hover:bg-stone-800/40';
                          if (examStatus === 'testing') {
                            if (isSelected) {
                              optStyle = 'bg-indigo-600 text-white font-semibold border-indigo-600';
                            }
                          } else {
                            if (optKey === q.correctKey) {
                              optStyle = 'bg-emerald-600 text-white font-semibold border-emerald-600';
                            } else if (isSelected && !isCorrect) {
                              optStyle = 'bg-red-600 text-white font-semibold border-red-600';
                            }
                          }
                          return (
                            <button
                              key={optKey}
                              type="button"
                              disabled={examStatus === 'submitted'}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  choices: { ...prev.choices, [q.id]: optKey },
                                }))
                              }
                              className={`flex items-start gap-2 p-2.5 rounded-md border text-left transition-colors cursor-pointer ${optStyle}`}
                            >
                              <span className="font-mono font-bold">{optKey}.</span>
                              <span><MathText text={q.options[optKey]} /></span>
                            </button>
                          );
                        })}
                      </div>

                      {examStatus === 'submitted' && (
                        <div className="mt-3 border-l-2 border-stone-400/60 dark:border-stone-600/60 pl-3 text-xs space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-700 dark:text-stone-300">正确答案：</span>
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              {q.correctKey}
                            </span>
                            <span className="text-stone-400">|</span>
                            <span className="text-stone-500 dark:text-stone-400">你的选择：</span>
                            <span className={`font-mono font-bold ${isCorrect ? 'text-emerald-600' : 'text-red-500'}`}>
                              {userChoice || '未作答'}
                            </span>
                          </div>
                          <div className="text-stone-600 dark:text-stone-400 leading-relaxed">
                            <MarkdownViewer content={q.rationale} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 3: Multi Choice (4 x 2 = 8pt, partial credit 1) */}
            <section id="sec-multi" className="scroll-mt-4">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-purple-700 dark:text-purple-400">三、</span>
                  多项选择题 (共4小题，每小题2分，共8分；漏选得1分，错选0分)
                </h3>
              </div>

              <div className="space-y-6">
                {paper.multiChoices.map((q, idx) => {
                  const picked = answers.multiChoices[q.id] || [];
                  const pts = scoreMultiChoice(picked, q.correctKeys, 2, 1);
                  const keys = (['A', 'B', 'C', 'D', 'E'] as MultiOptionKey[]).filter((k) => q.options[k]);
                  return (
                    <div
                      key={q.id}
                      className="pb-6 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                          <span className="font-mono text-purple-700 dark:text-purple-400 mr-1.5">
                            {idx + 1}.
                          </span>
                          <MathText text={q.stem} />
                        </div>
                        <span className="text-[11px] text-stone-400 font-mono shrink-0">
                          {getChapterName(q.chapterId)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {keys.map((optKey) => {
                          const isSelected = picked.includes(optKey);
                          const isRight = q.correctKeys.includes(optKey);
                          let optStyle =
                            'bg-transparent text-slate-700 dark:text-slate-300 border-stone-300/70 dark:border-stone-700 hover:bg-stone-100/50 dark:hover:bg-stone-800/40';
                          if (examStatus === 'testing') {
                            if (isSelected) {
                              optStyle = 'bg-purple-600 text-white font-semibold border-purple-600';
                            }
                          } else {
                            if (isRight && isSelected) {
                              optStyle = 'bg-emerald-600 text-white font-semibold border-emerald-600';
                            } else if (isRight && !isSelected) {
                              optStyle = 'bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500 font-semibold';
                            } else if (!isRight && isSelected) {
                              optStyle = 'bg-red-600 text-white font-semibold border-red-600';
                            }
                          }
                          return (
                            <button
                              key={optKey}
                              type="button"
                              disabled={examStatus === 'submitted'}
                              onClick={() =>
                                setAnswers((prev) => {
                                  const cur = prev.multiChoices[q.id] || [];
                                  const next = cur.includes(optKey)
                                    ? cur.filter((x) => x !== optKey)
                                    : ([...cur, optKey].sort() as MultiOptionKey[]);
                                  return {
                                    ...prev,
                                    multiChoices: { ...prev.multiChoices, [q.id]: next },
                                  };
                                })
                              }
                              className={`flex items-start gap-2 p-2.5 rounded-md border text-left transition-colors cursor-pointer ${optStyle}`}
                            >
                              <span className="font-mono font-bold">{optKey}.</span>
                              <span><MathText text={q.options[optKey] || ''} /></span>
                            </button>
                          );
                        })}
                      </div>

                      {examStatus === 'submitted' && (
                        <div className="mt-3 border-l-2 border-stone-400/60 dark:border-stone-600/60 pl-3 text-xs space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-stone-700 dark:text-stone-300">正确答案：</span>
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              {q.correctKeys.join('')}
                            </span>
                            <span className="text-stone-400">|</span>
                            <span
                              className={`font-mono font-bold ${
                                pts === 2 ? 'text-emerald-600' : pts === 1 ? 'text-amber-600' : 'text-red-500'
                              }`}
                            >
                              {pts === 2 ? '完全正确 (+2分)' : pts === 1 ? '漏选无错选 (+1分)' : '不得分 (0分)'}
                            </span>
                          </div>
                          <div className="text-stone-600 dark:text-stone-400 leading-relaxed">
                            <MarkdownViewer content={q.rationale} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 4: True / False (15 x 2 = 30pt) */}
            <section id="sec-tf" className="scroll-mt-4">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-rose-700 dark:text-rose-400">四、</span>
                  判断题 (共15小题，每小题2分，共30分)
                </h3>
              </div>

              <div className="space-y-4">
                {paper.trueFalse.map((q, idx) => {
                  const picked = answers.trueFalse[q.id];
                  const isCorrect = picked === q.isTrue;
                  return (
                    <div
                      key={q.id}
                      className="pb-4 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed flex-1">
                          <span className="font-mono font-bold text-rose-700 dark:text-rose-400 mr-1.5">
                            {idx + 1}.
                          </span>
                          <MathText text={q.stem} />
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {(
                            [
                              { val: true, label: '正确 (√)' },
                              { val: false, label: '错误 (×)' },
                            ] as const
                          ).map((opt) => {
                            const selected = picked === opt.val;
                            const isRight = opt.val === q.isTrue;
                            let cls = 'paper-btn paper-btn-compact';
                            let tone: 'blue' | 'green' | 'rose' = 'blue';
                            if (examStatus === 'testing') {
                              if (selected) {
                                cls += ' is-active';
                                tone = opt.val ? 'green' : 'rose';
                              }
                            } else {
                              if (isRight) {
                                cls += ' is-active';
                                tone = 'green';
                              } else if (selected && !isCorrect) {
                                cls += ' is-active';
                                tone = 'rose';
                              }
                            }
                            return (
                              <button
                                key={String(opt.val)}
                                type="button"
                                disabled={examStatus === 'submitted'}
                                data-tone={tone}
                                aria-pressed={selected}
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    trueFalse: { ...prev.trueFalse, [q.id]: opt.val },
                                  }))
                                }
                                className={cls}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {examStatus === 'submitted' && (
                        <div className="mt-2.5 border-l-2 border-stone-400/60 dark:border-stone-600/60 pl-3 text-xs space-y-1">
                          <div className="flex items-center gap-1.5 font-semibold">
                            {isCorrect ? (
                              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" /> 正确 (+2分)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-red-500">
                                <XCircle className="w-3.5 h-3.5" /> 正确答案：{q.isTrue ? '正确 (√)' : '错误 (×)'}
                              </span>
                            )}
                          </div>
                          <div className="text-stone-600 dark:text-stone-400 leading-relaxed">
                            <MarkdownViewer content={q.rationale} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 5: Calculation (2 items: 7 + 8 = 15pt) */}
            <section id="sec-calc" className="scroll-mt-4">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-orange-700 dark:text-orange-400">五、</span>
                  计算题 (共2小题，第1题7分，第2题8分，共15分)
                </h3>
              </div>

              <div className="space-y-6">
                {paper.calculations.map((q, idx) => (
                  <div
                    key={q.id}
                    className="pb-6 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0"
                  >
                    <StylusOverlay scopeKey={`mock:calc:${q.id}`}>
                      <div className="mb-3 space-y-2">
                        <div className="text-[1rem] font-semibold text-slate-900 dark:text-slate-100 flex items-baseline gap-2 flex-wrap">
                          <span className="font-mono text-orange-700 dark:text-orange-400">
                            {idx + 1}.
                          </span>
                          {q.title && <MathText text={q.title} />}
                          <span className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                            ({q.points}分)
                          </span>
                          <span className="ml-auto text-xs font-mono text-stone-400">
                            {getChapterName(q.chapterId)}
                          </span>
                        </div>
                        <MarkdownViewer content={q.question} stemMode />
                      </div>

                      <textarea
                        value={answers.calculations[q.id] || ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            calculations: { ...prev.calculations, [q.id]: e.target.value },
                          }))
                        }
                        disabled={examStatus === 'submitted'}
                        placeholder="写出核心公式与分步计算过程..."
                        className="w-full h-32 p-3 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/40 disabled:opacity-80"
                      />
                    </StylusOverlay>

                    {examStatus === 'submitted' && (
                      <div className="mt-3 border-l-2 border-stone-400/60 dark:border-stone-600/60 pl-4 space-y-3">
                        <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                          参考分步解答 (共{q.points}分)：
                        </div>
                        <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                          <MarkdownViewer content={q.sampleAnswer} />
                        </div>
                        <div className="pt-2 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 flex flex-wrap items-center gap-1.5 text-xs font-mono">
                          <span className="font-sans font-medium text-stone-700 dark:text-stone-300 mr-1">
                            对照自评：
                          </span>
                          {Array.from({ length: q.points + 1 }, (_, v) => {
                            const active = (subjectiveScores.calcScores[q.id] ?? 0) === v;
                            return (
                              <button
                                key={v}
                                type="button"
                                aria-pressed={active}
                                data-tone="amber"
                                onClick={() =>
                                  setSubjectiveScores((prev) => ({
                                    ...prev,
                                    calcScores: { ...prev.calcScores, [q.id]: v },
                                  }))
                                }
                                className={`paper-btn paper-btn-compact font-mono${active ? ' is-active' : ''}`}
                              >
                                {v}分
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Section 6: Essay (1 item, 3 sub-questions = 15pt) */}
            <section id="sec-essay" className="scroll-mt-4">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-red-700 dark:text-red-400">六、</span>
                  论述题 (共1小题，3小问，共15分)
                </h3>
              </div>

              <StylusOverlay scopeKey={`mock:essay:${paper.essay.id}`}>
                <div className="mb-3 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <h4 className="text-[1.02rem] font-semibold text-slate-900 dark:text-white">
                      <MathText text={paper.essay.title} />
                    </h4>
                    <span className="text-xs font-mono text-stone-400">{paper.essay.chapterRange}</span>
                  </div>
                  <MarkdownViewer content={paper.essay.question} stemMode />
                </div>

                <textarea
                  value={answers.essay}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, essay: e.target.value }))}
                  disabled={examStatus === 'submitted'}
                  placeholder="分小问作答，第 3 问请给出合理且有理论支撑的个人观点..."
                  className="w-full h-48 p-4 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500/40 disabled:opacity-80"
                />
              </StylusOverlay>

              {examStatus === 'submitted' && (
                <div className="mt-4 border-l-2 border-stone-400/60 dark:border-stone-600/60 pl-4 space-y-4 text-xs">
                  <div className="font-semibold text-stone-700 dark:text-stone-300">
                    参考要点与分小问自评 (满分15分)：
                  </div>
                  <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    <MarkdownViewer content={paper.essay.sampleAnswer} />
                  </div>
                  <div className="divide-y divide-dashed divide-stone-300/70 dark:divide-stone-700/70">
                    {[0, 1, 2].map((subIdx) => {
                      const rubricLabel =
                        paper.essay.rubric[subIdx] || `第（${subIdx + 1}）问（满分5分）`;
                      return (
                        <div key={subIdx} className="py-3 first:pt-0 last:pb-0">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                              小问 {subIdx + 1} (满分5分)
                            </span>
                            <div
                              className="flex items-center gap-1 flex-wrap font-mono"
                              role="group"
                              aria-label={`论述题小问 ${subIdx + 1} 打分`}
                            >
                              {[0, 1, 2, 3, 4, 5].map((v) => {
                                const active = subjectiveScores.essaySubScores[subIdx] === v;
                                return (
                                  <button
                                    key={v}
                                    type="button"
                                    aria-pressed={active}
                                    data-tone="rose"
                                    onClick={() =>
                                      setSubjectiveScores((prev) => {
                                        const next: [number, number, number] = [...prev.essaySubScores];
                                        next[subIdx] = v;
                                        return { ...prev, essaySubScores: next };
                                      })
                                    }
                                    className={`paper-btn paper-btn-compact font-mono${active ? ' is-active' : ''}`}
                                  >
                                    {v}分
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          <p className="text-stone-600 dark:text-stone-400">{rubricLabel}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Portal Submit Confirmation Modal */}
      {submitConfirmOpen && (() => {
        const node = (
          <div
            data-portal-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 dark:bg-black/60 backdrop-blur-sm overscroll-contain"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSubmitConfirmOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="submit-exam-modal-title"
              className="w-full max-w-sm rounded-xl bg-white dark:bg-[#191815] border border-stone-300 dark:border-stone-800 shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Send className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="submit-exam-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                    确定要提交试卷吗？
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                    客观题已作答 {scoreResults?.objectiveAnswered ?? 0} / {scoreResults?.objectiveCount ?? 25} 题，交卷后自动判分并展开解析。
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={() => setSubmitConfirmOpen(false)} className="paper-btn">
                  继续作答
                </button>
                <button type="button" onClick={confirmSubmitExam} data-tone="green" className="paper-btn is-active">
                  确认交卷
                </button>
              </div>
            </div>
          </div>
        );
        return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
      })()}

      {/* Portal Leave Exam Confirmation Modal */}
      {leaveConfirmOpen && (() => {
        const node = (
          <div
            data-portal-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 dark:bg-black/60 backdrop-blur-sm overscroll-contain"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLeaveConfirmOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="leave-exam-modal-title"
              className="w-full max-w-sm rounded-xl bg-white dark:bg-[#191815] border border-stone-300 dark:border-stone-800 shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="leave-exam-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                    返回模考封面？
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                    当前模考正在作答中，请选择是否暂存草稿。
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <button type="button" onClick={handleSaveDraftAndBack} data-tone="amber" className="paper-btn w-full is-active">
                  暂存草稿返回封面
                </button>
                <button type="button" onClick={handleDiscardAndBack} data-tone="rose" className="paper-btn w-full">
                  放弃并重置
                </button>
                <button type="button" onClick={() => setLeaveConfirmOpen(false)} className="paper-btn w-full">
                  继续作答
                </button>
              </div>
            </div>
          </div>
        );
        return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
      })()}
    </div>
  );
};
