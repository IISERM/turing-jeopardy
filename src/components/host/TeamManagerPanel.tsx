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
    <div
      className="flex flex-col gap-3 rounded-xl p-4"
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
          <Users className="w-4 h-4" style={{ color: '#60A5FA' }} />
          <h3
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: '#60A5FA', fontFamily: 'var(--font-mono)' }}
          >
            Teams &amp; Score Override
          </h3>
          <span className="text-xs" style={{ color: '#475569', fontFamily: 'var(--font-mono)' }}>
            ({teams.length}/8)
          </span>
        </div>

        {/* Two-step Reset */}
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono transition-colors"
            style={{
              background: 'var(--color-neutral-btn)',
              color: '#94A3B8',
              border: '1px solid var(--color-host-hairline)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#FDA4AF')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#94A3B8')}
          >
            <RotateCcw className="w-3 h-3" />
            Reset Board &amp; Scores
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono" style={{ color: '#FDA4AF' }}>Confirm reset?</span>
            <button
              onClick={() => { resetGame(); setConfirmReset(false); }}
              className="px-2 py-0.5 rounded text-white text-xs font-bold"
              style={{ background: 'var(--color-deduct)' }}
            >
              Yes
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-2 py-0.5 rounded text-xs"
              style={{ background: 'var(--color-neutral-btn)', color: '#94A3B8' }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* ── Team Cards (2-line layout — names NEVER truncate) ── */}
      <div className="flex flex-col gap-2">
        {teams.map((team) => {
          const hasControl = team.id === boardControlTeamId;
          return (
            <div
              key={team.id}
              className="flex flex-col rounded-lg overflow-hidden"
              style={{
                background: 'var(--color-host-canvas)',
                border: hasControl
                  ? `2px solid ${team.color}`
                  : '1px solid var(--color-host-hairline)',
              }}
            >
              {/* Active board-control gold top bar */}
              {hasControl && (
                <div className="h-0.5 w-full" style={{ background: 'var(--color-gold)' }} />
              )}

              {/* ── Line 1: Color dot + Full editable team name + Score + Crown ── */}
              <div className="flex items-center gap-2 px-3 pt-2.5 pb-1 min-w-0">
                {/* Color picker swatch */}
                <input
                  type="color"
                  value={team.color}
                  onChange={(e) => updateTeam(team.id, { color: e.target.value })}
                  className="w-5 h-5 rounded cursor-pointer shrink-0 border-0 bg-transparent"
                  title="Change Team Color"
                />

                {/* Full team name — editable, full width, never truncated */}
                <input
                  type="text"
                  value={team.name}
                  onChange={(e) => updateTeam(team.id, { name: e.target.value })}
                  className="flex-1 min-w-0 bg-transparent text-sm font-bold focus:outline-none"
                  style={{
                    color: team.color,
                    borderBottom: '1px solid transparent',
                    fontFamily: 'var(--font-display)',
                  }}
                  onFocus={(e) =>
                    (e.currentTarget.style.borderBottomColor = team.color)
                  }
                  onBlur={(e) =>
                    (e.currentTarget.style.borderBottomColor = 'transparent')
                  }
                />

                {/* Current score (read-only display) */}
                <span
                  className="shrink-0 text-base font-black tabular-nums"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    color: team.score < 0 ? '#FB7185' : '#F1F5F9',
                    minWidth: '4rem',
                    textAlign: 'right',
                  }}
                >
                  {team.score.toLocaleString()}
                </span>

                {/* Crown — sets board control */}
                <button
                  onClick={() => setBoardControl(team.id)}
                  className="shrink-0 p-1 rounded transition-colors"
                  style={{
                    background: hasControl ? 'rgba(255,208,38,0.15)' : 'transparent',
                    border: hasControl
                      ? '1px solid var(--color-gold)'
                      : '1px solid var(--color-host-hairline)',
                    color: hasControl ? 'var(--color-gold)' : '#475569',
                  }}
                  title="Give Board Control"
                >
                  <Crown className="w-3.5 h-3.5" />
                </button>

                {/* Remove team */}
                <button
                  onClick={() => removeTeam(team.id)}
                  disabled={teams.length <= 2}
                  className="shrink-0 p-1 rounded transition-colors disabled:opacity-25"
                  style={{
                    background: 'transparent',
                    color: '#475569',
                    border: '1px solid transparent',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#FB7185')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')}
                  title="Remove Team"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* ── Line 2: Score adjustment controls ── */}
              <div className="flex items-center gap-1.5 px-3 pb-2.5">
                <button
                  onClick={() => adjustScore(team.id, -100)}
                  className="px-2 py-1 rounded text-xs font-bold font-mono transition-colors"
                  style={{
                    background: 'rgba(244,63,94,0.12)',
                    color: 'var(--color-deduct)',
                    border: '1px solid rgba(244,63,94,0.3)',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = 'rgba(244,63,94,0.25)')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = 'rgba(244,63,94,0.12)')
                  }
                >
                  −100
                </button>

                {/* Direct score edit input */}
                <input
                  type="number"
                  step={100}
                  value={team.score}
                  onChange={(e) =>
                    updateTeam(team.id, { score: Number(e.target.value) || 0 })
                  }
                  className="flex-1 min-w-0 px-2 py-1 rounded text-center text-sm font-black tabular-nums focus:outline-none"
                  style={{
                    background: 'var(--color-host-panel)',
                    border: '1px solid var(--color-host-hairline)',
                    color: team.score < 0 ? '#FB7185' : '#F1F5F9',
                    fontFamily: 'var(--font-mono)',
                  }}
                />

                <button
                  onClick={() => adjustScore(team.id, 100)}
                  className="px-2 py-1 rounded text-xs font-bold font-mono transition-colors"
                  style={{
                    background: 'rgba(16,185,129,0.12)',
                    color: 'var(--color-award)',
                    border: '1px solid rgba(16,185,129,0.3)',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = 'rgba(16,185,129,0.25)')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = 'rgba(16,185,129,0.12)')
                  }
                >
                  +100
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Add Team Form ── */}
      {teams.length < 8 && (
        <form onSubmit={handleAddTeam} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
            placeholder="New team name..."
            className="flex-1 px-3 py-1.5 rounded-lg text-xs focus:outline-none"
            style={{
              background: 'var(--color-host-canvas)',
              border: '1px solid var(--color-host-hairline)',
              color: '#E2E8F0',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#60A5FA')}
            onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--color-host-hairline)')}
          />
          <button
            type="submit"
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
            style={{ background: '#1D4ED8', color: '#fff' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#2563EB')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#1D4ED8')}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Team
          </button>
        </form>
      )}
    </div>
  );
};
