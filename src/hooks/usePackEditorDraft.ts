import React, { useEffect, useRef, useState } from 'react';
import {
  Clue,
  FinalJeopardyClue,
  PlayableRoundKey,
  QuestionPack,
  RoundType,
} from '../types/game';
import { SAMPLE_PACK } from '../data/samplePack';
import {
  MAX_ROUNDS,
  PLAYABLE_ROUND_KEYS,
  compactPackRounds,
  createDefaultRoundCategories,
  getAvailablePlayableRounds,
  getRoundCategories,
  getRoundNumber,
  removeRoundFromPack,
} from '../utils/rounds';

export function usePackEditorDraft(initialPack: QuestionPack, loadPack: (pack: QuestionPack) => void, onClose?: () => void) {
  const [draft, setDraft] = useState<QuestionPack>(() =>
    compactPackRounds(JSON.parse(JSON.stringify(initialPack)))
  );
  const [activeRound, setActiveRound] = useState<RoundType>('round1');
  const [activeCatIdx, setActiveCatIdx] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const availableRounds = getAvailablePlayableRounds(draft);
  const activeCategories = getRoundCategories(draft, activeRound);
  const safeCatIdx = activeCatIdx < activeCategories.length ? activeCatIdx : 0;
  const currentCat = activeRound !== 'final' ? activeCategories[safeCatIdx] || null : null;

  const showNotification = (text: string, isError = false) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setStatusMsg({ text, isError });
    toastTimerRef.current = window.setTimeout(() => {
      setStatusMsg(null);
      toastTimerRef.current = null;
    }, 3000);
  };

  const selectRound = (round: RoundType) => {
    setActiveRound(round);
    setActiveCatIdx(0);
  };

  const addRound = () => {
    if (availableRounds.length >= MAX_ROUNDS) {
      showNotification(`Maximum of ${MAX_ROUNDS} rounds reached.`, true);
      return;
    }
    const nextIdx = availableRounds.length;
    const nextKey = PLAYABLE_ROUND_KEYS[nextIdx];
    const nextRoundNum = nextIdx + 1;
    const newCategories = createDefaultRoundCategories(nextRoundNum, draft.round1.length || 5);
    setDraft((prev) => ({ ...prev, [nextKey]: newCategories }));
    setActiveRound(nextKey);
    setActiveCatIdx(0);
    showNotification(`Added Round ${nextRoundNum} (${nextRoundNum}/${MAX_ROUNDS}).`);
  };

  const removeRound = (target: PlayableRoundKey) => {
    if (target === 'round1') return;
    const removedNum = getRoundNumber(target);
    setDraft((prev) => removeRoundFromPack(prev, target));
    if (activeRound === target) {
      setActiveRound(PLAYABLE_ROUND_KEYS[Math.max(0, removedNum - 2)]);
      setActiveCatIdx(0);
    } else if (activeRound !== 'final' && getRoundNumber(activeRound) > removedNum) {
      setActiveRound(PLAYABLE_ROUND_KEYS[getRoundNumber(activeRound) - 2]);
    }
    showNotification(`Removed Round ${removedNum}.`);
  };

  const updateCategoryTitle = (title: string) => {
    if (activeRound === 'final') return;
    setDraft((prev) => {
      const cats = [...(prev[activeRound] || [])];
      if (!cats[safeCatIdx]) return prev;
      cats[safeCatIdx] = { ...cats[safeCatIdx], title };
      return { ...prev, [activeRound]: cats };
    });
  };

  const updateClueField = <K extends keyof Clue>(clueIdx: number, field: K, value: Clue[K]) => {
    if (activeRound === 'final') return;
    setDraft((prev) => {
      const cats = [...(prev[activeRound] || [])];
      if (!cats[safeCatIdx]) return prev;
      const clues = [...cats[safeCatIdx].clues];
      clues[clueIdx] = { ...clues[clueIdx], [field]: value };
      cats[safeCatIdx] = { ...cats[safeCatIdx], clues };
      return { ...prev, [activeRound]: cats };
    });
  };

  const updateFinalJeopardy = <K extends keyof FinalJeopardyClue>(field: K, value: FinalJeopardyClue[K]) => {
    setDraft((prev) => ({ ...prev, finalJeopardy: { ...prev.finalJeopardy, [field]: value } }));
  };

  const exportJson = () => {
    const cleanPack = compactPackRounds(draft);
    const blob = new Blob([JSON.stringify(cleanPack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cleanPack.id || 'turing-jeopardy-pack'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Exported pack JSON successfully.');
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string) as QuestionPack;
        if (Array.isArray(parsed.round1) && parsed.round1.length > 0 && parsed.finalJeopardy) {
          setDraft(compactPackRounds(parsed));
          setActiveRound('round1');
          setActiveCatIdx(0);
          showNotification('Pack loaded into editor. Click "Apply to Game" to activate.');
        } else {
          showNotification('Invalid pack format: Missing round1 or finalJeopardy.', true);
        }
      } catch {
        showNotification('Failed to parse JSON file.', true);
      }
    };
    reader.readAsText(file);
  };

  const resetToSample = () => {
    setDraft(JSON.parse(JSON.stringify(SAMPLE_PACK)));
    setActiveRound('round1');
    setActiveCatIdx(0);
    showNotification('Reset to sample pack.');
  };

  const applyToGame = () => {
    loadPack(compactPackRounds(draft));
    showNotification('Applied pack to live game & reset board.');
    if (onClose) setTimeout(onClose, 600);
  };

  return {
    draft, setDraft, activeRound, activeCategories, safeCatIdx, currentCat,
    availableRounds, statusMsg, dismissStatus: () => setStatusMsg(null),
    setActiveCatIdx, selectRound, addRound, removeRound,
    updateCategoryTitle, updateClueField, updateFinalJeopardy,
    exportJson, importJson, resetToSample, applyToGame,
  };
}
