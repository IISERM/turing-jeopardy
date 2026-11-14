import React from 'react';
import { GameHistoryEvent } from '../../../types/game';
import {
  Check,
  X,
  Sparkles,
  Eye,
  SkipForward,
  Crown,
  RefreshCw,
  HelpCircle,
  Layers,
  Sliders,
} from 'lucide-react';

interface MetroTimelineItemProps {
  event: GameHistoryEvent;
  isFirst: boolean;
  isLast: boolean;
}

const formatTime = (ts: number): string => {
  const d = new Date(ts);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

export const MetroTimelineItem: React.FC<MetroTimelineItemProps> = ({
  event,
  isFirst,
  isLast,
}) => {
  const getStationConfig = () => {
    switch (event.type) {
      case 'POINTS_AWARDED':
        return {
          icon: Check,
          nodeColor: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
          badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          trackColor: 'bg-emerald-500/30',
        };
      case 'POINTS_DEDUCTED':
        return {
          icon: X,
          nodeColor: 'text-rose-400 border-rose-500/40 bg-rose-500/10',
          badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
          trackColor: 'bg-rose-500/30',
        };
      case 'CLUE_SELECTED':
        return {
          icon: HelpCircle,
          nodeColor: 'text-indigo-300 border-indigo-500/40 bg-indigo-500/10',
          badgeColor: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
          trackColor: 'bg-indigo-500/30',
        };
      case 'WAGER_PLACED':
        return {
          icon: Sparkles,
          nodeColor: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
          badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          trackColor: 'bg-amber-500/30',
        };
      case 'CLUE_PASSED':
        return {
          icon: SkipForward,
          nodeColor: 'text-amber-400/80 border-amber-500/30 bg-amber-500/10',
          badgeColor: 'bg-amber-500/10 text-amber-400/80 border-amber-500/20',
          trackColor: 'bg-white/10',
        };
      case 'ANSWER_REVEALED':
        return {
          icon: Eye,
          nodeColor: 'text-sky-300 border-sky-500/30 bg-sky-500/10',
          badgeColor: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
          trackColor: 'bg-sky-500/20',
        };
      case 'BOARD_CONTROL':
        return {
          icon: Crown,
          nodeColor: 'text-purple-300 border-purple-500/40 bg-purple-500/10',
          badgeColor: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
          trackColor: 'bg-purple-500/30',
        };
      case 'SCORE_ADJUSTED':
        return {
          icon: Sliders,
          nodeColor: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10',
          badgeColor: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
          trackColor: 'bg-cyan-500/30',
        };
      case 'ROUND_CHANGED':
        return {
          icon: Layers,
          nodeColor: 'text-amber-300 border-amber-500/40 bg-amber-500/10',
          badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
          trackColor: 'bg-white/15',
        };
      case 'GAME_RESET':
      default:
        return {
          icon: RefreshCw,
          nodeColor: 'text-slate-300 border-slate-500/40 bg-slate-500/10',
          badgeColor: 'bg-slate-500/10 text-slate-300 border-slate-500/20',
          trackColor: 'bg-white/10',
        };
    }
  };

  const config = getStationConfig();
  const IconComponent = config.icon;

  return (
    <div className="relative flex items-center gap-2.5 px-3 py-1.5 group hover:bg-white/[0.03] transition-colors duration-150">
      {/* Metro Track Line */}
      <div
        className="absolute left-[22px] w-[2px] pointer-events-none transition-colors"
        style={{
          top: isFirst ? '50%' : '0',
          bottom: isLast ? '50%' : '0',
          background: 'var(--color-host-hairline)',
        }}
      />

      {/* Metro Station Node */}
      <div className="relative z-10 shrink-0">
        <div
          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all duration-200 ${config.nodeColor}`}
        >
          <IconComponent className="w-2.5 h-2.5" />
        </div>
        {isFirst && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-75" />
        )}
      </div>

      {/* Timestamp */}
      <span
        className="text-[10px] tabular-nums shrink-0"
        style={{ fontFamily: 'var(--font-mono)', color: 'rgba(255, 255, 255, 0.4)' }}
      >
        {formatTime(event.timestamp)}
      </span>

      {/* Badge */}
      {event.badge && (
        <span
          className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 tracking-wide ${config.badgeColor}`}
          style={{ fontFamily: 'var(--font-clue)' }}
        >
          {event.badge}
        </span>
      )}

      {/* Description & Team indicator */}
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        {event.teamColor && (
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: event.teamColor }}
          />
        )}
        <span
          className="text-xs truncate"
          style={{
            fontFamily: 'var(--font-clue)',
            color: 'rgba(255, 255, 255, 0.85)',
          }}
          title={event.description}
        >
          {event.description}
        </span>
      </div>
    </div>
  );
};
