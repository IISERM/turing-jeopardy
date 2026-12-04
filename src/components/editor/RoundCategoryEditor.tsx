import React from 'react';
import { Category, Clue } from '../../types/game';
import { ClueEditorCard } from './ClueEditorCard';

interface Props {
  category: Category;
  onUpdateTitle: (title: string) => void;
  onUpdateClue: <K extends keyof Clue>(clueIdx: number, field: K, value: Clue[K]) => void;
}

export const RoundCategoryEditor: React.FC<Props> = ({
  category,
  onUpdateTitle,
  onUpdateClue,
}) => {
  return (
    <div className="space-y-6">
      <div
        className="flex flex-wrap items-center gap-4"
        style={{
          background: 'var(--host-surface-1)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--host-card-padding)',
        }}
      >
        <span className="text-xs font-extrabold uppercase tracking-wider text-white shrink-0">
          Category Title
        </span>
        <input
          type="text"
          value={category.title}
          onChange={(e) => onUpdateTitle(e.target.value)}
          className="flex-1 min-w-[200px] rounded-full px-4 py-2.5 text-sm font-extrabold text-white uppercase tracking-wide outline-none focus:ring-2 focus:ring-turing-hotpink/60"
          style={{ background: 'var(--host-surface-2)' }}
        />
      </div>

      <div className="space-y-5">
        {category.clues.map((clue, cIdx) => (
          <ClueEditorCard
            key={clue.id}
            clue={clue}
            clueIdx={cIdx}
            onUpdate={(field, val) => onUpdateClue(cIdx, field, val)}
          />
        ))}
      </div>
    </div>
  );
};
