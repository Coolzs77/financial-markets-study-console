import React from 'react';
import { PanelRightClose, Check, Star, Clock } from 'lucide-react';
import {
  RecitationQuestion,
  HomeworkQuestion,
  ExamRecord,
  PracticeTab,
} from '../data/types';

export interface RightSidebarProps {
  currentMode: 'recitation' | 'homework' | 'practice' | 'mock-exam';
  recitationQuestions: RecitationQuestion[];
  currentRecitationId?: number;
  onSelectRecitationIndex: (idx: number) => void;
  memorizedList: number[];
  starredList: number[];
  homeworkQuestions: HomeworkQuestion[];
  currentHomeworkId?: number;
  onSelectHomeworkIndex: (idx: number) => void;
  homeworkCompleted: number[];
  practiceTab: PracticeTab;
  practiceItems: { id: number; label: string; chapterId?: number }[];
  practiceMemorized: number[];
  practiceWrongIds: number[];
  practiceCurrentIndex: number;
  onSelectPracticeIndex: (idx: number) => void;
  examHistory: ExamRecord[];
  onClose?: () => void;
  className?: string;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  currentMode,
  recitationQuestions,
  currentRecitationId,
  onSelectRecitationIndex,
  memorizedList,
  starredList,
  homeworkQuestions,
  currentHomeworkId,
  onSelectHomeworkIndex,
  homeworkCompleted,
  practiceTab,
  practiceItems,
  practiceMemorized,
  practiceWrongIds,
  practiceCurrentIndex,
  onSelectPracticeIndex,
  examHistory,
  onClose,
  className = '',
}) => {
  const tabNameMap: Record<PracticeTab, string> = {
    terms: '名词解释',
    choice: '单选题',
    multi: '多选题',
    tf: '判断题',
    calc: '计算题',
    essay: '论述题',
  };

  return (
    <aside className={`w-72 shrink-0 flex flex-col border-l border-stone-200/75 dark:border-stone-700/70 paper-chrome-surface h-full ${className}`}>
      <div className="px-4 h-12 border-b border-stone-200/70 dark:border-stone-700/60 flex items-center justify-between shrink-0">
        <span className="text-xs font-bold tracking-wide text-slate-700 dark:text-slate-200">
          {currentMode === 'recitation'
            ? `速记目录 (${memorizedList.length}/${recitationQuestions.length})`
            : currentMode === 'homework'
            ? `精选作业 (${homeworkCompleted.length}/${homeworkQuestions.length})`
            : currentMode === 'practice'
            ? `${tabNameMap[practiceTab]} (${practiceMemorized.length}/${practiceItems.length})`
            : `模考历史 (${examHistory.length})`}
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="收起右侧目录"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {currentMode === 'recitation' &&
          recitationQuestions.map((q, idx) => {
            const active = q.id === currentRecitationId;
            const done = memorizedList.includes(q.id);
            const star = starredList.includes(q.id);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectRecitationIndex(idx)}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/12 text-sky-800 dark:text-sky-200 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <span className="w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center rounded-full border border-stone-300 dark:border-stone-600 text-[10px] tabular-nums">
                  {done ? <Check className="w-2.5 h-2.5 text-emerald-600" /> : idx + 1}
                </span>
                <span className="flex-1 line-clamp-2 leading-snug">{q.title}</span>
                {star && <Star className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" fill="currentColor" />}
              </button>
            );
          })}

        {currentMode === 'homework' &&
          homeworkQuestions.map((hw, idx) => {
            const active = hw.id === currentHomeworkId;
            const done = homeworkCompleted.includes(hw.id);
            return (
              <button
                key={hw.id}
                type="button"
                onClick={() => onSelectHomeworkIndex(idx)}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <span className="w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center rounded-full border border-stone-300 dark:border-stone-600 text-[10px] tabular-nums">
                  {done ? <Check className="w-2.5 h-2.5 text-emerald-600" /> : idx + 1}
                </span>
                <span className="flex-1 line-clamp-2 leading-snug">{hw.question}</span>
              </button>
            );
          })}

        {currentMode === 'practice' && (
          <div className="grid grid-cols-5 gap-1.5">
            {practiceItems.map((it, idx) => {
              const active = idx === practiceCurrentIndex;
              const done = practiceMemorized.includes(it.id);
              const wrong = practiceWrongIds.includes(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => onSelectPracticeIndex(idx)}
                  title={it.label}
                  className={`h-8 rounded-lg text-xs font-medium tabular-nums border cursor-pointer transition-colors ${
                    active
                      ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-200'
                      : done
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : wrong
                      ? 'border-rose-300 dark:border-rose-700 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-stone-200 dark:border-stone-700 text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        )}

        {currentMode === 'mock-exam' && (
          examHistory.length === 0 ? (
            <div className="text-xs text-slate-400 text-center py-8">
              暂无模考记录，交卷自评并点击「保存本次成绩」后会显示在这里。
            </div>
          ) : (
            examHistory.map((rec) => (
              <div
                key={rec.id}
                className="p-2.5 rounded-xl border border-stone-200/80 dark:border-stone-700/70 bg-white/60 dark:bg-slate-900/40 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {rec.score} / {rec.totalPoints} 分
                  </span>
                  <span className="text-[11px] text-slate-400 inline-flex items-center gap-0.5 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {Math.round(rec.durationSeconds / 60)}m
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  名解 {rec.termScore} · 单选 {rec.choiceScore} · 多选 {rec.multiScore} · 判断 {rec.tfScore} · 计算 {rec.calcScore} · 论述 {rec.essayScore}
                </div>
                <div className="text-[10px] text-stone-400">
                  {new Date(rec.date).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))
          )
        )}
      </div>
    </aside>
  );
};
