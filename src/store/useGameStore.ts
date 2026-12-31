import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AudioCommand,
  GameState,
  QuestionPack,
  RoundType,
  SoundEffectKey,
  SyncMessage,
  Team,
  GameHistoryEvent,
  GameHistoryEventType,
} from '../types/game';
import { SAMPLE_PACK } from '../data/samplePack';
import { soundManager } from '../utils/SoundManager';
import { getRoundBadge, getRoundCategories, getRoundHistoryLabel } from '../utils/rounds';
import { MAX_TEAMS, TEAM_COLORS } from '../utils/teams';

const CHANNEL_NAME = 'turing_jeopardy_sync';
const channel = typeof window !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

const CLUE_TIMER_SECONDS = 10;
const FINAL_TIMER_SECONDS = 40;
// Sync with FinalJeopardyPreClue's AnimatePresence mode="wait" exit (320ms) so the SFX hits as Category enters.
const FINAL_CATEGORY_REVEAL_DELAY_MS = 320;

let pendingCategoryRevealTimer: ReturnType<typeof setTimeout> | null = null;
let lastTimerTickAt = 0;
const clearPendingCategoryReveal = () => {
  if (pendingCategoryRevealTimer !== null) {
    clearTimeout(pendingCategoryRevealTimer);
    pendingCategoryRevealTimer = null;
  }
};

// Single-machine global audio routing: HostView owns playback when open; StageView falls back if standalone.
let audioRole: 'host' | 'stage' = 'host';
let remoteHostActive = false;

const executeLocalAudio = (cmd: AudioCommand) => {
  switch (cmd.kind) {
    case 'play':
      soundManager.play(cmd.key, cmd.stopAll, cmd.startOffsetSec ?? 0);
      break;
    case 'pause':
      soundManager.pause(cmd.key);
      break;
    case 'resume':
      soundManager.resume(cmd.key, cmd.startOffsetSec);
      break;
    case 'stop':
      soundManager.stop(cmd.key);
      break;
    case 'pauseBg':
      soundManager.pauseBackgroundMusic();
      break;
    case 'stopAll':
      soundManager.stopAll();
      break;
  }
};

/**
 * Registers the current window's audio ownership role and returns a cleanup callback.
 * Ensures audio plays once globally on the machine regardless of which panel triggers an action.
 */
export function registerAudioRole(role: 'host' | 'stage'): () => void {
  audioRole = role;
  if (role === 'host') {
    remoteHostActive = false;
    channel?.postMessage({ type: 'AUDIO_HOST_PRESENCE', active: true } satisfies SyncMessage);
    const onUnload = () => {
      channel?.postMessage({ type: 'AUDIO_HOST_PRESENCE', active: false } satisfies SyncMessage);
    };
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      channel?.postMessage({ type: 'AUDIO_HOST_PRESENCE', active: false } satisfies SyncMessage);
    };
  }

  remoteHostActive = false;
  channel?.postMessage({ type: 'AUDIO_HOST_PING' } satisfies SyncMessage);
  return () => {};
}

const DEFAULT_TEAMS: Team[] = [
  { id: 't1', name: 'Team Enigma', color: '#06b6d4', score: 0 },
  { id: 't2', name: 'Team Bletchley', color: '#f59e0b', score: 0 },
  { id: 't3', name: 'Team Halting', color: '#10b981', score: 0 },
  { id: 't4', name: 'Team Lambda', color: '#ec4899', score: 0 },
];

