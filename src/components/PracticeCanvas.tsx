import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpenText,
  Check,
  X,
  RotateCcw,
  Eye,
  EyeOff,
  Star,
  Trash2,
} from 'lucide-react';
import {
  ChapterMeta,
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
import { ClayQuestionNav } from './common/ClayQuestionNav';
import { ChapterSelect } from './common/ChapterSelect';
import { SourceSelect, SourceFilter, getSourceTextClasses } from './common/SourceSelect';
import { MarkdownViewer, MathText } from './common/MarkdownViewer';
import { StylusOverlay } from './common/StylusOverlay';
import { PracticePaperView } from './PracticePaperView';
import { useBookPageTurn } from '../hooks/useBookPageTurn';

export type PracticeFilter = 'all' | 'pending' | 'done' | 'wrong' | 'starred';

const T2_TABS: { id: PracticeTab; label: string; badge?: string }[] = [
  { id: 'terms', label: '名词解释' },
  { id: 'choice', label: '单选题' },
  { id: 'multi', label: '多选题' },
  { id: 'tf', label: '判断题', badge: '30分' },
  { id: 'calc', label: '计算题' },
  { id: 'essay', label: '论述题' },
];

export interface PracticeCanvasProps {
  activeTab: PracticeTab;
  onChangeTab: (tab: PracticeTab) => void;
  chapters: ChapterMeta[];
  selectedChapterId: number | null;
  onSelectChapter: (chId: number | null) => void;
  currentIndex: number;
  onJumpToIndex: (idx: number) => void;
  onOpenHandbook?: (anchor?: string) => void;
  searchQuery?: string;

  terms: TerminologyQuestion[];
  choices: SingleChoiceQuestion[];
  multiChoices: MultiChoiceQuestion[];
  trueFalse: TrueFalseQuestion[];
  calculations: CalculationQuestion[];
  essays: EssayQuestion[];

  termMemorized: number[];
  termStarred: number[];
  choiceMemorized: number[];
  choiceStarred: number[];
  multiMemorized: number[];
  multiStarred: number[];
  tfMemorized: number[];
  tfStarred: number[];
  calcMemorized: number[];
  calcStarred: number[];
  essayMemorized: number[];
  essayStarred: number[];

  choiceAnswers: Record<number, 'A' | 'B' | 'C' | 'D'>;
  choiceWrongCounts: Record<number, number>;
  multiAnswers: Record<number, string[]>;
  multiWrongCounts: Record<number, number>;
  tfAnswers: Record<number, boolean>;
  tfWrongCounts: Record<number, number>;

  onToggleTermMemorized: (id: number) => void;
  onToggleTermStarred: (id: number) => void;
  onToggleChoiceMemorized: (id: number) => void;
  onToggleChoiceStarred: (id: number) => void;
  onToggleMultiMemorized: (id: number) => void;
  onToggleMultiStarred: (id: number) => void;
  onToggleTfMemorized: (id: number) => void;
  onToggleTfStarred: (id: number) => void;
  onToggleCalcMemorized: (id: number) => void;
  onToggleCalcStarred: (id: number) => void;
  onToggleEssayMemorized: (id: number) => void;
  onToggleEssayStarred: (id: number) => void;

  onSetChoiceAnswer: (id: number, opt: 'A' | 'B' | 'C' | 'D', isCorrect: boolean) => void;
  onClearChoiceAnswer: (id: number) => void;
  onClearAllChoiceAnswers: () => void;
  onSetMultiAnswer: (id: number, opts: string[], isCorrect: boolean) => void;
  onClearMultiAnswer: (id: number) => void;
  onClearAllMultiAnswers: () => void;
  onSetTfAnswer: (id: number, val: boolean, isCorrect: boolean) => void;
  onClearTfAnswer: (id: number) => void;
  onClearAllTfAnswers: () => void;
  onMarkAttempted?: (tab: PracticeTab, id: number) => void;
}

const VIEW_MODE_KEY = 'fm_practice_view_mode';
const EXAM_MODE_KEY = 'fm_practice_exam_mode';

function matchesEssayChapter(chapterRange: string, chId: number): boolean {
  return new RegExp(`第[^。]*\\b${chId}\\b|[^\\d]${chId}[^\\d]`).test(` ${chapterRange} `);
}

export const PracticeCanvas: React.FC<PracticeCanvasProps> = ({
  activeTab,
  onChangeTab,
  chapters,
  selectedChapterId,
  onSelectChapter,
  currentIndex,
  onJumpToIndex,
  onOpenHandbook,
  searchQuery = '',
  terms,
  choices,
  multiChoices,
  trueFalse,
  calculations,
  essays,
  termMemorized,
  termStarred,
  choiceMemorized,
  choiceStarred,
  multiMemorized,
  multiStarred,
  tfMemorized,
  tfStarred,
  calcMemorized,
  calcStarred,
  essayMemorized,
  essayStarred,
  choiceAnswers,
  choiceWrongCounts,
  multiAnswers,
  multiWrongCounts,
  tfAnswers,
  tfWrongCounts,
  onToggleTermMemorized,
  onToggleTermStarred,
  onToggleChoiceMemorized,
  onToggleChoiceStarred,
  onToggleMultiMemorized,
  onToggleMultiStarred,
  onToggleTfMemorized,
  onToggleTfStarred,
  onToggleCalcMemorized,
  onToggleCalcStarred,
  onToggleEssayMemorized,
  onToggleEssayStarred,
  onSetChoiceAnswer,
  onClearChoiceAnswer,
  onClearAllChoiceAnswers,
  onSetMultiAnswer,
  onClearMultiAnswer,
  onClearAllMultiAnswers,
  onSetTfAnswer,
  onClearTfAnswer,
  onClearAllTfAnswers,
  onMarkAttempted,
}) => {
  const [filter, setFilter] = useState<PracticeFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [viewMode, setViewMode] = useState<'single' | 'paper'>(() => {
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem(VIEW_MODE_KEY) === 'paper') {
        return 'paper';
      }
    } catch {}
    return 'single';
  });
  const [examMode, setExamMode] = useState<boolean>(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        return localStorage.getItem(EXAM_MODE_KEY) === 'true';
      }
    } catch {}
    return false;
  });
  const [revealed, setRevealed] = useState(false);
  const [multiDraft, setMultiDraft] = useState<string[]>([]);

  const toggleViewMode = (mode: 'single' | 'paper') => {
    setViewMode(mode);
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(VIEW_MODE_KEY, mode);
    } catch {}
  };

  const toggleExamMode = () => {
    setExamMode((prev) => {
      const next = !prev;
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(EXAM_MODE_KEY, String(next));
      } catch {}
      return next;
    });
  };

  const tabMeta = useMemo(() => {
    switch (activeTab) {
      case 'terms':
        return {
          items: terms as any[],
          mem: termMemorized,
          star: termStarred,
          wrongMap: {} as Record<number, number>,
          toggleMem: onToggleTermMemorized,
          toggleStar: onToggleTermStarred,
        };
      case 'choice':
        return {
          items: choices as any[],
          mem: choiceMemorized,
          star: choiceStarred,
          wrongMap: choiceWrongCounts,
          toggleMem: onToggleChoiceMemorized,
          toggleStar: onToggleChoiceStarred,
        };
      case 'multi':
        return {
          items: multiChoices as any[],
          mem: multiMemorized,
          star: multiStarred,
          wrongMap: multiWrongCounts,
          toggleMem: onToggleMultiMemorized,
          toggleStar: onToggleMultiStarred,
        };
      case 'tf':
        return {
          items: trueFalse as any[],
          mem: tfMemorized,
          star: tfStarred,
          wrongMap: tfWrongCounts,
          toggleMem: onToggleTfMemorized,
          toggleStar: onToggleTfStarred,
        };
      case 'calc':
        return {
          items: calculations as any[],
          mem: calcMemorized,
          star: calcStarred,
          wrongMap: {} as Record<number, number>,
          toggleMem: onToggleCalcMemorized,
          toggleStar: onToggleCalcStarred,
        };
      case 'essay':
        return {
          items: essays as any[],
          mem: essayMemorized,
          star: essayStarred,
          wrongMap: {} as Record<number, number>,
          toggleMem: onToggleEssayMemorized,
          toggleStar: onToggleEssayStarred,
        };
    }
  }, [
    activeTab,
    terms,
    choices,
    multiChoices,
    trueFalse,
    calculations,
    essays,
    termMemorized,
    termStarred,
    choiceMemorized,
    choiceStarred,
    multiMemorized,
    multiStarred,
    tfMemorized,
    tfStarred,
    calcMemorized,
    calcStarred,
    essayMemorized,
    essayStarred,
    choiceWrongCounts,
    multiWrongCounts,
    tfWrongCounts,
    onToggleTermMemorized,
    onToggleTermStarred,
    onToggleChoiceMemorized,
    onToggleChoiceStarred,
    onToggleMultiMemorized,
    onToggleMultiStarred,
    onToggleTfMemorized,
    onToggleTfStarred,
    onToggleCalcMemorized,
    onToggleCalcStarred,
    onToggleEssayMemorized,
    onToggleEssayStarred,
  ]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tabMeta.items.filter((item) => {
      if (selectedChapterId !== null) {
        if (activeTab === 'essay') {
          if (!matchesEssayChapter(item.chapterRange || '', selectedChapterId)) return false;
        } else if (item.chapterId !== selectedChapterId) {
          return false;
        }
      }
      if (sourceFilter !== 'all' && item.sourceCategory !== sourceFilter) return false;
      if (filter === 'done' && !tabMeta.mem.includes(item.id)) return false;
      if (filter === 'pending' && tabMeta.mem.includes(item.id)) return false;
      if (filter === 'starred' && !tabMeta.star.includes(item.id)) return false;
      if (filter === 'wrong' && !(tabMeta.wrongMap[item.id] > 0)) return false;
      if (q) {
        const hay = [item.term, item.stem, item.title, item.question, item.definition, item.sampleAnswer, item.rationale]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tabMeta, selectedChapterId, sourceFilter, filter, searchQuery, activeTab]);

  const safeIdx = filteredItems.length > 0 ? Math.min(Math.max(0, currentIndex), filteredItems.length - 1) : 0;
  const currentItem = filteredItems[safeIdx] || null;
  const pageClass = useBookPageTurn(`${activeTab}:${currentItem?.id ?? 'none'}`, safeIdx);

  useEffect(() => {
    setRevealed(false);
    setMultiDraft([]);
  }, [activeTab, currentItem?.id]);

  const counts = useMemo(() => {
    const total = tabMeta.items.length;
    const done = tabMeta.items.filter((i) => tabMeta.mem.includes(i.id)).length;
    const pending = total - done;
    const wrong = tabMeta.items.filter((i) => (tabMeta.wrongMap[i.id] || 0) > 0).length;
    const starred = tabMeta.items.filter((i) => tabMeta.star.includes(i.id)).length;
    return { total, done, pending, wrong, starred };
  }, [tabMeta]);

  const hasAnsweredInTab =
    (activeTab === 'choice' && Object.keys(choiceAnswers).length > 0) ||
    (activeTab === 'multi' && Object.keys(multiAnswers).length > 0) ||
    (activeTab === 'tf' && Object.keys(tfAnswers).length > 0);

  const handleClearTabAnswers = () => {
    if (activeTab === 'choice') onClearAllChoiceAnswers();
    if (activeTab === 'multi') onClearAllMultiAnswers();
    if (activeTab === 'tf') onClearAllTfAnswers();
  };

  // Header metadata for L4 single-row card top bar (0px stem shift)
  const renderCardHeaderLeft = (item: any, isAnswerShown: boolean) => {
    const wrongCount = tabMeta.wrongMap[item.id] || 0;
    const showSource = !examMode || isAnswerShown;
    return (
      <div className="flex items-center gap-1.5 flex-wrap min-w-0 text-xs leading-none">
        {showSource ? (
          <>
            <span className="text-stone-500 dark:text-stone-400 whitespace-nowrap">
              {activeTab === 'essay' ? item.chapterRange : `第${item.chapterId}章`}
            </span>
            {item.sourceCategory && (
              <>
                <span className="text-stone-300 dark:text-stone-600">·</span>
                <span className={`font-medium whitespace-nowrap ${getSourceTextClasses(item.sourceCategory)}`}>
                  {item.sourceLabel || QUESTION_SOURCE_LABELS[item.sourceCategory as keyof typeof QUESTION_SOURCE_LABELS]}
                </span>
              </>
            )}
          </>
        ) : (
          <span className="text-amber-700 dark:text-amber-300 font-medium whitespace-nowrap">
            考场防剧透
          </span>
        )}
        {wrongCount > 0 && (
          <span className="paper-wrong-inline ml-1 whitespace-nowrap" data-testid="wrong-counter">
            <span className="paper-wrong-dot" />
            <span>错 {wrongCount} 次</span>
          </span>
        )}
      </div>
    );
  };

  const isCurrentAnsweredObjective =
    currentItem &&
    ((activeTab === 'choice' && choiceAnswers[currentItem.id] !== undefined) ||
      (activeTab === 'multi' && Boolean(multiAnswers[currentItem.id]?.length)) ||
      (activeTab === 'tf' && tfAnswers[currentItem.id] !== undefined));

  const isCurrentAnswerShown =
    currentItem &&
    (activeTab === 'terms' || activeTab === 'calc' || activeTab === 'essay'
      ? revealed
      : Boolean(isCurrentAnsweredObjective));

  const redoButton = isCurrentAnsweredObjective && currentItem ? (
    <button
      type="button"
      onClick={() => {
        if (activeTab === 'choice') onClearChoiceAnswer(currentItem.id);
        if (activeTab === 'multi') {
          setMultiDraft([]);
          onClearMultiAnswer(currentItem.id);
        }
        if (activeTab === 'tf') onClearTfAnswer(currentItem.id);
      }}
      className="paper-btn px-2 text-xs cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
    >
      <RotateCcw className="w-3 h-3" />
      <span>重做本题</span>
    </button>
  ) : null;

  return (
    <div className="w-full max-w-4xl mx-auto mt-1 mb-6 px-1">
      {/* Row 1: T2 活页耳签 top tabs */}
      <div className="paper-t2-bar mb-2.5" role="tablist" aria-label="题型切换">
        <div className="paper-t2-list">
          {T2_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onChangeTab(t.id);
                  setFilter('all');
                  onJumpToIndex(0);
                }}
                className="paper-t2-tab cursor-pointer whitespace-nowrap"
                data-active={active ? 'true' : undefined}
              >
                <span>{t.label}</span>
                {t.badge && (
                  <span className="ml-1 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Scheme-1 single-row 28px toolbar */}
      <div
        data-testid="practice-toolbar-row"
        className="flex items-center justify-between gap-1.5 flex-wrap xl:flex-nowrap mb-2.5"
      >
        {/* Left filter pills */}
        <div className="flex items-center gap-1 flex-wrap sm:flex-nowrap" role="group" aria-label="题目状态筛选">
          {[
            { id: 'all' as PracticeFilter, label: `全部 ${counts.total}`, tone: 'blue' },
            { id: 'pending' as PracticeFilter, label: `未会 ${counts.pending}`, tone: 'blue' },
            { id: 'done' as PracticeFilter, label: `已会 ${counts.done}`, tone: 'green' },
            ...(['choice', 'multi', 'tf'].includes(activeTab)
              ? [{ id: 'wrong' as PracticeFilter, label: `错题 ${counts.wrong}`, tone: 'rose' }]
              : []),
            { id: 'starred' as PracticeFilter, label: `收藏 ${counts.starred}`, tone: 'amber' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setFilter(p.id);
                onJumpToIndex(0);
              }}
              data-active={filter === p.id ? 'true' : undefined}
              data-tone={p.tone}
              className="paper-btn px-2 text-xs whitespace-nowrap cursor-pointer tabular-nums"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Right utility controls */}
        <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap sm:ml-auto">
          {hasAnsweredInTab && (
            <button
              type="button"
              onClick={handleClearTabAnswers}
              title="清空本页签已填作答（保留历史错题次数）"
              aria-label="清空作答"
              className="paper-btn-icon cursor-pointer text-slate-500 hover:text-rose-600"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="paper-seg shrink-0" role="group" aria-label="作答视图模式">
            <button
              type="button"
              onClick={() => toggleViewMode('single')}
              data-active={viewMode === 'single' ? 'true' : undefined}
              className="paper-seg-item px-2 text-xs whitespace-nowrap cursor-pointer"
            >
              单题
            </button>
            <button
              type="button"
              onClick={() => toggleViewMode('paper')}
              data-active={viewMode === 'paper' ? 'true' : undefined}
              className="paper-seg-item px-2 text-xs whitespace-nowrap cursor-pointer"
            >
              整卷
            </button>
          </div>

          <button
            type="button"
            onClick={toggleExamMode}
            data-active={examMode ? 'true' : undefined}
            data-tone="amber"
            aria-pressed={examMode}
            title={examMode ? '已开启考场防剧透（点击显示来源）' : '点击开启考场防剧透'}
            className="paper-btn px-2 text-xs inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            {examMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>考场</span>
          </button>

          <SourceSelect
            selectedSource={sourceFilter}
            onSelectSource={(s) => {
              setSourceFilter(s);
              onJumpToIndex(0);
            }}
          />

          <ChapterSelect
            chapters={chapters}
            selectedChapterId={selectedChapterId}
            onSelectChapter={(ch) => {
              onSelectChapter(ch);
              onJumpToIndex(0);
            }}
          />
        </div>
      </div>

      {/* Single-Question View vs Whole-Paper View */}
      {viewMode === 'paper' ? (
        filteredItems.length === 0 ? (
          <div className="book-page rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            当前筛选条件下暂无题目，请切换筛选条件。
          </div>
        ) : (
          <PracticePaperView
            tab={activeTab}
            examMode={examMode}
            onOpenHandbook={onOpenHandbook}
            terms={activeTab === 'terms' ? (filteredItems as TerminologyQuestion[]) : []}
            choices={activeTab === 'choice' ? (filteredItems as SingleChoiceQuestion[]) : []}
            multiChoices={activeTab === 'multi' ? (filteredItems as MultiChoiceQuestion[]) : []}
            trueFalse={activeTab === 'tf' ? (filteredItems as TrueFalseQuestion[]) : []}
            calculations={activeTab === 'calc' ? (filteredItems as CalculationQuestion[]) : []}
            essays={activeTab === 'essay' ? (filteredItems as EssayQuestion[]) : []}
            choiceAnswers={choiceAnswers}
            multiAnswers={multiAnswers}
            tfAnswers={tfAnswers}
            choiceWrongCounts={choiceWrongCounts}
            multiWrongCounts={multiWrongCounts}
            tfWrongCounts={tfWrongCounts}
            onSelectChoice={onSetChoiceAnswer}
            onSubmitMulti={onSetMultiAnswer}
            onSelectTf={onSetTfAnswer}
            onClearChoice={onClearChoiceAnswer}
            onClearMulti={onClearMultiAnswer}
            onClearTf={onClearTfAnswer}
          />
        )
      ) : (
        <>
          {/* Compact ClayQuestionNav below filter pills */}
          {filteredItems.length > 0 && currentItem && (
            <div className="mb-3">
              <ClayQuestionNav
                currentIndex={safeIdx}
                totalFiltered={filteredItems.length}
                onPrev={() => onJumpToIndex(Math.max(0, safeIdx - 1))}
                onNext={() => onJumpToIndex(Math.min(filteredItems.length - 1, safeIdx + 1))}
                onJumpToIndex={(i) => onJumpToIndex(i)}
                allItemIds={filteredItems.map((x) => x.id)}
                completedItemIds={tabMeta.mem}
                starredItemIds={tabMeta.star}
                wrongItemIds={Object.entries(tabMeta.wrongMap)
                  .filter(([, c]) => c > 0)
                  .map(([k]) => Number(k))}
                isMemorized={tabMeta.mem.includes(currentItem.id)}
                onToggleMemorized={() => tabMeta.toggleMem(currentItem.id)}
                actionLabel="已会"
                isStarred={tabMeta.star.includes(currentItem.id)}
                onToggleStar={() => tabMeta.toggleStar(currentItem.id)}
                onCopy={() => {
                  const text = currentItem.stem || currentItem.term || currentItem.question || '';
                  if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    navigator.clipboard.writeText(text).catch(() => {});
                  }
                }}
                isCopied={false}
                compactIcons={true}
              />
            </div>
          )}

          {!currentItem ? (
            <div className="book-page rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              当前筛选条件下暂无题目，点击上方「全部」查看本专项全部题目。
            </div>
          ) : (
            <div className={`book-stage mt-1 mb-6 ${pageClass}`}>
              <article className="book-page rounded-2xl pl-7 pr-4 py-5 sm:p-7">
                <StylusOverlay
                  scopeKey={`practice:${activeTab}:${currentItem.id}`}
                  headerLeft={renderCardHeaderLeft(currentItem, Boolean(isCurrentAnswerShown))}
                  headerRightExtra={redoButton}
                >
                  {/* TERMS */}
                  {activeTab === 'terms' && (
                    <div className="pt-3 space-y-4">
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                        {safeIdx + 1}. {currentItem.term}
                        <span className="ml-2 text-xs font-normal text-stone-400">（{currentItem.totalPoints || 4} 分）</span>
                      </h2>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRevealed((r) => !r);
                            onMarkAttempted?.('terms', currentItem.id);
                          }}
                          data-active={revealed ? 'true' : undefined}
                          data-tone="green"
                          className="paper-btn px-3 cursor-pointer"
                        >
                          {revealed ? '隐藏解析' : '显示参考答案'}
                        </button>
                      </div>
                      {revealed && (
                        <div className="pt-3 border-t border-dashed border-stone-200 dark:border-stone-700 space-y-2 text-[0.96em] leading-[1.85] text-slate-800 dark:text-slate-200">
                          <p><strong>核心定义：</strong><MathText text={currentItem.definition} /></p>
                          {currentItem.nature && <p><strong>属性本质：</strong><MathText text={currentItem.nature} /></p>}
                          {currentItem.functionOrFeature && <p><strong>功能/特征：</strong><MathText text={currentItem.functionOrFeature} /></p>}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SINGLE CHOICE */}
                  {activeTab === 'choice' && (() => {
                    const q = currentItem as SingleChoiceQuestion;
                    const picked = choiceAnswers[q.id];
                    const showRes = picked !== undefined;
                    return (
                      <div className="pt-3">
                        <p data-testid="question-stem" className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100 mb-3">
                          {safeIdx + 1}. <MathText text={q.stem} />
                        </p>
                        <div className="paper-mcq-list">
                          {(['A', 'B', 'C', 'D'] as const).map((k) => {
                            const selected = picked === k;
                            const isRight = q.correctKey === k;
                            const grade = showRes ? (isRight ? 'correct' : selected ? 'wrong' : undefined) : undefined;
                            return (
                              <button
                                key={k}
                                type="button"
                                onClick={() => onSetChoiceAnswer(q.id, k, isRight)}
                                data-selected={selected ? 'true' : undefined}
                                data-grade={grade}
                                className="paper-mcq-opt w-full text-left flex items-start gap-2.5 cursor-pointer"
                              >
                                <span className="paper-mcq-badge shrink-0" data-selected={selected ? 'true' : undefined} data-grade={grade}>
                                  {showRes && isRight ? <Check className="w-3 h-3" /> : showRes && selected && !isRight ? <X className="w-3 h-3" /> : k}
                                </span>
                                <span className="text-[0.96em] leading-relaxed text-slate-800 dark:text-slate-200">
                                  <MathText text={q.options[k]} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {showRes && (
                          <div className="mt-4 pt-3 border-t border-dashed border-stone-200 dark:border-stone-700 text-[0.94em] leading-[1.8] text-slate-700 dark:text-slate-200">
                            <div className={`font-semibold mb-1 ${picked === q.correctKey ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                              {picked === q.correctKey ? `回答正确（${q.correctKey}）` : `回答错误，正确答案：${q.correctKey}`}
                            </div>
                            <p><MathText text={q.rationale} /></p>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* MULTI CHOICE */}
                  {activeTab === 'multi' && (() => {
                    const q = currentItem as MultiChoiceQuestion;
                    const submitted = multiAnswers[q.id];
                    const showRes = Boolean(submitted && submitted.length > 0);
                    const activeSel = showRes ? submitted! : multiDraft;
                    const earned = showRes ? scoreMultiChoice(submitted!, q.correctKeys, 2, 1) : 0;
                    return (
                      <div className="pt-3">
                        <p data-testid="question-stem" className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100 mb-1">
                          {safeIdx + 1}. <MathText text={q.stem} />
                        </p>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mb-3">
                          评分规则：全对得 2 分，漏选且无错选得 1 分，有错选不得分。
                        </p>
                        <div className="paper-mcq-list">
                          {(['A', 'B', 'C', 'D', 'E'] as const)
                            .filter((k) => Boolean(q.options[k]))
                            .map((k: MultiOptionKey) => {
                              const selected = activeSel.includes(k);
                              const isRight = q.correctKeys.includes(k);
                              const grade = showRes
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
                                    if (showRes) return;
                                    setMultiDraft((prev) =>
                                      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k].sort()
                                    );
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
                                  {showRes && grade && (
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
                        {!showRes ? (
                          <div className="mt-3">
                            <button
                              type="button"
                              disabled={multiDraft.length === 0}
                              onClick={() => {
                                const sc = scoreMultiChoice(multiDraft, q.correctKeys, 2, 1);
                                onSetMultiAnswer(q.id, multiDraft, sc === 2);
                              }}
                              data-active={multiDraft.length > 0 ? 'true' : undefined}
                              data-tone="indigo"
                              className="paper-btn px-3 cursor-pointer disabled:opacity-50"
                            >
                              提交判分
                            </button>
                          </div>
                        ) : (
                          <div className="mt-4 pt-3 border-t border-dashed border-stone-200 dark:border-stone-700 text-[0.94em] leading-[1.8] text-slate-700 dark:text-slate-200">
                            <div
                              className={`font-semibold mb-1 ${
                                earned === 2
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : earned === 1
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {earned === 2
                                ? `全部选对（+2 分，答案 ${q.correctKeys.join('')}）`
                                : earned === 1
                                ? `漏选但无错选（+1 分，正确答案 ${q.correctKeys.join('')}）`
                                : `存在错选（0 分，正确答案 ${q.correctKeys.join('')}）`}
                            </div>
                            <p><MathText text={q.rationale} /></p>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* TRUE / FALSE */}
                  {activeTab === 'tf' && (() => {
                    const q = currentItem as TrueFalseQuestion;
                    const picked = tfAnswers[q.id];
                    const showRes = picked !== undefined;
                    return (
                      <div className="pt-3">
                        <p data-testid="question-stem" className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100 mb-3">
                          {safeIdx + 1}. <MathText text={q.stem} />
                        </p>
                        <div className="paper-mcq-list">
                          {[
                            { k: 'A', label: '正确（√）', val: true },
                            { k: 'B', label: '错误（×）', val: false },
                          ].map((opt) => {
                            const selected = picked === opt.val;
                            const isRight = q.isTrue === opt.val;
                            const grade = showRes ? (isRight ? 'correct' : selected ? 'wrong' : undefined) : undefined;
                            return (
                              <button
                                key={opt.k}
                                type="button"
                                onClick={() => onSetTfAnswer(q.id, opt.val, isRight)}
                                data-selected={selected ? 'true' : undefined}
                                data-grade={grade}
                                className="paper-mcq-opt w-full text-left flex items-center gap-2.5 cursor-pointer"
                              >
                                <span className="paper-mcq-badge shrink-0" data-selected={selected ? 'true' : undefined} data-grade={grade}>
                                  {showRes && isRight ? <Check className="w-3 h-3" /> : showRes && selected && !isRight ? <X className="w-3 h-3" /> : opt.k}
                                </span>
                                <span className="text-[0.96em] text-slate-800 dark:text-slate-200">{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                        {showRes && (
                          <div className="mt-4 pt-3 border-t border-dashed border-stone-200 dark:border-stone-700 text-[0.94em] leading-[1.8] text-slate-700 dark:text-slate-200">
                            <div className={`font-semibold mb-1 ${picked === q.isTrue ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                              {picked === q.isTrue ? '判断正确' : `判断错误，正确答案为「${q.isTrue ? '正确' : '错误'}」`}
                            </div>
                            <p><MathText text={q.rationale} /></p>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* CALCULATION */}
                  {activeTab === 'calc' && (() => {
                    const q = currentItem as CalculationQuestion;
                    return (
                      <div className="pt-3 space-y-3">
                        <div data-testid="question-stem" className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
                          {safeIdx + 1}. {q.title ? <strong className="mr-1.5">{q.title}</strong> : null}
                          <span className="text-xs text-stone-400">（{q.totalPoints} 分）</span>
                          <div className="mt-1.5">
                            <MarkdownViewer content={q.question} />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setRevealed((r) => !r);
                            onMarkAttempted?.('calc', q.id);
                          }}
                          data-active={revealed ? 'true' : undefined}
                          data-tone="green"
                          className="paper-btn px-3 cursor-pointer"
                        >
                          {revealed ? '收起解答步骤' : '查看公式与解答步骤'}
                        </button>
                        {revealed && (
                          <div className="pt-3 border-t border-dashed border-stone-200 dark:border-stone-700 space-y-2">
                            <MarkdownViewer content={q.sampleAnswer} />
                            <div className="text-xs text-stone-500 dark:text-stone-400 pt-2">
                              <strong>踩分参考：</strong>{q.rubricPoints.join('；')}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* ESSAY */}
                  {activeTab === 'essay' && (() => {
                    const q = currentItem as EssayQuestion;
                    return (
                      <div className="pt-3 space-y-3">
                        <div data-testid="question-stem" className="text-[0.96rem] font-normal leading-[1.85] text-slate-900 dark:text-slate-100">
                          {safeIdx + 1}. <strong className="mr-1.5">{q.title}</strong>
                          <span className="text-xs text-stone-400">（{q.totalPoints} 分 · 3 小问）</span>
                          <div className="mt-2">
                            <MarkdownViewer content={q.question} />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setRevealed((r) => !r);
                            onMarkAttempted?.('essay', q.id);
                          }}
                          data-active={revealed ? 'true' : undefined}
                          data-tone="green"
                          className="paper-btn px-3 cursor-pointer"
                        >
                          {revealed ? '收起参考要点' : '查看参考要点与观点示范'}
                        </button>
                        {revealed && (
                          <div className="pt-3 border-t border-dashed border-stone-200 dark:border-stone-700 space-y-2">
                            <MarkdownViewer content={q.sampleAnswer} />
                            <div className="text-xs text-stone-500 dark:text-stone-400 pt-2">
                              <strong>评分标准：</strong>{q.rubric.join(' ')}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Bottom bar: borderless green 直达讲义 + quick star */}
                  <div className="mt-5 pt-3 border-t border-stone-200/70 dark:border-stone-700/60 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => tabMeta.toggleStar(currentItem.id)}
                      className={`inline-flex items-center gap-1 text-xs cursor-pointer transition-colors ${
                        tabMeta.star.includes(currentItem.id)
                          ? 'text-amber-600 dark:text-amber-400 font-medium'
                          : 'text-stone-400 hover:text-amber-600'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" fill={tabMeta.star.includes(currentItem.id) ? 'currentColor' : 'none'} />
                      <span>{tabMeta.star.includes(currentItem.id) ? '已收藏' : '收藏'}</span>
                    </button>

                    {(!examMode || isCurrentAnswerShown) && onOpenHandbook && currentItem.handbookAnchor && (
                      <button
                        type="button"
                        onClick={() => onOpenHandbook(currentItem.handbookAnchor)}
                        className="paper-link-handbook cursor-pointer inline-flex items-center gap-1"
                      >
                        <BookOpenText className="w-3.5 h-3.5" />
                        <span>直达讲义</span>
                      </button>
                    )}
                  </div>
                </StylusOverlay>
              </article>
            </div>
          )}
        </>
      )}
    </div>
  );
};
