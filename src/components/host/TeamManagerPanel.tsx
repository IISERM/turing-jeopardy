import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import type { ConnectedTeam } from '../../hooks/useBuzzer';
import { Users, Plus, RotateCcw, Radio, Search } from 'lucide-react';
import { TeamCard } from './TeamCard';
import { MAX_TEAMS, TEAM_COLORS, getSortedTeamsWithRank } from '../../utils/teams';

interface TeamManagerPanelProps {
  connectedTeams?: ConnectedTeam[];
}

export const TeamManagerPanel: React.FC<TeamManagerPanelProps> = ({ connectedTeams = [] }) => {
  const {
    teams, boardControlTeamId,
    addTeam, removeTeam, updateTeam, importBuzzerTeams, adjustScore, setBoardControl, resetGame,
  } = useGameStore();

  const [newTeamName, setNewTeamName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [frozenIds, setFrozenIds] = useState<string[] | null>(null);

  const rankedTeams = useMemo(() => getSortedTeamsWithRank(teams), [teams]);

  const orderedTeams = useMemo(() => {
    if (!frozenIds) return rankedTeams;
    const rankMap = new Map(rankedTeams.map((entry) => [entry.team.id, entry]));
    const kept = frozenIds
      .map((id) => rankMap.get(id))
      .filter((entry): entry is NonNullable<typeof entry> => !!entry);
    const keptSet = new Set(kept.map((e) => e.team.id));
    const added = rankedTeams.filter((e) => !keptSet.has(e.team.id));
    return [...kept, ...added];
  }, [rankedTeams, frozenIds]);

  const visibleTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orderedTeams;
    return orderedTeams.filter(({ team }) => team.name.toLowerCase().includes(q));
  }, [orderedTeams, searchQuery]);

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || teams.length >= MAX_TEAMS) return;
    const nextColor = TEAM_COLORS[teams.length % TEAM_COLORS.length];
    addTeam(newTeamName.trim(), nextColor);
    setNewTeamName('');
  };

  return (
    <div
      className="flex flex-col gap-3 h-full min-h-0"
      style={{
        background: 'var(--host-surface-1)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--host-card-padding)',
      }}
    >
      {/* ── Panel Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1 shrink-0">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-turing-hotpink" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Teams &amp; Score Override
          </h3>
          <span
            className="text-xs font-medium tabular-nums"
            style={{ color: 'var(--host-text-subtle)' }}
          >
            ({teams.length}/{MAX_TEAMS})
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {connectedTeams.length >= 2 && (
            <button
              type="button"
              onClick={() => importBuzzerTeams(connectedTeams)}
              title="Replace/sync board teams from connected buzzer players"
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors bg-emerald-500/15 hover:bg-emerald-500/25 text-award"
            >
              <Radio className="w-3 h-3" />
              Sync Buzzer
            </button>
          )}

          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              aria-label="Reset Board and Scores"
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors duration-200 ease-in-out hover:bg-white/10"
              style={{ background: 'var(--host-surface-3)', color: 'rgba(255, 255, 255, 0.7)' }}
            >
              <RotateCcw className="w-3 h-3" />
              Reset Board &amp; Scores
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-rose-300">Confirm reset?</span>
              <button
                onClick={() => {
                  resetGame();
                  setConfirmReset(false);
                }}
                className="px-3 py-1 rounded-full text-white text-xs font-bold bg-rose-600/80 hover:bg-rose-600 transition-colors duration-200"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded-full text-xs transition-colors duration-200"
                style={{ background: 'var(--host-surface-3)', color: 'rgba(255, 255, 255, 0.7)' }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Filter when > 8 teams ── */}
      {teams.length > 8 && (
        <div className="relative shrink-0">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter teams..."
            aria-label="Filter teams"
            className="w-full pl-9 pr-4 py-1.5 rounded-full text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60"
            style={{ background: 'var(--host-surface-2)' }}
          />
        </div>
      )}

      {/* ── Team Cards (sorted by points, scrollable) ── */}
      <motion.div
        layoutScroll
        className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto pr-1"
        style={{ scrollbarWidth: 'thin', borderRadius: 'var(--radius-card-inner)' }}
      >
        {visibleTeams.map(({ team, rank }) => (
          <TeamCard
            key={team.id}
            team={team}
            rank={rank}
            hasControl={team.id === boardControlTeamId}
            canRemove={teams.length > 2}
            onUpdate={(updates) => updateTeam(team.id, updates)}
            onAdjustScore={(delta) => adjustScore(team.id, delta)}
            onSetControl={() => setBoardControl(team.id)}
            onRemove={() => removeTeam(team.id)}
            onInputFocus={() => setFrozenIds((prev) => prev ?? rankedTeams.map((r) => r.team.id))}
            onInputBlur={() => setFrozenIds(null)}
          />
        ))}
      </motion.div>

      {/* ── Add Team Form (anchored to bottom) ── */}
      {teams.length < MAX_TEAMS && (
        <form onSubmit={handleAddTeam} className="flex items-center gap-2 pt-1 shrink-0">
          <input
            type="text"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
            placeholder="New team name..."
            aria-label="New team name"
            className="flex-1 px-4 py-2 rounded-full text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-turing-hotpink/60"
            style={{ background: 'var(--host-surface-2)' }}
          />
          <button
            type="submit"
            aria-label="Add team"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-turing-hotpink hover:bg-turing-hotpink-hover text-white transition-colors duration-200 ease-in-out shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Team
          </button>
        </form>
      )}
    </div>
  );
};
