import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { SoundEffectKey } from '../../types/game';
import { MiniGridMirror } from './MiniGridMirror';
import { AdjudicatorPanel } from './AdjudicatorPanel';
import { TeamManagerPanel } from './TeamManagerPanel';
import { SoundboardDeck } from './SoundboardDeck';
import { HostHeader } from './HostHeader';
import { HistoryTrackerPanel } from './history/HistoryTrackerPanel';
import { PackEditorModal } from '../editor/PackEditorModal';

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
     * Left col-7: Mini board mirror (top) + Adjudicator (middle) + Metro-line History (bottom).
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
      {/* ── Top Utility Strip ── */}
      <HostHeader
        pack={pack}
        currentRound={currentRound}
        setRound={setRound}
        onOpenEditor={() => setIsEditorOpen(true)}
        onLaunchStage={openProjectorWindow}
      />

      {/* ── Main 2-Column Dashboard (fills all remaining height) ── */}
      <main
        className="flex-1 grid min-h-0 gap-3 p-3"
        style={{ gridTemplateColumns: '3fr 2fr' }}
      >
        {/* ── LEFT COLUMN: Board Mirror (auto) + Adjudicator (flex) + Metro Timeline (bottom) ── */}
        <div className="flex flex-col min-h-0 gap-3 h-full overflow-hidden">
          {/* Top: Mini Board Matrix */}
          <div className="shrink-0">
            <MiniGridMirror />
          </div>

          {/* Middle: Active Clue + Secret Answer — scrollable */}
          <div className="flex-1 min-h-0 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
            <AdjudicatorPanel />
          </div>

          {/* Bottom: Metro-Line Style Live History Tracker Panel */}
          <div className="shrink-0">
            <HistoryTrackerPanel />
          </div>
        </div>

        {/* ── RIGHT COLUMN: Team Cards + SFX Deck ── */}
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
