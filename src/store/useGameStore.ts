import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GameState, QuestionPack, RoundType, SoundEffectKey, SyncMessage, Team } from '../types/game';
import { SAMPLE_PACK } from '../data/samplePack';
import { soundManager } from '../utils/SoundManager';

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
  adjustScore: (teamId: string, delta: number) => void;
  setBoardControl: (teamId: string | null) => void;
  setFinalPhase: (phase: GameState['finalPhase']) => void;
  triggerSfx: (key: SoundEffectKey, stopAll?: boolean) => void;
  stopAllSfx: () => void;
  setAudioConfig: (volume: number, isMuted: boolean) => void;
  resetGame: () => void;
  applyExternalSync: (partial: Partial<GameState>) => void;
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
  masterVolume: 0.85,
  isMuted: false,
};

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

        loadPack: (pack) =>
          broadcastState({
            pack,
            currentRound: 'round1',
            revealedCategoryCount: 0,
            answeredClueIds: {},
            activeClue: null,
            finalPhase: null,
          }),

        setRound: (round) => {
          const { pack } = get();
          const catCount = round === 'round2' ? (pack.round2?.length || 0) : pack.round1.length;
          broadcastState({
            currentRound: round,
            revealedCategoryCount: round === 'final' ? 1 : 0,
            activeClue: null,
            finalPhase: round === 'final' ? 'CATEGORY' : null,
          });
          if (catCount > 0 && round !== 'final') playAndBroadcastSfx('category_reveal');
        },

        revealNextCategory: () => {
          const { currentRound, pack, revealedCategoryCount } = get();
          const max = currentRound === 'round2' ? (pack.round2?.length || 0) : pack.round1.length;
          if (revealedCategoryCount < max) {
            playAndBroadcastSfx('category_reveal');
            broadcastState({ revealedCategoryCount: revealedCategoryCount + 1 });
          }
        },

        revealAllCategories: () => {
          const { currentRound, pack } = get();
          const max = currentRound === 'round2' ? (pack.round2?.length || 0) : pack.round1.length;
          playAndBroadcastSfx('category_reveal');
          broadcastState({ revealedCategoryCount: max });
        },

        selectClue: (categoryId, clueId) => {
          const { pack, currentRound } = get();
          const categories = currentRound === 'round2' ? (pack.round2 || []) : pack.round1;
          const category = categories.find((c) => c.id === categoryId);
          const clue = category?.clues.find((cl) => cl.id === clueId);
          if (!category || !clue) return;

          const isDD = !!clue.isDailyDouble;
          playAndBroadcastSfx(isDD ? 'daily_double' : 'tile_select');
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
          });
        },

        setDailyDoubleWager: (wager) => {
          const { activeClue } = get();
          if (!activeClue) return;
          playAndBroadcastSfx('tile_select');
          broadcastState({
            activeClue: { ...activeClue, wager, phase: 'CLUE_OPEN', timerSeconds: 15, timerMax: 15 },
          });
        },

        revealClueAnswer: () => {
          const { activeClue } = get();
          if (!activeClue) return;
          broadcastState({
            activeClue: { ...activeClue, phase: 'ANSWER_REVEALED', timerRunning: false },
          });
        },

        closeActiveClue: (markPassed = false) => {
          const { activeClue, answeredClueIds } = get();
          if (!activeClue) return;
          const updatedAnswered = markPassed
            ? { ...answeredClueIds, [activeClue.clue.id]: 'PASSED' }
            : answeredClueIds;
          broadcastState({ activeClue: null, answeredClueIds: updatedAnswered });
        },

        adjudicateClue: (teamId, isCorrect) => {
          const { activeClue, teams, answeredClueIds } = get();
          if (!activeClue) return;
          const pts = activeClue.wager !== null ? activeClue.wager : activeClue.clue.points;
          const delta = isCorrect ? pts : -pts;
          const now = Date.now();

          const updatedTeams = teams.map((t) =>
            t.id === teamId ? { ...t, score: t.score + delta, lastDelta: delta, lastDeltaTimestamp: now } : t
          );

          if (isCorrect) {
            playAndBroadcastSfx('correct', true);
            broadcastState({
              teams: updatedTeams,
              boardControlTeamId: teamId,
              answeredClueIds: { ...answeredClueIds, [activeClue.clue.id]: teamId },
              activeClue: { ...activeClue, phase: 'ANSWER_REVEALED', answeringTeamId: teamId, timerRunning: false },
            });
          } else {
            playAndBroadcastSfx('wrong');
            broadcastState({
              teams: updatedTeams,
              activeClue: {
                ...activeClue,
                deductedTeamIds: [...activeClue.deductedTeamIds, teamId],
                timerRunning: false,
              },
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
          const { activeClue } = get();
          if (!activeClue) return;
          broadcastState({ activeClue: { ...activeClue, timerRunning: !activeClue.timerRunning } });
        },

        tickTimer: () => {
          const { activeClue } = get();
          if (!activeClue || !activeClue.timerRunning) return;
          if (activeClue.timerSeconds <= 1) {
            playAndBroadcastSfx('times_up', true);
            broadcastState({ activeClue: { ...activeClue, timerSeconds: 0, timerRunning: false } });
          } else {
            playAndBroadcastSfx('timer_tick');
            broadcastState({ activeClue: { ...activeClue, timerSeconds: activeClue.timerSeconds - 1 } });
          }
        },

        addTeam: (name, color) => {
          const { teams } = get();
          if (teams.length >= 8) return;
          broadcastState({ teams: [...teams, { id: `t-${Date.now()}`, name, color, score: 0 }] });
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

        adjustScore: (teamId, delta) => {
          const { teams } = get();
          const now = Date.now();
          broadcastState({
            teams: teams.map((t) =>
              t.id === teamId ? { ...t, score: t.score + delta, lastDelta: delta, lastDeltaTimestamp: now } : t
            ),
          });
        },

        setBoardControl: (teamId) => broadcastState({ boardControlTeamId: teamId }),

        setFinalPhase: (finalPhase) => {
          if (finalPhase === 'CLUE_THINK') playAndBroadcastSfx('final_think', true);
          broadcastState({ finalPhase });
        },

        triggerSfx: (key, stopAll = false) => playAndBroadcastSfx(key, stopAll),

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
          const { pack, teams } = get();
          broadcastState({
            currentRound: 'round1',
            revealedCategoryCount: 0,
            answeredClueIds: {},
            activeClue: null,
            finalPhase: null,
            teams: teams.map((t) => ({ ...t, score: 0, lastDelta: undefined, finalWager: 0, finalAnswer: '' })),
          });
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
          masterVolume: state.masterVolume,
          isMuted: state.isMuted,
        },
      } satisfies SyncMessage);
    }
  };
}
