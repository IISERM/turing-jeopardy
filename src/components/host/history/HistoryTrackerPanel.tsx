import React, { useState, useMemo } from 'react';
import { useGameStore } from '../../../store/useGameStore';
import { MetroTimelineItem } from './MetroTimelineItem';
import { GameHistoryEvent } from '../../../types/game';
import { Trash2, ChevronDown, ChevronUp, Activity } from 'lucide-react';

type FilterCategory = 'ALL' | 'SCORES' | 'CARDS' | 'STATE';

export const HistoryTrackerPanel: React.FC = () => {
  const { history = [], clearHistory } = useGameStore();
  const [filter, setFilter] = useState<FilterCategory>('ALL');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const filteredHistory = useMemo(() => {
    if (filter === 'ALL') return history;
    if (filter === 'SCORES') {
      return history.filter((e) =>
        ['POINTS_AWARDED', 'POINTS_DEDUCTED', 'SCORE_ADJUSTED'].includes(e.type)
      );
    }
    if (filter === 'CARDS') {
      return history.filter((e) =>
        ['CLUE_SELECTED', 'WAGER_PLACED', 'ANSWER_REVEALED', 'CLUE_PASSED'].includes(e.type)
      );
    }
    if (filter === 'STATE') {
      return history.filter((e) =>
        ['ROUND_CHANGED', 'BOARD_CONTROL', 'GAME_RESET'].includes(e.type)
      );
    }
    return history;
  }, [history, filter]);

  return (
    <div
      className="flex flex-col rounded-lg overflow-hidden transition-all duration-200"
      style={{
        background: 'var(--color-host-panel)',
        border: '1px solid var(--color-host-hairline)',
        height: isCollapsed ? '38px' : '100%',
        minHeight: isCollapsed ? '38px' : '140px',
      }}
    >
      {/* ── Compact Header Bar (36px) ── */}
      <div
        className="flex items-center justify-between px-3 shrink-0 select-none"
        style={{
          height: '36px',
          borderBottom: isCollapsed ? 'none' : '1px solid var(--color-host-hairline)',
        }}
      >
        {/* Left: Station Indicator & Title */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'rgba(255, 255, 255, 0.9)',
              }}
            >
              Game Timeline
            </span>
          </div>

          <span
            className="text-[10px] tabular-nums px-1.5 py-0.2 rounded-full border"
            style={{
              fontFamily: 'var(--font-mono)',
              background: 'rgba(255, 255, 255, 0.05)',
              borderColor: 'var(--color-host-hairline)',
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            {history.length}
          </span>
        </div>

        {/* Center / Right: Filter Tabs (hidden when collapsed) */}
        {!isCollapsed && (
          <div
            className="flex items-center rounded p-0.5 gap-0.5"
            style={{
              background: 'var(--color-host-canvas)',
              border: '1px solid var(--color-host-hairline)',
            }}
          >
            {(['ALL', 'SCORES', 'CARDS', 'STATE'] as const).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className="px-2 py-0.5 rounded text-[10px] font-semibold transition-colors duration-150"
                  style={{
                    fontFamily: 'var(--font-display)',
                    background: active ? '#3730A3' : 'transparent',
                    color: active ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        )}

        {/* Right Tools: Clear & Collapse */}
        <div className="flex items-center gap-1">
          {!isCollapsed && history.length > 0 && (
            <button
              onClick={clearHistory}
              title="Clear timeline history"
              className="p-1 rounded text-white/40 hover:text-rose-400 hover:bg-white/5 transition-colors duration-150"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Expand Timeline' : 'Collapse Timeline'}
            className="p-1 rounded text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors duration-150"
          >
            {isCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* ── Scrollable Metro Rail Track Container ── */}
      {!isCollapsed && (
        <div
          className="flex-1 min-h-0 overflow-y-auto py-1 divide-y divide-white/[0.02]"
          style={{ scrollbarWidth: 'thin' }}
        >
          {filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[90px] text-center px-4 py-2 gap-1.5">
              <Activity className="w-4 h-4 text-white/20" />
              <p
                className="text-xs"
                style={{
                  fontFamily: 'var(--font-clue)',
                  color: 'rgba(255, 255, 255, 0.4)',
                }}
              >
                {history.length === 0
                  ? 'No timeline events recorded yet. Picks and scores will appear live.'
                  : 'No events match the selected filter.'}
              </p>
            </div>
          ) : (
            filteredHistory.map((item: GameHistoryEvent, idx: number) => (
              <MetroTimelineItem
                key={item.id}
                event={item}
                isFirst={idx === 0}
                isLast={idx === filteredHistory.length - 1}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};
