import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { SoundEffectKey } from '../../types/game';
import { MiniGridMirror } from './MiniGridMirror';
import { AdjudicatorPanel } from './AdjudicatorPanel';
import { TeamManagerPanel } from './TeamManagerPanel';
import { SoundboardDeck } from './SoundboardDeck';
import { PackEditorModal } from '../editor/PackEditorModal';
import { ExternalLink, FileJson } from 'lucide-react';

const HOTKEY_MAP: Record<string, SoundEffectKey> = {
  '1': 'intro_theme',
  '2': 'category_reveal',
  '3': 'tile_select',
  '4': 'daily_double',
  '5': 'timer_tick',
  '6': 'correct',
  '7': 'wrong',
  '8': 'final_think',
};

export const HostView: React.FC = () => {
  const {
    pack,
    currentRound,
    activeClue,
    setRound,
    triggerSfx,
    toggleTimer,
    tickTimer,
  } = useGameStore();

  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // 1-Second Master Countdown Ticker driven by Host Console
  useEffect(() => {
    if (!activeClue?.timerRunning) return;
    const interval = window.setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [activeClue?.timerRunning, tickTimer]);

  // Global Hotkeys (1-8 for SFX, Spacebar for Timer start/pause)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (HOTKEY_MAP[e.key]) {
        e.preventDefault();
        triggerSfx(HOTKEY_MAP[e.key]);
      } else if (e.code === 'Space' && activeClue) {
        e.preventDefault();
        toggleTimer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeClue, triggerSfx, toggleTimer]);

  const openProjectorWindow = () => {
    window.open(
      `${window.location.origin}${window.location.pathname}#/stage`,
      'TuringJeopardyStage',
      'width=1280,height=720'
    );
  };

  return (
    /*
     * Strict h-screen non-scrolling layout — 2-column studio switcher.
     * Left col-7: Mini board mirror (top) + Active Clue/Answer (bottom, always visible).
     * Right col-5: 2-line team adjudication cards (scrollable) + SFX deck (pinned).
     * Top strip: compact 44px utility bar.
     */
    <div
      className="w-screen h-screen overflow-hidden flex flex-col"
      style={{
        background: 'var(--color-host-canvas)',
        fontFamily: 'var(--font-display)',
        color: '#F1F5F9',
      }}
    >
      {/* ── Top Utility Strip (44px, single compact bar) ── */}
      <header
        className="shrink-0 flex items-center justify-between px-4 gap-3"
        style={{
          height: '44px',
          background: 'var(--color-host-panel)',
          borderBottom: '1px solid var(--color-host-hairline)',
        }}
      >
        {/* Left: Pack name + round segmented tabs */}
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="text-xs font-bold uppercase tracking-wider truncate max-w-[200px]"
            style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}
            title={pack.title}
          >
            {pack.title}
          </span>

          {/* Round Selector — segmented tab strip */}
          <div
            className="flex items-center rounded p-0.5 gap-0.5"
            style={{
              background: 'var(--color-host-canvas)',
              border: '1px solid var(--color-host-hairline)',
            }}
          >
            {(['round1', 'round2', 'final'] as const).map((r) => {
              const labels: Record<string, string> = {
                round1: 'Round 1',
                round2: 'Round 2',
                final: 'Final',
              };
              if (r === 'round2' && (!pack.round2 || pack.round2.length === 0)) return null;
              const active = currentRound === r;
              return (
                <button
                  key={r}
                  onClick={() => setRound(r)}
                  className="px-2.5 py-0.5 rounded text-xs font-bold transition-colors"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    background: active
                      ? r === 'final'
                        ? 'var(--color-daily-double)'
                        : '#3730A3'
                      : 'transparent',
                    color: active ? (r === 'final' ? '#000' : '#fff') : '#64748B',
                  }}
                >
                  {labels[r]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Load/Edit Pack + Launch Stage */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsEditorOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold transition-colors"
            style={{
              background: 'var(--color-neutral-btn)',
              color: '#CBD5E1',
              border: '1px solid var(--color-host-hairline)',
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = 'var(--color-neutral-btn-hover)')
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = 'var(--color-neutral-btn)')
            }
          >
            <FileJson className="w-3.5 h-3.5" style={{ color: 'var(--color-daily-double)' }} />
            Load / Edit Pack
          </button>

          <button
            onClick={openProjectorWindow}
            className="flex items-center gap-1.5 px-3 py-1 rounded text-xs font-black uppercase tracking-wider transition-colors"
            style={{ background: '#3730A3', color: '#fff', border: '1px solid #4338CA' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#4338CA')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#3730A3')}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Launch Stage
          </button>
        </div>
      </header>

      {/* ── Main 2-Column Dashboard (fills all remaining height) ── */}
      <main
        className="flex-1 grid min-h-0 gap-3 p-3"
        style={{ gridTemplateColumns: '7fr 5fr' }}
      >
        {/* ── LEFT COLUMN (col-7): Board Mirror + Active Clue Monitor ── */}
        <div className="flex flex-col gap-3 min-h-0 overflow-hidden">
          {/* Top Half: Mini Board Matrix (compact, no grow) */}
          <div className="shrink-0">
            <MiniGridMirror />
          </div>

          {/* Bottom Half: Active Clue + Secret Answer — ALWAYS VISIBLE */}
          <div className="flex-1 min-h-0 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
            <AdjudicatorPanel />
          </div>
        </div>

        {/* ── RIGHT COLUMN (col-5): Team Cards + SFX Deck ── */}
        <div className="flex flex-col gap-3 min-h-0 overflow-hidden">
          {/* Team Adjudication Cards (scrollable when many teams) */}
          <div className="flex-1 min-h-0 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
            <TeamManagerPanel />
          </div>

          {/* Compact SFX Deck pinned to bottom */}
          <div className="shrink-0">
            <SoundboardDeck />
          </div>
        </div>
      </main>

      {/* Visual Pack Editor & JSON Loader Modal */}
      {isEditorOpen && <PackEditorModal onClose={() => setIsEditorOpen(false)} />}
    </div>
  );
};
