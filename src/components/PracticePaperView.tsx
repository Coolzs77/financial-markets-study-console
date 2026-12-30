import React, { useState, useEffect, useMemo } from 'react';
import {
  Check,
  X,
  RotateCcw,
  Eye,
  EyeOff,
  BookOpenText,
} from 'lucide-react';
import {
  TerminologyQuestion,
  SingleChoiceQuestion,
  MultiChoiceQuestion,
  MultiOptionKey,
  TrueFalseQuestion,
  CalculationQuestion,
  EssayQuestion,
  QUESTION_SOURCE_LABELS,
  QuestionSourceCategory,
  PracticeTab,
  scoreMultiChoice,
} from '../data/types';
import { MarkdownViewer, MathText } from './common/MarkdownViewer';
import { StylusOverlay } from './common/StylusOverlay';
import { getSourceTextClasses } from './common/SourceSelect';

export function stripLeadingQuestionNumber(text: string): string {
  if (!text) return '';
  return text.replace(/^\s*(?:\d{1,3}[\.、．]\s*|（\d{1,3}）\s*|\(\d{1,3}\)\s*)/, '').trim();
}

export function resolveSourceText(item: {
  sourceCategory?: QuestionSourceCategory;
  sourceLabel?: string;
  source?: string;
}): string {
  if (item.sourceLabel) return item.sourceLabel;
  if (item.sourceCategory && QUESTION_SOURCE_LABELS[item.sourceCategory]) {
    return QUESTION_SOURCE_LABELS[item.sourceCategory];
  }
  if (item.source && !item.source.includes('全书速记')) return item.source;
  return '';
}

interface PracticePaperViewProps {
  activeTab: PracticeTab;
  terms: TerminologyQuestion[];
  singleChoices: SingleChoiceQuestion[];
  multiChoices: MultiChoiceQuestion[];
  trueFalse: TrueFalseQuestion[];
  calculations: CalculationQuestion[];
  essays: EssayQuestion[];
  examMode: boolean;
  getChapterTitle: (chapterId: number) => string;
  onSetChoiceAnswer: (id: number, opt: 'A' | 'B' | 'C' | 'D', isCorrect: boolean) => void;
  onSetMultiAnswer: (id: number, opts: string[], isCorrect: boolean) => void;
  onSetTfAnswer: (id: number, val: boolean, isCorrect: boolean) => void;
  onMarkAttempted: (tab: PracticeTab, id: number) => void;
  onOpenHandbook?: (anchor?: string) => void;
  filterKey: string;
}

