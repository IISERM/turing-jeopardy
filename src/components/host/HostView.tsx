import React, { useEffect, useState } from 'react';
import { registerAudioRole, useGameStore } from '../../store/useGameStore';
import { useBuzzer } from '../../hooks/useBuzzer';
import { useHostBuzzerSync } from '../../hooks/useHostBuzzerSync';
import { SoundEffectKey } from '../../types/game';
import { MiniGridMirror } from './MiniGridMirror';
import { AdjudicatorPanel } from './AdjudicatorPanel';
import { TeamManagerPanel } from './TeamManagerPanel';
import { SoundboardDeck } from './SoundboardDeck';
import { HostHeader } from './HostHeader';
import { HistoryTrackerPanel } from './history/HistoryTrackerPanel';
import { PackEditorModal } from '../editor/PackEditorModal';

const HOTKEY_MAP: Record<string, SoundEffectKey> = {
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
    teams,
    currentRound,
    activeClue,
    finalPhase,
    finalTimerSeconds = 40,
    finalTimerRunning,
    setRound,
    updateTeam,
    triggerSfx,
    triggerBuzzAudio,
    stopAllSfx,
    toggleTimer,
    tickTimer,
  } = useGameStore();

  const buzzer = useBuzzer(undefined, () => {
    if (useGameStore.getState().currentRound !== 'final') {
      triggerBuzzAudio();
    }
  });
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Claim global single-machine audio playback while Host Console is mounted
  useEffect(() => registerAudioRole('host'), []);

  useHostBuzzerSync({
    buzzer,
    teams,
    currentRound,
    finalPhase,
    finalTimerSeconds,
    activeClue,
    updateTeam,
  });

  const isFinalThink = currentRound === 'final' && finalPhase === 'CLUE_THINK';
  const isTimerRunning = !!activeClue?.timerRunning || (isFinalThink && !!finalTimerRunning);

  // 1-Second Master Countdown Ticker driven by Host Console (wall-clock guarded in tickTimer)
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      tickTimer();
    }, 250);
    return () => clearInterval(interval);
  }, [isTimerRunning, tickTimer]);

  // Global Hotkeys (2-8 for SFX, Spacebar for Timer start/pause, Esc for emergency silence)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        stopAllSfx();
        return;
      }

      const el = e.target as HTMLElement | null;
      if (!el) return;
      const tag = el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) return;

      if (HOTKEY_MAP[e.key]) {
        e.preventDefault();
        triggerSfx(HOTKEY_MAP[e.key]);
      } else if (e.code === 'Space' && (activeClue?.phase === 'CLUE_OPEN' || isFinalThink)) {
        e.preventDefault();
        toggleTimer();
      } else if (e.key.toLowerCase() === 'b' && currentRound !== 'final') {
        e.preventDefault();
        buzzer.openBuzzer();
      } else if (e.key.toLowerCase() === 'r' && currentRound !== 'final') {
        e.preventDefault();
        buzzer.resetBuzzer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentRound, activeClue?.phase, isFinalThink, triggerSfx, stopAllSfx, toggleTimer, buzzer.openBuzzer, buzzer.resetBuzzer]);

  const openProjectorWindow = () => {
    window.open(
      `${window.location.origin}${window.location.pathname}#/stage`,
      'TuringJeopardyStage',
      'width=1280,height=720'
    );
  };

  const isClueActive = !!activeClue || currentRound === 'final';
  const buzzedBoardTeamId = buzzer.resolveBoardTeamId(buzzer.buzzedTeam, teams);

  return (
    <div
      data-theme="host"
      className="theme-host flex flex-col h-screen w-full bg-host-canvas overflow-hidden text-white font-sans"
    >
      {/* ── Top Utility Bar ── */}
      <HostHeader
        pack={pack}
        currentRound={currentRound}
        setRound={setRound}
        onOpenEditor={() => setIsEditorOpen(true)}
        onLaunchStage={openProjectorWindow}
      />

      {/* ── Fluid Master Split Grid ── */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_clamp(500px,38vw,680px)] gap-4 p-4 min-h-0 overflow-hidden">
        {/* ── LEFT COLUMN: Board Mirror + Adjudicator + Game Timeline ── */}
        <section className="flex flex-col gap-4 min-h-0 min-w-0 overflow-hidden">
          {currentRound !== 'final' && (
            <div
              className={`min-h-0 flex flex-col ${
                isClueActive ? 'shrink-0' : 'flex-1'
              }`}
            >
              <MiniGridMirror />
            </div>
          )}

          <div
            className={`min-h-0 flex flex-col ${
              isClueActive ? 'flex-1 overflow-y-auto' : 'shrink-0'
            }`}
            style={{ scrollbarWidth: 'thin' }}
          >
            <AdjudicatorPanel buzzer={buzzer} buzzedBoardTeamId={buzzedBoardTeamId} />
          </div>

          <div className="shrink-0 min-h-0">
            <HistoryTrackerPanel />
          </div>
        </section>

        {/* ── RIGHT COLUMN: Teams Sidebar (flex-1) + SFX Deck (pinned) ── */}
        <aside className="flex flex-col gap-4 min-h-0 min-w-0 overflow-hidden">
          <div className="flex-1 min-h-0 flex flex-col">
            <TeamManagerPanel connectedTeams={buzzer.connectedTeams} />
          </div>

          <div className="shrink-0">
            <SoundboardDeck />
          </div>
        </aside>
      </main>

      {isEditorOpen && <PackEditorModal onClose={() => setIsEditorOpen(false)} />}
    </div>
  );
};
