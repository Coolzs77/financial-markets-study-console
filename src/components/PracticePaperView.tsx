import React, { useState } from 'react';
import { BookOpenText, Check, X, RotateCcw, Send, ChevronDown, ChevronUp } from 'lucide-react';
import {
  TerminologyQuestion,
  SingleChoiceQuestion,
  MultiChoiceQuestion,
  TrueFalseQuestion,
  CalculationQuestion,
  EssayQuestion,
  PracticeTab,
  QUESTION_SOURCE_LABELS,
  MultiOptionKey,
  scoreMultiChoice,
} from '../data/types';
import { MathText, MarkdownViewer } from './common/MarkdownViewer';
import { StylusOverlay } from './common/StylusOverlay';
import { getSourceTextClasses } from './common/SourceSelect';

interface PracticePaperViewProps {
  tab: PracticeTab;
  examMode: boolean;
  onOpenHandbook?: (anchor?: string) => void;
  terms: TerminologyQuestion[];
  choices: SingleChoiceQuestion[];
  multiChoices: MultiChoiceQuestion[];
  trueFalse: TrueFalseQuestion[];
  calculations: CalculationQuestion[];
  essays: EssayQuestion[];
  choiceAnswers: Record<number, 'A' | 'B' | 'C' | 'D'>;
  multiAnswers: Record<number, string[]>;
  tfAnswers: Record<number, boolean>;
  choiceWrongCounts: Record<number, number>;
  multiWrongCounts: Record<number, number>;
  tfWrongCounts: Record<number, number>;
  onSelectChoice: (id: number, opt: 'A' | 'B' | 'C' | 'D', isCorrect: boolean) => void;
  onSubmitMulti: (id: number, opts: string[], isCorrect: boolean) => void;
  onSelectTf: (id: number, val: boolean, isCorrect: boolean) => void;
  onClearChoice?: (id: number) => void;
  onClearMulti?: (id: number) => void;
  onClearTf?: (id: number) => void;
}

