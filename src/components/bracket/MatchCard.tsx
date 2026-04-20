import { useState } from 'react';
import type { Match, Player } from '../../types/tournament';

interface MatchCardProps {
  match: Match;
  players: Map<string, Player>;
  onOpen: (matchId: string) => void;
  isEditable: boolean;
}

export function MatchCard({ match, players, onOpen, isEditable }: MatchCardProps) {
  const [hovered, setHovered] = useState(false);
  const p1 = match.player1Id ? players.get(match.player1Id) : null;
  const p2 = match.player2Id ? players.get(match.player2Id) : null;

  const isReady = match.status === 'ready';
  const isComplete = match.status === 'complete';
  const isDormant = match.isGrandFinalsReset && match.status !== 'ready' && match.status !== 'complete';
  const isClickable = isEditable && (isReady || isComplete);

  const bracketColor =
    match.bracket === 'losers'
      ? '#cc0000'
      : match.bracket === 'grand-finals'
      ? '#ffd700'
      : '#00d4ff';

  const handleClick = () => {
    if (isClickable) onOpen(match.id);
  };

  const borderColor = isReady
    ? bracketColor
    : isComplete
    ? '#2a2a3a'
    : '#1a1a26';

  const glowIntensity = hovered && isClickable ? '30px' : '18px';
  const glowOpacity = hovered && isClickable ? '66' : '33';
  const boxShadow = isReady
    ? `0 0 ${glowIntensity} ${bracketColor}${glowOpacity}`
    : isComplete && hovered && isClickable
    ? `0 0 12px ${bracketColor}22`
    : 'none';

  return (
    <div
      data-match-id={match.id}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative select-none"
      style={{
        width: '180px',
        border: `1px solid ${isReady && hovered ? bracketColor : borderColor}`,
        borderRadius: '4px',
        background: isDormant ? '#0d0d14' : '#12121a',
        boxShadow,
        cursor: isClickable ? 'pointer' : 'default',
        opacity: isDormant ? 0.4 : 1,
        transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
      }}
    >
      {/* Reset badge — only shown for the reset match card itself */}
      {match.isGrandFinalsReset && (
        <div
          className="absolute -top-5 left-0 text-xs tracking-[0.15em]"
          style={{ fontFamily: 'Bebas Neue', color: '#ffd700', fontSize: '0.68rem', letterSpacing: '0.2em' }}
        >
          RESET
        </div>
      )}

      <PlayerRow
        player={p1}
        isWinner={isComplete && match.winnerId === match.player1Id}
        isLoser={isComplete && match.loserId === match.player1Id}
        score={isComplete && match.score ? match.score.p1 : null}
        bracketColor={bracketColor}
      />
      <div style={{ height: '1px', background: '#1a1a26' }} />
      <PlayerRow
        player={p2}
        isWinner={isComplete && match.winnerId === match.player2Id}
        isLoser={isComplete && match.loserId === match.player2Id}
        score={isComplete && match.score ? match.score.p2 : null}
        bracketColor={bracketColor}
      />
    </div>
  );
}

function PlayerRow({
  player,
  isWinner,
  isLoser,
  score,
  bracketColor,
}: {
  player: Player | null | undefined;
  isWinner: boolean;
  isLoser: boolean;
  score: number | null;
  bracketColor: string;
}) {
  return (
    <div
      className="flex items-center gap-2 px-3 py-2"
      style={{
        background: isWinner ? `${bracketColor}18` : 'transparent',
        minHeight: '36px',
      }}
    >
      <span
        className="flex-1 text-xs truncate"
        style={{
          color: isWinner ? bracketColor : isLoser ? '#444455' : '#e8e8e8',
          fontWeight: isWinner ? 600 : 400,
        }}
      >
        {player ? player.name : <span style={{ color: '#333344' }}>TBD</span>}
      </span>
      {score !== null && (
        <span
          className="text-xs flex-shrink-0"
          style={{
            color: isWinner ? bracketColor : '#444455',
            fontFamily: 'Bebas Neue',
            minWidth: '16px',
            textAlign: 'right',
          }}
        >
          {score}
        </span>
      )}
    </div>
  );
}
