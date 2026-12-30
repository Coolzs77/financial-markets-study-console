import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  RotateCcw,
  Trash2,
  BookOpenText,
  Check,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  TerminologyQuestion,
  SingleChoiceQuestion,
  MultiChoiceQuestion,
  MultiOptionKey,
  TrueFalseQuestion,
  CalculationQuestion,
  EssayQuestion,
  QuestionSourceCategory,
  PracticeTab,
  scoreMultiChoice,
} from '../data/types';
import { chaptersMeta } from '../data/chapters';
import { MarkdownViewer, MathText } from './common/MarkdownViewer';
import { StylusOverlay } from './common/StylusOverlay';
import { ClayQuestionNav } from './common/ClayQuestionNav';
import { ChapterSelect } from './common/ChapterSelect';
import { SourceSelect, SourceFilter, getSourceTextClasses } from './common/SourceSelect';
import {
  PracticePaperView,
  stripLeadingQuestionNumber,
  resolveSourceText,
} from './PracticePaperView';
import { useBookPageTurn } from '../hooks/useBookPageTurn';
import {
  TERM_PPT_REFS,
  CHOICE_PPT_REFS,
  MULTI_PPT_REFS,
  TF_PPT_REFS,
  CALC_PPT_REFS,
  ESSAY_PPT_REFS,
} from '../data/pptRefs';

export type StatusFilter = 'all' | 'unmemorized' | 'memorized' | 'wrong' | 'starred';

function useFilteredTabIndex<T extends { id: number }>(
  rawList: T[],
  filteredList: T[],
  propIndex: number | undefined,
  onJumpProp: ((idx: number) => void) | undefined,
  statusFilter: StatusFilter,
  onResetStatusFilter: () => void
) {
  const [internalIdx, setInternalIdx] = useState<number>(0);
  const lastEmittedRef = useRef<number | undefined>(undefined);
  const prevPropRef = useRef<number | undefined>(propIndex);

  useEffect(() => {
    if (
      propIndex !== undefined &&
      propIndex !== prevPropRef.current &&
      propIndex !== lastEmittedRef.current
    ) {
      const target = rawList[propIndex];
      if (target && !filteredList.some((item) => item.id === target.id) && statusFilter !== 'all') {
        onResetStatusFilter();
      }
    }
    prevPropRef.current = propIndex;
  }, [propIndex, rawList, filteredList, statusFilter, onResetStatusFilter]);

  const rawUnfilteredIdx = propIndex ?? internalIdx;
  const targetItem = rawList[rawUnfilteredIdx];
  const matchedFilteredIdx = targetItem
    ? filteredList.findIndex((item) => item.id === targetItem.id)
    : -1;

  const activeIdx =
    filteredList.length === 0
      ? 0
      : Math.min(
          Math.max(0, matchedFilteredIdx !== -1 ? matchedFilteredIdx : 0),
          Math.max(0, filteredList.length - 1)
        );

  const setActiveIdx = (fnOrVal: number | ((prev: number) => number)) => {
    if (filteredList.length === 0) return;
    const nextFiltered = typeof fnOrVal === 'function' ? fnOrVal(activeIdx) : fnOrVal;
    const boundedFiltered = Math.min(
      Math.max(0, nextFiltered),
      Math.max(0, filteredList.length - 1)
    );
    const nextItem = filteredList[boundedFiltered];
    const nextUnfiltered = nextItem ? rawList.findIndex((item) => item.id === nextItem.id) : 0;
    const safeUnfiltered = nextUnfiltered !== -1 ? nextUnfiltered : 0;
    lastEmittedRef.current = safeUnfiltered;
    if (onJumpProp) onJumpProp(safeUnfiltered);
    else setInternalIdx(safeUnfiltered);
  };

  return {
    activeIdx,
    setActiveIdx,
    currentItem: filteredList[activeIdx] as T | undefined,
  };
}

interface PracticeCanvasProps {
  searchQuery?: string;
  terms: TerminologyQuestion[];
  singleChoices: SingleChoiceQuestion[];
  multiChoices?: MultiChoiceQuestion[];
  trueFalse?: TrueFalseQuestion[];
  calculations: CalculationQuestion[];
  essays?: EssayQuestion[];
  termMemorized: number[];
  onToggleTermMemorized: (id: number) => void;
  termStarred?: number[];
  onToggleTermStarred?: (id: number) => void;
  choiceMemorized?: number[];
  onToggleChoiceMemorized?: (id: number) => void;
  choiceStarred?: number[];
  onToggleChoiceStarred?: (id: number) => void;
  multiMemorized?: number[];
  onToggleMultiMemorized?: (id: number) => void;
  multiStarred?: number[];
  onToggleMultiStarred?: (id: number) => void;
  tfMemorized?: number[];
  onToggleTfMemorized?: (id: number) => void;
  tfStarred?: number[];
  onToggleTfStarred?: (id: number) => void;
  calcMemorized?: number[];
  onToggleCalcMemorized?: (id: number) => void;
  calcStarred?: number[];
  onToggleCalcStarred?: (id: number) => void;
  essayMemorized?: number[];
  onToggleEssayMemorized?: (id: number) => void;
  essayStarred?: number[];
  onToggleEssayStarred?: (id: number) => void;
  currentTermIndex?: number;
  onJumpToTermIndex?: (idx: number) => void;
  currentChoiceIndex?: number;
  onJumpToChoiceIndex?: (idx: number) => void;
  currentMultiIndex?: number;
  onJumpToMultiIndex?: (idx: number) => void;
  currentTfIndex?: number;
  onJumpToTfIndex?: (idx: number) => void;
  currentCalcIndex?: number;
  onJumpToCalcIndex?: (idx: number) => void;
  currentEssayIndex?: number;
  onJumpToEssayIndex?: (idx: number) => void;
  activePracticeTab?: PracticeTab;
  onPracticeTabChange?: (tab: PracticeTab) => void;
  statusFilter?: StatusFilter;
  onStatusFilterChange?: (filter: StatusFilter) => void;
  selectedChapterId?: number | null;
  onSelectChapter?: (chapterId: number | null) => void;
  choiceAnswers?: Record<number, 'A' | 'B' | 'C' | 'D'>;
  choiceWrongCounts?: Record<number, number>;
  onSetChoiceAnswer?: (id: number, option: 'A' | 'B' | 'C' | 'D', isCorrect: boolean) => void;
  onClearChoiceAnswer?: (id: number) => void;
  onClearAllChoiceAnswers?: () => void;
  multiAnswers?: Record<number, string[]>;
  multiWrongCounts?: Record<number, number>;
  onSetMultiAnswer?: (id: number, options: string[], isCorrect: boolean) => void;
  onClearMultiAnswer?: (id: number) => void;
  onClearAllMultiAnswers?: () => void;
  tfAnswers?: Record<number, boolean>;
  tfWrongCounts?: Record<number, number>;
  onSetTfAnswer?: (id: number, val: boolean, isCorrect: boolean) => void;
  onClearTfAnswer?: (id: number) => void;
  onClearAllTfAnswers?: () => void;
  practiceAttempted?: {
    terms?: number[];
    choice?: number[];
    multi?: number[];
    tf?: number[];
    calc?: number[];
    essay?: number[];
  };
  onMarkAttempted?: (tab: PracticeTab, id: number) => void;
  isImmersive?: boolean;
  onToggleImmersive?: () => void;
  onOpenHandbook?: (anchor?: string) => void;
}

const VIEW_MODE_KEY = 'fm_practice_view_mode';
const EXAM_MODE_KEY = 'fm_practice_exam_mode';

function safeGet(k: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null;
  } catch {
    return null;
  }
}

function safeSet(k: string, v: string) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(k, v);
  } catch {}
}

function chapterRangeMatches(range: string | undefined, chId: number): boolean {
  if (!range) return false;
  if (new RegExp(`(?<!\\d)${chId}(?!\\d)`).test(range)) return true;
  const spans = range.matchAll(/(\d+)\s*[-–~]\s*(\d+)/g);
  for (const m of spans) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (chId >= a && chId <= b) return true;
  }
  return false;
}

