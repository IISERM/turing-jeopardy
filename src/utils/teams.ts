import type { Team } from '../types/game';

export const MAX_TEAMS = 32;
export const STAGE_PODIUM_LIMIT = 8;

/** 32 high-contrast colors on dark backgrounds; first 8 preserve legacy NEON_COLORS order. */
export const TEAM_COLORS: readonly string[] = [
  '#06b6d4', // Cyan
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#f43f5e', // Rose
  '#3b82f6', // Blue
  '#84cc16', // Lime
  '#14b8a6', // Teal
  '#f97316', // Orange
  '#eab308', // Yellow
  '#a855f7', // Purple
  '#ef4444', // Red
  '#22c55e', // Green
  '#0ea5e9', // Sky
  '#d946ef', // Fuchsia
  '#38bdf8', // Light Sky
  '#fb923c', // Light Orange
  '#34d399', // Mint
  '#f472b6', // Hot Pink
  '#818cf8', // Indigo
  '#a3e635', // Chartreuse
  '#2dd4bf', // Aqua
  '#fbbf24', // Gold
  '#c084fc', // Lavender
  '#fb7185', // Coral
  '#60a5fa', // Cornflower
  '#4ade80', // Neon Green
  '#e879f9', // Orchid
  '#facc15', // Canary
  '#67e8f9', // Ice Cyan
  '#fda4af', // Salmon
];

export interface RankedTeam {
  team: Team;
  rank: number;
  originalIndex: number;
}

/**
 * Sorts teams by descending score with deterministic tie-breaking (original order)
 * and assigns standard competition ranks (1, 1, 3, ...).
 */
export function getSortedTeamsWithRank(teams: Team[]): RankedTeam[] {
  const indexed = teams.map((team, originalIndex) => ({ team, originalIndex }));
  indexed.sort((a, b) => b.team.score - a.team.score || a.originalIndex - b.originalIndex);

  let currentRank = 1;
  return indexed.map((entry, idx) => {
    if (idx > 0 && entry.team.score < indexed[idx - 1].team.score) {
      currentRank = idx + 1;
    }
    return {
      team: entry.team,
      rank: currentRank,
      originalIndex: entry.originalIndex,
    };
  });
}
