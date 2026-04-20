import type { Match, Player } from '../../types/tournament';
import { MatchCard } from './MatchCard';

interface BracketColumnProps {
  round: number;
  matches: Match[];
  players: Map<string, Player>;
  onOpen: (matchId: string) => void;
  isEditable: boolean;
  label?: string;
  totalRounds: number;
  bracketMatchHeight?: number;
}

const MATCH_HEIGHT = 80;
const BASE_GAP = 24;

export function BracketColumn({
  round,
  matches,
  players,
  onOpen,
  isEditable,
  label,
  totalRounds,
}: BracketColumnProps) {
  // Exponential spacing: gap doubles each round
  const gap = BASE_GAP * Math.pow(2, round - 1);
  const topPad = (gap / 2) * (round > 1 ? 1 : 0);

  const columnHeight =
    matches.length * MATCH_HEIGHT +
    (matches.length - 1) * gap +
    topPad * 2;

  const isLastRound = round === totalRounds;

  return (
    <div className="flex flex-col flex-shrink-0" style={{ width: '180px' }}>
      {/* Round label */}
      <div
        className="text-xs tracking-[0.15em] uppercase mb-4 text-center"
        style={{
          fontFamily: 'Bebas Neue',
          color: isLastRound ? '#ffd700' : '#888899',
          fontSize: '0.7rem',
          letterSpacing: '0.2em',
        }}
      >
        {label ?? roundLabel(round, totalRounds)}
      </div>

      {/* Matches */}
      <div
        className="relative flex flex-col"
        style={{
          height: `${columnHeight}px`,
          gap: `${gap}px`,
          paddingTop: `${topPad}px`,
        }}
      >
        {matches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            players={players}
            onOpen={onOpen}
            isEditable={isEditable}
          />
        ))}
      </div>
    </div>
  );
}

function roundLabel(round: number, total: number): string {
  const fromEnd = total - round;
  if (fromEnd === 0) return 'Finals';
  if (fromEnd === 1) return 'Semis';
  if (fromEnd === 2) return 'Quarters';
  return `Round ${round}`;
}