export const PracticePaperView: React.FC<PracticePaperViewProps> = ({
  tab,
  examMode,
  onOpenHandbook,
  terms,
  choices,
  multiChoices,
  trueFalse,
  calculations,
  essays,
  choiceAnswers,
  multiAnswers,
  tfAnswers,
  choiceWrongCounts,
  multiWrongCounts,
  tfWrongCounts,
  onSelectChoice,
  onSubmitMulti,
  onSelectTf,
  onClearChoice,
  onClearMulti,
  onClearTf,
}) => {
  const [paperGraded, setPaperGraded] = useState(false);
  const [draftMulti, setDraftMulti] = useState<Record<number, string[]>>({});
  const [revealedIds, setRevealedIds] = useState<Set<number>>(new Set());

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderMetaLeft = (
    chapterId: number | undefined,
    chapterRange: string | undefined,
    sourceCategory: TerminologyQuestion['sourceCategory'],
    sourceLabel: string | undefined,
    wrongCount: number,
    isRevealed: boolean
  ) => {
    const showSource = !examMode || isRevealed || paperGraded;
    return (
      <div className="flex items-center gap-1.5 flex-wrap text-xs leading-none">
        {showSource ? (
          <>
            <span className="text-stone-500 dark:text-stone-400">
              {chapterRange || (chapterId ? `第${chapterId}章` : '综合')}
            </span>
            {sourceCategory && (
              <>
                <span className="text-stone-300 dark:text-stone-600">·</span>
                <span className={`font-medium ${getSourceTextClasses(sourceCategory)}`}>
                  {sourceLabel || QUESTION_SOURCE_LABELS[sourceCategory]}
                </span>
              </>
            )}
          </>
        ) : (
          <span className="text-amber-700 dark:text-amber-300 font-medium">考场模式（作答后显示来源）</span>
        )}
        {wrongCount > 0 && (
          <span className="paper-wrong-inline ml-1" data-testid="wrong-counter">
            <span className="paper-wrong-dot" />
            <span>错 {wrongCount} 次</span>
          </span>
        )}
      </div>
    );
  };

  const handleGradeObjective = () => {
    if (tab === 'multi') {
      for (const q of multiChoices) {
        const picked = draftMulti[q.id] || multiAnswers[q.id] || [];
        if (picked.length > 0) {
          const score = scoreMultiChoice(picked, q.correctKeys, 2, 1);
          onSubmitMulti(q.id, picked, score === 2);
        }
      }
    }
    setPaperGraded(true);
  };

  const handleResetPaper = () => {
    setPaperGraded(false);
    setDraftMulti({});
    if (tab === 'choice' && onClearChoice) choices.forEach((q) => onClearChoice(q.id));
    if (tab === 'multi' && onClearMulti) multiChoices.forEach((q) => onClearMulti(q.id));
    if (tab === 'tf' && onClearTf) trueFalse.forEach((q) => onClearTf(q.id));
  };

  const objectiveSummary = (() => {
    if (tab === 'choice') {
      const done = choices.filter((q) => choiceAnswers[q.id] !== undefined).length;
      const right = choices.filter((q) => choiceAnswers[q.id] === q.correctKey).length;
      return { total: choices.length, done, right };
    }
    if (tab === 'multi') {
      const done = multiChoices.filter((q) => (multiAnswers[q.id] || draftMulti[q.id] || []).length > 0).length;
      const right = multiChoices.filter(
        (q) => scoreMultiChoice(multiAnswers[q.id] || draftMulti[q.id] || [], q.correctKeys, 2, 1) === 2
      ).length;
      return { total: multiChoices.length, done, right };
    }
    if (tab === 'tf') {
      const done = trueFalse.filter((q) => tfAnswers[q.id] !== undefined).length;
      const right = trueFalse.filter((q) => tfAnswers[q.id] === q.isTrue).length;
      return { total: trueFalse.length, done, right };
    }
    return null;
  })();

  return (
    <div className="space-y-4 w-full max-w-4xl mx-auto">
      {objectiveSummary && objectiveSummary.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-stone-200/80 dark:border-stone-700/70 bg-white/75 dark:bg-slate-900/55">
          <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            整卷模式 · 共 {objectiveSummary.total} 题，已答 {objectiveSummary.done} 题
            {paperGraded && (
              <span className="ml-2 font-semibold text-emerald-700 dark:text-emerald-300">
                全对 {objectiveSummary.right} / {objectiveSummary.total}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {!paperGraded ? (
              <button
                type="button"
                onClick={handleGradeObjective}
                className="paper-btn px-2.5 cursor-pointer inline-flex items-center gap-1"
                data-active="true"
                data-tone="green"
              >
                <Send className="w-3 h-3" />
                <span>交卷批改</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetPaper}
                className="paper-btn px-2.5 cursor-pointer inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重新作答</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Terms */}
      {tab === 'terms' &&
        terms.map((t, idx) => {
          const rev = revealedIds.has(t.id);
          return (
            <div key={t.id} className="book-page rounded-2xl pl-7 pr-4 py-5 sm:p-6">
              <StylusOverlay
                scopeKey={`practice:terms:${t.id}`}
                headerLeft={renderMetaLeft(t.chapterId, undefined, t.sourceCategory, t.sourceLabel, 0, rev)}
              >
                <div className="mt-2.5 text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
                  {idx + 1}. <strong>{t.term}</strong>（{t.totalPoints || 4} 分）
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleReveal(t.id)}
                    className="paper-btn px-2.5 cursor-pointer inline-flex items-center gap-1"
                    data-active={rev ? 'true' : undefined}
                    data-tone="green"
                  >
                    {rev ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    <span>{rev ? '收起答案' : '展开答案'}</span>
                  </button>
                  {(!examMode || rev) && onOpenHandbook && t.handbookAnchor && (
                    <button
                      type="button"
                      onClick={() => onOpenHandbook(t.handbookAnchor)}
                      className="paper-link-handbook cursor-pointer inline-flex items-center gap-1"
                    >
                      <BookOpenText className="w-3.5 h-3.5" />
                      <span>直达讲义</span>
                    </button>
                  )}
                </div>
                {rev && (
                  <div className="mt-3 pt-3 border-t border-dashed border-stone-200 dark:border-stone-700 text-[0.93em] leading-[1.8] text-slate-700 dark:text-slate-200 space-y-1">
                    <p><strong>定义：</strong><MathText text={t.definition} /></p>
                    {t.nature && <p><strong>属性：</strong><MathText text={t.nature} /></p>}
                    {t.functionOrFeature && <p><strong>特征/作用：</strong><MathText text={t.functionOrFeature} /></p>}
                  </div>
                )}
              </StylusOverlay>
            </div>
          );
        })}

      {/* Single Choice */}
      {tab === 'choice' &&
        choices.map((q, idx) => {
          const picked = choiceAnswers[q.id];
          const showResult = paperGraded || picked !== undefined;
          const wrongCnt = choiceWrongCounts[q.id] || 0;
          return (
            <div key={q.id} className="book-page rounded-2xl pl-7 pr-4 py-5 sm:p-6">
              <StylusOverlay
                scopeKey={`practice:choice:${q.id}`}
                headerLeft={renderMetaLeft(q.chapterId, undefined, q.sourceCategory, q.sourceLabel, wrongCnt, showResult)}
                headerRightExtra={
                  picked !== undefined && onClearChoice ? (
                    <button
                      type="button"
                      onClick={() => onClearChoice(q.id)}
                      className="paper-btn px-2 text-xs cursor-pointer inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>重做本题</span>
                    </button>
                  ) : null
                }
              >
                <div className="mt-2.5 text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
                  {idx + 1}. <MathText text={q.stem} />
                </div>
                <div className="paper-mcq-list mt-2">
                  {(['A', 'B', 'C', 'D'] as const).map((k) => {
                    const selected = picked === k;
                    const isRight = q.correctKey === k;
                    const grade = showResult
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
                        onClick={() => {
                          if (!paperGraded) onSelectChoice(q.id, k, isRight);
                        }}
                        data-selected={selected ? 'true' : undefined}
                        data-grade={grade}
                        className="paper-mcq-opt w-full text-left flex items-start gap-2.5 cursor-pointer"
                      >
                        <span className="paper-mcq-badge shrink-0" data-selected={selected ? 'true' : undefined} data-grade={grade}>
                          {showResult && isRight ? <Check className="w-3 h-3" /> : showResult && selected && !isRight ? <X className="w-3 h-3" /> : k}
                        </span>
                        <span className="text-[0.96em] leading-relaxed text-slate-800 dark:text-slate-200">
                          <MathText text={q.options[k]} />
                        </span>
                      </button>
                    );
                  })}
                </div>
                {showResult && (
                  <div className="mt-3 pt-2.5 border-t border-dashed border-stone-200 dark:border-stone-700 text-[0.93em] leading-[1.75] text-slate-600 dark:text-slate-300 flex items-start justify-between gap-3">
                    <div>
                      <strong>答案 {q.correctKey}：</strong>
                      <MathText text={q.rationale} />
                    </div>
                    {onOpenHandbook && q.handbookAnchor && (
                      <button
                        type="button"
                        onClick={() => onOpenHandbook(q.handbookAnchor)}
                        className="paper-link-handbook shrink-0 cursor-pointer inline-flex items-center gap-1"
                      >
                        <BookOpenText className="w-3.5 h-3.5" />
                        <span>直达讲义</span>
                      </button>
                    )}
                  </div>
                )}
              </StylusOverlay>
            </div>
          );
        })}

      {/* Multi Choice */}
      {tab === 'multi' &&
        multiChoices.map((q, idx) => {
          const submitted = multiAnswers[q.id];
          const curDraft = draftMulti[q.id] || submitted || [];
          const showResult = paperGraded || Boolean(submitted && submitted.length > 0);
          const earned = showResult ? scoreMultiChoice(submitted || curDraft, q.correctKeys, 2, 1) : 0;
          const wrongCnt = multiWrongCounts[q.id] || 0;
          return (
            <div key={q.id} className="book-page rounded-2xl pl-7 pr-4 py-5 sm:p-6">
              <StylusOverlay
                scopeKey={`practice:multi:${q.id}`}
                headerLeft={renderMetaLeft(q.chapterId, undefined, q.sourceCategory, q.sourceLabel, wrongCnt, showResult)}
                headerRightExtra={
                  submitted && onClearMulti ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftMulti((p) => {
                          const c = { ...p };
                          delete c[q.id];
                          return c;
                        });
                        onClearMulti(q.id);
                      }}
                      className="paper-btn px-2 text-xs cursor-pointer inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>重做本题</span>
                    </button>
                  ) : null
                }
              >
                <div className="mt-2.5 text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
                  {idx + 1}. <MathText text={q.stem} />
                  <span className="ml-2 text-xs text-stone-400 dark:text-stone-500">（错选 0 分，漏选得 1 分）</span>
                </div>
                <div className="paper-mcq-list mt-2">
                  {(['A', 'B', 'C', 'D', 'E'] as const)
                    .filter((k) => Boolean(q.options[k]))
                    .map((k: MultiOptionKey) => {
                      const selected = curDraft.includes(k);
                      const isRight = q.correctKeys.includes(k);
                      const grade = showResult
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
                          onClick={() => {
                            if (showResult) return;
                            setDraftMulti((prev) => {
                              const set = new Set(prev[q.id] || []);
                              if (set.has(k)) set.delete(k);
                              else set.add(k);
                              return { ...prev, [q.id]: Array.from(set).sort() };
                            });
                          }}
                          data-selected={selected ? 'true' : undefined}
                          data-grade={grade}
                          className="paper-mcq-opt w-full text-left flex items-start gap-2.5 cursor-pointer"
                        >
                          <span className="paper-mcq-badge shrink-0" data-selected={selected ? 'true' : undefined} data-grade={grade}>
                            {k}
                          </span>
                          <span className="text-[0.96em] leading-relaxed text-slate-800 dark:text-slate-200 flex-1">
                            <MathText text={q.options[k] || ''} />
                          </span>
                          {showResult && grade && (
                            <span
                              className={`text-xs font-medium shrink-0 ${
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
                {!showResult && (
                  <div className="mt-3">
                    <button
                      type="button"
                      disabled={curDraft.length === 0}
                      onClick={() => onSubmitMulti(q.id, curDraft, scoreMultiChoice(curDraft, q.correctKeys, 2, 1) === 2)}
                      data-active={curDraft.length > 0 ? 'true' : undefined}
                      data-tone="indigo"
                      className="paper-btn px-3 cursor-pointer disabled:opacity-50"
                    >
                      提交判分
                    </button>
                  </div>
                )}
                {showResult && (
                  <div className="mt-3 pt-2.5 border-t border-dashed border-stone-200 dark:border-stone-700 text-[0.93em] leading-[1.75] text-slate-600 dark:text-slate-300 flex items-start justify-between gap-3">
                    <div>
                      <strong>
                        答案 {q.correctKeys.join('')}（{earned === 2 ? '全对 2 分' : earned === 1 ? '漏选得 1 分' : '错选 0 分'}）：
                      </strong>
                      <MathText text={q.rationale} />
                    </div>
                    {onOpenHandbook && q.handbookAnchor && (
                      <button
                        type="button"
                        onClick={() => onOpenHandbook(q.handbookAnchor)}
                        className="paper-link-handbook shrink-0 cursor-pointer inline-flex items-center gap-1"
                      >
                        <BookOpenText className="w-3.5 h-3.5" />
                        <span>直达讲义</span>
                      </button>
                    )}
                  </div>
                )}
              </StylusOverlay>
            </div>
          );
        })}

      {/* True / False */}
      {tab === 'tf' &&
        trueFalse.map((q, idx) => {
          const picked = tfAnswers[q.id];
          const showResult = paperGraded || picked !== undefined;
          const wrongCnt = tfWrongCounts[q.id] || 0;
          return (
            <div key={q.id} className="book-page rounded-2xl pl-7 pr-4 py-5 sm:p-6">
              <StylusOverlay
                scopeKey={`practice:tf:${q.id}`}
                headerLeft={renderMetaLeft(q.chapterId, undefined, q.sourceCategory, q.sourceLabel, wrongCnt, showResult)}
                headerRightExtra={
                  picked !== undefined && onClearTf ? (
                    <button
                      type="button"
                      onClick={() => onClearTf(q.id)}
                      className="paper-btn px-2 text-xs cursor-pointer inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>重做本题</span>
                    </button>
                  ) : null
                }
              >
                <div className="mt-2.5 text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
                  {idx + 1}. <MathText text={q.stem} />
                </div>
                <div className="paper-mcq-list mt-2">
                  {[
                    { k: 'A', label: '正确（√）', val: true },
                    { k: 'B', label: '错误（×）', val: false },
                  ].map((opt) => {
                    const selected = picked === opt.val;
                    const isRight = q.isTrue === opt.val;
                    const grade = showResult
                      ? isRight
                        ? 'correct'
                        : selected
                        ? 'wrong'
                        : undefined
                      : undefined;
                    return (
                      <button
                        key={opt.k}
                        type="button"
                        onClick={() => {
                          if (!paperGraded) onSelectTf(q.id, opt.val, isRight);
                        }}
                        data-selected={selected ? 'true' : undefined}
                        data-grade={grade}
                        className="paper-mcq-opt w-full text-left flex items-center gap-2.5 cursor-pointer"
                      >
                        <span className="paper-mcq-badge shrink-0" data-selected={selected ? 'true' : undefined} data-grade={grade}>
                          {showResult && isRight ? <Check className="w-3 h-3" /> : showResult && selected && !isRight ? <X className="w-3 h-3" /> : opt.k}
                        </span>
                        <span className="text-[0.96em] text-slate-800 dark:text-slate-200">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
                {showResult && (
                  <div className="mt-3 pt-2.5 border-t border-dashed border-stone-200 dark:border-stone-700 text-[0.93em] leading-[1.75] text-slate-600 dark:text-slate-300 flex items-start justify-between gap-3">
                    <div>
                      <strong>判定为{q.isTrue ? '正确' : '错误'}：</strong>
                      <MathText text={q.rationale} />
                    </div>
                    {onOpenHandbook && q.handbookAnchor && (
                      <button
                        type="button"
                        onClick={() => onOpenHandbook(q.handbookAnchor)}
                        className="paper-link-handbook shrink-0 cursor-pointer inline-flex items-center gap-1"
                      >
                        <BookOpenText className="w-3.5 h-3.5" />
                        <span>直达讲义</span>
                      </button>
                    )}
                  </div>
                )}
              </StylusOverlay>
            </div>
          );
        })}

      {/* Calculations */}
      {tab === 'calc' &&
        calculations.map((q, idx) => {
          const rev = revealedIds.has(q.id);
          return (
            <div key={q.id} className="book-page rounded-2xl pl-7 pr-4 py-5 sm:p-6">
              <StylusOverlay
                scopeKey={`practice:calc:${q.id}`}
                headerLeft={renderMetaLeft(q.chapterId, undefined, q.sourceCategory, q.sourceLabel, 0, rev)}
              >
                <div className="mt-2.5 text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
                  {idx + 1}. <MarkdownViewer content={q.question} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleReveal(q.id)}
                    className="paper-btn px-2.5 cursor-pointer inline-flex items-center gap-1"
                    data-active={rev ? 'true' : undefined}
                    data-tone="green"
                  >
                    {rev ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    <span>{rev ? '收起解答' : '查看解答'}</span>
                  </button>
                  {(!examMode || rev) && onOpenHandbook && q.handbookAnchor && (
                    <button
                      type="button"
                      onClick={() => onOpenHandbook(q.handbookAnchor)}
                      className="paper-link-handbook cursor-pointer inline-flex items-center gap-1"
                    >
                      <BookOpenText className="w-3.5 h-3.5" />
                      <span>直达讲义</span>
                    </button>
                  )}
                </div>
                {rev && (
                  <div className="mt-3 pt-3 border-t border-dashed border-stone-200 dark:border-stone-700">
                    <MarkdownViewer content={q.sampleAnswer} />
                  </div>
                )}
              </StylusOverlay>
            </div>
          );
        })}

      {/* Essays */}
      {tab === 'essay' &&
        essays.map((q, idx) => {
          const rev = revealedIds.has(q.id);
          return (
            <div key={q.id} className="book-page rounded-2xl pl-7 pr-4 py-5 sm:p-6">
              <StylusOverlay
                scopeKey={`practice:essay:${q.id}`}
                headerLeft={renderMetaLeft(undefined, q.chapterRange, q.sourceCategory, q.sourceLabel, 0, rev)}
              >
                <div className="mt-2.5 text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
                  {idx + 1}. <strong>{q.title}</strong>（{q.totalPoints} 分）
                  <div className="mt-1.5">
                    <MarkdownViewer content={q.question} />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleReveal(q.id)}
                    className="paper-btn px-2.5 cursor-pointer inline-flex items-center gap-1"
                    data-active={rev ? 'true' : undefined}
                    data-tone="green"
                  >
                    {rev ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    <span>{rev ? '收起要点' : '查看要点'}</span>
                  </button>
                  {(!examMode || rev) && onOpenHandbook && q.handbookAnchor && (
                    <button
                      type="button"
                      onClick={() => onOpenHandbook(q.handbookAnchor)}
                      className="paper-link-handbook cursor-pointer inline-flex items-center gap-1"
                    >
                      <BookOpenText className="w-3.5 h-3.5" />
                      <span>直达讲义</span>
                    </button>
                  )}
                </div>
                {rev && (
                  <div className="mt-3 pt-3 border-t border-dashed border-stone-200 dark:border-stone-700">
                    <MarkdownViewer content={q.sampleAnswer} />
                  </div>
                )}
              </StylusOverlay>
            </div>
          );
        })}
    </div>
  );
};
