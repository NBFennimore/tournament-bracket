import { useState } from 'react';
import type { TournamentFormat } from '../../types/tournament';
import { useTournamentStore } from '../../store/tournamentStore';
import { PlayerInput } from './PlayerInput';

export function TournamentSetup() {
  const [name, setName] = useState('');
  const [format, setFormat] = useState<TournamentFormat>('double');
  const [poolPlay, setPoolPlay] = useState(false);
  const [numPools, setNumPools] = useState(2);
  const [advancePerPool, setAdvancePerPool] = useState(2);

  const createTournament = useTournamentStore((s) => s.createTournament);
  const tournament = useTournamentStore((s) => s.tournament);

  const bracketSize = numPools * advancePerPool;
  const nextPow2 = (n: number) => { let p = 1; while (p < n) p *= 2; return p; };
  const targetBracket = nextPow2(bracketSize);
  const byes = targetBracket - bracketSize;

  const handleCreate = () => {
    const n = name.trim() || 'Tournament';
    createTournament(
      n,
      format,
      poolPlay ? { numPools, advancePerPool } : undefined
    );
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
                  { value: 'single' as TournamentFormat, label: 'SINGLE ELIM', desc: "One loss and you're out" },
                  { value: 'double' as TournamentFormat, label: 'DOUBLE ELIM', desc: 'Two losses to be eliminated' },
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
                  <div className="text-base mb-1" style={{ fontFamily: 'Bebas Neue', letterSpacing: '0.1em' }}>
                    {label}
                  </div>
                  <div className="text-xs" style={{ color: '#888899' }}>{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Pool play toggle */}
          <div>
            <button
              onClick={() => setPoolPlay((v) => !v)}
              className="w-full p-4 text-left transition-all flex items-center justify-between"
              style={{
                background: poolPlay ? 'rgba(0,212,255,0.06)' : '#12121a',
                border: `2px solid ${poolPlay ? '#00d4ff' : '#2a2a3a'}`,
                borderRadius: '4px',
              }}
            >
              <div>
                <div
                  className="text-base mb-1"
                  style={{ fontFamily: 'Bebas Neue', color: poolPlay ? '#00d4ff' : '#888899', letterSpacing: '0.1em' }}
                >
                  POOL PLAY
                </div>
                <div className="text-xs" style={{ color: '#666677' }}>
                  Round-robin pools before bracket — players auto-seeded by placement
                </div>
              </div>
              {/* Toggle pill */}
              <div
                style={{
                  width: '44px',
                  height: '24px',
                  borderRadius: '12px',
                  background: poolPlay ? '#00d4ff' : '#2a2a3a',
                  position: 'relative',
                  flexShrink: 0,
                  marginLeft: '16px',
                  transition: 'background 0.2s',
                }}
              >
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: '#fff',
                    position: 'absolute',
                    top: '3px',
                    left: poolPlay ? '23px' : '3px',
                    transition: 'left 0.2s',
                  }}
                />
              </div>
            </button>

            {/* Pool config */}
            {poolPlay && (
              <div
                className="mt-2 p-4 space-y-4"
                style={{ background: '#0d0d14', border: '1px solid #1a1a2a', borderRadius: '4px' }}
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      className="block text-xs tracking-[0.15em] uppercase mb-2"
                      style={{ color: '#888899', fontFamily: 'Bebas Neue' }}
                    >
                      Number of Pools
                    </label>
                    <select
                      value={numPools}
                      onChange={(e) => setNumPools(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm outline-none"
                      style={{
                        background: '#12121a',
                        border: '1px solid #2a2a3a',
                        borderRadius: '4px',
                        color: '#e8e8e8',
                      }}
                    >
                      {[2, 3, 4, 6, 8].map((n) => (
                        <option key={n} value={n}>{n} Pools</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      className="block text-xs tracking-[0.15em] uppercase mb-2"
                      style={{ color: '#888899', fontFamily: 'Bebas Neue' }}
                    >
                      Advance Per Pool
                    </label>
                    <select
                      value={advancePerPool}
                      onChange={(e) => setAdvancePerPool(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm outline-none"
                      style={{
                        background: '#12121a',
                        border: '1px solid #2a2a3a',
                        borderRadius: '4px',
                        color: '#e8e8e8',
                      }}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>Top {n}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Preview */}
                <div
                  className="text-xs px-3 py-2"
                  style={{
                    background: '#12121a',
                    borderRadius: '3px',
                    color: '#888899',
                    borderLeft: '2px solid #00d4ff',
                  }}
                >
                  <span style={{ color: '#00d4ff' }}>{numPools} pools</span>
                  {' × '}
                  <span style={{ color: '#00d4ff' }}>top {advancePerPool}</span>
                  {' = '}
                  <span style={{ color: '#e8e8e8' }}>{bracketSize} players</span>
                  {' → '}
                  <span style={{ color: '#ffd700' }}>{targetBracket}-player bracket</span>
                  {byes > 0 && (
                    <span style={{ color: '#555566' }}> ({byes} BYE{byes > 1 ? 's' : ''})</span>
                  )}
                </div>
              </div>
            )}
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
            onMouseEnter={(e) => ((e.target as HTMLElement).style.background = '#ffe84d')}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.background = '#ffd700')}
          >
            CREATE TOURNAMENT
          </button>
        </div>
      </div>
    </div>
  );
}
