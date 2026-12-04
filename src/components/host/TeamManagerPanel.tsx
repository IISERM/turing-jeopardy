import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import type { ConnectedTeam } from '../../hooks/useBuzzer';
import { Users, Plus, RotateCcw, Radio } from 'lucide-react';
import { TeamCard } from './TeamCard';

const NEON_COLORS = [
  '#06b6d4', // Cyan
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#f43f5e', // Rose
  '#3b82f6', // Blue
  '#84cc16', // Lime
];

interface TeamManagerPanelProps {
  connectedTeams?: ConnectedTeam[];
}

export const TeamManagerPanel: React.FC<TeamManagerPanelProps> = ({ connectedTeams = [] }) => {
  const {
    teams,
    boardControlTeamId,
    addTeam,
    removeTeam,
    updateTeam,
    importBuzzerTeams,
    adjustScore,
    setBoardControl,
    resetGame,
  } = useGameStore();

  const [newTeamName, setNewTeamName] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || teams.length >= 8) return;
    const nextColor = NEON_COLORS[teams.length % NEON_COLORS.length];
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
            ({teams.length}/8)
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

          {/* Two-step Reset */}
          {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            aria-label="Reset Board and Scores"
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors duration-200 ease-in-out hover:bg-white/10"
            style={{
              background: 'var(--host-surface-3)',
              color: 'rgba(255, 255, 255, 0.7)',
            }}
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

      {/* ── Team Cards (fluid scrollable list) ── */}
      <div
        className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto pr-1"
        style={{
          scrollbarWidth: 'thin',
          borderRadius: 'var(--radius-card-inner)',
        }}
      >
        {teams.map((team) => (
          <TeamCard
            key={team.id}
            team={team}
            hasControl={team.id === boardControlTeamId}
            canRemove={teams.length > 2}
            onUpdate={(updates) => updateTeam(team.id, updates)}
            onAdjustScore={(delta) => adjustScore(team.id, delta)}
            onSetControl={() => setBoardControl(team.id)}
            onRemove={() => removeTeam(team.id)}
          />
        ))}
      </div>

      {/* ── Add Team Form (anchored to bottom) ── */}
      {teams.length < 8 && (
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
