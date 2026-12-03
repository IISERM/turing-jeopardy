import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import EVENTS from '../shared/events.js';

export type BuzzerRoundState =
  | typeof EVENTS.ROUND_IDLE
  | typeof EVENTS.ROUND_OPEN
  | typeof EVENTS.ROUND_CLOSED;

export interface BuzzEntry {
  teamName: string;
  rank: number;
  timestamp: string;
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
  buzzes: BuzzEntry[];
}

export interface UseBuzzerResult {
  isConnected: boolean;
  connectionError: string | null;
  roundState: BuzzerRoundState;
  buzzedTeam: string | null;
  buzzQueue: BuzzEntry[];
  connectedTeams: ConnectedTeam[];
  pendingNameChanges: NameChangeRequest[];
  openBuzzer: () => void;
  armBuzzer: () => void;
  closeBuzzer: () => void;
  resetBuzzer: () => void;
  approveNameChange: (requestId: string) => void;
  denyNameChange: (requestId: string) => void;
}

const getDefaultAdminUrl = (): string => {
  if (typeof window !== 'undefined' && window.location.hostname) {
    return `http://${window.location.hostname}:3000/admin`;
  }
  return 'http://localhost:3000/admin';
};

export function useBuzzer(adminUrl: string = getDefaultAdminUrl()): UseBuzzerResult {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [roundState, setRoundState] = useState<BuzzerRoundState>(EVENTS.ROUND_IDLE);
  const [buzzQueue, setBuzzQueue] = useState<BuzzEntry[]>([]);
  const [connectedTeams, setConnectedTeams] = useState<ConnectedTeam[]>([]);
  const [pendingNameChanges, setPendingNameChanges] = useState<NameChangeRequest[]>([]);

  useEffect(() => {
    const socket = io(adminUrl, { autoConnect: true });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setConnectionError(null);
    });
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('connect_error', (err: Error) => {
      setIsConnected(false);
      setConnectionError(err.message);
      console.warn('[Buzzer] Connection error:', err.message);
    });

    socket.on(EVENTS.SERVER_ROUND_STATE, (data: RoundStatePayload) => {
      setRoundState(data.state);
      const sorted = [...(data.buzzes ?? [])].sort((a, b) => a.rank - b.rank);
      setBuzzQueue(sorted);
    });

    socket.on(EVENTS.SERVER_BUZZ_RECEIVED, (buzz: BuzzEntry) => {
      setBuzzQueue((prev) => {
        if (prev.some((b) => b.teamName === buzz.teamName && b.rank === buzz.rank)) {
          return prev;
        }
        return [...prev, buzz].sort((a, b) => a.rank - b.rank);
      });
    });

    socket.on(EVENTS.SERVER_PLAYER_LIST, (players: ConnectedTeam[]) => {
      setConnectedTeams((players ?? []).filter((p) => p.online));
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
  }, [adminUrl]);

  const openBuzzer = useCallback(() => {
    socketRef.current?.emit(EVENTS.ADMIN_OPEN_BUZZER);
  }, []);

  const closeBuzzer = useCallback(() => {
    socketRef.current?.emit(EVENTS.ADMIN_CLOSE_BUZZER);
  }, []);

  const resetBuzzer = useCallback(() => {
    socketRef.current?.emit(EVENTS.ADMIN_RESET_ROUND);
  }, []);

  const approveNameChange = useCallback((requestId: string) => {
    socketRef.current?.emit(EVENTS.ADMIN_APPROVE_NAME_CHANGE, { requestId });
    setPendingNameChanges((prev) => prev.filter((r) => r.requestId !== requestId));
  }, []);

  const denyNameChange = useCallback((requestId: string) => {
    socketRef.current?.emit(EVENTS.ADMIN_DENY_NAME_CHANGE, { requestId });
    setPendingNameChanges((prev) => prev.filter((r) => r.requestId !== requestId));
  }, []);

  const buzzedTeam = buzzQueue.length > 0 ? buzzQueue[0].teamName : null;

  return {
    isConnected,
    connectionError,
    roundState,
    buzzedTeam,
    buzzQueue,
    connectedTeams,
    pendingNameChanges,
    openBuzzer,
    armBuzzer: openBuzzer,
    closeBuzzer,
    resetBuzzer,
    approveNameChange,
    denyNameChange,
  };
}
