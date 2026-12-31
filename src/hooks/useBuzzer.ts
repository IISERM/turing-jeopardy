import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import EVENTS from '../shared/events.js';

export type BuzzerRoundState =
  | typeof EVENTS.ROUND_IDLE
  | typeof EVENTS.ROUND_OPEN
  | typeof EVENTS.ROUND_CLOSED;

export type BuzzerMode =
  | typeof EVENTS.MODE_BUZZER
  | typeof EVENTS.MODE_FINAL_WAGER
  | typeof EVENTS.MODE_FINAL_INPUT;

export interface FinalWagerSubmission {
  teamName: string;
  wager: number;
  submittedAt: number;
}

export interface FinalAnswerSubmission {
  teamName: string;
  answer: string;
  submittedAt: number;
}

export interface BuzzEntry {
  teamName: string;
  rank: number;
  timestamp: string;
  reactionMs?: number | null;
  suspicious?: boolean;
}

export interface ConnectedTeam {
  socketId: string;
  teamName: string;
  joinOrder: number;
  buzzed: boolean;
  online: boolean;
}

export interface NameChangeRequest {
  requestId: string;
  oldName: string;
  newName: string;
}

interface RoundStatePayload {
  roundNumber: number;
  state: BuzzerRoundState;
  mode?: BuzzerMode;
  finalWagerOpen?: boolean;
  finalInputOpen?: boolean;
  buzzes: BuzzEntry[];
  joinLocked?: boolean;
}

export interface SyncableTeam {
  id: string;
  name: string;
  color: string;
  score?: number;
}

export interface UseBuzzerResult {
  isConnected: boolean;
  connectionError: string | null;
  serverOrigin: string;
  playerJoinUrl: string | null;
  setServerOrigin: (originOrPort: string) => void;
  roundState: BuzzerRoundState;
  mode: BuzzerMode;
  finalWagerOpen: boolean;
  finalInputOpen: boolean;
  finalWagers: FinalWagerSubmission[];
  finalAnswers: FinalAnswerSubmission[];
  joinLocked: boolean;
  buzzedTeam: string | null;
  buzzQueue: BuzzEntry[];
  connectedTeams: ConnectedTeam[];
  registeredPlayers: ConnectedTeam[];
  pendingNameChanges: NameChangeRequest[];
  teamAliases: Record<string, string>;
  openBuzzer: () => void;
  armBuzzer: () => void;
  reopenBuzzer: (excludedTeams: string[]) => void;
  closeBuzzer: () => void;
  resetBuzzer: () => void;
  setMode: (mode: BuzzerMode, isOpen?: boolean) => void;
  clearFinalWagers: () => void;
  clearFinalAnswers: () => void;
  setJoinLocked: (locked: boolean) => void;
  removePlayer: (teamName: string) => void;
  syncTeams: (teams: SyncableTeam[]) => void;
  approveNameChange: (requestId: string) => void;
  denyNameChange: (requestId: string) => void;
  renamePlayer: (socketId: string, newName: string, fallbackBoardTeamId?: string) => void;
  mapTeamAlias: (buzzerName: string, boardTeamId: string | null) => void;
  resolveBoardTeamId: (buzzerName: string | null, boardTeams: Array<{ id: string; name: string }>) => string | null;
  getExcludedBuzzerNames: (boardTeamIds: string[], boardTeams: Array<{ id: string; name: string }>) => string[];
}

const STORAGE_KEY = 'turing_buzzer_origin';
const ALIAS_STORAGE_KEY = 'turing_buzzer_aliases';
const CANDIDATE_PORTS = [3000, 3001, 3002, 3003, 3004, 3005];

function normalizeOrigin(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, '');
  if (!trimmed) return 'http://127.0.0.1:3000';
  if (/^\d+$/.test(trimmed)) {
    const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : '127.0.0.1';
    return `http://${host}:${trimmed}`;
  }
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  return withProto.replace(/\/admin$/i, '');
}

function getCandidateOrigins(): string[] {
  const hosts: string[] = [];
  if (typeof window !== 'undefined' && window.location.hostname) {
    hosts.push(window.location.hostname);
  }
  if (!hosts.includes('127.0.0.1')) hosts.push('127.0.0.1');
  if (!hosts.includes('localhost')) hosts.push('localhost');

  const origins: string[] = [];
  for (const port of CANDIDATE_PORTS) {
    for (const host of hosts) {
      origins.push(`http://${host}:${port}`);
    }
  }
  return origins;
}

