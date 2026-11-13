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
    <div className="px-5 py-2.5 bg-[#070912] border-b border-[#1E2640] flex items-center gap-2 overflow-x-auto">
      {categories.map((cat, idx) => {
        const isActive = activeTab === idx;
        const hasDD = cat.clues.some((c) => c.isDailyDouble);
        return (
          <button
            key={cat.id}
            onClick={() => onSelectTab(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition shrink-0 flex items-center gap-2 ${
              isActive
                ? 'bg-[#14248A] text-white border-2 border-[#FFD026] shadow-sm'
                : 'bg-[#0D1333] text-slate-300 hover:text-white border border-[#25389C]/40'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span>
              {idx + 1}. {cat.title}
            </span>
            {hasDD && (
              <span
                className="px-1 py-0.5 rounded text-[9px] font-black bg-amber-400 text-slate-950"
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
        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition shrink-0 flex items-center gap-1.5 ${
          activeTab === 'final'
            ? 'bg-[#14248A] text-white border-2 border-[#FFD026] shadow-sm'
            : 'bg-[#0D1333] text-amber-300 hover:text-amber-200 border border-amber-500/30'
        }`}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        <Trophy className="w-3.5 h-3.5 text-[#FFD026]" />
        <span>Final Jeopardy</span>
      </button>
    </div>
  );
};
