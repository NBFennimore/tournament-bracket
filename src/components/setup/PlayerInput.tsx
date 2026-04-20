import { useState } from 'react';
import { useTournamentStore } from '../../store/tournamentStore';

export function PlayerInput() {
  const [inputValue, setInputValue] = useState('');
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const tournament = useTournamentStore((s) => s.tournament);
  const addPlayer = useTournamentStore((s) => s.addPlayer);
  const addPlayers = useTournamentStore((s) => s.addPlayers);
  const removePlayer = useTournamentStore((s) => s.removePlayer);
  const resetTournament = useTournamentStore((s) => s.resetTournament);

  const startSeeding = useTournamentStore((s) => s.confirmSeeding);
  // confirmSeeding() called after seeding step; we need to go to seeding phase first
  const setSeeding = () => {
    // We navigate to seeding by changing status
    useTournamentStore.setState((state) => ({
      tournament: state.tournament
        ? { ...state.tournament, status: 'seeding' }
        : null,
    }));
  };

  if (!tournament) return null;

  const handleAdd = () => {
    if (!inputValue.trim()) return;
    addPlayer(inputValue);
    setInputValue('');
  };

  const handlePasteImport = () => {
    const names = pasteText.split('\n').filter((n) => n.trim());
    addPlayers(names);
    setPasteText('');
    setPasteMode(false);
  };

  const players = tournament.players;
  const canProceed = players.length >= 2;

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2
              className="text-4xl tracking-widest"
              style={{ fontFamily: 'Bebas Neue', color: '#ffd700' }}
            >
              {tournament.name}
            </h2>
            <p className="text-xs tracking-[0.2em] uppercase mt-1" style={{ color: '#888899' }}>
              {tournament.format === 'double' ? 'Double Elimination' : 'Single Elimination'}
            </p>
          </div>
          <button
            onClick={resetTournament}
            className="text-xs tracking-[0.15em] uppercase px-3 py-1 transition-colors"
            style={{ color: '#888899', border: '1px solid #2a2a3a', borderRadius: '4px' }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = '#cc0000')}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = '#888899')}
          >
            RESET
          </button>
        </div>

        {/* Player count */}
        <div
          className="text-sm mb-5 px-3 py-2"
          style={{ background: '#12121a', border: '1px solid #2a2a3a', borderRadius: '4px', color: '#888899' }}
        >
          <span style={{ color: '#ffd700', fontFamily: 'Bebas Neue', fontSize: '1.1rem' }}>
            {players.length}
          </span>{' '}
          PLAYERS
          {players.length > 0 && (() => {
            let p = 1;
            while (p < players.length) p *= 2;
            const byes = p - players.length;
            return byes > 0 ? (
              <span style={{ color: '#888899' }}> · {byes} BYE{byes > 1 ? 'S' : ''}</span>
            ) : null;
          })()}
        </div>

        {/* Add player input */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Enter gamertag..."
            className="flex-1 px-4 py-3 text-sm outline-none transition-all"
            style={{
              background: '#12121a',
              border: '1px solid #2a2a3a',
              borderRadius: '4px',
              color: '#e8e8e8',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#00d4ff')}
            onBlur={(e) => (e.target.style.borderColor = '#2a2a3a')}
          />
          <button
            onClick={handleAdd}
            className="px-5 py-3 text-sm tracking-[0.1em] transition-all"
            style={{
              background: '#12121a',
              border: '1px solid #2a2a3a',
              borderRadius: '4px',
              color: '#00d4ff',
              fontFamily: 'Bebas Neue',
              letterSpacing: '0.1em',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) =>
              ((e.target as HTMLElement).style.borderColor = '#00d4ff')
            }
            onMouseLeave={(e) =>
              ((e.target as HTMLElement).style.borderColor = '#2a2a3a')
            }
          >
            ADD
          </button>
          <button
            onClick={() => setPasteMode((v) => !v)}
            className="px-4 py-3 text-xs tracking-[0.1em] transition-all"
            style={{
              background: pasteMode ? 'rgba(0,212,255,0.08)' : '#12121a',
              border: `1px solid ${pasteMode ? '#00d4ff' : '#2a2a3a'}`,
              borderRadius: '4px',
              color: pasteMode ? '#00d4ff' : '#888899',
              cursor: 'pointer',
            }}
            title="Paste a list of names"
          >
            PASTE
          </button>
        </div>

        {/* Paste area */}
        {pasteMode && (
          <div className="mb-3">
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={"Paste names here, one per line:\nPlayer1\nPlayer2\nPlayer3"}
              rows={6}
              className="w-full px-4 py-3 text-sm outline-none resize-none"
              style={{
                background: '#12121a',
                border: '1px solid #00d4ff',
                borderRadius: '4px',
                color: '#e8e8e8',
                fontFamily: 'Inter',
              }}
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={handlePasteImport}
                className="px-4 py-2 text-xs tracking-[0.1em]"
                style={{
                  background: '#00d4ff',
                  color: '#0a0a0f',
                  borderRadius: '4px',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'Bebas Neue',
                  letterSpacing: '0.1em',
                }}
              >
                IMPORT
              </button>
              <button
                onClick={() => setPasteMode(false)}
                className="px-4 py-2 text-xs tracking-[0.1em]"
                style={{
                  background: 'transparent',
                  color: '#888899',
                  borderRadius: '4px',
                  border: '1px solid #2a2a3a',
                  cursor: 'pointer',
                }}
              >
                CANCEL
              </button>
            </div>
          </div>
        )}

        {/* Player list */}
        {players.length > 0 && (
          <div
            className="mb-6 overflow-y-auto"
            style={{ maxHeight: '280px', border: '1px solid #2a2a3a', borderRadius: '4px' }}
          >
            {players.map((player, i) => (
              <div
                key={player.id}
                className="flex items-center justify-between px-4 py-2 transition-colors"
                style={{
                  borderBottom: i < players.length - 1 ? '1px solid #1a1a26' : 'none',
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLElement).style.background = '#12121a')
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLElement).style.background = 'transparent')
                }
              >
                <div className="flex items-center gap-3">
                  <span
                    className="text-xs w-6 text-right"
                    style={{ color: '#888899', fontFamily: 'Bebas Neue' }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm" style={{ color: '#e8e8e8' }}>
                    {player.name}
                  </span>
                </div>
                <button
                  onClick={() => removePlayer(player.id)}
                  className="text-xs transition-colors px-2"
                  style={{ color: '#2a2a3a', cursor: 'pointer', background: 'none', border: 'none' }}
                  onMouseEnter={(e) => ((e.target as HTMLElement).style.color = '#cc0000')}
                  onMouseLeave={(e) => ((e.target as HTMLElement).style.color = '#2a2a3a')}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Proceed button */}
        <button
          onClick={setSeeding}
          disabled={!canProceed}
          className="w-full py-4 text-base tracking-[0.2em] transition-all"
          style={{
            fontFamily: 'Bebas Neue',
            background: canProceed ? '#ffd700' : '#1a1a26',
            color: canProceed ? '#0a0a0f' : '#888899',
            borderRadius: '4px',
            border: `1px solid ${canProceed ? '#ffd700' : '#2a2a3a'}`,
            cursor: canProceed ? 'pointer' : 'not-allowed',
            letterSpacing: '0.15em',
          }}
        >
          {canProceed ? `SEED ${players.length} PLAYERS →` : 'ADD AT LEAST 2 PLAYERS'}
        </button>
      </div>
    </div>
  );
}
