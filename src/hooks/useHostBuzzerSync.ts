import { useEffect, useRef } from 'react';
import type { ActiveClueState, Team } from '../types/game';
import type { UseBuzzerResult } from './useBuzzer';

interface UseHostBuzzerSyncOptions {
  buzzer: UseBuzzerResult;
  teams: Team[];
  activeClue: ActiveClueState | null;
  triggerBuzzAudio: () => void;
}

/** Coordinates HostView buzzer lifecycle: team sync, audio ducking, auto-arm/reset, and reopen-on-wrong. */
export function useHostBuzzerSync({
  buzzer,
  teams,
  activeClue,
  triggerBuzzAudio,
}: UseHostBuzzerSyncOptions): void {
  const prevBuzzedTeamRef = useRef<string | null>(null);
  const autoArmedKeyRef = useRef<string | null>(null);
  const hadActiveClueRef = useRef(false);
  const prevDeductedCountRef = useRef(0);

  const prevTeamCountRef = useRef<number | null>(null);

  useEffect(() => {
    if (!buzzer.isConnected) {
      prevTeamCountRef.current = null;
      return;
    }
    const payload = teams.map((t) => ({ id: t.id, name: t.name, color: t.color, score: t.score }));
    if (prevTeamCountRef.current === null || prevTeamCountRef.current !== teams.length) {
      prevTeamCountRef.current = teams.length;
      buzzer.syncTeams(payload);
      return;
    }
    const timer = window.setTimeout(() => {
      buzzer.syncTeams(payload);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [buzzer.isConnected, teams, buzzer.syncTeams]);

  useEffect(() => {
    if (prevBuzzedTeamRef.current === null && buzzer.buzzedTeam !== null) {
      triggerBuzzAudio();
    }
    prevBuzzedTeamRef.current = buzzer.buzzedTeam;
  }, [buzzer.buzzedTeam, triggerBuzzAudio]);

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

  useEffect(() => {
    if (!activeClue) {
      prevDeductedCountRef.current = 0;
      return;
    }
    const count = activeClue.deductedTeamIds.length;
    if (count > prevDeductedCountRef.current && activeClue.phase === 'CLUE_OPEN' && buzzer.isConnected) {
      const excluded = buzzer.getExcludedBuzzerNames(activeClue.deductedTeamIds, teams);
      buzzer.reopenBuzzer(excluded);
    }
    prevDeductedCountRef.current = count;
  }, [
    activeClue?.clue.id,
    activeClue?.phase,
    activeClue?.deductedTeamIds.length,
    teams,
    buzzer.isConnected,
    buzzer.getExcludedBuzzerNames,
    buzzer.reopenBuzzer,
  ]);
}
