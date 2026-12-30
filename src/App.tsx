import React, { useState, useEffect, useMemo, useCallback, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { LeftSidebar, AppMode } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { RecitationCanvas } from './components/RecitationCanvas';
import { HomeworkCanvas } from './components/HomeworkCanvas';
import { useStudyState } from './hooks/useStudyState';
import { syncService } from './services/syncService';
import {
  PaperThemeId,
  FontThemeId,
  FONT_SIZE_DEFAULT,
  FONT_SIZE_MIN,
  FONT_SIZE_MAX,
} from './data/appearance';
import { PracticeTab } from './data/types';

const MockExamCanvas = lazy(() =>
  import('./components/MockExamCanvas').then((m) => ({ default: m.MockExamCanvas }))
);
const PracticeCanvas = lazy(() =>
  import('./components/PracticeCanvas').then((m) => ({ default: m.PracticeCanvas }))
);
const HandbookCanvas = lazy(() =>
  import('./components/HandbookCanvas').then((m) => ({ default: m.HandbookCanvas }))
);
const SyncModal = lazy(() =>
  import('./components/SyncModal').then((m) => ({ default: m.SyncModal }))
);

// Authoritative datasets (Ch1–Ch7, strictly excluding Ch8)
import { chaptersMeta } from './data/chapters';
import { resolveHandbookTarget } from './data/handbookSections';
import { recitationQuestions } from './data/recitation';
import { homeworkQuestions } from './data/homework';
import { terminologyQuestions } from './data/terminology';
import {
  singleChoiceQuestions,
  multiChoiceQuestions,
  trueFalseQuestions,
  calculationQuestions,
  essayQuestions,
} from './data/examData';

const NAV_STATE_KEY = 'fm_nav_state';
const LEFT_COLLAPSED_KEY = 'fm_left_sidebar_collapsed';
const RIGHT_COLLAPSED_KEY = 'fm_right_sidebar_collapsed';
const IMMERSIVE_KEY = 'fm_immersive_mode';
const PAPER_KEY = 'fm_paper_theme';
const FONT_KEY = 'fm_font_theme';
const FONT_SIZE_KEY = 'fm_font_size';

function safeGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function'
      ? localStorage.getItem(key)
      : null;
  } catch {
    return null;
  }
}

function safeSet(key: string, val: string) {
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(key, val);
    }
  } catch {}
}

