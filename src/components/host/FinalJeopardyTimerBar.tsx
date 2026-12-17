import React from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface FinalJeopardyTimerBarProps {
  categoryTitle: string;
  isCluePhase: boolean;
  timerSeconds: number;
  timerMax: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}

export const FinalJeopardyTimerBar: React.FC<FinalJeopardyTimerBarProps> = ({
  categoryTitle,
  isCluePhase,
  timerSeconds,
  timerMax,
  timerRunning,
  onToggleTimer,
  onResetTimer,
}) => {
  const canReset = isCluePhase && (timerRunning || timerSeconds < timerMax);

  const primaryLabel = !isCluePhase
    ? `Timer (${timerMax}s)`
    : timerRunning
    ? `${timerSeconds}s`
    : timerSeconds === timerMax
    ? `Start ${timerMax}s`
    : timerSeconds > 0
    ? `Resume (${timerSeconds}s)`
    : `Restart ${timerMax}s`;

  const primaryClass = !isCluePhase
    ? 'bg-neutral-btn text-white/35 cursor-not-allowed'
    : timerRunning
    ? 'bg-amber-500/20 text-daily-double hover:bg-amber-500/30'
    : timerSeconds === timerMax || timerSeconds === 0
    ? 'bg-turing-hotpink hover:bg-turing-hotpink-hover text-white'
    : 'bg-neutral-btn hover:bg-neutral-btn-hover text-white';

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
      style={{
        background: 'var(--host-surface-2)',
        borderRadius: 'var(--radius-card-inner)',
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="text-[10px] uppercase font-bold tracking-wider shrink-0"
          style={{ color: 'rgba(255, 255, 255, 0.4)' }}
        >
          Category
        </span>
        <span className="text-xs font-extrabold text-white truncate">
          {categoryTitle}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTimer}
          disabled={!isCluePhase}
          aria-label={timerRunning ? 'Pause Final Jeopardy timer' : 'Start Final Jeopardy timer'}
          title={isCluePhase ? 'Start / Pause Timer (Space)' : 'Switch to 4. Clue to control timer'}
          className={`px-3.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors tabular-nums ${primaryClass}`}
        >
          {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          {primaryLabel}
        </button>

        <button
          type="button"
          onClick={onResetTimer}
          disabled={!canReset}
          aria-label={`Reset Final Jeopardy timer to ${timerMax} seconds`}
          className="px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-30 bg-neutral-btn hover:bg-neutral-btn-hover text-white/75"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>
    </div>
  );
};
