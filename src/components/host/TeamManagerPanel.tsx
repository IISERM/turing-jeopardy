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
      className="flex flex-col gap-3 rounded-xl p-4 h-full min-h-0"
      style={{
        background: 'var(--color-host-panel)',
        border: '1px solid var(--color-host-hairline)',
        fontFamily: 'var(--font-display)',
      }}
    >
      {/* ── Panel Header ── */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-2.5"
        style={{ borderBottom: '1px solid var(--color-host-hairline)' }}
      >
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-400" />
          <h3
            className="text-xs font-bold uppercase tracking-wider text-blue-400"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Teams &amp; Score Override
          </h3>
          <span
            className="text-xs"
            style={{ color: 'rgba(255, 255, 255, 0.4)', fontFamily: 'var(--font-mono)' }}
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
              className="flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-award"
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
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors duration-200 ease-in-out hover:bg-white/10"
            style={{
              background: 'var(--color-neutral-btn)',
              color: 'rgba(255, 255, 255, 0.6)',
              border: '1px solid var(--color-host-hairline)',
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
              className="px-2 py-0.5 rounded text-white text-xs font-bold bg-rose-600/80 hover:bg-rose-600 transition-colors duration-200"
            >
              Yes
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-2 py-0.5 rounded text-xs transition-colors duration-200"
              style={{ background: 'var(--color-neutral-btn)', color: 'rgba(255, 255, 255, 0.6)' }}
            >
              Cancel
            </button>
          </div>
        )}
        </div>
      </div>

      {/* ── Team Cards (fluid scrollable list) ── */}
      <div className="flex flex-col gap-2 flex-1 min-h-0 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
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
            className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-host-canvas border border-host-hairline text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
          />
          <button
            type="submit"
            aria-label="Add team"
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors duration-200 ease-in-out"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Team
          </button>
        </form>
      )}
    </div>
  );
};
