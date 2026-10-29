import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Users, Plus, Trash2, Crown, RotateCcw } from 'lucide-react';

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

export const TeamManagerPanel: React.FC = () => {
  const {
    teams,
    boardControlTeamId,
    addTeam,
    removeTeam,
    updateTeam,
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
    <div className="flex flex-col gap-3 bg-slate-900/90 border border-slate-800 rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-400" />
          <h3 className="font-bold text-xs font-mono uppercase tracking-wider text-cyan-400">
            TEAMS & MANUAL SCORE OVERRIDE ({teams.length}/8)
          </h3>
        </div>

        {/* Inline Two-Step Reset Confirmation (No window.confirm) */}
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-rose-950 border border-slate-700 hover:border-rose-500/40 text-xs font-mono text-slate-300 hover:text-rose-300 flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3 h-3" /> Reset Board & Scores
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono text-rose-400">Confirm reset?</span>
            <button
              onClick={() => {
                resetGame();
                setConfirmReset(false);
              }}
              className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
            >
              Yes, Reset
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-xs"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Team Rows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {teams.map((team) => {
          const hasControl = team.id === boardControlTeamId;
          return (
            <div
              key={team.id}
              className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800"
              style={{ borderColor: hasControl ? team.color : undefined }}
            >
              {/* Color Picker + Editable Team Name */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <input
                  type="color"
                  value={team.color}
                  onChange={(e) => updateTeam(team.id, { color: e.target.value })}
                  className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 shrink-0"
                  title="Change Team Color"
                />
                <input
                  type="text"
                  value={team.name}
                  onChange={(e) => updateTeam(team.id, { name: e.target.value })}
                  className="w-full bg-transparent border-b border-transparent focus:border-cyan-500 text-xs font-bold text-slate-100 focus:outline-none truncate"
                />
              </div>

              {/* Manual Score Controls & Board Control Crown */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => adjustScore(team.id, -100)}
                  className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-rose-950 text-rose-300 font-mono text-xs border border-slate-700"
                  title="Subtract 100"
                >
                  -100
                </button>
                <input
                  type="number"
                  step={100}
                  value={team.score}
                  onChange={(e) => updateTeam(team.id, { score: Number(e.target.value) || 0 })}
                  className="w-20 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono font-bold text-xs text-center text-white"
                />
                <button
                  onClick={() => adjustScore(team.id, 100)}
                  className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-emerald-950 text-emerald-300 font-mono text-xs border border-slate-700"
                  title="Add 100"
                >
                  +100
                </button>

                <button
                  onClick={() => setBoardControl(team.id)}
                  className={`p-1.5 rounded border transition ${
                    hasControl
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                  title="Give Board Control"
                >
                  <Crown className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => removeTeam(team.id)}
                  disabled={teams.length <= 2}
                  className="p-1.5 rounded bg-slate-900 hover:bg-rose-950 text-slate-500 hover:text-rose-400 disabled:opacity-30 transition"
                  title="Remove Team"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Team Form */}
      {teams.length < 8 && (
        <form onSubmit={handleAddTeam} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
            placeholder="New team name (e.g., Team Church-Turing)..."
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Team
          </button>
        </form>
      )}
    </div>
  );
};