export interface GameActions {
  loadPack: (pack: QuestionPack) => void;
  setRound: (round: RoundType) => void;
  revealNextCategory: () => void;
  revealAllCategories: () => void;
  selectClue: (categoryId: string, clueId: string) => void;
  setDailyDoubleWager: (wager: number) => void;
  revealClueAnswer: () => void;
  closeActiveClue: (markPassed?: boolean) => void;
  adjudicateClue: (teamId: string, isCorrect: boolean) => void;
  startTimer: (seconds?: number) => void;
  toggleTimer: () => void;
  tickTimer: () => void;
  addTeam: (name: string, color: string) => void;
  removeTeam: (id: string) => void;
  updateTeam: (id: string, updates: Partial<Team>) => void;
  importBuzzerTeams: (connectedTeams: Array<{ teamName: string }>) => void;
  adjustScore: (teamId: string, delta: number) => void;
  setBoardControl: (teamId: string | null) => void;
  setFinalPhase: (phase: GameState['finalPhase']) => void;
  startFinalTimer: (seconds?: number) => void;
  resetFinalTimer: (seconds?: number) => void;
  triggerSfx: (key: SoundEffectKey, stopAll?: boolean) => void;
  triggerBuzzAudio: () => void;
  stopAllSfx: () => void;
  setAudioConfig: (volume: number, isMuted: boolean) => void;
  resetGame: () => void;
  applyExternalSync: (partial: Partial<GameState>) => void;
  addHistoryEvent: (event: Omit<GameHistoryEvent, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  setQrJoinUrl: (url: string | null) => void;
}

const initialState: GameState = {
  pack: SAMPLE_PACK,
  currentRound: 'round1',
  revealedCategoryCount: 5,
  answeredClueIds: {},
  teams: DEFAULT_TEAMS,
  boardControlTeamId: 't1',
  activeClue: null,
  finalPhase: null,
  finalTimerSeconds: FINAL_TIMER_SECONDS,
  finalTimerMax: FINAL_TIMER_SECONDS,
  finalTimerRunning: false,
  masterVolume: 0.85,
  isMuted: false,
  history: [],
  qrJoinUrl: null,
};

const createHistoryEvent = (
  type: GameHistoryEventType,
  title: string,
  description: string,
  extra?: Partial<GameHistoryEvent>
): GameHistoryEvent => ({
  id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  timestamp: Date.now(),
  type,
  title,
  description,
  ...extra,
});

const appendHistory = (
  list: GameHistoryEvent[] | undefined,
  event: GameHistoryEvent
): GameHistoryEvent[] => [event, ...(list || [])].slice(0, 100);

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => {
      const broadcastState = (partial: Partial<GameState>) => {
        set(partial);
        channel?.postMessage({ type: 'STATE_UPDATE', payload: partial } satisfies SyncMessage);
      };

      const dispatchAudio = (cmd: AudioCommand) => {
        if (audioRole === 'stage' && remoteHostActive) {
          channel?.postMessage({ type: 'AUDIO_CMD', payload: cmd } satisfies SyncMessage);
          if (cmd.kind === 'stopAll') soundManager.stopAll();
          if (cmd.kind === 'pauseBg') soundManager.pauseBackgroundMusic();
          return;
        }

        executeLocalAudio(cmd);

        // Keep Stage DOM <audio> clue playback in sync on stopAll / pauseBg.
        if (audioRole === 'host') {
          if (cmd.kind === 'stopAll' || (cmd.kind === 'play' && cmd.stopAll)) {
            channel?.postMessage({ type: 'STOP_ALL_SFX' } satisfies SyncMessage);
          } else if (cmd.kind === 'pauseBg') {
            channel?.postMessage({ type: 'PAUSE_BG_AUDIO' } satisfies SyncMessage);
          }
        }
      };

      const playSfx = (key: SoundEffectKey, stopAll = false, startOffsetSec = 0) =>
        dispatchAudio({ kind: 'play', key, stopAll, startOffsetSec });

      return {
        ...initialState,

        loadPack: (pack) => {
          const { history } = get();
          clearPendingCategoryReveal();
          dispatchAudio({ kind: 'stopAll' });
          const evt = createHistoryEvent('GAME_RESET', 'Question Pack Loaded', `Loaded pack: ${pack.title}`);
          broadcastState({
            pack,
            currentRound: 'round1',
            revealedCategoryCount: 0,
            answeredClueIds: {},
            activeClue: null,
            finalPhase: null,
            finalTimerSeconds: FINAL_TIMER_SECONDS,
            finalTimerMax: FINAL_TIMER_SECONDS,
            finalTimerRunning: false,
            history: appendHistory(history, evt),
          });
        },

        setRound: (round) => {
          const { history, currentRound } = get();
          const label = getRoundHistoryLabel(round);
          clearPendingCategoryReveal();
          dispatchAudio({ kind: 'stop', key: 'timer_tick' });
          dispatchAudio({ kind: 'stop', key: 'final_think' });
          if (round === 'final' && currentRound !== 'final') {
            playSfx('final_transition');
          }
          const evt = createHistoryEvent('ROUND_CHANGED', 'Round Transition', `Switched to ${label}`, {
            badge: getRoundBadge(round),
          });
          broadcastState({
            currentRound: round,
            revealedCategoryCount: round === 'final' ? 1 : 0,
            activeClue: null,
            finalPhase: round === 'final' ? 'TITLE' : null,
            finalTimerSeconds: FINAL_TIMER_SECONDS,
            finalTimerMax: FINAL_TIMER_SECONDS,
            finalTimerRunning: false,
            history: appendHistory(history, evt),
          });
        },

        revealNextCategory: () => {
          const { currentRound, pack, revealedCategoryCount } = get();
          const max = getRoundCategories(pack, currentRound).length;
          if (revealedCategoryCount < max) {
            playSfx('category_reveal');
            broadcastState({ revealedCategoryCount: revealedCategoryCount + 1 });
          }
        },

        revealAllCategories: () => {
          const { currentRound, pack, revealedCategoryCount } = get();
          const max = getRoundCategories(pack, currentRound).length;
          if (revealedCategoryCount < max) {
            playSfx('category_reveal');
            broadcastState({ revealedCategoryCount: max });
          }
        },

        selectClue: (categoryId, clueId) => {
          const { pack, currentRound, history } = get();
          const categories = getRoundCategories(pack, currentRound);
          const category = categories.find((c) => c.id === categoryId);
          const clue = category?.clues.find((cl) => cl.id === clueId);
          if (!category || !clue) return;

          dispatchAudio({ kind: 'stop', key: 'timer_tick' });
          dispatchAudio({ kind: 'stop', key: 'final_think' });

          const isDD = !!clue.isDailyDouble;
          playSfx('tile_select');
          if (isDD) {
            playSfx('daily_double');
          }
          const evt = createHistoryEvent(
            'CLUE_SELECTED',
            isDD ? 'Daily Double Picked' : 'Clue Picked',
            `${category.title} · ${clue.points} pts`,
            {
              badge: isDD ? 'DAILY DOUBLE' : `${clue.points} PTS`,
              points: clue.points,
              categoryTitle: category.title,
            }
          );
          broadcastState({
            activeClue: {
              categoryId,
              categoryTitle: category.title,
              clue,
              phase: isDD ? 'DAILY_DOUBLE_WAGER' : 'CLUE_OPEN',
              wager: null,
              answeringTeamId: null,
              deductedTeamIds: [],
              timerSeconds: CLUE_TIMER_SECONDS,
              timerMax: CLUE_TIMER_SECONDS,
              timerRunning: false,
            },
            history: appendHistory(history, evt),
          });
        },

        setDailyDoubleWager: (wager) => {
          const { activeClue, history } = get();
          if (!activeClue) return;
          playSfx('tile_select');
          const evt = createHistoryEvent(
            'WAGER_PLACED',
            'Daily Double Wager',
            `Wager locked at ${wager} pts`,
            { badge: `${wager} PTS`, points: wager }
          );
          broadcastState({
            activeClue: {
              ...activeClue,
              wager,
              phase: 'CLUE_OPEN',
              timerSeconds: CLUE_TIMER_SECONDS,
              timerMax: CLUE_TIMER_SECONDS,
              timerRunning: false,
            },
            history: appendHistory(history, evt),
          });
        },

        revealClueAnswer: () => {
          const { activeClue, history } = get();
          if (!activeClue) return;
          dispatchAudio({ kind: 'stop', key: 'timer_tick' });
          const evt = createHistoryEvent(
            'ANSWER_REVEALED',
            'Answer Revealed',
            `Answer shown for ${activeClue.categoryTitle}`
          );
          broadcastState({
            activeClue: { ...activeClue, phase: 'ANSWER_REVEALED', timerRunning: false },
            history: appendHistory(history, evt),
          });
        },

        closeActiveClue: (markPassed = false) => {
          const { activeClue, answeredClueIds, history } = get();
          if (!activeClue) return;
          dispatchAudio({ kind: 'stop', key: 'timer_tick' });
          dispatchAudio({ kind: 'pauseBg' });
          const updatedAnswered = markPassed
            ? { ...answeredClueIds, [activeClue.clue.id]: 'PASSED' }
            : answeredClueIds;
          const evt = markPassed
            ? createHistoryEvent(
                'CLUE_PASSED',
                'Clue Passed',
                `No team answered ${activeClue.categoryTitle} (${activeClue.clue.points} pts)`,
                { badge: 'PASSED' }
              )
            : null;
          broadcastState({
            activeClue: null,
            answeredClueIds: updatedAnswered,
            ...(evt ? { history: appendHistory(history, evt) } : {}),
          });
        },

        adjudicateClue: (teamId, isCorrect) => {
          const { activeClue, teams, answeredClueIds, history } = get();
          if (!activeClue) return;
          const pts = activeClue.wager !== null ? activeClue.wager : activeClue.clue.points;
          const delta = isCorrect ? pts : -pts;
          const now = Date.now();
          const targetTeam = teams.find((t) => t.id === teamId);

          const updatedTeams = teams.map((t) =>
            t.id === teamId ? { ...t, score: t.score + delta, lastDelta: delta, lastDeltaTimestamp: now } : t
          );

          dispatchAudio({ kind: 'stop', key: 'timer_tick' });

          if (isCorrect) {
            playSfx('correct', true);
            const evt = createHistoryEvent(
              'POINTS_AWARDED',
              'Points Awarded',
              `+${pts} pts awarded to ${targetTeam?.name || 'Team'}`,
              {
                badge: `+${pts}`,
                teamId,
                teamName: targetTeam?.name,
                teamColor: targetTeam?.color,
                points: pts,
              }
            );
            broadcastState({
              teams: updatedTeams,
              boardControlTeamId: teamId,
              answeredClueIds: { ...answeredClueIds, [activeClue.clue.id]: teamId },
              activeClue: { ...activeClue, phase: 'ANSWER_REVEALED', answeringTeamId: teamId, timerRunning: false },
              history: appendHistory(history, evt),
            });
          } else {
            playSfx('wrong');
            const evt = createHistoryEvent(
              'POINTS_DEDUCTED',
              'Points Deducted',
              `-${pts} pts deducted from ${targetTeam?.name || 'Team'}`,
              {
                badge: `-${pts}`,
                teamId,
                teamName: targetTeam?.name,
                teamColor: targetTeam?.color,
                points: -pts,
              }
            );
            broadcastState({
              teams: updatedTeams,
              activeClue: {
                ...activeClue,
                deductedTeamIds: [...activeClue.deductedTeamIds, teamId],
                timerRunning: false,
              },
              history: appendHistory(history, evt),
            });
          }
        },

        startTimer: (seconds = CLUE_TIMER_SECONDS) => {
          const { activeClue } = get();
          if (!activeClue || activeClue.phase !== 'CLUE_OPEN') return;
          const offsetSec = Math.max(0, CLUE_TIMER_SECONDS - seconds);
          lastTimerTickAt = Date.now();
          playSfx('timer_tick', false, offsetSec);
          broadcastState({
            activeClue: { ...activeClue, timerSeconds: seconds, timerMax: seconds, timerRunning: true },
          });
        },

        toggleTimer: () => {
          const { activeClue, currentRound, finalPhase, finalTimerRunning, finalTimerSeconds, finalTimerMax } = get();
          if (activeClue) {
            if (activeClue.phase !== 'CLUE_OPEN') return;
            if (activeClue.timerRunning) {
              dispatchAudio({ kind: 'pause', key: 'timer_tick' });
              broadcastState({ activeClue: { ...activeClue, timerRunning: false } });
              return;
            }
            if (activeClue.timerSeconds <= 0) return;
            const offsetSec = Math.max(0, CLUE_TIMER_SECONDS - activeClue.timerSeconds);
            lastTimerTickAt = Date.now();
            dispatchAudio({ kind: 'resume', key: 'timer_tick', startOffsetSec: offsetSec });
            broadcastState({ activeClue: { ...activeClue, timerRunning: true } });
            return;
          }

          if (currentRound === 'final' && finalPhase === 'CLUE_THINK') {
            const max = finalTimerMax ?? FINAL_TIMER_SECONDS;
            const current = finalTimerSeconds ?? max;
            if (finalTimerRunning) {
              dispatchAudio({ kind: 'pause', key: 'final_think' });
              broadcastState({ finalTimerRunning: false });
            } else if (current <= 0 || current === max) {
              lastTimerTickAt = Date.now();
              playSfx('final_think', true);
              broadcastState({ finalTimerSeconds: max, finalTimerMax: max, finalTimerRunning: true });
            } else {
              lastTimerTickAt = Date.now();
              dispatchAudio({
                kind: 'resume',
                key: 'final_think',
                startOffsetSec: Math.max(0, max - current),
              });
              broadcastState({ finalTimerRunning: true });
            }
          }
        },

        tickTimer: () => {
          const now = Date.now();
          if (now - lastTimerTickAt < 950) return;
          const { activeClue, currentRound, finalPhase, finalTimerRunning, finalTimerSeconds } = get();
          if (activeClue?.timerRunning) {
            lastTimerTickAt = now;
            if (activeClue.timerSeconds <= 1) {
              // Let the 10-sec-timer.mp3 10+s ending tail play out naturally instead of interrupting it.
              broadcastState({ activeClue: { ...activeClue, timerSeconds: 0, timerRunning: false } });
            } else {
              broadcastState({ activeClue: { ...activeClue, timerSeconds: activeClue.timerSeconds - 1 } });
            }
            return;
          }
          if (currentRound === 'final' && finalPhase === 'CLUE_THINK' && finalTimerRunning) {
            lastTimerTickAt = now;
            const current = finalTimerSeconds ?? FINAL_TIMER_SECONDS;
            if (current <= 1) {
              // Keep 40-sec-timer.mp3 running through its ~5s decay/outro tail until 45s.
              broadcastState({ finalTimerSeconds: 0, finalTimerRunning: false });
            } else {
              broadcastState({ finalTimerSeconds: current - 1 });
            }
          }
        },

        addTeam: (name, color) => {
          const { teams } = get();
          if (teams.length >= MAX_TEAMS) return;
          const uniqueSuffix = Math.random().toString(36).slice(2, 6);
          broadcastState({
            teams: [...teams, { id: `t-${Date.now()}-${uniqueSuffix}`, name, color, score: 0 }],
          });
        },

        removeTeam: (id) => {
          const { teams } = get();
          if (teams.length <= 2) return;
          broadcastState({ teams: teams.filter((t) => t.id !== id) });
        },

        updateTeam: (id, updates) => {
          const { teams } = get();
          broadcastState({ teams: teams.map((t) => (t.id === id ? { ...t, ...updates } : t)) });
        },

        importBuzzerTeams: (connectedTeams) => {
          if (!connectedTeams || connectedTeams.length < 2) return;
          const { teams, boardControlTeamId } = get();
          const nextTeams: Team[] = connectedTeams.slice(0, MAX_TEAMS).map((ct, idx) => {
            const existing = teams.find(
              (t) => t.name.trim().toLowerCase() === ct.teamName.trim().toLowerCase()
            );
            if (existing) return existing;
            return {
              id: `t-bz-${idx + 1}-${Date.now().toString(36)}`,
              name: ct.teamName.trim(),
              color: TEAM_COLORS[idx % TEAM_COLORS.length],
              score: 0,
            };
          });
          const nextControl = nextTeams.some((t) => t.id === boardControlTeamId)
            ? boardControlTeamId
            : (nextTeams[0]?.id ?? null);
          broadcastState({ teams: nextTeams, boardControlTeamId: nextControl });
        },

        adjustScore: (teamId, delta) => {
          const { teams, history } = get();
          const now = Date.now();
          const targetTeam = teams.find((t) => t.id === teamId);
          const sign = delta >= 0 ? '+' : '';
          const evt = createHistoryEvent(
            'SCORE_ADJUSTED',
            'Score Adjusted',
            `${sign}${delta} pts adjusted for ${targetTeam?.name || 'Team'}`,
            {
              badge: `${sign}${delta}`,
              teamId,
              teamName: targetTeam?.name,
              teamColor: targetTeam?.color,
              points: delta,
            }
          );
          broadcastState({
            teams: teams.map((t) =>
              t.id === teamId ? { ...t, score: t.score + delta, lastDelta: delta, lastDeltaTimestamp: now } : t
            ),
            history: appendHistory(history, evt),
          });
        },

        setBoardControl: (teamId) => {
          const { teams, history } = get();
          const targetTeam = teams.find((t) => t.id === teamId);
          const evt = createHistoryEvent(
            'BOARD_CONTROL',
            'Board Control Transferred',
            `Board control shifted to ${targetTeam?.name || 'None'}`,
            {
              badge: 'CONTROL',
              teamId: teamId || undefined,
              teamName: targetTeam?.name,
              teamColor: targetTeam?.color,
            }
          );
          broadcastState({
            boardControlTeamId: teamId,
            history: appendHistory(history, evt),
          });
        },

        setFinalPhase: (finalPhase) => {
          const { history, finalPhase: prevPhase } = get();
          if (prevPhase === finalPhase) return;
          clearPendingCategoryReveal();
          if (prevPhase === 'CLUE_THINK' && finalPhase !== 'CLUE_THINK') {
            dispatchAudio({ kind: 'stop', key: 'final_think' });
          }
          if ((prevPhase ?? 'TITLE') === 'TITLE' && finalPhase === 'CATEGORY') {
            pendingCategoryRevealTimer = setTimeout(() => {
              pendingCategoryRevealTimer = null;
              playSfx('category_reveal');
            }, FINAL_CATEGORY_REVEAL_DELAY_MS);
          }
          const phaseLabels: Record<NonNullable<typeof finalPhase>, string> = {
            TITLE: 'Title Screen',
            CATEGORY: 'Category',
            WAGER: 'Wagers',
            CLUE_THINK: 'Clue',
            REVEAL: 'Answer',
          };
          const phaseLabel = finalPhase ? phaseLabels[finalPhase] : '';
          const evt = finalPhase
            ? createHistoryEvent(
                'ROUND_CHANGED',
                'Final Jeopardy Phase',
                `Final Jeopardy: ${phaseLabel}`,
                { badge: phaseLabel }
              )
            : null;
          broadcastState({
            finalPhase,
            ...(finalPhase === 'CLUE_THINK'
              ? { finalTimerSeconds: FINAL_TIMER_SECONDS, finalTimerMax: FINAL_TIMER_SECONDS, finalTimerRunning: false }
              : { finalTimerRunning: false }),
            ...(evt ? { history: appendHistory(history, evt) } : {}),
          });
        },

        startFinalTimer: (seconds = FINAL_TIMER_SECONDS) => {
          lastTimerTickAt = Date.now();
          playSfx('final_think', true);
          broadcastState({
            finalTimerSeconds: seconds,
            finalTimerMax: seconds,
            finalTimerRunning: true,
          });
        },

        resetFinalTimer: (seconds = FINAL_TIMER_SECONDS) => {
          dispatchAudio({ kind: 'stop', key: 'final_think' });
          broadcastState({
            finalTimerSeconds: seconds,
            finalTimerMax: seconds,
            finalTimerRunning: false,
          });
        },

        triggerSfx: (key, stopAll = false) => playSfx(key, stopAll),

        triggerBuzzAudio: () => {
          const { activeClue } = get();
          dispatchAudio({ kind: 'stop', key: 'timer_tick' });
          dispatchAudio({ kind: 'pauseBg' });
          if (activeClue?.timerRunning) {
            broadcastState({ activeClue: { ...activeClue, timerRunning: false } });
          }
          playSfx('buzz');
        },

        stopAllSfx: () => {
          clearPendingCategoryReveal();
          dispatchAudio({ kind: 'stopAll' });
        },

        setAudioConfig: (masterVolume, isMuted) => {
          const clamped = Math.max(0, Math.min(1, masterVolume));
          const muted = isMuted || clamped <= 0.01;
          soundManager.setVolume(clamped, muted);
          broadcastState({ masterVolume: clamped, isMuted: muted });
        },

        resetGame: () => {
          const { teams, history } = get();
          clearPendingCategoryReveal();
          dispatchAudio({ kind: 'stopAll' });
          const evt = createHistoryEvent(
            'GAME_RESET',
            'Game Reset',
            'Board and scores reset',
            { badge: 'RESET' }
          );
          broadcastState({
            currentRound: 'round1',
            revealedCategoryCount: 0,
            answeredClueIds: {},
            activeClue: null,
            finalPhase: null,
            finalTimerSeconds: FINAL_TIMER_SECONDS,
            finalTimerMax: FINAL_TIMER_SECONDS,
            finalTimerRunning: false,
            qrJoinUrl: null,
            teams: teams.map((t) => ({ ...t, score: 0, lastDelta: undefined, finalWager: 0, finalAnswer: '' })),
            history: appendHistory(history, evt),
          });
        },

        addHistoryEvent: (eventData) => {
          const { history } = get();
          const newEvt: GameHistoryEvent = {
            id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: Date.now(),
            ...eventData,
          };
          broadcastState({ history: appendHistory(history, newEvt) });
        },

        clearHistory: () => {
          broadcastState({ history: [] });
        },

        setQrJoinUrl: (qrJoinUrl) => {
          broadcastState({ qrJoinUrl });
        },

        applyExternalSync: (partial) => {
          if (
            partial.activeClue?.timerRunning ||
            partial.finalTimerRunning ||
            partial.activeClue?.timerSeconds !== undefined ||
            partial.finalTimerSeconds !== undefined
          ) {
            lastTimerTickAt = Date.now();
          }
          set(partial);
          if (partial.masterVolume !== undefined || partial.isMuted !== undefined) {
            const current = get();
            soundManager.setVolume(current.masterVolume, current.isMuted);
          }
        },
      };
    },
    {
      name: 'turing-jeopardy-storage',
      partialize: (state) => {
        const { qrJoinUrl: _qrJoinUrl, ...persisted } = state;
        return persisted;
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          soundManager.setVolume(state.masterVolume, state.isMuted);
        }
      },
    }
  )
);

