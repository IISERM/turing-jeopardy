import { useEffect, useRef } from 'react';
import type { ActiveClueState, GameState, RoundType, Team } from '../types/game';
import type { UseBuzzerResult } from './useBuzzer';

interface UseHostBuzzerSyncOptions {
  buzzer: UseBuzzerResult;
  teams: Team[];
  currentRound: RoundType;
  finalPhase: GameState['finalPhase'];
  finalTimerSeconds: number;
  activeClue: ActiveClueState | null;
  triggerBuzzAudio: () => void;
  updateTeam: (id: string, updates: Partial<Team>) => void;
}

/** Coordinates HostView buzzer lifecycle: team sync, Final Jeopardy input mode, audio ducking, auto-arm/reset, and reopen-on-wrong. */
export function useHostBuzzerSync({
  buzzer,
  teams,
  currentRound,
  finalPhase,
  finalTimerSeconds,
  activeClue,
  triggerBuzzAudio,
  updateTeam,
}: UseHostBuzzerSyncOptions): void {
  const prevBuzzedTeamRef = useRef<string | null>(null);
  const autoArmedKeyRef = useRef<string | null>(null);
  const hadActiveClueRef = useRef(false);
  const prevDeductedCountRef = useRef(0);
  const lastModeKeyRef = useRef<string | null>(null);
  const lastSyncedWagerAtRef = useRef<Map<string, number>>(new Map());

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

  // Sync BUZZER vs FINAL_WAGER vs FINAL_INPUT mode with Final Jeopardy phase & timer
  useEffect(() => {
    if (!buzzer.isConnected) {
      lastModeKeyRef.current = null;
      return;
    }
    const isFinal = currentRound === 'final';
    const nextMode = !isFinal
      ? 'BUZZER'
      : finalPhase === 'WAGER'
        ? 'FINAL_WAGER'
        : 'FINAL_INPUT';
    const shouldOpen =
      (nextMode === 'FINAL_WAGER' && finalPhase === 'WAGER') ||
      (nextMode === 'FINAL_INPUT' && finalPhase === 'CLUE_THINK' && finalTimerSeconds > 0);
    const modeKey = `${nextMode}:${shouldOpen}`;
    if (lastModeKeyRef.current === modeKey) return;
    lastModeKeyRef.current = modeKey;
    buzzer.setMode(nextMode, shouldOpen);
  }, [buzzer.isConnected, buzzer.setMode, currentRound, finalPhase, finalTimerSeconds > 0]);

  // Sync incoming Final Jeopardy wagers into board Team.finalWager only when newer (preserves host manual overrides)
  useEffect(() => {
    if (currentRound !== 'final') return;
    if (buzzer.finalWagers.length === 0) {
      lastSyncedWagerAtRef.current.clear();
      return;
    }
    for (const entry of buzzer.finalWagers) {
      const teamId = buzzer.resolveBoardTeamId(entry.teamName, teams);
      if (!teamId) continue;
      const lastAt = lastSyncedWagerAtRef.current.get(teamId) ?? 0;
      if (entry.submittedAt <= lastAt) continue;
      lastSyncedWagerAtRef.current.set(teamId, entry.submittedAt);
      const team = teams.find((t) => t.id === teamId);
      if (team && team.finalWager !== entry.wager) {
        updateTeam(teamId, { finalWager: entry.wager });
      }
    }
  }, [currentRound, buzzer.finalWagers, buzzer.resolveBoardTeamId, teams, updateTeam]);

  // Sync incoming Final Jeopardy answers into board Team.finalAnswer so /stage & /host stay aligned
  useEffect(() => {
    if (currentRound !== 'final') return;
    const latestByTeamId = new Map<string, string>();
    for (const entry of buzzer.finalAnswers) {
      const teamId = buzzer.resolveBoardTeamId(entry.teamName, teams);
      if (teamId) {
        latestByTeamId.set(teamId, entry.answer);
      }
    }
    for (const team of teams) {
      const incoming = latestByTeamId.get(team.id);
      if (incoming !== undefined && team.finalAnswer !== incoming) {
        updateTeam(team.id, { finalAnswer: incoming });
      }
    }
  }, [currentRound, buzzer.finalAnswers, buzzer.resolveBoardTeamId, teams, updateTeam]);

  useEffect(() => {
    if (currentRound === 'final') return;
    if (prevBuzzedTeamRef.current === null && buzzer.buzzedTeam !== null) {
      triggerBuzzAudio();
    }
    prevBuzzedTeamRef.current = buzzer.buzzedTeam;
  }, [currentRound, buzzer.buzzedTeam, triggerBuzzAudio]);

  useEffect(() => {
    if (currentRound === 'final') return;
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
    currentRound,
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
