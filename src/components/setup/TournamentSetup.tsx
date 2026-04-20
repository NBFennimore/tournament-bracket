import { useState } from 'react';
import type { TournamentFormat } from '../../types/tournament';
import { useTournamentStore } from '../../store/tournamentStore';
import { PlayerInput } from './PlayerInput';

export function TournamentSetup() {
  const [name, setName] = useState('');
  const [format, setFormat] = useState<TournamentFormat>('double');
  const createTournament = useTournamentStore((s) => s.createTournament);
  const tournament = useTournamentStore((s) => s.tournament);

  const handleCreate = () => {
    const n = name.trim() || 'Tournament';
    createTournament(n, format);
  };

  if (tournament) {
    return <PlayerInput />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-12">
          <h1
            className="text-7xl tracking-widest mb-2"
            style={{ fontFamily: 'Bebas Neue', color: '#ffd700', letterSpacing: '0.15em' }}
          >
            BRACKET
          </h1>
          <p className="text-sm tracking-[0.3em] uppercase" style={{ color: '#888899' }}>
            Tournament Manager
          </p>
        </div>

        <div className="space-y-6">
          {/* Tournament name */}
          <div>
            <label
              className="block text-xs tracking-[0.2em] uppercase mb-2"
              style={{ color: '#888899', fontFamily: 'Bebas Neue' }}
            >
              Tournament Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="EVO 2025 Street Fighter"
              className="w-full px-4 py-3 text-sm outline-none transition-all"
              style={{
                background: '#12121a',
                border: '1px solid #2a2a3a',
                borderRadius: '4px',
                color: '#e8e8e8',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#ffd700')}
              onBlur={(e) => (e.target.style.borderColor = '#2a2a3a')}
            />
          </div>

          {/* Format */}
          <div>
            <label
              className="block text-xs tracking-[0.2em] uppercase mb-3"
              style={{ color: '#888899', fontFamily: 'Bebas Neue' }}
            >
              Format
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  {
                    value: 'single' as TournamentFormat,
                    label: 'SINGLE ELIM',
                    desc: 'One loss and you\'re out',
                  },
                  {
                    value: 'double' as TournamentFormat,
                    label: 'DOUBLE ELIM',
                    desc: 'Two losses to be eliminated',
                  },
                ] as const
              ).map(({ value, label, desc }) => (
                <button
                  key={value}
                  onClick={() => setFormat(value)}
                  className="p-4 text-left transition-all"
                  style={{
                    background: format === value ? 'rgba(255,215,0,0.08)' : '#12121a',
                    border: `2px solid ${format === value ? '#ffd700' : '#2a2a3a'}`,
                    borderRadius: '4px',
                    color: format === value ? '#ffd700' : '#888899',
                    boxShadow: format === value ? '0 0 20px rgba(255,215,0,0.15)' : 'none',
                  }}
                >
                  <div
                    className="text-base mb-1"
                    style={{ fontFamily: 'Bebas Neue', letterSpacing: '0.1em' }}
                  >
                    {label}
                  </div>
                  <div className="text-xs" style={{ color: '#888899' }}>
                    {desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Create button */}
          <button
            onClick={handleCreate}
            className="w-full py-4 text-base tracking-[0.2em] transition-all"
            style={{
              fontFamily: 'Bebas Neue',
              background: '#ffd700',
              color: '#0a0a0f',
              borderRadius: '4px',
              border: 'none',
              cursor: 'pointer',
              letterSpacing: '0.15em',
            }}
            onMouseEnter={(e) =>
              ((e.target as HTMLElement).style.background = '#ffe84d')
            }
            onMouseLeave={(e) =>
              ((e.target as HTMLElement).style.background = '#ffd700')
            }
          >
            CREATE TOURNAMENT
          </button>
        </div>
      </div>
    </div>
  );
}