// Initial sync for audio config
const initialAudio = useGameStore.getState();
soundManager.setVolume(initialAudio.masterVolume, initialAudio.isMuted);

if (channel) {
  channel.onmessage = (event: MessageEvent<SyncMessage>) => {
    const msg = event.data;
    if (msg.type === 'STATE_UPDATE') {
      useGameStore.getState().applyExternalSync(msg.payload);
    } else if (msg.type === 'AUDIO_CMD') {
      if (audioRole === 'host') {
        executeLocalAudio(msg.payload);
      }
    } else if (msg.type === 'PAUSE_BG_AUDIO') {
      soundManager.pauseBackgroundMusic();
    } else if (msg.type === 'STOP_ALL_SFX') {
      soundManager.stopAll();
    } else if (msg.type === 'AUDIO_HOST_PING') {
      if (audioRole === 'host') {
        channel.postMessage({ type: 'AUDIO_HOST_PRESENCE', active: true } satisfies SyncMessage);
      }
    } else if (msg.type === 'AUDIO_HOST_PRESENCE') {
      if (audioRole === 'stage') {
        remoteHostActive = msg.active;
        if (msg.active) soundManager.stopAll();
      }
    } else if (msg.type === 'REQUEST_FULL_SYNC') {
      const state = useGameStore.getState();
      if (audioRole === 'host') {
        channel.postMessage({ type: 'AUDIO_HOST_PRESENCE', active: true } satisfies SyncMessage);
      }
      channel.postMessage({
        type: 'STATE_UPDATE',
        payload: {
          pack: state.pack,
          currentRound: state.currentRound,
          revealedCategoryCount: state.revealedCategoryCount,
          answeredClueIds: state.answeredClueIds,
          teams: state.teams,
          boardControlTeamId: state.boardControlTeamId,
          activeClue: state.activeClue,
          finalPhase: state.finalPhase,
          finalTimerSeconds: state.finalTimerSeconds,
          finalTimerMax: state.finalTimerMax,
          finalTimerRunning: state.finalTimerRunning,
          masterVolume: state.masterVolume,
          isMuted: state.isMuted,
          history: state.history,
          qrJoinUrl: state.qrJoinUrl,
        },
      } satisfies SyncMessage);
    }
  };
}