export const PracticeCanvas: React.FC<PracticeCanvasProps> = ({
  searchQuery = '',
  terms,
  singleChoices,
  multiChoices = [],
  trueFalse = [],
  calculations,
  essays = [],
  termMemorized,
  onToggleTermMemorized,
  termStarred = [],
  onToggleTermStarred = () => {},
  choiceMemorized = [],
  onToggleChoiceMemorized = () => {},
  choiceStarred = [],
  onToggleChoiceStarred = () => {},
  multiMemorized = [],
  onToggleMultiMemorized = () => {},
  multiStarred = [],
  onToggleMultiStarred = () => {},
  tfMemorized = [],
  onToggleTfMemorized = () => {},
  tfStarred = [],
  onToggleTfStarred = () => {},
  calcMemorized = [],
  onToggleCalcMemorized = () => {},
  calcStarred = [],
  onToggleCalcStarred = () => {},
  essayMemorized = [],
  onToggleEssayMemorized = () => {},
  essayStarred = [],
  onToggleEssayStarred = () => {},
  currentTermIndex = 0,
  onJumpToTermIndex,
  currentChoiceIndex,
  onJumpToChoiceIndex,
  currentMultiIndex,
  onJumpToMultiIndex,
  currentTfIndex,
  onJumpToTfIndex,
  currentCalcIndex,
  onJumpToCalcIndex,
  currentEssayIndex,
  onJumpToEssayIndex,
  activePracticeTab,
  onPracticeTabChange,
  statusFilter: propStatusFilter,
  onStatusFilterChange,
  selectedChapterId: propSelectedChapterId,
  onSelectChapter,
  choiceAnswers = {},
  choiceWrongCounts = {},
  onSetChoiceAnswer,
  onClearChoiceAnswer,
  onClearAllChoiceAnswers,
  multiAnswers = {},
  multiWrongCounts = {},
  onSetMultiAnswer,
  onClearMultiAnswer,
  onClearAllMultiAnswers,
  tfAnswers = {},
  tfWrongCounts = {},
  onSetTfAnswer,
  onClearTfAnswer,
  onClearAllTfAnswers,
  practiceAttempted,
  onMarkAttempted,
  isImmersive = false,
  onToggleImmersive,
  onOpenHandbook,
}) => {
  const [internalTab, setInternalTab] = useState<PracticeTab>('terms');
  const activeTab = activePracticeTab ?? internalTab;
  const setActiveTab = (tab: PracticeTab) => {
    if (onPracticeTabChange) onPracticeTabChange(tab);
    else setInternalTab(tab);
  };

  const [internalStatusFilter, setInternalStatusFilter] = useState<StatusFilter>('all');
  const statusFilter = propStatusFilter ?? internalStatusFilter;
  const setStatusFilter = useCallback(
    (f: StatusFilter) => {
      if (onStatusFilterChange) onStatusFilterChange(f);
      else setInternalStatusFilter(f);
    },
    [onStatusFilterChange]
  );

  const [internalChapterId, setInternalChapterId] = useState<number | null>(null);
  const selectedChapterId = propSelectedChapterId !== undefined ? propSelectedChapterId : internalChapterId;
  const handleSelectChapter = (chId: number | null) => {
    if (onSelectChapter) onSelectChapter(chId);
    else setInternalChapterId(chId);
  };

  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [viewMode, setViewMode] = useState<'single' | 'paper'>(() =>
    safeGet(VIEW_MODE_KEY) === 'paper' ? 'paper' : 'single'
  );
  const [examMode, setExamMode] = useState<boolean>(() => safeGet(EXAM_MODE_KEY) === 'true');
  const [copied, setCopied] = useState(false);

  const handleChangeViewMode = (mode: 'single' | 'paper') => {
    setViewMode(mode);
    safeSet(VIEW_MODE_KEY, mode);
  };

  const handleToggleExamMode = () => {
    setExamMode((prev) => {
      const next = !prev;
      safeSet(EXAM_MODE_KEY, String(next));
      return next;
    });
  };

  const markAttempted = useCallback(
    (tab: PracticeTab, id: number) => {
      onMarkAttempted?.(tab, id);
    },
    [onMarkAttempted]
  );

  const effectiveAttempted = useMemo(
    () => ({
      terms: practiceAttempted?.terms || [],
      choice: practiceAttempted?.choice || [],
      multi: practiceAttempted?.multi || [],
      tf: practiceAttempted?.tf || [],
      calc: practiceAttempted?.calc || [],
      essay: practiceAttempted?.essay || [],
    }),
    [practiceAttempted]
  );

  const getChapterTitle = (chapterId: number) =>
    chaptersMeta.find((c) => c.id === chapterId)?.title || `第${chapterId}章`;

  const resetStatusFilter = useCallback(() => setStatusFilter('all'), [setStatusFilter]);

  const resetAllFilters = () => {
    setStatusFilter('all');
    setSourceFilter('all');
    handleSelectChapter(null);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Wrong ID sets (strictly additive historical counts)
  const wrongChoiceIds = useMemo(
    () =>
      Object.entries(choiceWrongCounts)
        .filter(([, c]) => c > 0)
        .map(([k]) => Number(k)),
    [choiceWrongCounts]
  );
  const wrongMultiIds = useMemo(
    () =>
      Object.entries(multiWrongCounts)
        .filter(([, c]) => c > 0)
        .map(([k]) => Number(k)),
    [multiWrongCounts]
  );
  const wrongTfIds = useMemo(
    () =>
      Object.entries(tfWrongCounts)
        .filter(([, c]) => c > 0)
        .map(([k]) => Number(k)),
    [tfWrongCounts]
  );

  // Chapter + Source + Search filtering
  const matchSource = useCallback(
    (cat?: QuestionSourceCategory) => sourceFilter === 'all' || cat === sourceFilter,
    [sourceFilter]
  );

  const searchTerms = useMemo(
    () =>
      terms.filter((t) => {
        if (selectedChapterId !== null && t.chapterId !== selectedChapterId) return false;
        if (!matchSource(t.sourceCategory)) return false;
        if (normalizedQuery && !`${t.term} ${t.definition}`.toLowerCase().includes(normalizedQuery)) return false;
        return true;
      }),
    [terms, selectedChapterId, matchSource, normalizedQuery]
  );

  const searchChoices = useMemo(
    () =>
      singleChoices.filter((q) => {
        if (selectedChapterId !== null && q.chapterId !== selectedChapterId) return false;
        if (!matchSource(q.sourceCategory)) return false;
        if (
          normalizedQuery &&
          !`${q.stem} ${q.options.A} ${q.options.B} ${q.options.C} ${q.options.D} ${q.rationale}`
            .toLowerCase()
            .includes(normalizedQuery)
        ) {
          return false;
        }
        return true;
      }),
    [singleChoices, selectedChapterId, matchSource, normalizedQuery]
  );

  const searchMultiChoices = useMemo(
    () =>
      multiChoices.filter((q) => {
        if (selectedChapterId !== null && q.chapterId !== selectedChapterId) return false;
        if (!matchSource(q.sourceCategory)) return false;
        if (
          normalizedQuery &&
          !`${q.stem} ${Object.values(q.options).join(' ')} ${q.rationale}`
            .toLowerCase()
            .includes(normalizedQuery)
        ) {
          return false;
        }
        return true;
      }),
    [multiChoices, selectedChapterId, matchSource, normalizedQuery]
  );

  const searchTrueFalse = useMemo(
    () =>
      trueFalse.filter((q) => {
        if (selectedChapterId !== null && q.chapterId !== selectedChapterId) return false;
        if (!matchSource(q.sourceCategory)) return false;
        if (normalizedQuery && !`${q.stem} ${q.rationale}`.toLowerCase().includes(normalizedQuery)) return false;
        return true;
      }),
    [trueFalse, selectedChapterId, matchSource, normalizedQuery]
  );

  const searchCalculations = useMemo(
    () =>
      calculations.filter((q) => {
        if (selectedChapterId !== null && q.chapterId !== selectedChapterId) return false;
        if (!matchSource(q.sourceCategory)) return false;
        if (normalizedQuery && !`${q.title || ''} ${q.question} ${q.sampleAnswer}`.toLowerCase().includes(normalizedQuery)) {
          return false;
        }
        return true;
      }),
    [calculations, selectedChapterId, matchSource, normalizedQuery]
  );

  const searchEssays = useMemo(
    () =>
      essays.filter((q) => {
        if (selectedChapterId !== null && !chapterRangeMatches(q.chapterRange, selectedChapterId)) return false;
        if (!matchSource(q.sourceCategory)) return false;
        if (normalizedQuery && !`${q.title} ${q.question} ${q.sampleAnswer}`.toLowerCase().includes(normalizedQuery)) {
          return false;
        }
        return true;
      }),
    [essays, selectedChapterId, matchSource, normalizedQuery]
  );

  const applyStatus = useCallback(
    <T extends { id: number }>(
      list: T[],
      memorized: number[],
      starred: number[],
      wrongIds: number[] = []
    ) => {
      if (statusFilter === 'memorized') return list.filter((i) => memorized.includes(i.id));
      if (statusFilter === 'unmemorized') return list.filter((i) => !memorized.includes(i.id));
      if (statusFilter === 'starred') return list.filter((i) => starred.includes(i.id));
      if (statusFilter === 'wrong') return list.filter((i) => wrongIds.includes(i.id));
      return list;
    },
    [statusFilter]
  );

  const filteredTerms = useMemo(
    () => applyStatus(searchTerms, termMemorized, termStarred),
    [applyStatus, searchTerms, termMemorized, termStarred]
  );
  const filteredChoices = useMemo(
    () => applyStatus(searchChoices, choiceMemorized, choiceStarred, wrongChoiceIds),
    [applyStatus, searchChoices, choiceMemorized, choiceStarred, wrongChoiceIds]
  );
  const filteredMultiChoices = useMemo(
    () => applyStatus(searchMultiChoices, multiMemorized, multiStarred, wrongMultiIds),
    [applyStatus, searchMultiChoices, multiMemorized, multiStarred, wrongMultiIds]
  );
  const filteredTrueFalse = useMemo(
    () => applyStatus(searchTrueFalse, tfMemorized, tfStarred, wrongTfIds),
    [applyStatus, searchTrueFalse, tfMemorized, tfStarred, wrongTfIds]
  );
  const filteredCalculations = useMemo(
    () => applyStatus(searchCalculations, calcMemorized, calcStarred),
    [applyStatus, searchCalculations, calcMemorized, calcStarred]
  );
  const filteredEssays = useMemo(
    () => applyStatus(searchEssays, essayMemorized, essayStarred),
    [applyStatus, searchEssays, essayMemorized, essayStarred]
  );

  // Per-tab filtered indexes
  const { activeIdx: activeTermIdx, setActiveIdx: handleSetTermIdx, currentItem: currentTerm } =
    useFilteredTabIndex(terms, filteredTerms, currentTermIndex, onJumpToTermIndex, statusFilter, resetStatusFilter);
  const [isFlipped, setIsFlipped] = useState(false);
  useEffect(() => setIsFlipped(false), [activeTermIdx, currentTerm?.id]);

  const { activeIdx: choiceIdx, setActiveIdx: setChoiceIdx, currentItem: currentChoice } =
    useFilteredTabIndex(singleChoices, filteredChoices, currentChoiceIndex, onJumpToChoiceIndex, statusFilter, resetStatusFilter);
  const selectedOption = currentChoice ? choiceAnswers[currentChoice.id] : undefined;
  const [showChoiceExplanation, setShowChoiceExplanation] = useState<boolean>(
    () => Boolean(currentChoice && choiceAnswers[currentChoice.id] !== undefined)
  );
  useEffect(() => {
    setShowChoiceExplanation(Boolean(currentChoice && choiceAnswers[currentChoice.id] !== undefined));
  }, [choiceIdx, currentChoice?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const { activeIdx: multiIdx, setActiveIdx: setMultiIdx, currentItem: currentMulti } =
    useFilteredTabIndex(multiChoices, filteredMultiChoices, currentMultiIndex, onJumpToMultiIndex, statusFilter, resetStatusFilter);
  const submittedMultiKeys = currentMulti ? multiAnswers[currentMulti.id] : undefined;
  const [pendingMultiKeys, setPendingMultiKeys] = useState<MultiOptionKey[]>(
    () => (currentMulti && multiAnswers[currentMulti.id] ? (multiAnswers[currentMulti.id] as MultiOptionKey[]) : [])
  );
  const [showMultiExplanation, setShowMultiExplanation] = useState<boolean>(
    () => Boolean(currentMulti && multiAnswers[currentMulti.id])
  );
  useEffect(() => {
    if (currentMulti && multiAnswers[currentMulti.id]) {
      setPendingMultiKeys(multiAnswers[currentMulti.id] as MultiOptionKey[]);
      setShowMultiExplanation(true);
    } else {
      setPendingMultiKeys([]);
      setShowMultiExplanation(false);
    }
  }, [multiIdx, currentMulti?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const { activeIdx: tfIdx, setActiveIdx: setTfIdx, currentItem: currentTf } =
    useFilteredTabIndex(trueFalse, filteredTrueFalse, currentTfIndex, onJumpToTfIndex, statusFilter, resetStatusFilter);
  const selectedTf = currentTf ? tfAnswers[currentTf.id] : undefined;
  const [showTfExplanation, setShowTfExplanation] = useState<boolean>(
    () => Boolean(currentTf && tfAnswers[currentTf.id] !== undefined)
  );
  useEffect(() => {
    setShowTfExplanation(Boolean(currentTf && tfAnswers[currentTf.id] !== undefined));
  }, [tfIdx, currentTf?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const { activeIdx: calcIdx, setActiveIdx: setCalcIdx, currentItem: currentCalc } =
    useFilteredTabIndex(calculations, filteredCalculations, currentCalcIndex, onJumpToCalcIndex, statusFilter, resetStatusFilter);
  const [showCalcAnswer, setShowCalcAnswer] = useState(false);
  useEffect(() => setShowCalcAnswer(false), [calcIdx, currentCalc?.id]);

  const { activeIdx: essayIdx, setActiveIdx: setEssayIdx, currentItem: currentEssay } =
    useFilteredTabIndex(essays, filteredEssays, currentEssayIndex, onJumpToEssayIndex, statusFilter, resetStatusFilter);
  const [showEssayAnswer, setShowEssayAnswer] = useState(false);
  useEffect(() => setShowEssayAnswer(false), [essayIdx, currentEssay?.id]);

  useEffect(() => {
    setCopied(false);
  }, [activeTab, activeTermIdx, choiceIdx, multiIdx, tfIdx, calcIdx, essayIdx]);

  const triggerCopy = (text: string) => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Keyboard shortcuts across all 6 tabs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return;

      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && onToggleImmersive) {
        e.preventDefault();
        onToggleImmersive();
        return;
      }

      const isPrev = e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft';
      const isNext = e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight';
      const isMem = e.key === 'm' || e.key === 'M';
      const isStar = e.key === 's' || e.key === 'S';
      const isSpace = e.code === 'Space';

      if (activeTab === 'terms') {
        if (isSpace) {
          e.preventDefault();
          setIsFlipped((p) => {
            if (!p && currentTerm) markAttempted('terms', currentTerm.id);
            return !p;
          });
        } else if (isPrev) {
          e.preventDefault();
          handleSetTermIdx((p) => Math.max(0, p - 1));
        } else if (isNext) {
          e.preventDefault();
          handleSetTermIdx((p) => Math.min(Math.max(0, filteredTerms.length - 1), p + 1));
        } else if (isMem && currentTerm) {
          e.preventDefault();
          onToggleTermMemorized(currentTerm.id);
        } else if (isStar && currentTerm) {
          e.preventDefault();
          onToggleTermStarred(currentTerm.id);
        }
      } else if (activeTab === 'choice') {
        if (isPrev) {
          e.preventDefault();
          setChoiceIdx((p) => Math.max(0, p - 1));
        } else if (isNext) {
          e.preventDefault();
          setChoiceIdx((p) => Math.min(Math.max(0, filteredChoices.length - 1), p + 1));
        } else if (isSpace) {
          e.preventDefault();
          setShowChoiceExplanation((p) => !p);
        } else if (isMem && currentChoice) {
          e.preventDefault();
          onToggleChoiceMemorized(currentChoice.id);
        } else if (isStar && currentChoice) {
          e.preventDefault();
          onToggleChoiceStarred(currentChoice.id);
        }
      } else if (activeTab === 'multi') {
        if (isPrev) {
          e.preventDefault();
          setMultiIdx((p) => Math.max(0, p - 1));
        } else if (isNext) {
          e.preventDefault();
          setMultiIdx((p) => Math.min(Math.max(0, filteredMultiChoices.length - 1), p + 1));
        } else if (isSpace) {
          e.preventDefault();
          setShowMultiExplanation((p) => !p);
        } else if (isMem && currentMulti) {
          e.preventDefault();
          onToggleMultiMemorized(currentMulti.id);
        } else if (isStar && currentMulti) {
          e.preventDefault();
          onToggleMultiStarred(currentMulti.id);
        }
      } else if (activeTab === 'tf') {
        if (isPrev) {
          e.preventDefault();
          setTfIdx((p) => Math.max(0, p - 1));
        } else if (isNext) {
          e.preventDefault();
          setTfIdx((p) => Math.min(Math.max(0, filteredTrueFalse.length - 1), p + 1));
        } else if (isSpace) {
          e.preventDefault();
          setShowTfExplanation((p) => !p);
        } else if (isMem && currentTf) {
          e.preventDefault();
          onToggleTfMemorized(currentTf.id);
        } else if (isStar && currentTf) {
          e.preventDefault();
          onToggleTfStarred(currentTf.id);
        }
      } else if (activeTab === 'calc') {
        if (isPrev) {
          e.preventDefault();
          setCalcIdx((p) => Math.max(0, p - 1));
        } else if (isNext) {
          e.preventDefault();
          setCalcIdx((p) => Math.min(Math.max(0, filteredCalculations.length - 1), p + 1));
        } else if (isSpace) {
          e.preventDefault();
          setShowCalcAnswer((p) => {
            if (!p && currentCalc) markAttempted('calc', currentCalc.id);
            return !p;
          });
        } else if (isMem && currentCalc) {
          e.preventDefault();
          onToggleCalcMemorized(currentCalc.id);
        } else if (isStar && currentCalc) {
          e.preventDefault();
          onToggleCalcStarred(currentCalc.id);
        }
      } else if (activeTab === 'essay') {
        if (isPrev) {
          e.preventDefault();
          setEssayIdx((p) => Math.max(0, p - 1));
        } else if (isNext) {
          e.preventDefault();
          setEssayIdx((p) => Math.min(Math.max(0, filteredEssays.length - 1), p + 1));
        } else if (isSpace) {
          e.preventDefault();
          setShowEssayAnswer((p) => {
            if (!p && currentEssay) markAttempted('essay', currentEssay.id);
            return !p;
          });
        } else if (isMem && currentEssay) {
          e.preventDefault();
          onToggleEssayMemorized(currentEssay.id);
        } else if (isStar && currentEssay) {
          e.preventDefault();
          onToggleEssayStarred(currentEssay.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    filteredTerms.length,
    filteredChoices.length,
    filteredMultiChoices.length,
    filteredTrueFalse.length,
    filteredCalculations.length,
    filteredEssays.length,
    currentTerm,
    currentChoice,
    currentMulti,
    currentTf,
    currentCalc,
    currentEssay,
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
    onToggleImmersive,
    markAttempted,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  // Active tab summary metadata
  const activeTabMeta = useMemo(() => {
    switch (activeTab) {
      case 'terms':
        return { items: searchTerms, filtered: filteredTerms, memorized: termMemorized, starred: termStarred, total: terms.length };
      case 'choice':
        return { items: searchChoices, filtered: filteredChoices, memorized: choiceMemorized, starred: choiceStarred, total: singleChoices.length };
      case 'multi':
        return { items: searchMultiChoices, filtered: filteredMultiChoices, memorized: multiMemorized, starred: multiStarred, total: multiChoices.length };
      case 'tf':
        return { items: searchTrueFalse, filtered: filteredTrueFalse, memorized: tfMemorized, starred: tfStarred, total: trueFalse.length };
      case 'calc':
        return { items: searchCalculations, filtered: filteredCalculations, memorized: calcMemorized, starred: calcStarred, total: calculations.length };
      case 'essay':
      default:
        return { items: searchEssays, filtered: filteredEssays, memorized: essayMemorized, starred: essayStarred, total: essays.length };
    }
  }, [
    activeTab,
    searchTerms, filteredTerms, termMemorized, termStarred, terms.length,
    searchChoices, filteredChoices, choiceMemorized, choiceStarred, singleChoices.length,
    searchMultiChoices, filteredMultiChoices, multiMemorized, multiStarred, multiChoices.length,
    searchTrueFalse, filteredTrueFalse, tfMemorized, tfStarred, trueFalse.length,
    searchCalculations, filteredCalculations, calcMemorized, calcStarred, calculations.length,
    searchEssays, filteredEssays, essayMemorized, essayStarred, essays.length,
  ]);

  const activeStats = useMemo(
    () => ({
      mastered: activeTabMeta.memorized.length,
      starred: activeTabMeta.starred.length,
      total: activeTabMeta.total,
    }),
    [activeTabMeta]
  );

  const pillCounts = useMemo(() => {
    const items = activeTabMeta.items;
    const memSet = new Set(activeTabMeta.memorized);
    const starSet = new Set(activeTabMeta.starred);
    const wrongSet = new Set(
      activeTab === 'choice'
        ? wrongChoiceIds
        : activeTab === 'multi'
        ? wrongMultiIds
        : activeTab === 'tf'
        ? wrongTfIds
        : []
    );
    return {
      all: items.length,
      unmemorized: items.filter((i) => !memSet.has(i.id)).length,
      memorized: items.filter((i) => memSet.has(i.id)).length,
      wrong: items.filter((i) => wrongSet.has(i.id)).length,
      starred: items.filter((i) => starSet.has(i.id)).length,
    };
  }, [activeTabMeta, activeTab, wrongChoiceIds, wrongMultiIds, wrongTfIds]);

  const tabItems: { id: PracticeTab; label: string }[] = [
    { id: 'terms', label: '名词解释' },
    { id: 'choice', label: '单选题' },
    { id: 'multi', label: '多选题' },
    { id: 'tf', label: '判断题' },
    { id: 'calc', label: '计算题' },
    { id: 'essay', label: '论述题' },
  ];

  const filterPills: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: '全部', count: pillCounts.all },
    { id: 'unmemorized', label: '未会', count: pillCounts.unmemorized },
    { id: 'memorized', label: '已会', count: pillCounts.memorized },
    ...(activeTab === 'choice' || activeTab === 'multi' || activeTab === 'tf'
      ? [{ id: 'wrong' as StatusFilter, label: '错题', count: pillCounts.wrong }]
      : []),
    { id: 'starred', label: '收藏', count: pillCounts.starred },
  ];

  const answeredChoiceCount = Object.keys(choiceAnswers).length;
  const answeredMultiCount = Object.keys(multiAnswers).length;
  const answeredTfCount = Object.keys(tfAnswers).length;

  const activeBookKey =
    activeTab === 'terms'
      ? `terms-${currentTerm?.id ?? 0}`
      : activeTab === 'choice'
      ? `choice-${currentChoice?.id ?? 0}`
      : activeTab === 'multi'
      ? `multi-${currentMulti?.id ?? 0}`
      : activeTab === 'tf'
      ? `tf-${currentTf?.id ?? 0}`
      : activeTab === 'calc'
      ? `calc-${currentCalc?.id ?? 0}`
      : `essay-${currentEssay?.id ?? 0}`;

  const activeBookIdx =
    activeTab === 'terms'
      ? activeTermIdx
      : activeTab === 'choice'
      ? choiceIdx
      : activeTab === 'multi'
      ? multiIdx
      : activeTab === 'tf'
      ? tfIdx
      : activeTab === 'calc'
      ? calcIdx
      : essayIdx;

  const bookTurnClass = useBookPageTurn(activeBookKey, activeBookIdx);

  const renderHandbookBtn = (anchor: string, title: string) =>
    onOpenHandbook ? (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenHandbook(anchor);
        }}
        title={title}
        className="paper-link-handbook shrink-0"
      >
        <BookOpenText className="w-3.5 h-3.5" aria-hidden="true" />
        <span>直达讲义</span>
      </button>
    ) : null;

  const renderQuestionMetaInline = (
    chapterId: number,
    chapterTitleOverride?: string,
    meta?: {
      revealed?: boolean;
      sourceCategory?: QuestionSourceCategory;
      sourceLabel?: string;
      source?: string;
      pptRef?: string;
    }
  ) => {
    const hideMeta = examMode && !meta?.revealed;
    if (hideMeta) {
      return (
        <span className="text-[11px] text-stone-400 dark:text-stone-500">
          考场模式：交卷或展开解析后显示章节与来源
        </span>
      );
    }
    const sourceText = meta ? resolveSourceText(meta) || meta.pptRef || '' : '';
    return (
      <>
        <span>{chapterTitleOverride || getChapterTitle(chapterId)}</span>
        {sourceText && (
          <>
            <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
            <span className={`text-[11px] font-semibold ${getSourceTextClasses(meta?.sourceCategory)}`}>
              {sourceText}
            </span>
          </>
        )}
      </>
    );
  };

  const renderCardFooterActions = (
    chapterId: number,
    handbookAnchorOverride?: string,
    handbookTitleOverride?: string,
    meta?: { revealed?: boolean }
  ) => {
    const hideMeta = examMode && !meta?.revealed;
    if (hideMeta) return null;
    return (
      <div className="flex flex-wrap items-center justify-end gap-2 pt-3 mt-auto border-t border-dashed border-stone-300/70 dark:border-stone-700/70">
        {renderHandbookBtn(
          handbookAnchorOverride || `ch${chapterId}`,
          handbookTitleOverride || `直达讲义第 ${chapterId} 章`
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden select-text">
      {/* Top Mode Sub-Tabs (T2: Stationery Folder Tabs) & Compact Single-Row Filter Bar */}
      {!isImmersive && (
        <div className="bg-transparent px-3 pt-1.5 pb-1.5 flex flex-col gap-2 shrink-0">
          <div className="paper-t2-bar">
            <div role="tablist" aria-label="专项练习题型" className="paper-t2-list">
              {tabItems.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`paper-t2-tab${isActive ? ' is-active' : ''}`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="paper-t2-stats">
              <span>
                已掌握:{' '}
                <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {activeStats.mastered}
                </span>{' '}
                / <span className="tabular-nums">{activeStats.total}</span>
              </span>
              <span>
                已收藏:{' '}
                <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  {activeStats.starred}
                </span>
              </span>
            </div>
          </div>

          {/* Single-Row Scheme-1 Filter & Controls Bar (28px uniform) */}
          <div
            data-testid="practice-toolbar-row"
            className="flex items-center justify-between gap-1.5 flex-wrap xl:flex-nowrap"
          >
            <div className="flex items-center gap-1 shrink-0 whitespace-nowrap">
              {filterPills.map((pill) => {
                const isActive = statusFilter === pill.id;
                const tone =
                  pill.id === 'memorized'
                    ? 'green'
                    : pill.id === 'wrong'
                    ? 'rose'
                    : pill.id === 'starred'
                    ? 'amber'
                    : 'blue';
                return (
                  <button
                    key={pill.id}
                    type="button"
                    aria-pressed={isActive}
                    data-tone={tone}
                    onClick={() => setStatusFilter(pill.id)}
                    className={`paper-btn paper-btn-compact${isActive ? ' is-active' : ''}`}
                  >
                    <span>{pill.label}</span>
                    <span className="cnt">{pill.count}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap sm:ml-auto shrink-0 max-w-full">
              {activeTab === 'choice' && answeredChoiceCount > 0 && onClearAllChoiceAnswers && (
                <button
                  type="button"
                  onClick={onClearAllChoiceAnswers}
                  aria-label="清空单选题作答记录"
                  title={`清空单选题作答记录（已作答 ${answeredChoiceCount} 题，保留历史错次）`}
                  className="paper-btn-icon"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {activeTab === 'multi' && answeredMultiCount > 0 && onClearAllMultiAnswers && (
                <button
                  type="button"
                  onClick={onClearAllMultiAnswers}
                  aria-label="清空多选题作答记录"
                  title={`清空多选题作答记录（已作答 ${answeredMultiCount} 题，保留历史错次）`}
                  className="paper-btn-icon"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {activeTab === 'tf' && answeredTfCount > 0 && onClearAllTfAnswers && (
                <button
                  type="button"
                  onClick={onClearAllTfAnswers}
                  aria-label="清空判断题作答记录"
                  title={`清空判断题作答记录（已作答 ${answeredTfCount} 题，保留历史错次）`}
                  className="paper-btn-icon"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}

              {/* View mode: 单题 / 整卷 */}
              <div role="group" aria-label="练习视图模式" className="paper-seg">
                <button
                  type="button"
                  aria-pressed={viewMode === 'single'}
                  onClick={() => handleChangeViewMode('single')}
                  className={`paper-seg-item${viewMode === 'single' ? ' is-active' : ''}`}
                >
                  单题
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'paper'}
                  onClick={() => handleChangeViewMode('paper')}
                  className={`paper-seg-item${viewMode === 'paper' ? ' is-active' : ''}`}
                >
                  整卷
                </button>
              </div>

              {/* Exam mode (anti-spoiler): OFF = Eye, ON = EyeOff + amber */}
              <button
                type="button"
                aria-pressed={examMode}
                aria-label="考场模式"
                data-tone="amber"
                onClick={handleToggleExamMode}
                title={
                  examMode
                    ? '考场模式已开启（交卷或展开解析前隐藏章节与来源）'
                    : '考场模式：交卷或展开解析前隐藏题目来源与章节'
                }
                className={`paper-btn paper-btn-compact${examMode ? ' is-active' : ''}`}
              >
                {examMode ? (
                  <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>考场</span>
              </button>

              <SourceSelect selectedSource={sourceFilter} onSelectSource={setSourceFilter} />
              <ChapterSelect
                chapters={chaptersMeta}
                selectedChapterId={selectedChapterId}
                onSelectChapter={handleSelectChapter}
                compact
              />
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {activeTabMeta.filtered.length === 0 && (
        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex items-center justify-center">
          <div className="book-stage w-full max-w-md">
            <div className="book-page p-8 text-center space-y-4">
              <div className="text-base font-bold text-slate-900 dark:text-white">
                当前筛选条件下暂无题目
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                {normalizedQuery
                  ? '没有匹配当前搜索关键词与状态筛选的题目，请调整搜索词或重置筛选条件。'
                  : '当前状态分类下暂时没有题目，点击下方按钮可恢复显示全部题目。'}
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                data-tone="blue"
                className="paper-btn is-active"
              >
                重置全部筛选
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Paper Mode */}
      {viewMode === 'paper' && activeTabMeta.filtered.length > 0 && (
        <PracticePaperView
          activeTab={activeTab}
          terms={filteredTerms}
          singleChoices={filteredChoices}
          multiChoices={filteredMultiChoices}
          trueFalse={filteredTrueFalse}
          calculations={filteredCalculations}
          essays={filteredEssays}
          examMode={examMode}
          getChapterTitle={getChapterTitle}
          onSetChoiceAnswer={(id, opt, ok) => onSetChoiceAnswer?.(id, opt, ok)}
          onSetMultiAnswer={(id, opts, ok) => onSetMultiAnswer?.(id, opts, ok)}
          onSetTfAnswer={(id, val, ok) => onSetTfAnswer?.(id, val, ok)}
          onMarkAttempted={markAttempted}
          onOpenHandbook={onOpenHandbook}
          filterKey={`${selectedChapterId ?? 'all'}-${sourceFilter}-${statusFilter}-${normalizedQuery}`}
        />
      )}

      {/* Tab 1: Terminology */}
      {viewMode === 'single' && activeTab === 'terms' && currentTerm && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="terms"
                currentIndex={activeTermIdx}
                totalFiltered={filteredTerms.length}
                onPrev={() => handleSetTermIdx((p) => Math.max(0, p - 1))}
                onNext={() => handleSetTermIdx((p) => Math.min(Math.max(0, filteredTerms.length - 1), p + 1))}
                onJumpToIndex={handleSetTermIdx}
                allItemIds={filteredTerms.map((t) => t.id)}
                completedItemIds={termMemorized}
                starredItemIds={termStarred}
                attemptedItemIds={effectiveAttempted.terms}
                isMemorized={termMemorized.includes(currentTerm.id)}
                onToggleMemorized={() => onToggleTermMemorized(currentTerm.id)}
                actionLabel="掌握"
                isStarred={termStarred.includes(currentTerm.id)}
                onToggleStar={() => onToggleTermStarred(currentTerm.id)}
                revealed={isFlipped}
                onToggleRevealed={() =>
                  setIsFlipped((p) => {
                    if (!p) markAttempted('terms', currentTerm.id);
                    return !p;
                  })
                }
                toggleLabel="定义"
                onCopy={() => triggerCopy(`【名词解释 #${currentTerm.id}】${currentTerm.term}\n${currentTerm.definition}`)}
                isCopied={copied}
                modeBadge="名词解释"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article
                onClick={() =>
                  setIsFlipped((prev) => {
                    if (!prev) markAttempted('terms', currentTerm.id);
                    return !prev;
                  })
                }
                className={`book-page ${bookTurnClass} w-full min-h-[320px] pl-7 pr-5 py-5 sm:px-8 sm:py-7 flex flex-col cursor-pointer select-none group`}
              >
                <StylusOverlay
                  scopeKey={`practice:terms:${currentTerm.id}`}
                  className="flex-1 flex flex-col"
                  headerLeft={
                    <>
                      {renderQuestionMetaInline(currentTerm.chapterId, currentTerm.chapterTitle, {
                        revealed: isFlipped,
                        sourceCategory: currentTerm.sourceCategory,
                        sourceLabel: currentTerm.sourceLabel,
                        source: currentTerm.source,
                        pptRef: TERM_PPT_REFS[currentTerm.id],
                      })}
                      <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
                      <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                        名词解释 #{currentTerm.id}
                      </span>
                    </>
                  }
                >
                  {!isFlipped ? (
                    <div className="my-auto py-8 text-center">
                      <div className="space-y-4">
                        <h2 className="text-[1.85em] font-extrabold text-slate-900 dark:text-white tracking-tight group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                          <MathText text={currentTerm.term} />
                        </h2>
                        <p className="text-[0.88em] text-stone-500 dark:text-stone-400 font-medium">
                          查看定义
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="my-4 text-left space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                        <h3 className="text-[1.22em] font-bold text-slate-900 dark:text-white">
                          <MathText text={currentTerm.term} />
                        </h3>
                      </div>
                      <hr className="book-divider" />
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="text-[1em] leading-relaxed text-slate-800 dark:text-slate-200 select-text cursor-auto"
                      >
                        <MarkdownViewer content={currentTerm.definition} maskKeywords={false} />
                      </div>
                    </div>
                  )}

                  {renderCardFooterActions(currentTerm.chapterId, currentTerm.handbookAnchor, undefined, {
                    revealed: isFlipped,
                  })}
                </StylusOverlay>
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Single Choice */}
      {viewMode === 'single' && activeTab === 'choice' && currentChoice && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="choice"
                currentIndex={choiceIdx}
                totalFiltered={filteredChoices.length}
                onPrev={() => setChoiceIdx((p) => Math.max(0, p - 1))}
                onNext={() => setChoiceIdx((p) => Math.min(Math.max(0, filteredChoices.length - 1), p + 1))}
                onJumpToIndex={setChoiceIdx}
                allItemIds={filteredChoices.map((q) => q.id)}
                completedItemIds={choiceMemorized}
                starredItemIds={choiceStarred}
                attemptedItemIds={effectiveAttempted.choice}
                wrongItemIds={wrongChoiceIds}
                isMemorized={choiceMemorized.includes(currentChoice.id)}
                onToggleMemorized={() => onToggleChoiceMemorized(currentChoice.id)}
                actionLabel="掌握"
                isStarred={choiceStarred.includes(currentChoice.id)}
                onToggleStar={() => onToggleChoiceStarred(currentChoice.id)}
                revealed={showChoiceExplanation}
                onToggleRevealed={() => setShowChoiceExplanation((p) => !p)}
                toggleLabel="解析"
                onCopy={() =>
                  triggerCopy(
                    `【单选专项 #${currentChoice.id}】${currentChoice.stem}\nA. ${currentChoice.options.A}\nB. ${currentChoice.options.B}\nC. ${currentChoice.options.C}\nD. ${currentChoice.options.D}\n\n正确答案：${currentChoice.correctKey}\n解析：${currentChoice.rationale}`
                  )
                }
                isCopied={copied}
                modeBadge="单选题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] pl-7 pr-5 py-5 sm:px-8 sm:py-6 flex flex-col`}>
                <StylusOverlay
                  scopeKey={`practice:choice:${currentChoice.id}`}
                  className="flex-1 flex flex-col"
                  headerLeft={
                    <>
                      {renderQuestionMetaInline(currentChoice.chapterId, undefined, {
                        revealed: showChoiceExplanation,
                        sourceCategory: currentChoice.sourceCategory,
                        sourceLabel: currentChoice.sourceLabel,
                        source: currentChoice.source,
                        pptRef: CHOICE_PPT_REFS[currentChoice.id],
                      })}
                      {(choiceWrongCounts[currentChoice.id] || 0) > 0 && (
                        <>
                          <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
                          <span className="paper-wrong-inline" data-testid="wrong-counter">
                            错 {choiceWrongCounts[currentChoice.id]} 次
                          </span>
                        </>
                      )}
                    </>
                  }
                  headerRightExtra={
                    selectedOption ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClearChoiceAnswer?.(currentChoice.id);
                          setShowChoiceExplanation(false);
                        }}
                        title="清除本题作答并重做（保留历史错次）"
                        className="paper-btn paper-btn-compact"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>重做本题</span>
                      </button>
                    ) : null
                  }
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-sky-700 dark:text-sky-400 shrink-0">
                        {choiceIdx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <MarkdownViewer content={stripLeadingQuestionNumber(currentChoice.stem)} stemMode />
                      </div>
                    </div>

                    <div className="paper-mcq-list">
                      {(['A', 'B', 'C', 'D'] as const).map((key) => {
                        const isSelected = selectedOption === key;
                        const isCorrect = key === currentChoice.correctKey;
                        const grade = showChoiceExplanation
                          ? isCorrect
                            ? 'correct'
                            : isSelected
                            ? 'wrong'
                            : undefined
                          : undefined;
                        return (
                          <button
                            key={key}
                            type="button"
                            data-selected={!showChoiceExplanation && isSelected ? 'true' : undefined}
                            data-grade={grade}
                            onClick={() => {
                              onSetChoiceAnswer?.(currentChoice.id, key, key === currentChoice.correctKey);
                              setShowChoiceExplanation(true);
                            }}
                            className="paper-mcq-opt"
                          >
                            <span className="paper-mcq-badge" aria-hidden="true">{key}</span>
                            <span className="flex-1"><MathText text={currentChoice.options[key]} /></span>
                            {grade === 'correct' && <Check className="w-4 h-4 shrink-0 mt-0.5" aria-label="正确答案" />}
                            {grade === 'wrong' && <X className="w-4 h-4 shrink-0 mt-0.5" aria-label="回答错误" />}
                          </button>
                        );
                      })}
                    </div>

                    {showChoiceExplanation && (
                      <>
                        <hr className="book-divider" />
                        <div className="space-y-2 text-[0.94em]">
                          <div className="font-bold text-emerald-700 dark:text-emerald-400 text-[1em]">
                            正确答案：【{currentChoice.correctKey}】
                          </div>
                          <div className="text-stone-700 dark:text-stone-300 leading-relaxed">
                            <MarkdownViewer content={currentChoice.rationale} />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {renderCardFooterActions(currentChoice.chapterId, currentChoice.handbookAnchor, undefined, {
                    revealed: showChoiceExplanation,
                  })}
                </StylusOverlay>
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Multi Choice (partial credit 2/1/0) */}
      {viewMode === 'single' && activeTab === 'multi' && currentMulti && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="multi"
                currentIndex={multiIdx}
                totalFiltered={filteredMultiChoices.length}
                onPrev={() => setMultiIdx((p) => Math.max(0, p - 1))}
                onNext={() => setMultiIdx((p) => Math.min(Math.max(0, filteredMultiChoices.length - 1), p + 1))}
                onJumpToIndex={setMultiIdx}
                allItemIds={filteredMultiChoices.map((q) => q.id)}
                completedItemIds={multiMemorized}
                starredItemIds={multiStarred}
                attemptedItemIds={effectiveAttempted.multi}
                wrongItemIds={wrongMultiIds}
                isMemorized={multiMemorized.includes(currentMulti.id)}
                onToggleMemorized={() => onToggleMultiMemorized(currentMulti.id)}
                actionLabel="掌握"
                isStarred={multiStarred.includes(currentMulti.id)}
                onToggleStar={() => onToggleMultiStarred(currentMulti.id)}
                revealed={showMultiExplanation}
                onToggleRevealed={() => setShowMultiExplanation((p) => !p)}
                toggleLabel="解析"
                onCopy={() => {
                  const keys = (['A', 'B', 'C', 'D', 'E'] as MultiOptionKey[]).filter((k) => currentMulti.options[k]);
                  const opts = keys.map((k) => `${k}. ${currentMulti.options[k] || ''}`).join('\n');
                  triggerCopy(
                    `【多选专项 #${currentMulti.id}】${currentMulti.stem}\n${opts}\n\n正确答案：${currentMulti.correctKeys.join('')}\n解析：${currentMulti.rationale}`
                  );
                }}
                isCopied={copied}
                modeBadge="多选题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] pl-7 pr-5 py-5 sm:px-8 sm:py-6 flex flex-col`}>
                <StylusOverlay
                  scopeKey={`practice:multi:${currentMulti.id}`}
                  className="flex-1 flex flex-col"
                  headerLeft={
                    <>
                      {renderQuestionMetaInline(currentMulti.chapterId, undefined, {
                        revealed: showMultiExplanation,
                        sourceCategory: currentMulti.sourceCategory,
                        sourceLabel: currentMulti.sourceLabel,
                        source: currentMulti.source,
                        pptRef: MULTI_PPT_REFS[currentMulti.id],
                      })}
                      <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
                      <span className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                        漏选得1分 · 错选0分
                      </span>
                      {(multiWrongCounts[currentMulti.id] || 0) > 0 && (
                        <>
                          <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
                          <span className="paper-wrong-inline" data-testid="wrong-counter">
                            错 {multiWrongCounts[currentMulti.id]} 次
                          </span>
                        </>
                      )}
                    </>
                  }
                  headerRightExtra={
                    submittedMultiKeys ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClearMultiAnswer?.(currentMulti.id);
                          setPendingMultiKeys([]);
                          setShowMultiExplanation(false);
                        }}
                        title="清除本题作答并重做（保留历史错次）"
                        className="paper-btn paper-btn-compact"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>重做本题</span>
                      </button>
                    ) : null
                  }
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-indigo-700 dark:text-indigo-400 shrink-0">
                        {multiIdx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <MarkdownViewer content={stripLeadingQuestionNumber(currentMulti.stem)} stemMode />
                      </div>
                    </div>

                    <div className="paper-mcq-list">
                      {((['A', 'B', 'C', 'D', 'E'] as MultiOptionKey[]).filter((k) => currentMulti.options[k])).map((key) => {
                        const activePickKeys = (submittedMultiKeys || pendingMultiKeys) as MultiOptionKey[];
                        const isPicked = activePickKeys.includes(key);
                        const isRightOption = currentMulti.correctKeys.includes(key);
                        const isGraded = Boolean(submittedMultiKeys || showMultiExplanation);

                        let grade: 'correct' | 'missed' | 'wrong' | undefined;
                        let statusTag: React.ReactNode = null;
                        if (isGraded) {
                          if (isRightOption && isPicked) {
                            grade = 'correct';
                            statusTag = <span className="text-[11px] font-semibold shrink-0 mt-0.5">选对</span>;
                          } else if (isRightOption && !isPicked) {
                            grade = 'missed';
                            statusTag = <span className="text-[11px] font-semibold shrink-0 mt-0.5">漏选</span>;
                          } else if (!isRightOption && isPicked) {
                            grade = 'wrong';
                            statusTag = <span className="text-[11px] font-semibold shrink-0 mt-0.5">错选</span>;
                          }
                        }

                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={Boolean(submittedMultiKeys)}
                            data-multi="true"
                            data-selected={!isGraded && isPicked ? 'true' : undefined}
                            data-grade={grade}
                            onClick={() =>
                              setPendingMultiKeys((prev) =>
                                prev.includes(key)
                                  ? prev.filter((k) => k !== key)
                                  : ([...prev, key].sort() as MultiOptionKey[])
                              )
                            }
                            className="paper-mcq-opt"
                          >
                            <span className="paper-mcq-badge" aria-hidden="true">{key}</span>
                            <span className="flex-1"><MathText text={currentMulti.options[key] || ''} /></span>
                            {statusTag}
                          </button>
                        );
                      })}
                    </div>

                    {!submittedMultiKeys && (
                      <div className="pt-1">
                        <button
                          type="button"
                          disabled={pendingMultiKeys.length === 0}
                          data-tone="indigo"
                          onClick={() => {
                            if (pendingMultiKeys.length === 0) return;
                            const pts = scoreMultiChoice(pendingMultiKeys, currentMulti.correctKeys, 2, 1);
                            onSetMultiAnswer?.(currentMulti.id, pendingMultiKeys, pts === 2);
                            setShowMultiExplanation(true);
                          }}
                          className="paper-btn is-active disabled:opacity-45"
                        >
                          提交判分
                        </button>
                      </div>
                    )}

                    {showMultiExplanation && (
                      <>
                        <hr className="book-divider" />
                        <div className="space-y-2 text-[0.94em]">
                          {(() => {
                            const activePick = submittedMultiKeys || pendingMultiKeys;
                            const pts = scoreMultiChoice(activePick, currentMulti.correctKeys, 2, 1);
                            return (
                              <div className="flex items-center gap-2 flex-wrap font-bold text-[1em]">
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  正确答案：【{currentMulti.correctKeys.join('')}】
                                </span>
                                {activePick.length > 0 && (
                                  <span
                                    className={
                                      pts === 2
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : pts === 1
                                        ? 'text-amber-600 dark:text-amber-400'
                                        : 'text-rose-600 dark:text-rose-400'
                                    }
                                  >
                                    {pts === 2
                                      ? '完全正确（+2分）'
                                      : pts === 1
                                      ? `漏选无错选（+1分）`
                                      : `错选不得分（0分）`}
                                  </span>
                                )}
                              </div>
                            );
                          })()}
                          <div className="text-stone-700 dark:text-stone-300 leading-relaxed">
                            <MarkdownViewer content={currentMulti.rationale} />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {renderCardFooterActions(currentMulti.chapterId, currentMulti.handbookAnchor, undefined, {
                    revealed: showMultiExplanation,
                  })}
                </StylusOverlay>
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: True / False (30pt exam centerpiece) */}
      {viewMode === 'single' && activeTab === 'tf' && currentTf && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="tf"
                currentIndex={tfIdx}
                totalFiltered={filteredTrueFalse.length}
                onPrev={() => setTfIdx((p) => Math.max(0, p - 1))}
                onNext={() => setTfIdx((p) => Math.min(Math.max(0, filteredTrueFalse.length - 1), p + 1))}
                onJumpToIndex={setTfIdx}
                allItemIds={filteredTrueFalse.map((q) => q.id)}
                completedItemIds={tfMemorized}
                starredItemIds={tfStarred}
                attemptedItemIds={effectiveAttempted.tf}
                wrongItemIds={wrongTfIds}
                isMemorized={tfMemorized.includes(currentTf.id)}
                onToggleMemorized={() => onToggleTfMemorized(currentTf.id)}
                actionLabel="掌握"
                isStarred={tfStarred.includes(currentTf.id)}
                onToggleStar={() => onToggleTfStarred(currentTf.id)}
                revealed={showTfExplanation}
                onToggleRevealed={() => setShowTfExplanation((p) => !p)}
                toggleLabel="解析"
                onCopy={() =>
                  triggerCopy(
                    `【判断专项 #${currentTf.id}】${currentTf.stem}\n\n正确答案：${currentTf.isTrue ? '正确' : '错误'}\n解析：${currentTf.rationale}`
                  )
                }
                isCopied={copied}
                modeBadge="判断题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[300px] pl-7 pr-5 py-5 sm:px-8 sm:py-6 flex flex-col`}>
                <StylusOverlay
                  scopeKey={`practice:tf:${currentTf.id}`}
                  className="flex-1 flex flex-col"
                  headerLeft={
                    <>
                      {renderQuestionMetaInline(currentTf.chapterId, undefined, {
                        revealed: showTfExplanation,
                        sourceCategory: currentTf.sourceCategory,
                        sourceLabel: currentTf.sourceLabel,
                        source: currentTf.source,
                        pptRef: TF_PPT_REFS[currentTf.id],
                      })}
                      {(tfWrongCounts[currentTf.id] || 0) > 0 && (
                        <>
                          <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
                          <span className="paper-wrong-inline" data-testid="wrong-counter">
                            错 {tfWrongCounts[currentTf.id]} 次
                          </span>
                        </>
                      )}
                    </>
                  }
                  headerRightExtra={
                    selectedTf !== undefined ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClearTfAnswer?.(currentTf.id);
                          setShowTfExplanation(false);
                        }}
                        title="清除本题作答并重做（保留历史错次）"
                        className="paper-btn paper-btn-compact"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>重做本题</span>
                      </button>
                    ) : null
                  }
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-rose-700 dark:text-rose-400 shrink-0">
                        {tfIdx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <MarkdownViewer content={stripLeadingQuestionNumber(currentTf.stem)} stemMode />
                      </div>
                    </div>

                    <div className="paper-mcq-list">
                      {(
                        [
                          { val: true, badge: '对', label: '正确（√）' },
                          { val: false, badge: '错', label: '错误（×）' },
                        ] as const
                      ).map((opt) => {
                        const isSelected = selectedTf === opt.val;
                        const isCorrect = opt.val === currentTf.isTrue;
                        const grade = showTfExplanation
                          ? isCorrect
                            ? 'correct'
                            : isSelected
                            ? 'wrong'
                            : undefined
                          : undefined;
                        return (
                          <button
                            key={String(opt.val)}
                            type="button"
                            data-selected={!showTfExplanation && isSelected ? 'true' : undefined}
                            data-grade={grade}
                            onClick={() => {
                              onSetTfAnswer?.(currentTf.id, opt.val, opt.val === currentTf.isTrue);
                              setShowTfExplanation(true);
                            }}
                            className="paper-mcq-opt"
                          >
                            <span className="paper-mcq-badge" aria-hidden="true">{opt.badge}</span>
                            <span className="flex-1">{opt.label}</span>
                            {grade === 'correct' && <Check className="w-4 h-4 shrink-0 mt-0.5" aria-label="正确答案" />}
                            {grade === 'wrong' && <X className="w-4 h-4 shrink-0 mt-0.5" aria-label="回答错误" />}
                          </button>
                        );
                      })}
                    </div>

                    {showTfExplanation && (
                      <>
                        <hr className="book-divider" />
                        <div className="space-y-2 text-[0.94em]">
                          <div className="font-bold text-emerald-700 dark:text-emerald-400 text-[1em]">
                            正确答案：【{currentTf.isTrue ? '正确' : '错误'}】
                          </div>
                          <div className="text-stone-700 dark:text-stone-300 leading-relaxed">
                            <MarkdownViewer content={currentTf.rationale} />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {renderCardFooterActions(currentTf.chapterId, currentTf.handbookAnchor, undefined, {
                    revealed: showTfExplanation,
                  })}
                </StylusOverlay>
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Calculations */}
      {viewMode === 'single' && activeTab === 'calc' && currentCalc && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="calc"
                currentIndex={calcIdx}
                totalFiltered={filteredCalculations.length}
                onPrev={() => setCalcIdx((p) => Math.max(0, p - 1))}
                onNext={() => setCalcIdx((p) => Math.min(Math.max(0, filteredCalculations.length - 1), p + 1))}
                onJumpToIndex={setCalcIdx}
                allItemIds={filteredCalculations.map((q) => q.id)}
                completedItemIds={calcMemorized}
                starredItemIds={calcStarred}
                attemptedItemIds={effectiveAttempted.calc}
                isMemorized={calcMemorized.includes(currentCalc.id)}
                onToggleMemorized={() => onToggleCalcMemorized(currentCalc.id)}
                actionLabel="掌握"
                isStarred={calcStarred.includes(currentCalc.id)}
                onToggleStar={() => onToggleCalcStarred(currentCalc.id)}
                revealed={showCalcAnswer}
                onToggleRevealed={() =>
                  setShowCalcAnswer((p) => {
                    if (!p) markAttempted('calc', currentCalc.id);
                    return !p;
                  })
                }
                toggleLabel="解答"
                onCopy={() =>
                  triggerCopy(`【计算专项 #${currentCalc.id}】${currentCalc.title || ''}\n${currentCalc.question}\n\n${currentCalc.sampleAnswer}`)
                }
                isCopied={copied}
                modeBadge="计算题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] pl-7 pr-5 py-5 sm:px-8 sm:py-6 flex flex-col`}>
                <StylusOverlay
                  scopeKey={`practice:calc:${currentCalc.id}`}
                  className="flex-1 flex flex-col"
                  headerLeft={
                    <>
                      {renderQuestionMetaInline(currentCalc.chapterId, undefined, {
                        revealed: showCalcAnswer,
                        sourceCategory: currentCalc.sourceCategory,
                        sourceLabel: currentCalc.sourceLabel,
                        source: currentCalc.source,
                        pptRef: CALC_PPT_REFS[currentCalc.id],
                      })}
                      <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
                      <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400">
                        {currentCalc.totalPoints} 分
                      </span>
                    </>
                  }
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-teal-700 dark:text-teal-400 shrink-0">
                        {calcIdx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <MarkdownViewer content={stripLeadingQuestionNumber(currentCalc.question)} stemMode />
                      </div>
                    </div>

                    {!showCalcAnswer ? (
                      <button
                        type="button"
                        onClick={() => {
                          markAttempted('calc', currentCalc.id);
                          setShowCalcAnswer(true);
                        }}
                        className="w-full py-4 border-y border-dashed border-stone-300/80 dark:border-stone-700/80 text-center cursor-pointer hover:bg-stone-50/40 dark:hover:bg-stone-800/30 transition"
                      >
                        <span className="text-sm text-stone-600 dark:text-stone-400 font-medium">
                          展开分步解答与公式推导
                        </span>
                      </button>
                    ) : (
                      <div className="space-y-5">
                        <hr className="book-divider" />
                        <div className="space-y-2.5">
                          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tracking-wide">
                            参考分步解答
                          </div>
                          <div className="text-[1em] leading-relaxed text-slate-800 dark:text-slate-200">
                            <MarkdownViewer content={currentCalc.sampleAnswer} />
                          </div>
                        </div>

                        {currentCalc.rubricPoints && currentCalc.rubricPoints.length > 0 && (
                          <>
                            <hr className="book-divider" />
                            <div className="space-y-2">
                              <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                                分步采分点（共 {currentCalc.totalPoints} 分）
                              </div>
                              <div className="divide-y divide-dashed divide-stone-300/70 dark:divide-stone-700/70">
                                {currentCalc.rubricPoints.map((r, rIdx) => (
                                  <div
                                    key={rIdx}
                                    className="flex items-start gap-2 py-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300"
                                  >
                                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0">
                                      {rIdx + 1}.
                                    </span>
                                    <span className="flex-1 leading-relaxed">
                                      <MathText text={r} />
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {renderCardFooterActions(currentCalc.chapterId, currentCalc.handbookAnchor, undefined, {
                    revealed: showCalcAnswer,
                  })}
                </StylusOverlay>
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Essays (3 sub-questions, 15pt) */}
      {viewMode === 'single' && activeTab === 'essay' && currentEssay && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="essay"
                currentIndex={essayIdx}
                totalFiltered={filteredEssays.length}
                onPrev={() => setEssayIdx((p) => Math.max(0, p - 1))}
                onNext={() => setEssayIdx((p) => Math.min(Math.max(0, filteredEssays.length - 1), p + 1))}
                onJumpToIndex={setEssayIdx}
                allItemIds={filteredEssays.map((q) => q.id)}
                completedItemIds={essayMemorized}
                starredItemIds={essayStarred}
                attemptedItemIds={effectiveAttempted.essay}
                isMemorized={essayMemorized.includes(currentEssay.id)}
                onToggleMemorized={() => onToggleEssayMemorized(currentEssay.id)}
                actionLabel="掌握"
                isStarred={essayStarred.includes(currentEssay.id)}
                onToggleStar={() => onToggleEssayStarred(currentEssay.id)}
                revealed={showEssayAnswer}
                onToggleRevealed={() =>
                  setShowEssayAnswer((p) => {
                    if (!p) markAttempted('essay', currentEssay.id);
                    return !p;
                  })
                }
                toggleLabel="框架"
                onCopy={() =>
                  triggerCopy(`【论述专项 #${currentEssay.id}】${currentEssay.title}\n${currentEssay.question}\n\n${currentEssay.sampleAnswer}`)
                }
                isCopied={copied}
                modeBadge="论述题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] pl-7 pr-5 py-5 sm:px-8 sm:py-6 flex flex-col`}>
                <StylusOverlay
                  scopeKey={`practice:essay:${currentEssay.id}`}
                  className="flex-1 flex flex-col"
                  headerLeft={
                    <>
                      {renderQuestionMetaInline(1, currentEssay.chapterRange, {
                        revealed: showEssayAnswer,
                        sourceCategory: currentEssay.sourceCategory,
                        sourceLabel: currentEssay.sourceLabel,
                        source: currentEssay.source,
                        pptRef: ESSAY_PPT_REFS[currentEssay.id],
                      })}
                      <span className="text-stone-300 dark:text-stone-600 select-none" aria-hidden="true">·</span>
                      <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400">
                        {currentEssay.totalPoints} 分
                      </span>
                    </>
                  }
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono font-semibold text-[0.96rem] leading-[1.85] text-indigo-700 dark:text-indigo-400 shrink-0">
                        {essayIdx + 1}.
                      </span>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="font-bold text-slate-900 dark:text-white text-[1.02em]">
                          <MathText text={currentEssay.title} />
                        </div>
                        <MarkdownViewer content={stripLeadingQuestionNumber(currentEssay.question)} stemMode />
                      </div>
                    </div>

                    {!showEssayAnswer ? (
                      <button
                        type="button"
                        onClick={() => {
                          markAttempted('essay', currentEssay.id);
                          setShowEssayAnswer(true);
                        }}
                        className="w-full py-4 border-y border-dashed border-stone-300/80 dark:border-stone-700/80 text-center cursor-pointer hover:bg-stone-50/40 dark:hover:bg-stone-800/30 transition"
                      >
                        <span className="text-sm text-stone-600 dark:text-stone-400 font-medium">
                          展开参考答案
                        </span>
                      </button>
                    ) : (
                      <div className="space-y-5">
                        <hr className="book-divider" />
                        <div className="space-y-2.5">
                          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tracking-wide">
                            参考答案框架
                          </div>
                          <div className="text-[1em] leading-relaxed text-slate-800 dark:text-slate-200">
                            <MarkdownViewer content={currentEssay.sampleAnswer} />
                          </div>
                        </div>

                        {currentEssay.rubric && currentEssay.rubric.length > 0 && (
                          <>
                            <hr className="book-divider" />
                            <div className="space-y-2">
                              <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                                分小问采分标准（共 {currentEssay.totalPoints} 分）
                              </div>
                              <div className="divide-y divide-dashed divide-stone-300/70 dark:divide-stone-700/70">
                                {currentEssay.rubric.map((r, rIdx) => (
                                  <div
                                    key={rIdx}
                                    className="flex items-start gap-2 py-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300"
                                  >
                                    <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
                                      {rIdx + 1}.
                                    </span>
                                    <span className="flex-1 leading-relaxed">
                                      <MathText text={r} />
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {renderCardFooterActions(1, currentEssay.handbookAnchor || 'exam-guide', '直达题型攻略', {
                    revealed: showEssayAnswer,
                  })}
                </StylusOverlay>
              </article>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
