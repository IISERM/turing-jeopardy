import React from 'react';
import { Category } from '../../types/game';

interface Props {
  categories: Category[];
  activeTab: number;
  onSelectTab: (tab: number) => void;
}

export const CategoryTabBar: React.FC<Props> = ({ categories, activeTab, onSelectTab }) => {
  return (
    <div
      className="px-6 py-3.5 flex items-center gap-3 overflow-x-auto border-b border-white/10 shrink-0"
      style={{ background: 'var(--host-bg)' }}
    >
      {categories.map((cat, idx) => {
        const isActive = activeTab === idx;
        const hasDD = cat.clues.some((c) => c.isDailyDouble);
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectTab(idx)}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors shrink-0 flex items-center gap-2 ${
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
    </div>
  );
};