export function App() {
  const {
    state,
    toggleMemorized,
    toggleStarred,
    toggleHomeworkCompleted,
    toggleTermMemorized,
    toggleTermStarred,
    toggleChoiceMemorized,
    toggleChoiceStarred,
    toggleMultiMemorized,
    toggleMultiStarred,
    toggleTfMemorized,
    toggleTfStarred,
    toggleCalcMemorized,
    toggleCalcStarred,
    toggleEssayMemorized,
    toggleEssayStarred,
    setChoiceAnswer,
    clearChoiceAnswer,
    clearAllChoiceAnswers,
    setMultiAnswer,
    clearMultiAnswer,
    clearAllMultiAnswers,
    setTfAnswer,
    clearTfAnswer,
    clearAllTfAnswers,
    markPracticeAttempted,
    addExamRecord,
    importState,
  } = useStudyState();

  const initialNavState = useMemo(() => {
    try {
      const raw = safeGet(NAV_STATE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  }, []);

  const [currentMode, setCurrentMode] = useState<AppMode>(initialNavState.currentMode || 'recitation');
  const [handbookAnchor, setHandbookAnchor] = useState<string>(initialNavState.handbookAnchor || 'intro');
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(
    initialNavState.selectedChapterId ?? null
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'memorized' | 'unmemorized' | 'starred'>('all');
  const [homeworkFilter, setHomeworkFilter] = useState<'all' | 'completed' | 'uncompleted' | 'starred'>('all');
  const [practiceFilter, setPracticeFilter] = useState<'all' | 'unmemorized' | 'memorized' | 'wrong' | 'starred'>('all');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>(initialNavState.practiceTab || 'terms');

  const [recitationIndex, setRecitationIndex] = useState<number>(initialNavState.recitationIndex || 0);
  const [homeworkIndex, setHomeworkIndex] = useState<number>(initialNavState.homeworkIndex || 0);
  const [practiceTermIndex, setPracticeTermIndex] = useState<number>(initialNavState.practiceTermIndex || 0);
  const [practiceChoiceIndex, setPracticeChoiceIndex] = useState<number>(initialNavState.practiceChoiceIndex || 0);
  const [practiceMultiIndex, setPracticeMultiIndex] = useState<number>(initialNavState.practiceMultiIndex || 0);
  const [practiceTfIndex, setPracticeTfIndex] = useState<number>(initialNavState.practiceTfIndex || 0);
  const [practiceCalcIndex, setPracticeCalcIndex] = useState<number>(initialNavState.practiceCalcIndex || 0);
  const [practiceEssayIndex, setPracticeEssayIndex] = useState<number>(initialNavState.practiceEssayIndex || 0);

  useEffect(() => {
    safeSet(
      NAV_STATE_KEY,
      JSON.stringify({
        currentMode,
        handbookAnchor,
        selectedChapterId,
        practiceTab,
        recitationIndex,
        homeworkIndex,
        practiceTermIndex,
        practiceChoiceIndex,
        practiceMultiIndex,
        practiceTfIndex,
        practiceCalcIndex,
        practiceEssayIndex,
      })
    );
  }, [
    currentMode,
    handbookAnchor,
    selectedChapterId,
    practiceTab,
    recitationIndex,
    homeworkIndex,
    practiceTermIndex,
    practiceChoiceIndex,
    practiceMultiIndex,
    practiceTfIndex,
    practiceCalcIndex,
    practiceEssayIndex,
  ]);

  const [syncModalOpen, setSyncModalOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const [mobileRightDrawerOpen, setMobileRightDrawerOpen] = useState<boolean>(false);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState<boolean>(
    () => safeGet(LEFT_COLLAPSED_KEY) === 'true'
  );
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState<boolean>(
    () => safeGet(RIGHT_COLLAPSED_KEY) === 'true'
  );
  const [immersiveMode, setImmersiveMode] = useState<boolean>(() => safeGet(IMMERSIVE_KEY) === 'true');

  const toggleImmersive = useCallback(() => {
    setImmersiveMode((prev) => {
      const next = !prev;
      safeSet(IMMERSIVE_KEY, String(next));
      return next;
    });
  }, []);

  const isImmersiveActive = (currentMode === 'practice' || currentMode === 'handbook') && immersiveMode;

  const [paperTheme, setPaperTheme] = useState<PaperThemeId>(
    () => (safeGet(PAPER_KEY) as PaperThemeId) || 'ivory'
  );
  const [fontTheme, setFontTheme] = useState<FontThemeId>(
    () => (safeGet(FONT_KEY) as FontThemeId) || 'system'
  );
  const [fontSize, setFontSize] = useState<number>(() => {
    const raw = Number(safeGet(FONT_SIZE_KEY));
    if (Number.isFinite(raw) && raw >= FONT_SIZE_MIN && raw <= FONT_SIZE_MAX) return raw;
    return FONT_SIZE_DEFAULT;
  });

  const handleChangePaperTheme = useCallback((next: PaperThemeId) => {
    setPaperTheme(next);
    safeSet(PAPER_KEY, next);
  }, []);

  const handleChangeFontTheme = useCallback((next: FontThemeId) => {
    setFontTheme(next);
    safeSet(FONT_KEY, next);
  }, []);

  const handleChangeFontSize = useCallback((next: number) => {
    const clamped = Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, Math.round(next)));
    setFontSize(clamped);
    safeSet(FONT_SIZE_KEY, String(clamped));
  }, []);

  const handleOpenHandbook = useCallback((anchor?: string) => {
    if (anchor) setHandbookAnchor(anchor);
    setCurrentMode('handbook');
  }, []);

  const handleGoHome = useCallback(() => {
    setCurrentMode('recitation');
    setImmersiveMode(false);
    safeSet(IMMERSIVE_KEY, 'false');
  }, []);

  useEffect(() => {
    if (!mobileRightDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileRightDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileRightDrawerOpen]);

  const toggleLeftSidebarCollapsed = useCallback(() => {
    setLeftSidebarCollapsed((prev) => {
      const next = !prev;
      safeSet(LEFT_COLLAPSED_KEY, String(next));
      return next;
    });
  }, []);

  const toggleRightSidebarCollapsed = useCallback(() => {
    setRightSidebarCollapsed((prev) => {
      const next = !prev;
      safeSet(RIGHT_COLLAPSED_KEY, String(next));
      return next;
    });
  }, []);

  // Filtered Recitation Questions
  const filteredRecitationQuestions = useMemo(() => {
    return recitationQuestions.filter((q) => {
      if (selectedChapterId && q.chapterId !== selectedChapterId) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        if (!q.title.toLowerCase().includes(query) && !q.content.toLowerCase().includes(query)) return false;
      }
      if (activeFilter === 'memorized' && !state.memorized.includes(q.id)) return false;
      if (activeFilter === 'unmemorized' && state.memorized.includes(q.id)) return false;
      if (activeFilter === 'starred' && !state.starred.includes(q.id)) return false;
      return true;
    });
  }, [selectedChapterId, searchQuery, activeFilter, state.memorized, state.starred]);

  // Filtered Homework Questions
  const filteredHomeworkQuestions = useMemo(() => {
    return homeworkQuestions.filter((q) => {
      if (selectedChapterId && q.chapterId !== selectedChapterId) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        if (!q.question.toLowerCase().includes(query) && !q.answer.toLowerCase().includes(query)) return false;
      }
      if (homeworkFilter === 'completed' && !state.homeworkCompleted.includes(q.id)) return false;
      if (homeworkFilter === 'uncompleted' && state.homeworkCompleted.includes(q.id)) return false;
      if (homeworkFilter === 'starred' && !state.starred.includes(q.id)) return false;
      return true;
    });
  }, [selectedChapterId, searchQuery, homeworkFilter, state.homeworkCompleted, state.starred]);

  // Chapter-scoped counts for Recitation & Homework
  const chapterRecitationBase = useMemo(
    () => recitationQuestions.filter((q) => !selectedChapterId || q.chapterId === selectedChapterId),
    [selectedChapterId]
  );
  const recitationTotalCount = chapterRecitationBase.length;
  const recitationMemorizedCount = useMemo(
    () => chapterRecitationBase.filter((q) => state.memorized.includes(q.id)).length,
    [chapterRecitationBase, state.memorized]
  );
  const recitationStarredCount = useMemo(
    () => chapterRecitationBase.filter((q) => state.starred.includes(q.id)).length,
    [chapterRecitationBase, state.starred]
  );

  const chapterHomeworkBase = useMemo(
    () => homeworkQuestions.filter((q) => !selectedChapterId || q.chapterId === selectedChapterId),
    [selectedChapterId]
  );
  const homeworkTotalCount = chapterHomeworkBase.length;
  const homeworkCompletedCount = useMemo(
    () => chapterHomeworkBase.filter((q) => state.homeworkCompleted.includes(q.id)).length,
    [chapterHomeworkBase, state.homeworkCompleted]
  );
  const homeworkStarredCount = useMemo(
    () => chapterHomeworkBase.filter((q) => state.starred.includes(q.id)).length,
    [chapterHomeworkBase, state.starred]
  );

  const handleSelectRecitationFilter = useCallback(
    (f: 'all' | 'memorized' | 'unmemorized' | 'starred') => {
      setActiveFilter(f);
      setRecitationIndex(0);
    },
    []
  );

  const handleSelectHomeworkFilter = useCallback(
    (f: 'all' | 'completed' | 'uncompleted' | 'starred') => {
      setHomeworkFilter(f);
      setHomeworkIndex(0);
    },
    []
  );

  const handleSelectChapter = useCallback((chId: number | null) => {
    setSelectedChapterId(chId);
    setRecitationIndex(0);
    setHomeworkIndex(0);
  }, []);

  const handleJumpToRecitationId = useCallback(
    (qId: number) => {
      const filteredIdx = filteredRecitationQuestions.findIndex((q) => q.id === qId);
      if (filteredIdx !== -1) {
        setRecitationIndex(filteredIdx);
        return;
      }
      const idx = recitationQuestions.findIndex((q) => q.id === qId);
      if (idx !== -1) {
        const targetQ = recitationQuestions[idx];
        if (selectedChapterId && targetQ.chapterId !== selectedChapterId) setSelectedChapterId(null);
        if (activeFilter !== 'all') setActiveFilter('all');
        if (searchQuery.trim()) setSearchQuery('');
        setRecitationIndex(idx);
      }
    },
    [filteredRecitationQuestions, selectedChapterId, activeFilter, searchQuery]
  );

  const handleJumpToHomeworkId = useCallback(
    (qId: number) => {
      const filteredIdx = filteredHomeworkQuestions.findIndex((q) => q.id === qId);
      if (filteredIdx !== -1) {
        setHomeworkIndex(filteredIdx);
        return;
      }
      const idx = homeworkQuestions.findIndex((q) => q.id === qId);
      if (idx !== -1) {
        const targetQ = homeworkQuestions[idx];
        if (selectedChapterId && targetQ.chapterId !== selectedChapterId) setSelectedChapterId(null);
        if (homeworkFilter !== 'all') setHomeworkFilter('all');
        if (searchQuery.trim()) setSearchQuery('');
        setHomeworkIndex(idx);
      }
    },
    [filteredHomeworkQuestions, selectedChapterId, homeworkFilter, searchQuery]
  );

  const handleJumpToSection = useCallback((chapterId: number, sectionId: string) => {
    setCurrentMode('recitation');
    setSelectedChapterId(chapterId);
    setActiveFilter('all');
    setSearchQuery('');
    const chapterQuestions = recitationQuestions.filter((q) => q.chapterId === chapterId);
    const secIdx = chapterQuestions.findIndex((q) => q.sectionId === sectionId);
    setRecitationIndex(secIdx !== -1 ? secIdx : 0);
  }, []);

  const handleJumpToPracticeTerm = useCallback((termId: number) => {
    setCurrentMode('practice');
    setPracticeTab('terms');
    const idx = terminologyQuestions.findIndex((t) => t.id === termId);
    if (idx !== -1) setPracticeTermIndex(idx);
  }, []);

  const safeRecitationIndex = Math.min(
    Math.max(0, recitationIndex),
    Math.max(0, filteredRecitationQuestions.length - 1)
  );
  const safeHomeworkIndex = Math.min(
    Math.max(0, homeworkIndex),
    Math.max(0, filteredHomeworkQuestions.length - 1)
  );
  const currentRecitationQ = filteredRecitationQuestions[safeRecitationIndex];
  const currentHomeworkQ = filteredHomeworkQuestions[safeHomeworkIndex];
  const currentTerm = terminologyQuestions[practiceTermIndex] || terminologyQuestions[0];

  const currentQuestionText = useMemo(() => {
    if (currentMode === 'recitation' && currentRecitationQ) {
      return `${currentRecitationQ.title}\n${currentRecitationQ.content}`;
    }
    if (currentMode === 'homework' && currentHomeworkQ) {
      return `${currentHomeworkQ.question}\n${currentHomeworkQ.answer}`;
    }
    if (currentMode === 'practice') {
      if (practiceTab === 'terms' && currentTerm) return `${currentTerm.term}\n${currentTerm.definition}`;
      if (practiceTab === 'choice' && singleChoiceQuestions[practiceChoiceIndex]) return singleChoiceQuestions[practiceChoiceIndex].stem;
      if (practiceTab === 'multi' && multiChoiceQuestions[practiceMultiIndex]) return multiChoiceQuestions[practiceMultiIndex].stem;
      if (practiceTab === 'tf' && trueFalseQuestions[practiceTfIndex]) return trueFalseQuestions[practiceTfIndex].stem;
      if (practiceTab === 'calc' && calculationQuestions[practiceCalcIndex]) return calculationQuestions[practiceCalcIndex].question;
      if (practiceTab === 'essay' && essayQuestions[practiceEssayIndex]) return essayQuestions[practiceEssayIndex].question;
    }
    return '';
  }, [
    currentMode,
    currentRecitationQ,
    currentHomeworkQ,
    practiceTab,
    currentTerm,
    practiceChoiceIndex,
    practiceMultiIndex,
    practiceTfIndex,
    practiceCalcIndex,
    practiceEssayIndex,
  ]);

  // Handle ?account=...&p=FINMKT:... direct snapshot or ?account=...&sync=pull on startup
  useEffect(() => {
    syncService.checkUrlParamsOnStartup(importState);
  }, [importState]);

  const rightSidebarProps = {
    currentMode: (currentMode === 'mock-exam' ? 'exam' : currentMode === 'handbook' ? 'recitation' : currentMode) as
      | 'recitation'
      | 'homework'
      | 'practice'
      | 'exam',
    recitationQuestions,
    currentRecitationQuestionId: currentRecitationQ?.id || 1,
    onSelectRecitationQuestionId: handleJumpToRecitationId,
    memorizedList: state.memorized,
    starredList: state.starred,
    activeFilter,
    onSelectFilter: setActiveFilter,
    homeworkQuestions,
    currentHomeworkQuestionId: currentHomeworkQ?.id || 1,
    onSelectHomeworkQuestionId: handleJumpToHomeworkId,
    homeworkCompletedList: state.homeworkCompleted,
    selectedHomeworkChapter: selectedChapterId,
    onSelectHomeworkChapter: handleSelectChapter,
    terminologyList: terminologyQuestions,
    currentTermId: currentTerm?.id || 1,
    onSelectTermId: (termId: number) => {
      const tIdx = terminologyQuestions.findIndex((t) => t.id === termId);
      if (tIdx !== -1) setPracticeTermIndex(tIdx);
    },
    termMemorizedList: state.termMemorized,
    termStarredList: state.termStarred || [],
    choiceMemorizedList: state.choiceMemorized || [],
    choiceStarredList: state.choiceStarred || [],
    multiMemorizedList: state.multiMemorized || [],
    multiStarredList: state.multiStarred || [],
    tfMemorizedList: state.tfMemorized || [],
    tfStarredList: state.tfStarred || [],
    calcMemorizedList: state.calcMemorized || [],
    calcStarredList: state.calcStarred || [],
    essayMemorizedList: state.essayMemorized || [],
    essayStarredList: state.essayStarred || [],
    practiceTab,
    choiceCount: singleChoiceQuestions.length,
    multiCount: multiChoiceQuestions.length,
    tfCount: trueFalseQuestions.length,
    calcCount: calculationQuestions.length,
    essayCount: essayQuestions.length,
    currentChoiceIndex: practiceChoiceIndex,
    onSelectChoiceIndex: setPracticeChoiceIndex,
    currentMultiIndex: practiceMultiIndex,
    onSelectMultiIndex: setPracticeMultiIndex,
    currentTfIndex: practiceTfIndex,
    onSelectTfIndex: setPracticeTfIndex,
    currentCalcIndex: practiceCalcIndex,
    onSelectCalcIndex: setPracticeCalcIndex,
    currentEssayIndex: practiceEssayIndex,
    onSelectEssayIndex: setPracticeEssayIndex,
    currentChapterId:
      currentMode === 'homework'
        ? currentHomeworkQ?.chapterId || 1
        : currentRecitationQ?.chapterId || 1,
    currentSectionId: currentRecitationQ?.sectionId,
    currentQuestionText,
    onSelectSection: handleJumpToSection,
    onJumpToPracticeTerm: handleJumpToPracticeTerm,
    isCollapsed: rightSidebarCollapsed,
    onToggleCollapse: toggleRightSidebarCollapsed,
    chapters: chaptersMeta,
  };

  const leftSidebarPracticeProgress = useMemo(() => {
    switch (practiceTab) {
      case 'choice': {
        const answers = state.practiceChoiceAnswers || {};
        const answeredIds = Object.keys(answers).map(Number);
        const wrongIds = singleChoiceQuestions
          .filter((q) => answers[q.id] && answers[q.id] !== q.correctKey)
          .map((q) => q.id);
        const merged = Array.from(new Set([...(state.choiceMemorized || []), ...answeredIds]));
        return {
          tabLabel: '单选题',
          isChoiceTab: true,
          items: singleChoiceQuestions,
          completedIds: merged,
          wrongIds,
        };
      }
      case 'multi': {
        const answers = state.practiceMultiAnswers || {};
        const answeredIds = Object.keys(answers).map(Number);
        const wrongIds = multiChoiceQuestions
          .filter((q) => {
            const ans = answers[q.id];
            if (!ans || ans.length === 0) return false;
            return ans.slice().sort().join(',') !== q.correctKeys.slice().sort().join(',');
          })
          .map((q) => q.id);
        const merged = Array.from(new Set([...(state.multiMemorized || []), ...answeredIds]));
        return {
          tabLabel: '多选题',
          isChoiceTab: true,
          items: multiChoiceQuestions,
          completedIds: merged,
          wrongIds,
        };
      }
      case 'tf': {
        const answers = state.practiceTfAnswers || {};
        const answeredIds = Object.keys(answers).map(Number);
        const wrongIds = trueFalseQuestions
          .filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.isTrue)
          .map((q) => q.id);
        const merged = Array.from(new Set([...(state.tfMemorized || []), ...answeredIds]));
        return {
          tabLabel: '判断题',
          isChoiceTab: true,
          items: trueFalseQuestions,
          completedIds: merged,
          wrongIds,
        };
      }
      case 'terms':
        return { tabLabel: '名词解释', items: terminologyQuestions, completedIds: state.termMemorized || [] };
      case 'calc':
        return { tabLabel: '计算题', items: calculationQuestions, completedIds: state.calcMemorized || [] };
      case 'essay':
      default:
        return { tabLabel: '论述题', items: essayQuestions, completedIds: state.essayMemorized || [] };
    }
  }, [
    practiceTab,
    state.practiceChoiceAnswers,
    state.choiceMemorized,
    state.practiceMultiAnswers,
    state.multiMemorized,
    state.practiceTfAnswers,
    state.tfMemorized,
    state.termMemorized,
    state.calcMemorized,
    state.essayMemorized,
  ]);

  const showRightSidebar = !isImmersiveActive && currentMode !== 'handbook';

  return (
    <div
      data-paper={paperTheme}
      data-font={fontTheme}
      className="paper-canvas min-h-screen w-full overflow-x-hidden text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-xl focus:text-xs focus:font-bold focus:shadow-lg"
      >
        跳至主内容
      </a>

      {!isImmersiveActive && (
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenSync={() => setSyncModalOpen(true)}
          onOpenHandbook={() => handleOpenHandbook(selectedChapterId ? `ch${selectedChapterId}` : handbookAnchor)}
          onGoHome={handleGoHome}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
          onToggleMobileRightDrawer={() => setMobileRightDrawerOpen((prev) => !prev)}
          isLeftCollapsed={leftSidebarCollapsed}
          onToggleLeftCollapsed={toggleLeftSidebarCollapsed}
          isRightCollapsed={rightSidebarCollapsed}
          onToggleRightCollapsed={toggleRightSidebarCollapsed}
          paperTheme={paperTheme}
          onChangePaperTheme={handleChangePaperTheme}
          fontTheme={fontTheme}
          onChangeFontTheme={handleChangeFontTheme}
          fontSize={fontSize}
          onChangeFontSize={handleChangeFontSize}
          activeMode={currentMode}
        />
      )}

      <div className="flex-1 w-full flex items-start overflow-hidden">
        {!isImmersiveActive && (
          <LeftSidebar
            currentMode={currentMode}
            onSelectMode={setCurrentMode}
            chapters={chaptersMeta}
            selectedChapterId={selectedChapterId}
            onSelectChapter={handleSelectChapter}
            onOpenHandbookChapter={(chId) => handleOpenHandbook(`ch${chId}`)}
            onOpenHandbookSection={(secId) => handleOpenHandbook(secId)}
            activeHandbookSection={resolveHandbookTarget(handbookAnchor).sectionId}
            memorizedList={state.memorized}
            recitationQuestions={recitationQuestions}
            homeworkCompleted={state.homeworkCompleted}
            homeworkQuestions={homeworkQuestions}
            practiceProgress={leftSidebarPracticeProgress}
            className={mobileMenuOpen ? 'fixed inset-y-0 left-0 z-[45] flex shadow-2xl' : 'flex'}
            onCloseMobile={() => setMobileMenuOpen(false)}
            isCollapsed={mobileMenuOpen ? false : isMobileViewport || leftSidebarCollapsed}
            onToggleCollapse={() => {
              if (isMobileViewport) setMobileMenuOpen((prev) => !prev);
              else toggleLeftSidebarCollapsed();
            }}
            activeQuickFilter={
              currentMode === 'homework'
                ? homeworkFilter === 'uncompleted' ? 'pending' : homeworkFilter === 'completed' ? 'done' : null
                : currentMode === 'practice'
                ? practiceFilter === 'unmemorized' ? 'pending' : practiceFilter === 'memorized' ? 'done' : null
                : currentMode === 'recitation'
                ? activeFilter === 'unmemorized' ? 'pending' : activeFilter === 'memorized' ? 'done' : null
                : null
            }
            onQuickFilter={(target) => {
              if (currentMode === 'homework') {
                const next = target === 'pending' ? 'uncompleted' : 'completed';
                setHomeworkFilter((prev) => (prev === next ? 'all' : next));
                setHomeworkIndex(0);
              } else if (currentMode === 'practice') {
                const next = target === 'pending' ? 'unmemorized' : 'memorized';
                setPracticeFilter((prev) => (prev === next ? 'all' : next));
              } else {
                setCurrentMode('recitation');
                const next = target === 'pending' ? 'unmemorized' : 'memorized';
                setActiveFilter((prev) => (prev === next ? 'all' : next));
                setRecitationIndex(0);
              }
            }}
          />
        )}

        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-slate-900/40 z-[42] md:hidden backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <main
          id="main-content"
          data-paper={paperTheme}
          data-font={fontTheme}
          style={
            {
              '--reader-font-size': `${fontSize}px`,
              '--reader-font-scale': String(fontSize / 16),
            } as React.CSSProperties
          }
          className={`bg-transparent flex-1 w-full min-w-0 overflow-hidden flex flex-col ${
            isImmersiveActive
              ? 'h-screen'
              : currentMode === 'handbook'
              ? 'h-[calc(100dvh-3.5rem)]'
              : 'min-h-[calc(100dvh-3.5rem)] sm:h-[calc(100vh-3.5rem)]'
          }`}
        >
          {currentMode === 'recitation' && (
            <RecitationCanvas
              questions={filteredRecitationQuestions}
              currentIndex={safeRecitationIndex}
              onPrev={() => setRecitationIndex(Math.max(0, safeRecitationIndex - 1))}
              onNext={() =>
                setRecitationIndex(
                  Math.min(Math.max(0, filteredRecitationQuestions.length - 1), safeRecitationIndex + 1)
                )
              }
              onJumpToIndex={setRecitationIndex}
              memorizedList={state.memorized}
              starredList={state.starred}
              onToggleMemorized={toggleMemorized}
              onToggleStar={toggleStarred}
              activeFilter={activeFilter}
              onSelectFilter={handleSelectRecitationFilter}
              totalCount={recitationTotalCount}
              memorizedCount={recitationMemorizedCount}
              starredCount={recitationStarredCount}
              chapters={chaptersMeta}
              selectedChapterId={selectedChapterId}
              onSelectChapter={handleSelectChapter}
              onOpenHandbook={handleOpenHandbook}
            />
          )}

          {currentMode === 'homework' && (
            <HomeworkCanvas
              questions={filteredHomeworkQuestions}
              currentIndex={safeHomeworkIndex}
              onPrev={() => setHomeworkIndex(Math.max(0, safeHomeworkIndex - 1))}
              onNext={() =>
                setHomeworkIndex(
                  Math.min(Math.max(0, filteredHomeworkQuestions.length - 1), safeHomeworkIndex + 1)
                )
              }
              onJumpToIndex={setHomeworkIndex}
              completedList={state.homeworkCompleted}
              onToggleCompleted={toggleHomeworkCompleted}
              starredList={state.starred}
              onToggleStar={toggleStarred}
              activeFilter={homeworkFilter}
              onSelectFilter={handleSelectHomeworkFilter}
              totalCount={homeworkTotalCount}
              completedCount={homeworkCompletedCount}
              starredCount={homeworkStarredCount}
              chapters={chaptersMeta}
              selectedChapterId={selectedChapterId}
              onSelectChapter={handleSelectChapter}
              onOpenHandbook={handleOpenHandbook}
            />
          )}

          {currentMode === 'practice' && (
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                  加载中…
                </div>
              }
            >
              <PracticeCanvas
                terms={terminologyQuestions}
                currentTermIndex={practiceTermIndex}
                onJumpToTermIndex={setPracticeTermIndex}
                singleChoices={singleChoiceQuestions}
                currentChoiceIndex={practiceChoiceIndex}
                onJumpToChoiceIndex={setPracticeChoiceIndex}
                multiChoices={multiChoiceQuestions}
                currentMultiIndex={practiceMultiIndex}
                onJumpToMultiIndex={setPracticeMultiIndex}
                trueFalse={trueFalseQuestions}
                currentTfIndex={practiceTfIndex}
                onJumpToTfIndex={setPracticeTfIndex}
                calculations={calculationQuestions}
                currentCalcIndex={practiceCalcIndex}
                onJumpToCalcIndex={setPracticeCalcIndex}
                essays={essayQuestions}
                currentEssayIndex={practiceEssayIndex}
                onJumpToEssayIndex={setPracticeEssayIndex}
                termMemorized={state.termMemorized}
                onToggleTermMemorized={toggleTermMemorized}
                termStarred={state.termStarred || []}
                onToggleTermStarred={toggleTermStarred}
                choiceMemorized={state.choiceMemorized || []}
                onToggleChoiceMemorized={toggleChoiceMemorized}
                choiceStarred={state.choiceStarred || []}
                onToggleChoiceStarred={toggleChoiceStarred}
                multiMemorized={state.multiMemorized || []}
                onToggleMultiMemorized={toggleMultiMemorized}
                multiStarred={state.multiStarred || []}
                onToggleMultiStarred={toggleMultiStarred}
                tfMemorized={state.tfMemorized || []}
                onToggleTfMemorized={toggleTfMemorized}
                tfStarred={state.tfStarred || []}
                onToggleTfStarred={toggleTfStarred}
                calcMemorized={state.calcMemorized || []}
                onToggleCalcMemorized={toggleCalcMemorized}
                calcStarred={state.calcStarred || []}
                onToggleCalcStarred={toggleCalcStarred}
                essayMemorized={state.essayMemorized || []}
                onToggleEssayMemorized={toggleEssayMemorized}
                essayStarred={state.essayStarred || []}
                onToggleEssayStarred={toggleEssayStarred}
                choiceAnswers={state.practiceChoiceAnswers || {}}
                choiceWrongCounts={state.practiceChoiceWrongCounts || {}}
                onSetChoiceAnswer={setChoiceAnswer}
                onClearChoiceAnswer={clearChoiceAnswer}
                onClearAllChoiceAnswers={clearAllChoiceAnswers}
                multiAnswers={state.practiceMultiAnswers || {}}
                multiWrongCounts={state.practiceMultiWrongCounts || {}}
                onSetMultiAnswer={setMultiAnswer}
                onClearMultiAnswer={clearMultiAnswer}
                onClearAllMultiAnswers={clearAllMultiAnswers}
                tfAnswers={state.practiceTfAnswers || {}}
                tfWrongCounts={state.practiceTfWrongCounts || {}}
                onSetTfAnswer={setTfAnswer}
                onClearTfAnswer={clearTfAnswer}
                onClearAllTfAnswers={clearAllTfAnswers}
                practiceAttempted={state.practiceAttempted}
                onMarkAttempted={markPracticeAttempted}
                isImmersive={immersiveMode}
                onToggleImmersive={toggleImmersive}
                activePracticeTab={practiceTab}
                onPracticeTabChange={setPracticeTab}
                statusFilter={practiceFilter}
                onStatusFilterChange={setPracticeFilter}
                searchQuery={searchQuery}
                selectedChapterId={selectedChapterId}
                onSelectChapter={setSelectedChapterId}
                onOpenHandbook={handleOpenHandbook}
              />
            </Suspense>
          )}

          {currentMode === 'mock-exam' && (
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                  加载中…
                </div>
              }
            >
              <MockExamCanvas onFinishExam={addExamRecord} />
            </Suspense>
          )}

          {currentMode === 'handbook' && (
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                  加载全本讲义中…
                </div>
              }
            >
              <HandbookCanvas
                anchor={handbookAnchor}
                onAnchorChange={setHandbookAnchor}
                paperTheme={paperTheme}
                fontTheme={fontTheme}
                fontSize={fontSize}
                isImmersive={immersiveMode}
                onToggleImmersive={toggleImmersive}
              />
            </Suspense>
          )}
        </main>

        {showRightSidebar && (
          <RightSidebar {...rightSidebarProps} className="hidden lg:flex" />
        )}

        {mobileRightDrawerOpen && currentMode !== 'handbook' && (
          <div className="fixed inset-0 z-[45] lg:hidden flex justify-end">
            <div
              className="fixed inset-0 z-[42] bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setMobileRightDrawerOpen(false)}
              aria-hidden="true"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="题号矩阵与大纲"
              className="relative z-[45] h-full max-w-full bg-white dark:bg-slate-900 shadow-2xl overscroll-contain flex"
            >
              <RightSidebar
                {...rightSidebarProps}
                isCollapsed={false}
                onToggleCollapse={() => setMobileRightDrawerOpen(false)}
                className="flex h-full"
              />
            </div>
          </div>
        )}
      </div>

      <Suspense
        fallback={
          syncModalOpen ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm text-sm text-white">
              加载中…
            </div>
          ) : null
        }
      >
        <SyncModal
          isOpen={syncModalOpen}
          onClose={() => setSyncModalOpen(false)}
          state={state}
          onImportState={importState}
        />
      </Suspense>
    </div>
  );
}

export default App;