export const PracticePaperView: React.FC<PracticePaperViewProps> = ({
  activeTab,
  terms,
  singleChoices,
  multiChoices,
  trueFalse,
  calculations,
  essays,
  examMode,
  getChapterTitle,
  onSetChoiceAnswer,
  onSetMultiAnswer,
  onSetTfAnswer,
  onMarkAttempted,
  onOpenHandbook,
  filterKey,
}) => {
  const [paperGraded, setPaperGraded] = useState(false);
  const [revealAll, setRevealAll] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<number>>(new Set());
  const [draftChoices, setDraftChoices] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [draftMulti, setDraftMulti] = useState<Record<number, MultiOptionKey[]>>({});
  const [draftTf, setDraftTf] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setPaperGraded(false);
    setRevealAll(false);
    setRevealedIds(new Set());
    setDraftChoices({});
    setDraftMulti({});
    setDraftTf({});
  }, [activeTab, filterKey]);

  const toggleItemReveal = (id: number) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        onMarkAttempted(activeTab, id);
      }
      return next;
    });
  };

  const isItemRevealed = (id: number) => paperGraded || revealAll || revealedIds.has(id);

  const handleGradePaper = () => {
    if (activeTab === 'choice') {
      singleChoices.forEach((q) => {
        const opt = draftChoices[q.id];
        if (opt) onSetChoiceAnswer(q.id, opt, opt === q.correctKey);
      });
    } else if (activeTab === 'multi') {
      multiChoices.forEach((q) => {
        const picked = draftMulti[q.id];
        if (picked && picked.length > 0) {
          onSetMultiAnswer(q.id, picked, scoreMultiChoice(picked, q.correctKeys, 2, 1) === 2);
        }
      });
    } else if (activeTab === 'tf') {
      trueFalse.forEach((q) => {
        const val = draftTf[q.id];
        if (val !== undefined) onSetTfAnswer(q.id, val, val === q.isTrue);
      });
    }
    setPaperGraded(true);
    setRevealAll(true);
  };

  const handleResetPaper = () => {
    setPaperGraded(false);
    setRevealAll(false);
    setRevealedIds(new Set());
    setDraftChoices({});
    setDraftMulti({});
    setDraftTf({});
  };

  const totalCount =
    activeTab === 'terms'
      ? terms.length
      : activeTab === 'choice'
      ? singleChoices.length
      : activeTab === 'multi'
      ? multiChoices.length
      : activeTab === 'tf'
      ? trueFalse.length
      : activeTab === 'calc'
      ? calculations.length
      : essays.length;

  const gradeSummary = useMemo(() => {
    if (!paperGraded) return null;
    if (activeTab === 'choice') {
      const right = singleChoices.filter((q) => draftChoices[q.id] === q.correctKey).length;
      return {
        label: `答对 ${right} / ${singleChoices.length} 题（${
          singleChoices.length > 0 ? Math.round((right / singleChoices.length) * 100) : 0
        }%）`,
      };
    }
    if (activeTab === 'multi') {
      let score = 0;
      let exact = 0;
      multiChoices.forEach((q) => {
        const s = scoreMultiChoice(draftMulti[q.id] || [], q.correctKeys, 2, 1);
        score += s;
        if (s === 2) exact++;
      });
      return {
        label: `全对 ${exact} / ${multiChoices.length} 题 · 得分 ${score} / ${multiChoices.length * 2}（漏选得1分）`,
      };
    }
    if (activeTab === 'tf') {
      const right = trueFalse.filter((q) => draftTf[q.id] === q.isTrue).length;
      return {
        label: `答对 ${right} / ${trueFalse.length} 题（${
          trueFalse.length > 0 ? Math.round((right / trueFalse.length) * 100) : 0
        }%）`,
      };
    }
    return null;
  }, [paperGraded, activeTab, singleChoices, multiChoices, trueFalse, draftChoices, draftMulti, draftTf]);

  const isObjectiveTab = activeTab === 'choice' || activeTab === 'multi' || activeTab === 'tf';

  const renderMetaHeader = (
    item: {
      chapterId?: number;
      chapterTitle?: string;
      chapterRange?: string;
      sourceCategory?: QuestionSourceCategory;
      sourceLabel?: string;
      source?: string;
    },
    revealed: boolean
  ) => {
    if (examMode && !revealed) {
      return (
        <span className="text-[11px] text-stone-400 dark:text-stone-500">
          考场模式：交卷或展开解析后显示章节与来源
        </span>
      );
    }
    const sourceText = resolveSourceText(item);
    const chLabel =
      item.chapterRange || item.chapterTitle || (item.chapterId ? getChapterTitle(item.chapterId) : '');
    return (
      <>
        {chLabel && <span>{chLabel}</span>}
        {chLabel && sourceText && (
          <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
        )}
        {sourceText && (
          <span className={`text-[11px] font-semibold ${getSourceTextClasses(item.sourceCategory)}`}>
            {sourceText}
          </span>
        )}
      </>
    );
  };

  const renderMetaFooter = (
    item: { chapterId?: number; handbookAnchor?: string },
    revealed: boolean
  ) => {
    if (examMode && !revealed) return null;
    if (!onOpenHandbook) return null;
    const anchor = item.handbookAnchor || (item.chapterId ? `ch${item.chapterId}` : 'formulas');
    return (
      <div className="flex flex-wrap items-center justify-end gap-2 pt-2.5 mt-3 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 text-[11px]">
        <button
          type="button"
          onClick={() => onOpenHandbook(anchor)}
          className="paper-link-handbook"
        >
          <BookOpenText className="w-3.5 h-3.5" aria-hidden="true" />
          <span>直达讲义</span>
        </button>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Compact Sticky Paper Action Bar */}
      <div className="px-3 py-2 md:px-6 border-b border-stone-300/60 dark:border-stone-800 bg-[var(--paper-surface,#fbf8f1)]/92 dark:bg-[#191815]/92 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-bold text-slate-900 dark:text-white">
            整卷模式 · 共 {totalCount} 题
          </span>
          {examMode && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300">
              考场防剧透已开启
            </span>
          )}
          {gradeSummary && (
            <span className="px-2.5 py-0.5 rounded-full font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 tabular-nums">
              {gradeSummary.label}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isObjectiveTab ? (
            !paperGraded ? (
              <button
                type="button"
                onClick={handleGradePaper}
                data-tone="green"
                className="paper-btn is-active"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>交卷批改</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetPaper}
                data-tone="blue"
                className="paper-btn is-active"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>重新作答</span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => setRevealAll((prev) => !prev)}
              className="paper-btn"
            >
              {revealAll ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>全部收起解析</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>全部展开解析</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Vertically Stacked Full Paper */}
      <div className="flex-1 overflow-y-auto px-3 py-4 md:px-6 flex flex-col items-center">
        <div className="w-full max-w-4xl space-y-5 pb-10">
          {activeTab === 'terms' &&
            terms.map((q, idx) => {
              const revealed = isItemRevealed(q.id);
              return (
                <article key={q.id} className="book-page pl-7 pr-4 py-4 sm:px-7 sm:py-5">
                  <StylusOverlay scopeKey={`practice:terms:${q.id}`} headerLeft={renderMetaHeader(q, revealed)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-[1rem] font-semibold text-slate-900 dark:text-white leading-relaxed">
                        <span className="font-mono text-sky-700 dark:text-sky-400 mr-1.5">
                          {idx + 1}.
                        </span>
                        <MathText text={q.term} />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleItemReveal(q.id)}
                        className="paper-btn paper-btn-compact shrink-0"
                      >
                        {revealed ? '收起' : '查看定义'}
                      </button>
                    </div>
                    {revealed && (
                      <div className="mt-3 pt-3 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 text-[0.95rem]">
                        <MarkdownViewer content={q.definition} maskKeywords={false} />
                      </div>
                    )}
                    {renderMetaFooter(q, revealed)}
                  </StylusOverlay>
                </article>
              );
            })}

          {activeTab === 'choice' &&
            singleChoices.map((q, idx) => {
              const picked = draftChoices[q.id];
              const isCorrect = picked === q.correctKey;
              return (
                <article key={q.id} className="book-page pl-7 pr-4 py-4 sm:px-7 sm:py-5">
                  <StylusOverlay scopeKey={`practice:choice:${q.id}`} headerLeft={renderMetaHeader(q, paperGraded)}>
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-sky-700 dark:text-sky-400 shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <MarkdownViewer content={stripLeadingQuestionNumber(q.stem)} stemMode />
                      </div>
                    </div>
                    <div className="mt-3 paper-mcq-list">
                      {(['A', 'B', 'C', 'D'] as const).map((key) => {
                        const isSel = picked === key;
                        const isRight = key === q.correctKey;
                        const grade = paperGraded
                          ? isRight
                            ? 'correct'
                            : isSel
                            ? 'wrong'
                            : undefined
                          : undefined;
                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={paperGraded}
                            data-selected={!paperGraded && isSel ? 'true' : undefined}
                            data-grade={grade}
                            onClick={() => setDraftChoices((p) => ({ ...p, [q.id]: key }))}
                            className="paper-mcq-opt"
                          >
                            <span className="paper-mcq-badge" aria-hidden="true">{key}</span>
                            <span className="flex-1"><MathText text={q.options[key]} /></span>
                            {grade === 'correct' && (
                              <Check className="w-4 h-4 shrink-0 mt-0.5" aria-label="正确答案" />
                            )}
                            {grade === 'wrong' && (
                              <X className="w-4 h-4 shrink-0 mt-0.5" aria-label="回答错误" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {paperGraded && (
                      <div className="mt-3 pt-2.5 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 text-xs sm:text-sm space-y-1">
                        <div className="flex items-center gap-2 font-bold">
                          <span className="text-emerald-700 dark:text-emerald-400">
                            正确答案：{q.correctKey}
                          </span>
                          {!isCorrect && (
                            <span className="text-rose-600 dark:text-rose-400">
                              （你的选择：{picked || '未作答'}）
                            </span>
                          )}
                        </div>
                        <div className="text-stone-700 dark:text-stone-300 leading-relaxed">
                          <MarkdownViewer content={q.rationale} />
                        </div>
                      </div>
                    )}
                    {renderMetaFooter(q, paperGraded)}
                  </StylusOverlay>
                </article>
              );
            })}

          {activeTab === 'multi' &&
            multiChoices.map((q, idx) => {
              const picked = draftMulti[q.id] || [];
              const keys: MultiOptionKey[] = (['A', 'B', 'C', 'D', 'E'] as MultiOptionKey[]).filter(
                (k) => q.options[k]
              );
              const pts = scoreMultiChoice(picked, q.correctKeys, 2, 1);
              return (
                <article key={q.id} className="book-page pl-7 pr-4 py-4 sm:px-7 sm:py-5">
                  <StylusOverlay scopeKey={`practice:multi:${q.id}`} headerLeft={renderMetaHeader(q, paperGraded)}>
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-indigo-700 dark:text-indigo-400 shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <MarkdownViewer content={stripLeadingQuestionNumber(q.stem)} stemMode />
                      </div>
                    </div>
                    <div className="mt-3 paper-mcq-list">
                      {keys.map((key) => {
                        const isPicked = picked.includes(key);
                        const isRight = q.correctKeys.includes(key);
                        let grade: 'correct' | 'missed' | 'wrong' | undefined;
                        let tag: React.ReactNode = null;
                        if (paperGraded) {
                          if (isRight && isPicked) {
                            grade = 'correct';
                            tag = <span className="text-[11px] font-semibold shrink-0 mt-0.5">选对</span>;
                          } else if (isRight && !isPicked) {
                            grade = 'missed';
                            tag = <span className="text-[11px] font-semibold shrink-0 mt-0.5">漏选</span>;
                          } else if (!isRight && isPicked) {
                            grade = 'wrong';
                            tag = <span className="text-[11px] font-semibold shrink-0 mt-0.5">错选</span>;
                          }
                        }
                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={paperGraded}
                            data-multi="true"
                            data-selected={!paperGraded && isPicked ? 'true' : undefined}
                            data-grade={grade}
                            onClick={() =>
                              setDraftMulti((prev) => {
                                const cur = prev[q.id] || [];
                                const next = cur.includes(key)
                                  ? cur.filter((k) => k !== key)
                                  : ([...cur, key].sort() as MultiOptionKey[]);
                                return { ...prev, [q.id]: next };
                              })
                            }
                            className="paper-mcq-opt"
                          >
                            <span className="paper-mcq-badge" aria-hidden="true">{key}</span>
                            <span className="flex-1"><MathText text={q.options[key] || ''} /></span>
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                    {paperGraded && (
                      <div className="mt-3 pt-2.5 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 text-xs sm:text-sm space-y-1">
                        <div className="flex items-center gap-2 font-bold flex-wrap">
                          <span className="text-emerald-700 dark:text-emerald-400">
                            正确答案：{q.correctKeys.join('')}
                          </span>
                          <span className={pts === 2 ? 'text-emerald-600' : pts === 1 ? 'text-amber-600' : 'text-rose-600'}>
                            {pts === 2
                              ? '完全正确（+2分）'
                              : pts === 1
                              ? `漏选无错选（+1分，你的选择：${picked.join('')}）`
                              : `不得分（0分，你的选择：${picked.join('') || '未作答'}）`}
                          </span>
                        </div>
                        <div className="text-stone-700 dark:text-stone-300 leading-relaxed">
                          <MarkdownViewer content={q.rationale} />
                        </div>
                      </div>
                    )}
                    {renderMetaFooter(q, paperGraded)}
                  </StylusOverlay>
                </article>
              );
            })}

          {activeTab === 'tf' &&
            trueFalse.map((q, idx) => {
              const picked = draftTf[q.id];
              const isCorrect = picked === q.isTrue;
              return (
                <article key={q.id} className="book-page pl-7 pr-4 py-4 sm:px-7 sm:py-5">
                  <StylusOverlay scopeKey={`practice:tf:${q.id}`} headerLeft={renderMetaHeader(q, paperGraded)}>
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-rose-700 dark:text-rose-400 shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <MarkdownViewer content={stripLeadingQuestionNumber(q.stem)} stemMode />
                      </div>
                    </div>
                    <div className="mt-3 paper-mcq-list">
                      {(
                        [
                          { val: true, badge: '对', label: '正确（√）' },
                          { val: false, badge: '错', label: '错误（×）' },
                        ] as const
                      ).map((opt) => {
                        const isSel = picked === opt.val;
                        const isRight = opt.val === q.isTrue;
                        const grade = paperGraded
                          ? isRight
                            ? 'correct'
                            : isSel
                            ? 'wrong'
                            : undefined
                          : undefined;
                        return (
                          <button
                            key={String(opt.val)}
                            type="button"
                            disabled={paperGraded}
                            data-selected={!paperGraded && isSel ? 'true' : undefined}
                            data-grade={grade}
                            onClick={() => setDraftTf((p) => ({ ...p, [q.id]: opt.val }))}
                            className="paper-mcq-opt"
                          >
                            <span className="paper-mcq-badge" aria-hidden="true">{opt.badge}</span>
                            <span className="flex-1">{opt.label}</span>
                            {grade === 'correct' && (
                              <Check className="w-4 h-4 shrink-0 mt-0.5" aria-label="正确答案" />
                            )}
                            {grade === 'wrong' && (
                              <X className="w-4 h-4 shrink-0 mt-0.5" aria-label="回答错误" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {paperGraded && (
                      <div className="mt-3 pt-2.5 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 text-xs sm:text-sm space-y-1">
                        <div className="flex items-center gap-2 font-bold">
                          <span className="text-emerald-700 dark:text-emerald-400">
                            正确答案：{q.isTrue ? '正确（√）' : '错误（×）'}
                          </span>
                          {!isCorrect && (
                            <span className="text-rose-600 dark:text-rose-400">
                              （你的选择：{picked === undefined ? '未作答' : picked ? '正确' : '错误'}）
                            </span>
                          )}
                        </div>
                        <div className="text-stone-700 dark:text-stone-300 leading-relaxed">
                          <MarkdownViewer content={q.rationale} />
                        </div>
                      </div>
                    )}
                    {renderMetaFooter(q, paperGraded)}
                  </StylusOverlay>
                </article>
              );
            })}

          {activeTab === 'calc' &&
            calculations.map((q, idx) => {
              const revealed = isItemRevealed(q.id);
              return (
                <article key={q.id} className="book-page pl-7 pr-4 py-4 sm:px-7 sm:py-5">
                  <StylusOverlay scopeKey={`practice:calc:${q.id}`} headerLeft={renderMetaHeader(q, revealed)}>
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-teal-700 dark:text-teal-400 shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0 space-y-2">
                        <MarkdownViewer content={stripLeadingQuestionNumber(q.question)} stemMode />
                      </div>
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => toggleItemReveal(q.id)}
                        className="paper-btn paper-btn-compact"
                      >
                        {revealed ? '收起解答' : '展开解答与采分点'}
                      </button>
                    </div>
                    {revealed && (
                      <div className="mt-3 pt-3 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 space-y-3 text-xs sm:text-sm">
                        <MarkdownViewer content={q.sampleAnswer} />
                      </div>
                    )}
                    {renderMetaFooter(q, revealed)}
                  </StylusOverlay>
                </article>
              );
            })}

          {activeTab === 'essay' &&
            essays.map((q, idx) => {
              const revealed = isItemRevealed(q.id);
              return (
                <article key={q.id} className="book-page pl-7 pr-4 py-4 sm:px-7 sm:py-5">
                  <StylusOverlay scopeKey={`practice:essay:${q.id}`} headerLeft={renderMetaHeader(q, revealed)}>
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-indigo-700 dark:text-indigo-400 shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0 space-y-2">
                        <MarkdownViewer content={stripLeadingQuestionNumber(q.question)} stemMode />
                      </div>
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => toggleItemReveal(q.id)}
                        className="paper-btn paper-btn-compact"
                      >
                        {revealed ? '收起答案' : '展开参考框架'}
                      </button>
                    </div>
                    {revealed && (
                      <div className="mt-3 pt-3 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 text-xs sm:text-sm">
                        <MarkdownViewer content={q.sampleAnswer} />
                      </div>
                    )}
                    {renderMetaFooter(q, revealed)}
                  </StylusOverlay>
                </article>
              );
            })}
        </div>
      </div>
    </div>
  );
};
