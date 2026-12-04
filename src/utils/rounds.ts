import { Category, PlayableRoundKey, QuestionPack, RoundType } from '../types/game';

export const MAX_ROUNDS = 5;

export const PLAYABLE_ROUND_KEYS: readonly PlayableRoundKey[] = [
  'round1',
  'round2',
  'round3',
  'round4',
  'round5',
] as const;

const CLUE_BASE_POINTS = [100, 200, 300, 400, 500];

export function getRoundNumber(round: PlayableRoundKey): number {
  return PLAYABLE_ROUND_KEYS.indexOf(round) + 1;
}

export function getRoundCategories(pack: QuestionPack, round: RoundType): Category[] {
  if (round === 'final') return [];
  return pack[round] || [];
}

export function getAvailablePlayableRounds(pack: QuestionPack): PlayableRoundKey[] {
  return PLAYABLE_ROUND_KEYS.filter((key) => {
    if (key === 'round1') return true;
    const cats = pack[key];
    return Array.isArray(cats) && cats.length > 0;
  });
}

export function getRoundShortLabel(round: RoundType): string {
  if (round === 'final') return 'Final';
  return `Round ${getRoundNumber(round)}`;
}

export function getRoundHistoryLabel(round: RoundType): string {
  if (round === 'round1') return 'Single Jeopardy';
  if (round === 'round2') return 'Double Jeopardy';
  if (round === 'final') return 'Final Jeopardy';
  return `Round ${getRoundNumber(round)}`;
}

export function getRoundBadge(round: RoundType): string {
  if (round === 'final') return 'FINAL';
  return `R${getRoundNumber(round)}`;
}

export function createDefaultRoundCategories(
  roundNumber: number,
  categoryCount = 5
): Category[] {
  const count = Math.min(6, Math.max(1, categoryCount));
  const suffix = Math.random().toString(36).slice(2, 6);

  return Array.from({ length: count }, (_, catIdx) => {
    const catNum = catIdx + 1;
    return {
      id: `r${roundNumber}-cat-${catNum}-${suffix}`,
      title: `CATEGORY ${catNum}`,
      clues: CLUE_BASE_POINTS.map((basePts, clueIdx) => {
        const points = basePts * roundNumber;
        return {
          id: `r${roundNumber}-c${catNum}-q${clueIdx + 1}-${suffix}`,
          points,
          clueText: '',
          answerText: '',
        };
      }),
    };
  });
}

export function compactPackRounds(pack: QuestionPack): QuestionPack {
  const extraRounds = PLAYABLE_ROUND_KEYS.slice(1)
    .map((key) => pack[key])
    .filter((cats): cats is Category[] => Array.isArray(cats) && cats.length > 0);

  const next: QuestionPack = {
    id: pack.id,
    title: pack.title,
    author: pack.author,
    createdAt: pack.createdAt,
    round1: pack.round1,
    finalJeopardy: pack.finalJeopardy,
  };

  extraRounds.forEach((cats, idx) => {
    const key = PLAYABLE_ROUND_KEYS[idx + 1];
    if (key) next[key] = cats;
  });

  return next;
}

export function removeRoundFromPack(
  pack: QuestionPack,
  targetRound: PlayableRoundKey
): QuestionPack {
  if (targetRound === 'round1') return pack;
  const clone: QuestionPack = { ...pack };
  delete clone[targetRound];
  return compactPackRounds(clone);
}
