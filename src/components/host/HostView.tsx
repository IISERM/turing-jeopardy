import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { useBuzzer } from '../../hooks/useBuzzer';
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
    triggerBuzzAudio,
    toggleTimer,
    tickTimer,
  } = useGameStore();

  const buzzer = useBuzzer();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const prevBuzzedTeamRef = useRef<string | null>(null);
  const autoArmedKeyRef = useRef<string | null>(null);
  const hadActiveClueRef = useRef(false);

  // Audio Sync: pause/duck background music and play buzz SFX on first lock-in
  useEffect(() => {
    if (prevBuzzedTeamRef.current === null && buzzer.buzzedTeam !== null) {
      triggerBuzzAudio();
    }
    prevBuzzedTeamRef.current = buzzer.buzzedTeam;
  }, [buzzer.buzzedTeam, triggerBuzzAudio]);

  // Automatic Buzzer State: arm on CLUE_OPEN, reset when returning to board
  useEffect(() => {
    if (activeClue) {
      hadActiveClueRef.current = true;
      if (activeClue.phase === 'CLUE_OPEN' && buzzer.isConnected) {
        const clueKey = `${activeClue.clue.id}:${activeClue.phase}`;
        if (autoArmedKeyRef.current !== clueKey) {
          autoArmedKeyRef.current = clueKey;
          buzzer.openBuzzer();
        }
      }
    } else if (hadActiveClueRef.current) {
      hadActiveClueRef.current = false;
      autoArmedKeyRef.current = null;
      buzzer.resetBuzzer();
    }
  }, [
    activeClue?.clue.id,
    activeClue?.phase,
    buzzer.isConnected,
    buzzer.openBuzzer,
    buzzer.resetBuzzer,
  ]);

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
      const el = e.target as HTMLElement | null;
      if (!el) return;
      const tag = el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) return;

      if (HOTKEY_MAP[e.key]) {
        e.preventDefault();
        triggerSfx(HOTKEY_MAP[e.key]);
      } else if (e.code === 'Space' && activeClue) {
        e.preventDefault();
        toggleTimer();
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        buzzer.openBuzzer();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        buzzer.resetBuzzer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeClue, triggerSfx, toggleTimer, buzzer.openBuzzer, buzzer.resetBuzzer]);

  const openProjectorWindow = () => {
    window.open(
      `${window.location.origin}${window.location.pathname}#/stage`,
      'TuringJeopardyStage',
      'width=1280,height=720'
    );
  };

  const isClueActive = !!activeClue || currentRound === 'final';

  return (
    <div className="flex flex-col h-screen w-full bg-host-canvas overflow-hidden text-white font-display">
      {/* ── Top Utility Bar ── */}
      <HostHeader
        pack={pack}
        currentRound={currentRound}
        setRound={setRound}
        onOpenEditor={() => setIsEditorOpen(true)}
        onLaunchStage={openProjectorWindow}
      />

      {/* ── Fluid Master Split View ── */}
      <main className="flex-1 flex min-h-0 overflow-hidden">
        {/* ── LEFT COLUMN: Board (liquid flex-1 when idle) + Adjudicator + History ── */}
        <div className="flex-1 flex flex-col p-4 lg:p-6 gap-4 min-h-0 overflow-hidden">
          {/* Live Board Mirror wrapper: liquid flex-1 when idle, shrinks when clue active */}
          <div
            className={`min-h-0 flex flex-col transition-all duration-200 ${
              isClueActive ? 'shrink-0' : 'flex-1'
            }`}
          >
            <MiniGridMirror />
          </div>

          {/* Active Clue Adjudication Panel */}
          <div
            className={`min-h-0 transition-all duration-200 ${
              isClueActive ? 'flex-1 overflow-y-auto' : 'shrink-0'
            }`}
            style={{ scrollbarWidth: 'thin' }}
          >
            <AdjudicatorPanel buzzer={buzzer} />
          </div>

          {/* Metro-Line Live History Tracker */}
          <div className="shrink-0">
            <HistoryTrackerPanel />
          </div>
        </div>

        {/* ── RIGHT COLUMN: Teams Sidebar (flex-1) + SFX Deck (pinned) ── */}
        <aside className="flex flex-col w-[380px] lg:w-[400px] shrink-0 border-l border-white/5 p-4 lg:p-6 gap-4 min-h-0 overflow-hidden">
          {/* Teams & Score Override (stretches to fill empty space) */}
          <div className="flex-1 min-h-0 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
            <TeamManagerPanel />
          </div>

          {/* SFX Soundboard pinned cleanly to floor */}
          <div className="shrink-0">
            <SoundboardDeck />
          </div>
        </aside>
      </main>

      {/* Visual Pack Editor & JSON Loader Modal */}
      {isEditorOpen && <PackEditorModal onClose={() => setIsEditorOpen(false)} />}
    </div>
  );
};
