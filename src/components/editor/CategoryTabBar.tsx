import React from 'react';
import { Category } from '../../types/game';
import { Trophy } from 'lucide-react';

interface Props {
  categories: Category[];
  activeTab: number | 'final';
  onSelectTab: (tab: number | 'final') => void;
}

export const CategoryTabBar: React.FC<Props> = ({ categories, activeTab, onSelectTab }) => {
  return (
    <div
      className="px-5 py-3 flex items-center gap-2 overflow-x-auto"
      style={{ background: 'var(--host-surface-1)' }}
    >
      {categories.map((cat, idx) => {
        const isActive = activeTab === idx;
        const hasDD = cat.clues.some((c) => c.isDailyDouble);
        return (
          <button
            key={cat.id}
            onClick={() => onSelectTab(idx)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors shrink-0 flex items-center gap-2 ${
              isActive
                ? 'bg-turing-hotpink text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            style={isActive ? undefined : { background: 'var(--host-surface-2)' }}
          >
            <span>
              {idx + 1}. {cat.title}
            </span>
            {hasDD && (
              <span
                className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-400 text-slate-950"
                title="Contains Daily Double"
              >
                DD
              </span>
            )}
          </button>
        );
      })}

      <button
        onClick={() => onSelectTab('final')}
        className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors shrink-0 flex items-center gap-1.5 ${
          activeTab === 'final'
            ? 'bg-turing-hotpink text-white'
            : 'text-amber-300 hover:text-amber-200 hover:bg-white/10'
        }`}
        style={activeTab === 'final' ? undefined : { background: 'var(--host-surface-2)' }}
      >
        <Trophy className={`w-3.5 h-3.5 ${activeTab === 'final' ? 'text-white' : 'text-daily-double'}`} />
        <span>Final Jeopardy</span>
      </button>
    </div>
  );
};
