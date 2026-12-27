import type { Team } from '../types/game';

export interface ProbableMatchResult {
  isLikelyCorrect: boolean;
  matchedToken: string | null;
}

export interface RankedFinalTeam {
  team: Team;
  rank: number;
  match: ProbableMatchResult;
}

export function normalizeForMatch(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function parseProbableAnswersInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[\n,]+/)) {
    const cleaned = part.trim().replace(/\s+/g, ' ');
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }
  return result;
}

export function matchProbableAnswer(
  answer: string | undefined,
  probableAnswers: string[] | undefined
): ProbableMatchResult {
  if (!answer || !probableAnswers || probableAnswers.length === 0) {
    return { isLikelyCorrect: false, matchedToken: null };
  }
  const normalizedAnswer = normalizeForMatch(answer);
  if (!normalizedAnswer) {
    return { isLikelyCorrect: false, matchedToken: null };
  }
  for (const token of probableAnswers) {
    const normalizedToken = normalizeForMatch(token);
    if (!normalizedToken) continue;
    if (normalizedAnswer.includes(normalizedToken)) {
      return { isLikelyCorrect: true, matchedToken: token.trim() };
    }
  }
  return { isLikelyCorrect: false, matchedToken: null };
}

/** Pins likely-correct answers to the top, then submitted answers, then existing rank order. */
export function sortFinalJeopardyTeams(
  rankedTeams: Array<{ team: Team; rank: number }>,
  probableAnswers: string[] | undefined
): RankedFinalTeam[] {
  return rankedTeams
    .map((entry) => ({
      ...entry,
      match: matchProbableAnswer(entry.team.finalAnswer, probableAnswers),
    }))
    .sort((a, b) => {
      if (a.match.isLikelyCorrect !== b.match.isLikelyCorrect) {
        return a.match.isLikelyCorrect ? -1 : 1;
      }
      const aHas = !!(a.team.finalAnswer && a.team.finalAnswer.trim());
      const bHas = !!(b.team.finalAnswer && b.team.finalAnswer.trim());
      if (aHas !== bHas) {
        return aHas ? -1 : 1;
      }
      return a.rank - b.rank;
    });
}
