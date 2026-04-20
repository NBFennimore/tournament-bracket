import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Match, Player, Score } from '../../types/tournament';

interface ScoreModalProps {
  match: Match;
  players: Map<string, Player>;
  onConfirm: (winnerId: string, score: Score | null) => void;
  onClear: () => void;
  onClose: () => void;
}

export function ScoreModal({
  match,
  players,
  onConfirm,
  onClear,
  onClose,
}: ScoreModalProps) {
  const p1 = match.player1Id ? players.get(match.player1Id) : null;
  const p2 = match.player2Id ? players.get(match.player2Id) : null;
  const [p1Score, setP1Score] = useState<string>(
    match.score ? String(match.score.p1) : ''
  );
  const [p2Score, setP2Score] = useState<string>(
    match.score ? String(match.score.p2) : ''
  );
  const backdropRef = useRef<HTMLDivElement>(null);

  const isComplete = match.status === 'complete';

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleClickOutside = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) onClose();
  };

  const handleConfirm = (winnerId: string) => {
    const s1 = parseInt(p1Score);
    const s2 = parseInt(p2Score);
    const hasScores = !isNaN(s1) && !isNaN(s2);
    onConfirm(winnerId, hasScores ? { p1: s1, p2: s2 } : null);
    onClose();
  };

  const bracketColor =
    match.bracket === 'losers'
      ? '#cc0000'
      : match.bracket === 'grand-finals'
      ? '#ffd700'
      : '#00d4ff';

  return createPortal(
    <div
      ref={backdropRef}
      onClick={handleClickOutside}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: '#12121a',
          border: `1px solid ${bracketColor}`,
          borderRadius: '6px',
          padding: '28px',
          width: '360px',
          boxShadow: `0 0 40px ${bracketColor}33`,
        }}
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div
            className="text-xs tracking-[0.3em] uppercase mb-1"
            style={{ fontFamily: 'Bebas Neue', color: bracketColor, fontSize: '0.7rem' }}
          >
            {match.isGrandFinalsReset
              ? 'GRAND FINALS RESET'
              : match.isGrandFinals
              ? 'GRAND FINALS'
              : match.bracket === 'losers'
              ? 'LOSERS BRACKET'
              : 'WINNERS BRACKET'}
          </div>
          <div
            className="text-2xl"
            style={{ fontFamily: 'Bebas Neue', color: '#e8e8e8', letterSpacing: '0.1em' }}
          >
            SELECT WINNER
          </div>
        </div>

        {/* Score inputs */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 text-center">
            <div className="text-xs mb-1 truncate" style={{ color: '#888899' }}>
              {p1?.name ?? 'TBD'}
            </div>
            <input
              type="number"
              min={0}
              max={99}
              value={p1Score}
              onChange={(e) => setP1Score(e.target.value)}
              placeholder="—"
              className="w-full text-center py-2 text-lg outline-none"
              style={{
                background: '#0a0a0f',
                border: '1px solid #2a2a3a',
                borderRadius: '4px',
                color: '#e8e8e8',
                fontFamily: 'Bebas Neue',
              }}
              onFocus={(e) => (e.target.style.borderColor = bracketColor)}
              onBlur={(e) => (e.target.style.borderColor = '#2a2a3a')}
            />
          </div>
          <div style={{ color: '#444455', fontFamily: 'Bebas Neue', fontSize: '1.2rem' }}>
            VS
          </div>
          <div className="flex-1 text-center">
            <div className="text-xs mb-1 truncate" style={{ color: '#888899' }}>
              {p2?.name ?? 'TBD'}
            </div>
            <input
              type="number"
              min={0}
              max={99}
              value={p2Score}
              onChange={(e) => setP2Score(e.target.value)}
              placeholder="—"
              className="w-full text-center py-2 text-lg outline-none"
              style={{
                background: '#0a0a0f',
                border: '1px solid #2a2a3a',
                borderRadius: '4px',
                color: '#e8e8e8',
                fontFamily: 'Bebas Neue',
              }}
              onFocus={(e) => (e.target.style.borderColor = bracketColor)}
              onBlur={(e) => (e.target.style.borderColor = '#2a2a3a')}
            />
          </div>
        </div>

        {/* Score hint */}
        <p className="text-center text-xs mb-5" style={{ color: '#444455' }}>
          Scores are optional — just click a player to advance them
        </p>

        {/* Winner buttons */}
        <div className="flex flex-col gap-2 mb-4">
          {[
            { id: match.player1Id, name: p1?.name },
            { id: match.player2Id, name: p2?.name },
          ].map(({ id, name }) => (
            <button
              key={id ?? 'tbd'}
              disabled={!id}
              onClick={() => id && handleConfirm(id)}
              className="w-full py-3 text-sm tracking-[0.12em] transition-all"
              style={{
                fontFamily: 'Bebas Neue',
                background: id ? `${bracketColor}18` : '#0a0a0f',
                border: `1px solid ${id ? bracketColor : '#1a1a26'}`,
                borderRadius: '4px',
                color: id ? bracketColor : '#333344',
                cursor: id ? 'pointer' : 'not-allowed',
                letterSpacing: '0.15em',
              }}
              onMouseEnter={(e) => {
                if (id) (e.currentTarget.style.background = `${bracketColor}30`);
              }}
              onMouseLeave={(e) => {
                if (id) (e.currentTarget.style.background = `${bracketColor}18`);
              }}
            >
              {name ?? 'TBD'} WINS
            </button>
          ))}
        </div>

        {/* Footer actions */}
        <div className="flex gap-2">
          {isComplete && (
            <button
              onClick={() => { onClear(); onClose(); }}
              className="flex-1 py-2 text-xs tracking-[0.1em]"
              style={{
                background: 'transparent',
                border: '1px solid #cc0000',
                borderRadius: '4px',
                color: '#cc0000',
                cursor: 'pointer',
                fontFamily: 'Bebas Neue',
              }}
            >
              RESET MATCH
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 py-2 text-xs tracking-[0.1em]"
            style={{
              background: 'transparent',
              border: '1px solid #2a2a3a',
              borderRadius: '4px',
              color: '#888899',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
