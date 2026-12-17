import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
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
  finalTimerSeconds: 30,
  finalTimerMax: 30,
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

      const playAndBroadcastSfx = (key: SoundEffectKey, stopAll = false) => {
        soundManager.play(key, stopAll);
        channel?.postMessage({ type: 'PLAY_SFX', payload: { key, stopAll } } satisfies SyncMessage);
      };

      return {
        ...initialState,

        loadPack: (pack) => {
          const { history } = get();
          const evt = createHistoryEvent('GAME_RESET', 'Question Pack Loaded', `Loaded pack: ${pack.title}`);
          broadcastState({
            pack,
            currentRound: 'round1',
            revealedCategoryCount: 0,
            answeredClueIds: {},
            activeClue: null,
            finalPhase: null,
            finalTimerSeconds: 30,
            finalTimerMax: 30,
            finalTimerRunning: false,
            history: appendHistory(history, evt),
          });
        },

        setRound: (round) => {
          const { pack, history, currentRound } = get();
          const catCount = getRoundCategories(pack, round).length;
          const label = getRoundHistoryLabel(round);
          const evt = createHistoryEvent('ROUND_CHANGED', 'Round Transition', `Switched to ${label}`, {
            badge: getRoundBadge(round),
          });
          if (currentRound === 'final' && round !== 'final') {
            soundManager.pauseBackgroundMusic();
            channel?.postMessage({ type: 'PAUSE_BG_AUDIO' } satisfies SyncMessage);
          }
          broadcastState({
            currentRound: round,
            revealedCategoryCount: round === 'final' ? 1 : 0,
            activeClue: null,
            finalPhase: round === 'final' ? 'TITLE' : null,
            finalTimerSeconds: 30,
            finalTimerMax: 30,
            finalTimerRunning: false,
            history: appendHistory(history, evt),
          });
          if (catCount > 0 && round !== 'final') playAndBroadcastSfx('category_reveal');
        },

        revealNextCategory: () => {
          const { currentRound, pack, revealedCategoryCount } = get();
          const max = getRoundCategories(pack, currentRound).length;
          if (revealedCategoryCount < max) {
            playAndBroadcastSfx('category_reveal');
            broadcastState({ revealedCategoryCount: revealedCategoryCount + 1 });
          }
        },

        revealAllCategories: () => {
          const { currentRound, pack } = get();
          const max = getRoundCategories(pack, currentRound).length;
          playAndBroadcastSfx('category_reveal');
          broadcastState({ revealedCategoryCount: max });
        },

        selectClue: (categoryId, clueId) => {
          const { pack, currentRound, history } = get();
          const categories = getRoundCategories(pack, currentRound);
          const category = categories.find((c) => c.id === categoryId);
          const clue = category?.clues.find((cl) => cl.id === clueId);
          if (!category || !clue) return;

          const isDD = !!clue.isDailyDouble;
          playAndBroadcastSfx(isDD ? 'daily_double' : 'tile_select');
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
              timerSeconds: 10,
              timerMax: 10,
              timerRunning: false,
            },
            history: appendHistory(history, evt),
          });
        },

        setDailyDoubleWager: (wager) => {
          const { activeClue, history } = get();
          if (!activeClue) return;
          playAndBroadcastSfx('tile_select');
          const evt = createHistoryEvent(
            'WAGER_PLACED',
            'Daily Double Wager',
            `Wager locked at ${wager} pts`,
            { badge: `${wager} PTS`, points: wager }
          );
          broadcastState({
            activeClue: { ...activeClue, wager, phase: 'CLUE_OPEN', timerSeconds: 15, timerMax: 15 },
            history: appendHistory(history, evt),
          });
        },

        revealClueAnswer: () => {
          const { activeClue, history } = get();
          if (!activeClue) return;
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

          if (isCorrect) {
            playAndBroadcastSfx('correct', true);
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
            playAndBroadcastSfx('wrong');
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

        startTimer: (seconds = 10) => {
          const { activeClue } = get();
          if (!activeClue) return;
          playAndBroadcastSfx('timer_tick');
          broadcastState({
            activeClue: { ...activeClue, timerSeconds: seconds, timerMax: seconds, timerRunning: true },
          });
        },

        toggleTimer: () => {
          const { activeClue, currentRound, finalPhase, finalTimerRunning, finalTimerSeconds, finalTimerMax } = get();
          if (activeClue) {
            broadcastState({ activeClue: { ...activeClue, timerRunning: !activeClue.timerRunning } });
            return;
          }
          if (currentRound === 'final' && finalPhase === 'CLUE_THINK') {
            const max = finalTimerMax ?? 30;
            const current = finalTimerSeconds ?? max;
            if (finalTimerRunning) {
              soundManager.pauseBackgroundMusic();
              channel?.postMessage({ type: 'PAUSE_BG_AUDIO' } satisfies SyncMessage);
              broadcastState({ finalTimerRunning: false });
            } else if (current <= 0 || current === max) {
              playAndBroadcastSfx('final_think', true);
              broadcastState({ finalTimerSeconds: max, finalTimerMax: max, finalTimerRunning: true });
            } else {
              broadcastState({ finalTimerRunning: true });
            }
          }
        },

        tickTimer: () => {
          const { activeClue, currentRound, finalPhase, finalTimerRunning, finalTimerSeconds } = get();
          if (activeClue?.timerRunning) {
            if (activeClue.timerSeconds <= 1) {
              playAndBroadcastSfx('times_up', true);
              broadcastState({ activeClue: { ...activeClue, timerSeconds: 0, timerRunning: false } });
            } else {
              playAndBroadcastSfx('timer_tick');
              broadcastState({ activeClue: { ...activeClue, timerSeconds: activeClue.timerSeconds - 1 } });
            }
            return;
          }
          if (currentRound === 'final' && finalPhase === 'CLUE_THINK' && finalTimerRunning) {
            const current = finalTimerSeconds ?? 30;
            if (current <= 1) {
              playAndBroadcastSfx('times_up', true);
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
          if (prevPhase === 'CLUE_THINK' && finalPhase !== 'CLUE_THINK') {
            soundManager.pauseBackgroundMusic();
            channel?.postMessage({ type: 'PAUSE_BG_AUDIO' } satisfies SyncMessage);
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
              ? { finalTimerSeconds: 30, finalTimerMax: 30, finalTimerRunning: false }
              : { finalTimerRunning: false }),
            ...(evt ? { history: appendHistory(history, evt) } : {}),
          });
        },

        startFinalTimer: (seconds = 30) => {
          playAndBroadcastSfx('final_think', true);
          broadcastState({
            finalTimerSeconds: seconds,
            finalTimerMax: seconds,
            finalTimerRunning: true,
          });
        },

        resetFinalTimer: (seconds = 30) => {
          soundManager.pauseBackgroundMusic();
          channel?.postMessage({ type: 'PAUSE_BG_AUDIO' } satisfies SyncMessage);
          broadcastState({
            finalTimerSeconds: seconds,
            finalTimerMax: seconds,
            finalTimerRunning: false,
          });
        },

        triggerSfx: (key, stopAll = false) => playAndBroadcastSfx(key, stopAll),

        triggerBuzzAudio: () => {
          soundManager.pauseBackgroundMusic();
          channel?.postMessage({ type: 'PAUSE_BG_AUDIO' } satisfies SyncMessage);
          playAndBroadcastSfx('buzz');
        },

        stopAllSfx: () => {
          soundManager.stopAll();
          channel?.postMessage({ type: 'STOP_ALL_SFX' } satisfies SyncMessage);
        },

        setAudioConfig: (masterVolume, isMuted) => {
          const clamped = Math.max(0, Math.min(1, masterVolume));
          const muted = isMuted || clamped <= 0.01;
          soundManager.setVolume(clamped, muted);
          broadcastState({ masterVolume: clamped, isMuted: muted });
        },

        resetGame: () => {
          const { teams, history } = get();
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
            finalTimerSeconds: 30,
            finalTimerMax: 30,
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
    } else if (msg.type === 'PLAY_SFX') {
      soundManager.play(msg.payload.key, msg.payload.stopAll);
    } else if (msg.type === 'PAUSE_BG_AUDIO') {
      soundManager.pauseBackgroundMusic();
    } else if (msg.type === 'STOP_ALL_SFX') {
      soundManager.stopAll();
    } else if (msg.type === 'REQUEST_FULL_SYNC') {
      const state = useGameStore.getState();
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