async function probeSocketIoOrigin(origin: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 700);
  try {
    const res = await fetch(`${origin}/socket.io/?EIO=4&transport=polling`, {
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const body = await res.text();
    return body.includes('"sid"');
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

async function discoverBuzzerOrigin(preferred?: string): Promise<string | null> {
  const candidates = preferred
    ? [preferred, ...getCandidateOrigins().filter((o) => o !== preferred)]
    : getCandidateOrigins();

  for (const origin of candidates) {
    if (await probeSocketIoOrigin(origin)) {
      return origin;
    }
  }
  return null;
}

function getInitialOrigin(explicitUrl?: string): string {
  if (explicitUrl) return normalizeOrigin(explicitUrl);
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return normalizeOrigin(saved);
    const host = window.location.hostname || '127.0.0.1';
    return `http://${host === 'localhost' ? '127.0.0.1' : host}:3000`;
  }
  return 'http://127.0.0.1:3000';
}

export function useBuzzer(
  explicitAdminUrl?: string,
  onFirstBuzz?: () => void
): UseBuzzerResult {
  const socketRef = useRef<Socket | null>(null);
  const onFirstBuzzRef = useRef<(() => void) | undefined>(onFirstBuzz);
  onFirstBuzzRef.current = onFirstBuzz;
  const buzzQueueLengthRef = useRef(0);
  const [serverOrigin, setServerOriginState] = useState<string>(() => getInitialOrigin(explicitAdminUrl));
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [playerJoinUrl, setPlayerJoinUrl] = useState<string | null>(null);
  const [roundState, setRoundState] = useState<BuzzerRoundState>(EVENTS.ROUND_IDLE);
  const [mode, setModeState] = useState<BuzzerMode>(EVENTS.MODE_BUZZER);
  const [finalWagerOpen, setFinalWagerOpen] = useState(false);
  const [finalInputOpen, setFinalInputOpen] = useState(false);
  const [finalWagers, setFinalWagers] = useState<FinalWagerSubmission[]>([]);
  const [finalAnswers, setFinalAnswers] = useState<FinalAnswerSubmission[]>([]);
  const [joinLocked, setJoinLockedState] = useState(false);
  const [buzzQueue, setBuzzQueue] = useState<BuzzEntry[]>([]);
  const [registeredPlayers, setRegisteredPlayers] = useState<ConnectedTeam[]>([]);
  const [connectedTeams, setConnectedTeams] = useState<ConnectedTeam[]>([]);
  const [pendingNameChanges, setPendingNameChanges] = useState<NameChangeRequest[]>([]);
  const [teamAliases, setTeamAliases] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(ALIAS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  const setServerOrigin = useCallback((originOrPort: string) => {
    const normalized = normalizeOrigin(originOrPort);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    }
    setServerOriginState(normalized);
  }, []);

  // Auto-discover active buzzer server port/host when not connected
  useEffect(() => {
    if (explicitAdminUrl || isConnected) return;
    let cancelled = false;

    const runDiscovery = async () => {
      const found = await discoverBuzzerOrigin(serverOrigin);
      if (!cancelled && found && found !== serverOrigin) {
        setServerOriginState(found);
      }
    };

    runDiscovery();
    const timer = window.setInterval(runDiscovery, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [explicitAdminUrl, isConnected, serverOrigin]);

  useEffect(() => {
    const adminUrl = `${serverOrigin}/admin`;
    const socket = io(adminUrl, { autoConnect: true });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setConnectionError(null);
    });
    socket.on('disconnect', () => {
      setIsConnected(false);
      setPlayerJoinUrl(null);
    });
    socket.on('connect_error', (err: Error) => {
      setIsConnected(false);
      setPlayerJoinUrl(null);
      setConnectionError(`${adminUrl}: ${err.message}`);
    });

    socket.on(EVENTS.SERVER_INFO ?? 'server:info', (info: { playerUrl?: string }) => {
      if (info?.playerUrl) {
        setPlayerJoinUrl(info.playerUrl);
      }
    });

    socket.on(EVENTS.SERVER_ROUND_STATE, (data: RoundStatePayload) => {
      setRoundState(data.state);
      if (
        data.mode === EVENTS.MODE_FINAL_WAGER ||
        data.mode === EVENTS.MODE_FINAL_INPUT ||
        data.mode === EVENTS.MODE_BUZZER
      ) {
        setModeState(data.mode);
      }
      if (typeof data.finalWagerOpen === 'boolean') {
        setFinalWagerOpen(data.finalWagerOpen);
      }
      if (typeof data.finalInputOpen === 'boolean') {
        setFinalInputOpen(data.finalInputOpen);
      }
      if (typeof data.joinLocked === 'boolean') {
        setJoinLockedState(data.joinLocked);
      }
      const sorted = [...(data.buzzes ?? [])].sort((a, b) => a.rank - b.rank);
      buzzQueueLengthRef.current = sorted.length;
      setBuzzQueue(sorted);
    });

    socket.on(EVENTS.SERVER_FINAL_WAGERS, (wagers: FinalWagerSubmission[]) => {
      setFinalWagers(Array.isArray(wagers) ? wagers : []);
    });

    socket.on(EVENTS.SERVER_FINAL_ANSWERS, (answers: FinalAnswerSubmission[]) => {
      setFinalAnswers(Array.isArray(answers) ? answers : []);
    });

    socket.on(EVENTS.SERVER_BUZZ_RECEIVED, (buzz: BuzzEntry) => {
      if (buzzQueueLengthRef.current === 0) {
        buzzQueueLengthRef.current = 1;
        onFirstBuzzRef.current?.();
      }
      setBuzzQueue((prev) => {
        if (prev.some((b) => b.teamName === buzz.teamName && b.rank === buzz.rank)) {
          return prev;
        }
        const next = [...prev, buzz].sort((a, b) => a.rank - b.rank);
        buzzQueueLengthRef.current = next.length;
        return next;
      });
    });

    socket.on(EVENTS.SERVER_PLAYER_LIST, (players: ConnectedTeam[]) => {
      const list = players ?? [];
      setRegisteredPlayers(list);
      setConnectedTeams(list.filter((p) => p.online));
    });

    socket.on(EVENTS.SERVER_NAME_CHANGE_REQUEST, (req: NameChangeRequest) => {
      setPendingNameChanges((prev) =>
        prev.some((r) => r.requestId === req.requestId) ? prev : [...prev, req]
      );
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [serverOrigin]);

  const openBuzzer = useCallback(() => {
    socketRef.current?.emit(EVENTS.ADMIN_OPEN_BUZZER);
  }, []);

  const reopenBuzzer = useCallback((excludedTeams: string[]) => {
    socketRef.current?.emit(EVENTS.ADMIN_REOPEN_BUZZER ?? 'admin:reopenBuzzer', { excludedTeams });
  }, []);

  const closeBuzzer = useCallback(() => {
    socketRef.current?.emit(EVENTS.ADMIN_CLOSE_BUZZER);
  }, []);

  const resetBuzzer = useCallback(() => {
    socketRef.current?.emit(EVENTS.ADMIN_RESET_ROUND);
  }, []);

  const setMode = useCallback((nextMode: BuzzerMode, isOpen = false) => {
    socketRef.current?.emit(EVENTS.ADMIN_SET_MODE, {
      mode: nextMode,
      finalWagerOpen: nextMode === EVENTS.MODE_FINAL_WAGER ? !!isOpen : false,
      finalInputOpen: nextMode === EVENTS.MODE_FINAL_INPUT ? !!isOpen : false,
    });
  }, []);

  const clearFinalWagers = useCallback(() => {
    socketRef.current?.emit(EVENTS.ADMIN_CLEAR_FINAL_WAGERS);
  }, []);

  const clearFinalAnswers = useCallback(() => {
    socketRef.current?.emit(EVENTS.ADMIN_CLEAR_FINAL_ANSWERS);
  }, []);

  const setJoinLocked = useCallback((locked: boolean) => {
    setJoinLockedState(locked);
    socketRef.current?.emit(EVENTS.ADMIN_LOCK_JOINS, { locked }, (res?: { joinLocked?: boolean }) => {
      if (typeof res?.joinLocked === 'boolean') {
        setJoinLockedState(res.joinLocked);
      }
    });
  }, []);

  const removePlayer = useCallback((teamName: string) => {
    socketRef.current?.emit(EVENTS.ADMIN_REMOVE_PLAYER, { teamName });
  }, []);

  const syncTeams = useCallback((teams: SyncableTeam[]) => {
    socketRef.current?.emit(EVENTS.ADMIN_SYNC_TEAMS ?? 'admin:syncTeams', { teams });
  }, []);

  const approveNameChange = useCallback((requestId: string) => {
    socketRef.current?.emit(EVENTS.ADMIN_APPROVE_NAME_CHANGE, { requestId });
    setPendingNameChanges((prev) => prev.filter((r) => r.requestId !== requestId));
  }, []);

  const denyNameChange = useCallback((requestId: string) => {
    socketRef.current?.emit(EVENTS.ADMIN_DENY_NAME_CHANGE, { requestId });
    setPendingNameChanges((prev) => prev.filter((r) => r.requestId !== requestId));
  }, []);

  const mapTeamAlias = useCallback((buzzerName: string, boardTeamId: string | null) => {
    const key = buzzerName.trim().toLowerCase();
    if (!key) return;
    setTeamAliases((prev) => {
      const next = { ...prev };
      if (boardTeamId) {
        next[key] = boardTeamId;
      } else {
        delete next[key];
      }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(ALIAS_STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
  }, []);

  const renamePlayer = useCallback(
    (socketId: string, newName: string, fallbackBoardTeamId?: string) => {
      const player = connectedTeams.find((p) => p.socketId === socketId);
      socketRef.current?.emit(
        EVENTS.ADMIN_RENAME_PLAYER ?? 'admin:renamePlayer',
        { socketId, oldName: player?.teamName, newName },
        (res?: { success: boolean }) => {
          if (res?.success) {
            if (player) mapTeamAlias(player.teamName, null);
          } else if (player && fallbackBoardTeamId) {
            mapTeamAlias(player.teamName, fallbackBoardTeamId);
          }
        }
      );
    },
    [connectedTeams, mapTeamAlias]
  );

  const resolveBoardTeamId = useCallback(
    (buzzerName: string | null, boardTeams: Array<{ id: string; name: string }>): string | null => {
      if (!buzzerName) return null;
      const key = buzzerName.trim().toLowerCase();
      const aliasedId = teamAliases[key];
      if (aliasedId && boardTeams.some((t) => t.id === aliasedId)) {
        return aliasedId;
      }
      const matched = boardTeams.find((t) => t.name.trim().toLowerCase() === key);
      return matched ? matched.id : null;
    },
    [teamAliases]
  );

  const getExcludedBuzzerNames = useCallback(
    (boardTeamIds: string[], boardTeams: Array<{ id: string; name: string }>): string[] => {
      const idSet = new Set(boardTeamIds);
      const names = new Set<string>();
      for (const team of boardTeams) {
        if (idSet.has(team.id)) names.add(team.name);
      }
      for (const [aliasKey, mappedId] of Object.entries(teamAliases)) {
        if (idSet.has(mappedId)) {
          const live = connectedTeams.find((p) => p.teamName.trim().toLowerCase() === aliasKey);
          names.add(live ? live.teamName : aliasKey);
        }
      }
      return Array.from(names);
    },
    [teamAliases, connectedTeams]
  );

  const buzzedTeam = buzzQueue.length > 0 ? buzzQueue[0].teamName : null;

  return {
    isConnected,
    connectionError,
    serverOrigin,
    playerJoinUrl,
    setServerOrigin,
    roundState,
    mode,
    finalWagerOpen,
    finalInputOpen,
    finalWagers,
    finalAnswers,
    joinLocked,
    buzzedTeam,
    buzzQueue,
    connectedTeams,
    registeredPlayers,
    pendingNameChanges,
    teamAliases,
    openBuzzer,
    armBuzzer: openBuzzer,
    reopenBuzzer,
    closeBuzzer,
    resetBuzzer,
    setMode,
    clearFinalWagers,
    clearFinalAnswers,
    setJoinLocked,
    removePlayer,
    syncTeams,
    approveNameChange,
    denyNameChange,
    renamePlayer,
    mapTeamAlias,
    resolveBoardTeamId,
    getExcludedBuzzerNames,
  };
}
