import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { PoolMatch, Player } from '../../types/tournament';

interface PoolScoreModalProps {
  match: PoolMatch;
  players: Map<string, Player>;
  onConfirm: (winnerId: string, score?: { p1: number; p2: number }) => void;
  onClear: () => void;
  onClose: () => void;
}

export function PoolScoreModal({ match, players, onConfirm, onClear, onClose }: PoolScoreModalProps) {
  const [p1Score, setP1Score] = useState('');
  const [p2Score, setP2Score] = useState('');

  const p1 = players.get(match.player1Id);
  const p2 = players.get(match.player2Id);
  const isComplete = match.status === 'complete';

  useEffect(() => {
    if (match.score) {
      setP1Score(String(match.score.p1));
      setP2Score(String(match.score.p2));
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [match.id]);

  const scoreObj =
    p1Score !== '' && p2Score !== ''
      ? { p1: Number(p1Score), p2: Number(p2Score) }
      : undefined;

  const handleWin = (winnerId: string) => onConfirm(winnerId, scoreObj);

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', zIndex: 50 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-sm mx-4 p-6"
        style={{ background: '#12121a', border: '1px solid #2a2a3a', borderRadius: '6px' }}
      >
        <div
          className="text-xs tracking-[0.3em] uppercase mb-5 text-center"
          style={{ fontFamily: 'Bebas Neue', color: '#00d4ff' }}
        >
          Pool Match
        </div>

        {/* Score inputs */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 text-center">
            <div className="text-xs mb-2 truncate" style={{ color: '#888899' }}>{p1?.name}</div>
            <input
              type="number"
              min={0}
              value={p1Score}
              onChange={(e) => setP1Score(e.target.value)}
              placeholder="—"
              className="w-full text-center py-2 text-lg outline-none"
              style={{
                background: '#0d0d14',
                border: '1px solid #2a2a3a',
                borderRadius: '4px',
                color: '#e8e8e8',
                fontFamily: 'Bebas Neue',
              }}
            />
          </div>
          <span style={{ color: '#333344', fontFamily: 'Bebas Neue', paddingTop: '24px' }}>VS</span>
          <div className="flex-1 text-center">
            <div className="text-xs mb-2 truncate" style={{ color: '#888899' }}>{p2?.name}</div>
            <input
              type="number"
              min={0}
              value={p2Score}
              onChange={(e) => setP2Score(e.target.value)}
              placeholder="—"
              className="w-full text-center py-2 text-lg outline-none"
              style={{
                background: '#0d0d14',
                border: '1px solid #2a2a3a',
                borderRadius: '4px',
                color: '#e8e8e8',
                fontFamily: 'Bebas Neue',
              }}
            />
          </div>
        </div>

        {/* Winner buttons */}
        <div className="space-y-2 mb-3">
          {[
            { player: p1, winnerId: match.player1Id },
            { player: p2, winnerId: match.player2Id },
          ].map(({ player, winnerId }) => (
            <button
              key={winnerId}
              onClick={() => handleWin(winnerId)}
              className="w-full py-3 text-sm tracking-[0.1em] transition-all"
              style={{
                fontFamily: 'Bebas Neue',
                background:
                  isComplete && match.winnerId === winnerId
                    ? 'rgba(0,212,255,0.15)'
                    : '#1a1a26',
                border: `1px solid ${
                  isComplete && match.winnerId === winnerId ? '#00d4ff' : '#2a2a3a'
                }`,
                borderRadius: '4px',
                color: isComplete && match.winnerId === winnerId ? '#00d4ff' : '#e8e8e8',
                cursor: 'pointer',
              }}
            >
              {player?.name ?? '?'} WINS
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {isComplete && (
            <button
              onClick={onClear}
              className="flex-1 py-2 text-xs tracking-[0.1em] transition-colors"
              style={{
                background: 'none',
                border: '1px solid #2a2a3a',
                borderRadius: '4px',
                color: '#888899',
                cursor: 'pointer',
                fontFamily: 'Bebas Neue',
              }}
            >
              CLEAR
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 py-2 text-xs tracking-[0.1em] transition-colors"
            style={{
              background: 'none',
              border: '1px solid #2a2a3a',
              borderRadius: '4px',
              color: '#888899',
              cursor: 'pointer',
              fontFamily: 'Bebas Neue',
            }}
          >
            CANCEL
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
