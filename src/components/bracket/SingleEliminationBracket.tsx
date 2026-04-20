import { useRef } from 'react';
import type { Match, Player } from '../../types/tournament';
import { BracketColumn } from './BracketColumn';
import { ConnectorLines } from './ConnectorLines';

interface SingleEliminationBracketProps {
  matches: Match[];
  players: Map<string, Player>;
  onOpen: (matchId: string) => void;
  isEditable: boolean;
  totalRounds: number;
}

export function SingleEliminationBracket({
  matches,
  players,
  onOpen,
  isEditable,
  totalRounds,
}: SingleEliminationBracketProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const rounds = Array.from({ length: totalRounds }, (_, i) => i + 1);
  const matchesByRound = new Map<number, Match[]>();
  for (const m of matches) {
    if (!matchesByRound.has(m.round)) matchesByRound.set(m.round, []);
    matchesByRound.get(m.round)!.push(m);
  }

  return (
    <div
      ref={containerRef}
      className="relative flex gap-10"
      style={{ padding: '32px 40px', alignItems: 'flex-start' }}
    >
      <ConnectorLines
        matches={matches}
        containerRef={containerRef}
        color="#2a2a3a"
      />
      {rounds.map((round) => (
        <BracketColumn
          key={round}
          round={round}
          matches={matchesByRound.get(round) ?? []}
          players={players}
          onOpen={onOpen}
          isEditable={isEditable}
          totalRounds={totalRounds}
        />
      ))}
    </div>
  );
}
