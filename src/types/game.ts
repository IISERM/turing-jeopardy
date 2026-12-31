export type PlayableRoundKey = 'round1' | 'round2' | 'round3' | 'round4' | 'round5';
export type RoundType = PlayableRoundKey | 'final';

export type CluePhase =
  | 'IDLE'               // On the main board
  | 'DAILY_DOUBLE_WAGER' // DD banner showing on Stage; waiting for Host wager
  | 'CLUE_OPEN'          // Clue text/media visible; timer can run; teams can answer
  | 'ANSWER_REVEALED';   // Correct answer shown on Stage before returning to board

export type SoundEffectKey =
  | 'intro_theme'        // Hotkey 1 (Temporarily disabled)
  | 'category_reveal'    // Hotkey 2
  | 'tile_select'        // Hotkey 3 (Clue Open)
  | 'daily_double'       // Hotkey 4 (Daily Double SFX)
  | 'timer_tick'         // Hotkey 5 (10s Clue Timer track)
  | 'times_up'           // Legacy / manual synth (10s timer includes built-in tail)
  | 'correct'            // Hotkey 6
  | 'wrong'              // Hotkey 7
  | 'final_think'        // Hotkey 8 (40s Final Jeopardy music + 5s tail)
  | 'final_transition'   // Plays when entering Final Jeopardy ("1. Title")
  | 'buzz';              // Plays on first buzzer-server buzz

export interface Clue {
  id: string;
  points: number;
  clueText: string;          // Supports Markdown / inline code blocks
  codeSnippet?: string;      // Optional syntax-highlighted block
  answerText: string;        // Secret answer visible on /host until revealed
  hostNotes?: string;        // Extra pronunciation or trivia notes for Host
  imageUrl?: string;         // e.g., "/packs/media/graph.png"
  audioUrl?: string;         // e.g., "/packs/media/clip.mp3"
  isDailyDouble?: boolean;
}

export interface Category {
  id: string;
  title: string;
  commentary?: string;       // Optional quip for Host when revealing category
  clues: Clue[];             // 5 clues sorted by point value
}

export interface FinalJeopardyClue {
  categoryTitle: string;
  clueText: string;
  codeSnippet?: string;
  answerText: string;
  probableAnswers?: string[]; // Case-insensitive substrings highlighted during FJ review
  imageUrl?: string;
}

export interface QuestionPack {
  id: string;
  title: string;
  author: string;
  createdAt: string;
  round1: Category[];        // Up to 6 categories x 5 clues
  round2?: Category[];       // Optional Round 2
  round3?: Category[];       // Optional Round 3
  round4?: Category[];       // Optional Round 4
  round5?: Category[];       // Optional Round 5
  finalJeopardy: FinalJeopardyClue;
}

export interface Team {
  id: string;
  name: string;
  color: string;             // Hex or Tailwind neon accent class
  score: number;
  lastDelta?: number;        // For +300 / -300 floating animation on Stage
  lastDeltaTimestamp?: number;
  finalWager?: number;       // Used during Final Jeopardy
  finalAnswer?: string;      // Optional note recorded by Host
}

export interface ActiveClueState {
  categoryId: string;
  categoryTitle: string;
  clue: Clue;
  phase: CluePhase;
  wager: number | null;      // Set if isDailyDouble is true
  answeringTeamId: string | null;
  deductedTeamIds: string[]; // Teams that already buzzed wrong on this clue
  timerSeconds: number;      // Current countdown value
  timerMax: number;          // 5 or 10 seconds
  timerRunning: boolean;
}

export interface GameState {
  pack: QuestionPack;
  currentRound: RoundType;
  revealedCategoryCount: number;     // 0 to categories.length for one-by-one reveal
  answeredClueIds: Record<string, string | 'PASSED'>; // clueId -> winning teamId or 'PASSED'
  teams: Team[];
  boardControlTeamId: string | null; // Team with glowing border that picks next
  activeClue: ActiveClueState | null;
  finalPhase: 'TITLE' | 'CATEGORY' | 'WAGER' | 'CLUE_THINK' | 'REVEAL' | null;
  finalTimerSeconds: number;         // 40-second Final Jeopardy write countdown
  finalTimerMax: number;
  finalTimerRunning: boolean;
  masterVolume: number;              // 0.0 to 1.0
  isMuted: boolean;
  history: GameHistoryEvent[];
  qrJoinUrl: string | null;          // Non-null displays Player Join QR modal on /stage
}

export type GameHistoryEventType =
  | 'CLUE_SELECTED'
  | 'POINTS_AWARDED'
  | 'POINTS_DEDUCTED'
  | 'CLUE_PASSED'
  | 'ANSWER_REVEALED'
  | 'ROUND_CHANGED'
  | 'WAGER_PLACED'
  | 'SCORE_ADJUSTED'
  | 'BOARD_CONTROL'
  | 'GAME_RESET';

export interface GameHistoryEvent {
  id: string;
  timestamp: number;
  type: GameHistoryEventType;
  title: string;
  description: string;
  badge?: string;
  teamId?: string;
  teamName?: string;
  teamColor?: string;
  points?: number;
  categoryTitle?: string;
}

export type AudioCommand =
  | { kind: 'play'; key: SoundEffectKey; stopAll?: boolean; startOffsetSec?: number }
  | { kind: 'pause'; key: SoundEffectKey }
  | { kind: 'resume'; key: SoundEffectKey; startOffsetSec?: number }
  | { kind: 'stop'; key: SoundEffectKey }
  | { kind: 'pauseBg' }
  | { kind: 'stopAll' };

export type SyncMessage =
  | { type: 'STATE_UPDATE'; payload: Partial<GameState> }
  | { type: 'AUDIO_CMD'; payload: AudioCommand }
  | { type: 'PAUSE_BG_AUDIO' }
  | { type: 'STOP_ALL_SFX' }
  | { type: 'AUDIO_HOST_PING' }
  | { type: 'AUDIO_HOST_PRESENCE'; active: boolean }
  | { type: 'REQUEST_FULL_SYNC' };
