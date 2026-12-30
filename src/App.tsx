import React, { useState, useMemo, useEffect } from 'react';
import {
  chapters,
  recitationQuestions,
  homeworkQuestions,
  terminologyQuestions,
  singleChoiceQuestions,
  multiChoiceQuestions,
  trueFalseQuestions,
  calculationQuestions,
  essayQuestions,
} from './data';
import { PracticeTab, StudyMode } from './data/types';
import {
  PaperThemeId,
  FontThemeId,
  FONT_SIZE_DEFAULT,
  FONT_SIZE_MIN,
  FONT_SIZE_MAX,
} from './data/appearance';
import { useStudyState } from './hooks/useStudyState';
import { syncService } from './services/syncService';
import { Header } from './components/Header';
import { LeftSidebar, LeftSidebarPracticeProgress } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { RecitationCanvas } from './components/RecitationCanvas';
import { HomeworkCanvas } from './components/HomeworkCanvas';
import { PracticeCanvas } from './components/PracticeCanvas';
import { MockExamCanvas } from './components/MockExamCanvas';
import { HandbookCanvas } from './components/HandbookCanvas';
import { SyncModal } from './components/SyncModal';

const NAV_STATE_KEY = 'fm_nav_state';
const LEFT_COLLAPSED_KEY = 'fm_left_sidebar_collapsed';
const RIGHT_COLLAPSED_KEY = 'fm_right_sidebar_collapsed';
const IMMERSIVE_KEY = 'fm_immersive_mode';
const PAPER_KEY = 'fm_paper_theme';
const FONT_KEY = 'fm_font_theme';
const FONT_SIZE_KEY = 'fm_font_size';

function safeGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSet(key: string, val: string) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, val);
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

  const initialNav = useMemo(() => {
    try {
      const raw = safeGet(NAV_STATE_KEY);
      if (raw) return JSON.parse(raw) as Partial<{ mode: StudyMode; practiceTab: PracticeTab; handbookAnchor: string }>;
    } catch {}
    return {};
  }, []);

  const [currentMode, setCurrentMode] = useState<StudyMode>(initialNav.mode || 'recitation');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>(initialNav.practiceTab || 'terms');
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [recitationFilter, setRecitationFilter] = useState<'all' | 'memorized' | 'unmemorized' | 'starred'>('all');
  const [homeworkFilter, setHomeworkFilter] = useState<'all' | 'completed' | 'uncompleted' | 'starred'>('all');
  const [recitationIdx, setRecitationIdx] = useState(0);
  const [homeworkIdx, setHomeworkIdx] = useState(0);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [handbookAnchor, setHandbookAnchor] = useState(initialNav.handbookAnchor || 'intro');

  const [leftCollapsed, setLeftCollapsed] = useState<boolean>(() => safeGet(LEFT_COLLAPSED_KEY) === 'true');
  const [rightCollapsed, setRightCollapsed] = useState<boolean>(() => safeGet(RIGHT_COLLAPSED_KEY) === 'true');
  const [mobileLeftOpen, setMobileLeftOpen] = useState(false);
  const [mobileRightOpen, setMobileRightOpen] = useState(false);
  const [isImmersive, setIsImmersive] = useState<boolean>(() => safeGet(IMMERSIVE_KEY) === 'true');
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  const [paperTheme, setPaperTheme] = useState<PaperThemeId>(() => (safeGet(PAPER_KEY) as PaperThemeId) || 'ivory');
  const [fontTheme, setFontTheme] = useState<FontThemeId>(() => (safeGet(FONT_KEY) as FontThemeId) || 'system');
  const [fontSize, setFontSize] = useState<number>(() => {
    const n = Number(safeGet(FONT_SIZE_KEY));
    return Number.isFinite(n) && n >= FONT_SIZE_MIN && n <= FONT_SIZE_MAX ? n : FONT_SIZE_DEFAULT;
  });

  useEffect(() => {
    safeSet(NAV_STATE_KEY, JSON.stringify({ mode: currentMode, practiceTab, handbookAnchor }));
  }, [currentMode, practiceTab, handbookAnchor]);

  useEffect(() => {
    syncService.checkUrlParamsOnStartup((incoming) => {
      importState(incoming);
    });
  }, [importState]);

  // Keyboard shortcut: F for immersive mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable) return;
      if (e.key === 'f' || e.key === 'F') {
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setIsImmersive((prev) => {
            const next = !prev;
            safeSet(IMMERSIVE_KEY, String(next));
            return next;
          });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleOpenHandbook = (anchor?: string) => {
    if (anchor) setHandbookAnchor(anchor);
    setCurrentMode('handbook');
    setMobileLeftOpen(false);
  };

  const handleGoHome = () => {
    setCurrentMode('recitation');
    setIsImmersive(false);
    safeSet(IMMERSIVE_KEY, 'false');
    setMobileLeftOpen(false);
  };

  // Filtered recitation list
  const filteredRecitation = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recitationQuestions.filter((item) => {
      if (selectedChapterId !== null && item.chapterId !== selectedChapterId) return false;
      if (recitationFilter === 'memorized' && !state.memorized.includes(item.id)) return false;
      if (recitationFilter === 'unmemorized' && state.memorized.includes(item.id)) return false;
      if (recitationFilter === 'starred' && !state.starred.includes(item.id)) return false;
      if (q) {
        const hay = `${item.title} ${item.content} ${(item.keywords || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedChapterId, recitationFilter, searchQuery, state.memorized, state.starred]);

  const filteredHomework = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return homeworkQuestions.filter((item) => {
      if (selectedChapterId !== null && item.chapterId !== selectedChapterId) return false;
      if (homeworkFilter === 'completed' && !state.homeworkCompleted.includes(item.id)) return false;
      if (homeworkFilter === 'uncompleted' && state.homeworkCompleted.includes(item.id)) return false;
      if (homeworkFilter === 'starred' && !state.starred.includes(item.id)) return false;
      if (q) {
        const hay = `${item.question} ${item.answer}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedChapterId, homeworkFilter, searchQuery, state.homeworkCompleted, state.starred]);

  // Practice progress for LeftSidebar
  const practiceProgress: LeftSidebarPracticeProgress | undefined = useMemo(() => {
    if (currentMode !== 'practice') return undefined;
    if (practiceTab === 'terms') {
      return {
        tabLabel: '名词解释',
        items: terminologyQuestions.map((t) => ({ id: t.id, chapterId: t.chapterId })),
        completedIds: state.termMemorized || [],
      };
    }
    if (practiceTab === 'choice') {
      const wrongIds = Object.entries(state.practiceChoiceWrongCounts || {})
        .filter(([, cnt]) => cnt > 0)
        .map(([id]) => Number(id));
      return {
        tabLabel: '单选题',
        isChoiceTab: true,
        items: singleChoiceQuestions.map((q) => ({ id: q.id, chapterId: q.chapterId })),
        completedIds: state.choiceMemorized || [],
        wrongIds,
      };
    }
    if (practiceTab === 'multi') {
      const wrongIds = Object.entries(state.practiceMultiWrongCounts || {})
        .filter(([, cnt]) => cnt > 0)
        .map(([id]) => Number(id));
      return {
        tabLabel: '多选题',
        isChoiceTab: true,
        items: multiChoiceQuestions.map((q) => ({ id: q.id, chapterId: q.chapterId })),
        completedIds: state.multiMemorized || [],
        wrongIds,
      };
    }
    if (practiceTab === 'tf') {
      const wrongIds = Object.entries(state.practiceTfWrongCounts || {})
        .filter(([, cnt]) => cnt > 0)
        .map(([id]) => Number(id));
      return {
        tabLabel: '判断题',
        isChoiceTab: true,
        items: trueFalseQuestions.map((q) => ({ id: q.id, chapterId: q.chapterId })),
        completedIds: state.tfMemorized || [],
        wrongIds,
      };
    }
    if (practiceTab === 'calc') {
      return {
        tabLabel: '计算题',
        items: calculationQuestions.map((q) => ({ id: q.id, chapterId: q.chapterId })),
        completedIds: state.calcMemorized || [],
      };
    }
    return {
      tabLabel: '论述题',
      items: essayQuestions.map((q) => ({ id: q.id, chapterRange: q.chapterRange })),
      completedIds: state.essayMemorized || [],
    };
  }, [currentMode, practiceTab, state]);

  const rightPracticeItems = useMemo(() => {
    if (practiceTab === 'terms') return terminologyQuestions.map((x) => ({ id: x.id, label: x.term, chapterId: x.chapterId }));
    if (practiceTab === 'choice') return singleChoiceQuestions.map((x) => ({ id: x.id, label: x.stem, chapterId: x.chapterId }));
    if (practiceTab === 'multi') return multiChoiceQuestions.map((x) => ({ id: x.id, label: x.stem, chapterId: x.chapterId }));
    if (practiceTab === 'tf') return trueFalseQuestions.map((x) => ({ id: x.id, label: x.stem, chapterId: x.chapterId }));
    if (practiceTab === 'calc') return calculationQuestions.map((x) => ({ id: x.id, label: x.title || x.question, chapterId: x.chapterId }));
    return essayQuestions.map((x) => ({ id: x.id, label: x.title }));
  }, [practiceTab]);

  const rightPracticeMem = useMemo(() => {
    if (practiceTab === 'terms') return state.termMemorized || [];
    if (practiceTab === 'choice') return state.choiceMemorized || [];
    if (practiceTab === 'multi') return state.multiMemorized || [];
    if (practiceTab === 'tf') return state.tfMemorized || [];
    if (practiceTab === 'calc') return state.calcMemorized || [];
    return state.essayMemorized || [];
  }, [practiceTab, state]);

  const rightPracticeWrongIds = useMemo(() => {
    const map =
      practiceTab === 'choice'
        ? state.practiceChoiceWrongCounts
        : practiceTab === 'multi'
        ? state.practiceMultiWrongCounts
        : practiceTab === 'tf'
        ? state.practiceTfWrongCounts
        : undefined;
    if (!map) return [];
    return Object.entries(map)
      .filter(([, c]) => c > 0)
      .map(([k]) => Number(k));
  }, [practiceTab, state]);

  return (
    <div
      data-paper={paperTheme}
      data-font={fontTheme}
      className="paper-canvas min-h-screen flex flex-col text-slate-900 dark:text-slate-100"
    >
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSync={() => setSyncModalOpen(true)}
        onOpenHandbook={() => handleOpenHandbook(handbookAnchor)}
        onGoHome={handleGoHome}
        onToggleMobileMenu={() => setMobileLeftOpen((v) => !v)}
        onToggleMobileRightDrawer={() => setMobileRightOpen((v) => !v)}
        isLeftCollapsed={leftCollapsed}
        onToggleLeftCollapsed={() =>
          setLeftCollapsed((v) => {
            const next = !v;
            safeSet(LEFT_COLLAPSED_KEY, String(next));
            return next;
          })
        }
        isRightCollapsed={rightCollapsed}
        onToggleRightCollapsed={() =>
          setRightCollapsed((v) => {
            const next = !v;
            safeSet(RIGHT_COLLAPSED_KEY, String(next));
            return next;
          })
        }
        paperTheme={paperTheme}
        onChangePaperTheme={(next: PaperThemeId) => {
          setPaperTheme(next);
          safeSet(PAPER_KEY, next);
        }}
        fontTheme={fontTheme}
        onChangeFontTheme={(next: FontThemeId) => {
          setFontTheme(next);
          safeSet(FONT_KEY, next);
        }}
        fontSize={fontSize}
        onChangeFontSize={(next: number) => {
          const clamped = Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, next));
          setFontSize(clamped);
          safeSet(FONT_SIZE_KEY, String(clamped));
        }}
        activeMode={currentMode}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Desktop Left Sidebar */}
        {!isImmersive && (
          <div className="hidden lg:flex h-[calc(100vh-3.5rem)] sticky top-14 shrink-0">
            <LeftSidebar
              currentMode={currentMode}
              onSelectMode={(m) => setCurrentMode(m)}
              chapters={chapters}
              selectedChapterId={selectedChapterId}
              onSelectChapter={(ch) => {
                setSelectedChapterId(ch);
                setRecitationIdx(0);
                setHomeworkIdx(0);
                setPracticeIdx(0);
              }}
              onOpenHandbookChapter={(chId) => handleOpenHandbook(`ch${chId}`)}
              onOpenHandbookSection={(secId) => handleOpenHandbook(secId)}
              activeHandbookSection={handbookAnchor.split('#')[0]}
              memorizedList={state.memorized}
              recitationQuestions={recitationQuestions}
              homeworkCompleted={state.homeworkCompleted}
              homeworkQuestions={homeworkQuestions}
              practiceProgress={practiceProgress}
              isCollapsed={leftCollapsed}
              onToggleCollapse={() =>
                setLeftCollapsed((v) => {
                  const next = !v;
                  safeSet(LEFT_COLLAPSED_KEY, String(next));
                  return next;
                })
              }
            />
          </div>
        )}

        {/* Mobile Left Drawer */}
        {mobileLeftOpen && (
          <div data-portal-modal="true" className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/40" onClick={() => setMobileLeftOpen(false)} />
            <div className="relative z-10 h-full">
              <LeftSidebar
                currentMode={currentMode}
                onSelectMode={(m) => {
                  setCurrentMode(m);
                  setMobileLeftOpen(false);
                }}
                chapters={chapters}
                selectedChapterId={selectedChapterId}
                onSelectChapter={(ch) => {
                  setSelectedChapterId(ch);
                  setRecitationIdx(0);
                  setHomeworkIdx(0);
                  setPracticeIdx(0);
                  setMobileLeftOpen(false);
                }}
                onOpenHandbookChapter={(chId) => handleOpenHandbook(`ch${chId}`)}
                onOpenHandbookSection={(secId) => handleOpenHandbook(secId)}
                activeHandbookSection={handbookAnchor.split('#')[0]}
                memorizedList={state.memorized}
                recitationQuestions={recitationQuestions}
                homeworkCompleted={state.homeworkCompleted}
                homeworkQuestions={homeworkQuestions}
                practiceProgress={practiceProgress}
                onCloseMobile={() => setMobileLeftOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Main Content Canvas */}
        <main
          id="main-content"
          style={{ '--reader-font-size': `${fontSize}px` } as React.CSSProperties}
          className={`flex-1 min-w-0 bg-transparent overflow-y-auto flex flex-col items-center ${
            currentMode === 'handbook' ? 'p-0' : 'px-2.5 sm:px-5 py-3'
          }`}
        >
          {currentMode === 'recitation' && (
            <RecitationCanvas
              questions={filteredRecitation}
              currentIndex={recitationIdx}
              onPrev={() => setRecitationIdx((i) => Math.max(0, i - 1))}
              onNext={() => setRecitationIdx((i) => Math.min(filteredRecitation.length - 1, i + 1))}
              onJumpToIndex={setRecitationIdx}
              memorizedList={state.memorized}
              starredList={state.starred}
              onToggleMemorized={toggleMemorized}
              onToggleStar={toggleStarred}
              activeFilter={recitationFilter}
              onSelectFilter={(f) => {
                setRecitationFilter(f);
                setRecitationIdx(0);
              }}
              totalCount={recitationQuestions.length}
              memorizedCount={state.memorized.length}
              starredCount={state.starred.length}
              chapters={chapters}
              selectedChapterId={selectedChapterId}
              onSelectChapter={(ch) => {
                setSelectedChapterId(ch);
                setRecitationIdx(0);
              }}
              onOpenHandbook={handleOpenHandbook}
            />
          )}

          {currentMode === 'homework' && (
            <HomeworkCanvas
              questions={filteredHomework}
              currentIndex={homeworkIdx}
              onPrev={() => setHomeworkIdx((i) => Math.max(0, i - 1))}
              onNext={() => setHomeworkIdx((i) => Math.min(filteredHomework.length - 1, i + 1))}
              onJumpToIndex={setHomeworkIdx}
              completedList={state.homeworkCompleted}
              onToggleCompleted={toggleHomeworkCompleted}
              starredList={state.starred}
              onToggleStar={toggleStarred}
              activeFilter={homeworkFilter}
              onSelectFilter={(f) => {
                setHomeworkFilter(f);
                setHomeworkIdx(0);
              }}
              totalCount={homeworkQuestions.length}
              completedCount={state.homeworkCompleted.length}
              starredCount={state.starred.length}
              chapters={chapters}
              selectedChapterId={selectedChapterId}
              onSelectChapter={(ch) => {
                setSelectedChapterId(ch);
                setHomeworkIdx(0);
              }}
              onOpenHandbook={handleOpenHandbook}
            />
          )}

          {currentMode === 'practice' && (
            <PracticeCanvas
              activeTab={practiceTab}
              onChangeTab={setPracticeTab}
              chapters={chapters}
              selectedChapterId={selectedChapterId}
              onSelectChapter={setSelectedChapterId}
              currentIndex={practiceIdx}
              onJumpToIndex={setPracticeIdx}
              onOpenHandbook={handleOpenHandbook}
              searchQuery={searchQuery}
              terms={terminologyQuestions}
              choices={singleChoiceQuestions}
              multiChoices={multiChoiceQuestions}
              trueFalse={trueFalseQuestions}
              calculations={calculationQuestions}
              essays={essayQuestions}
              termMemorized={state.termMemorized || []}
              termStarred={state.termStarred || []}
              choiceMemorized={state.choiceMemorized || []}
              choiceStarred={state.choiceStarred || []}
              multiMemorized={state.multiMemorized || []}
              multiStarred={state.multiStarred || []}
              tfMemorized={state.tfMemorized || []}
              tfStarred={state.tfStarred || []}
              calcMemorized={state.calcMemorized || []}
              calcStarred={state.calcStarred || []}
              essayMemorized={state.essayMemorized || []}
              essayStarred={state.essayStarred || []}
              choiceAnswers={state.practiceChoiceAnswers || {}}
              choiceWrongCounts={state.practiceChoiceWrongCounts || {}}
              multiAnswers={state.practiceMultiAnswers || {}}
              multiWrongCounts={state.practiceMultiWrongCounts || {}}
              tfAnswers={state.practiceTfAnswers || {}}
              tfWrongCounts={state.practiceTfWrongCounts || {}}
              onToggleTermMemorized={toggleTermMemorized}
              onToggleTermStarred={toggleTermStarred}
              onToggleChoiceMemorized={toggleChoiceMemorized}
              onToggleChoiceStarred={toggleChoiceStarred}
              onToggleMultiMemorized={toggleMultiMemorized}
              onToggleMultiStarred={toggleMultiStarred}
              onToggleTfMemorized={toggleTfMemorized}
              onToggleTfStarred={toggleTfStarred}
              onToggleCalcMemorized={toggleCalcMemorized}
              onToggleCalcStarred={toggleCalcStarred}
              onToggleEssayMemorized={toggleEssayMemorized}
              onToggleEssayStarred={toggleEssayStarred}
              onSetChoiceAnswer={setChoiceAnswer}
              onClearChoiceAnswer={clearChoiceAnswer}
              onClearAllChoiceAnswers={clearAllChoiceAnswers}
              onSetMultiAnswer={setMultiAnswer}
              onClearMultiAnswer={clearMultiAnswer}
              onClearAllMultiAnswers={clearAllMultiAnswers}
              onSetTfAnswer={setTfAnswer}
              onClearTfAnswer={clearTfAnswer}
              onClearAllTfAnswers={clearAllTfAnswers}
              onMarkAttempted={(tab, id) => markPracticeAttempted(tab, id)}
            />
          )}

          {currentMode === 'mock-exam' && (
            <MockExamCanvas onFinishExam={addExamRecord} />
          )}

          {currentMode === 'handbook' && (
            <div className="w-full h-[calc(100vh-3.5rem)]">
              <HandbookCanvas
                anchor={handbookAnchor}
                onAnchorChange={setHandbookAnchor}
                paperTheme={paperTheme}
                fontTheme={fontTheme}
                fontSize={fontSize}
                isImmersive={isImmersive}
                onToggleImmersive={() =>
                  setIsImmersive((prev) => {
                    const next = !prev;
                    safeSet(IMMERSIVE_KEY, String(next));
                    return next;
                  })
                }
              />
            </div>
          )}
        </main>

        {/* Desktop Right Sidebar (hidden in handbook / immersive) */}
        {!isImmersive && currentMode !== 'handbook' && !rightCollapsed && (
          <div className="hidden xl:flex h-[calc(100vh-3.5rem)] sticky top-14 shrink-0">
            <RightSidebar
              currentMode={currentMode}
              recitationQuestions={filteredRecitation}
              currentRecitationId={filteredRecitation[recitationIdx]?.id}
              onSelectRecitationIndex={setRecitationIdx}
              memorizedList={state.memorized}
              starredList={state.starred}
              homeworkQuestions={filteredHomework}
              currentHomeworkId={filteredHomework[homeworkIdx]?.id}
              onSelectHomeworkIndex={setHomeworkIdx}
              homeworkCompleted={state.homeworkCompleted}
              practiceTab={practiceTab}
              practiceItems={rightPracticeItems}
              practiceMemorized={rightPracticeMem}
              practiceWrongIds={rightPracticeWrongIds}
              practiceCurrentIndex={practiceIdx}
              onSelectPracticeIndex={setPracticeIdx}
              examHistory={state.examHistory}
              onClose={() => {
                setRightCollapsed(true);
                safeSet(RIGHT_COLLAPSED_KEY, 'true');
              }}
            />
          </div>
        )}

        {/* Mobile Right Drawer */}
        {mobileRightOpen && currentMode !== 'handbook' && (
          <div data-portal-modal="true" className="fixed inset-0 z-50 xl:hidden flex justify-end">
            <div className="fixed inset-0 bg-black/40" onClick={() => setMobileRightOpen(false)} />
            <div className="relative z-10 h-full">
              <RightSidebar
                currentMode={currentMode}
                recitationQuestions={filteredRecitation}
                currentRecitationId={filteredRecitation[recitationIdx]?.id}
                onSelectRecitationIndex={(i) => {
                  setRecitationIdx(i);
                  setMobileRightOpen(false);
                }}
                memorizedList={state.memorized}
                starredList={state.starred}
                homeworkQuestions={filteredHomework}
                currentHomeworkId={filteredHomework[homeworkIdx]?.id}
                onSelectHomeworkIndex={(i) => {
                  setHomeworkIdx(i);
                  setMobileRightOpen(false);
                }}
                homeworkCompleted={state.homeworkCompleted}
                practiceTab={practiceTab}
                practiceItems={rightPracticeItems}
                practiceMemorized={rightPracticeMem}
                practiceWrongIds={rightPracticeWrongIds}
                practiceCurrentIndex={practiceIdx}
                onSelectPracticeIndex={(i) => {
                  setPracticeIdx(i);
                  setMobileRightOpen(false);
                }}
                examHistory={state.examHistory}
                onClose={() => setMobileRightOpen(false)}
              />
            </div>
          </div>
        )}
      </div>

      <SyncModal
        isOpen={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        state={state}
        onImportState={importState}
      />
    </div>
  );
}

export default App;
