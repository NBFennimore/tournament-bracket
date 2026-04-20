import { useRef } from 'react';
import type { Match, Player } from '../../types/tournament';
import { BracketColumn } from './BracketColumn';
import { ConnectorLines } from './ConnectorLines';
import { MatchCard } from './MatchCard';

interface DoubleEliminationBracketProps {
  matches: Match[];
  players: Map<string, Player>;
  onOpen: (matchId: string) => void;
  isEditable: boolean;
  winnersRounds: number;
  losersRounds: number;
}

export function DoubleEliminationBracket({
  matches,
  players,
  onOpen,
  isEditable,
  winnersRounds,
  losersRounds,
}: DoubleEliminationBracketProps) {
  const wbContainerRef = useRef<HTMLDivElement>(null);
  const lbContainerRef = useRef<HTMLDivElement>(null);

  const wbMatches = matches.filter((m) => m.bracket === 'winners');
  const lbMatches = matches.filter((m) => m.bracket === 'losers');
  const gfMatches = matches.filter((m) => m.bracket === 'grand-finals');

  const wbByRound = groupByRound(wbMatches);
  const lbByRound = groupByRound(lbMatches);

  const wbRounds = Array.from({ length: winnersRounds }, (_, i) => i + 1);
  const lbRounds = Array.from({ length: losersRounds }, (_, i) => i + 1);

  return (
    <div style={{ padding: '32px 40px', minWidth: 'max-content' }}>

      {/* ── Winners Bracket ─────────────────────────────── */}
      <SectionLabel color="#00d4ff">WINNERS BRACKET</SectionLabel>
      <div
        ref={wbContainerRef}
        className="relative flex gap-10 mb-0"
        style={{ alignItems: 'flex-start' }}
      >
        <ConnectorLines matches={wbMatches} containerRef={wbContainerRef} color="#253545" />
        {wbRounds.map((r) => (
          <BracketColumn
            key={r}
            round={r}
            matches={wbByRound.get(r) ?? []}
            players={players}
            onOpen={onOpen}
            isEditable={isEditable}
            totalRounds={winnersRounds}
          />
        ))}
      </div>

      {/* ── Grand Finals ────────────────────────────────── */}
      {gfMatches.length > 0 && (
        <>
          <Divider />
          <SectionLabel color="#ffd700">GRAND FINALS</SectionLabel>
          <div className="flex gap-10 items-start" style={{ paddingBottom: '8px' }}>
            {gfMatches.map((m) => (
              <div key={m.id} className="relative" style={{ paddingTop: '20px' }}>
                <MatchCard match={m} players={players} onOpen={onOpen} isEditable={isEditable} />
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── Losers Bracket ──────────────────────────────── */}
      {lbRounds.length > 0 && (
        <>
          <Divider />
          <SectionLabel color="#cc0000">LOSERS BRACKET</SectionLabel>
          <div
            ref={lbContainerRef}
            className="relative flex gap-10"
            style={{ alignItems: 'flex-start' }}
          >
            <ConnectorLines matches={lbMatches} containerRef={lbContainerRef} color="#3d1a1a" />
            {lbRounds.map((r) => (
              <BracketColumn
                key={r}
                round={r}
                matches={lbByRound.get(r) ?? []}
                players={players}
                onOpen={onOpen}
                isEditable={isEditable}
                totalRounds={losersRounds}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SectionLabel({ color, children }: { color: string; children: string }) {
  return (
    <div
      className="text-xs tracking-[0.3em] uppercase mb-5"
      style={{
        fontFamily: 'Bebas Neue',
        color,
        fontSize: '0.72rem',
        letterSpacing: '0.28em',
        paddingLeft: '2px',
      }}
    >
      {children}
    </div>
  );
}

function Divider() {
  return (
    <div
      style={{
        height: '1px',
        background: '#1a1a26',
        margin: '24px 0 20px',
      }}
    />
  );
}

function groupByRound(matches: Match[]): Map<number, Match[]> {
  const map = new Map<number, Match[]>();
  for (const m of matches) {
    if (!map.has(m.round)) map.set(m.round, []);
    map.get(m.round)!.push(m);
  }
  return map;
}
