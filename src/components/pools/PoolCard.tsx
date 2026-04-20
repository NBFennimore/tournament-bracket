import type { Pool, PoolMatch, PoolStanding, Player } from '../../types/tournament';
import { calcPoolStandings } from '../../utils/poolGenerator';

interface PoolCardProps {
  pool: Pool;
  poolMatches: PoolMatch[];
  players: Map<string, Player>;
  onOpen: (matchId: string) => void;
  isComplete: boolean;
}

export function PoolCard({ pool, poolMatches, players, onOpen, isComplete }: PoolCardProps) {
  const matches = poolMatches.filter((m) => m.poolId === pool.id);
  const standings = calcPoolStandings(pool, poolMatches);
  const completedCount = matches.filter((m) => m.status === 'complete').length;
  const totalCount = matches.length;

  return (
    <div
      style={{
        background: '#0d0d14',
        border: '1px solid #1a1a26',
        borderRadius: '6px',
        overflow: 'hidden',
        minWidth: '300px',
      }}
    >
      {/* Pool header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid #1a1a26', background: '#12121a' }}
      >
        <div
          className="text-lg tracking-widest"
          style={{ fontFamily: 'Bebas Neue', color: '#00d4ff', letterSpacing: '0.2em' }}
        >
          {pool.name}
        </div>
        <div className="text-xs" style={{ color: '#888899' }}>
          {completedCount}/{totalCount} matches
        </div>
      </div>

      {/* Standings table */}
      <div style={{ borderBottom: '1px solid #1a1a26' }}>
        <div
          className="grid text-xs px-4 py-2"
          style={{
            gridTemplateColumns: '1fr 32px 32px 48px',
            color: '#555566',
            fontFamily: 'Bebas Neue',
            letterSpacing: '0.1em',
            borderBottom: '1px solid #1a1a26',
          }}
        >
          <span>PLAYER</span>
          <span className="text-center">W</span>
          <span className="text-center">L</span>
          <span className="text-center">DIFF</span>
        </div>
        {standings.map((s, i) => (
          <StandingRow
            key={s.playerId}
            standing={s}
            player={players.get(s.playerId)}
            place={i + 1}
            isAdvancing={!isComplete}
          />
        ))}
      </div>

      {/* Match list */}
      <div className="p-3 space-y-2">
        {matches.map((m) => (
          <PoolMatchRow
            key={m.id}
            match={m}
            players={players}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}

function StandingRow({
  standing,
  player,
  place,
  isAdvancing,
}: {
  standing: PoolStanding;
  player: Player | undefined;
  place: number;
  isAdvancing: boolean;
}) {
  const diff = standing.gamesFor - standing.gamesAgainst;
  const played = standing.wins + standing.losses;

  return (
    <div
      className="grid items-center px-4 py-2 text-xs"
      style={{
        gridTemplateColumns: '1fr 32px 32px 48px',
        borderBottom: '1px solid #1a1a26',
      }}
    >
      <div className="flex items-center gap-2">
        <span
          style={{
            fontFamily: 'Bebas Neue',
            color: place === 1 ? '#ffd700' : place === 2 ? '#888899' : '#444455',
            fontSize: '0.7rem',
            minWidth: '14px',
          }}
        >
          {place}
        </span>
        <span
          className="truncate"
          style={{ color: played > 0 ? '#e8e8e8' : '#666677' }}
        >
          {player?.name ?? '—'}
        </span>
      </div>
      <span className="text-center" style={{ color: '#00d4ff', fontFamily: 'Bebas Neue' }}>
        {standing.wins}
      </span>
      <span className="text-center" style={{ color: '#cc0000', fontFamily: 'Bebas Neue' }}>
        {standing.losses}
      </span>
      <span
        className="text-center"
        style={{
          fontFamily: 'Bebas Neue',
          color: diff > 0 ? '#00d4ff' : diff < 0 ? '#cc0000' : '#555566',
        }}
      >
        {diff > 0 ? `+${diff}` : diff === 0 ? '—' : diff}
      </span>
    </div>
  );
}

function PoolMatchRow({
  match,
  players,
  onOpen,
}: {
  match: PoolMatch;
  players: Map<string, Player>;
  onOpen: (id: string) => void;
}) {
  const p1 = players.get(match.player1Id);
  const p2 = players.get(match.player2Id);
  const isComplete = match.status === 'complete';

  return (
    <button
      onClick={() => onOpen(match.id)}
      className="w-full flex items-center justify-between px-3 py-2 text-xs transition-all"
      style={{
        background: isComplete ? '#0a0a0f' : 'rgba(0,212,255,0.04)',
        border: `1px solid ${isComplete ? '#1a1a26' : '#00d4ff44'}`,
        borderRadius: '3px',
        cursor: 'pointer',
        color: '#e8e8e8',
      }}
    >
      {/* P1 */}
      <span
        style={{
          color:
            isComplete && match.winnerId === match.player1Id
              ? '#00d4ff'
              : isComplete
              ? '#444455'
              : '#e8e8e8',
          fontWeight: isComplete && match.winnerId === match.player1Id ? 600 : 400,
          flex: 1,
          textAlign: 'left',
        }}
      >
        {p1?.name ?? '?'}
        {isComplete && match.score && (
          <span style={{ marginLeft: '6px', fontFamily: 'Bebas Neue', fontSize: '0.9em' }}>
            {match.score.p1}
          </span>
        )}
      </span>

      <span
        className="mx-2"
        style={{ color: '#333344', fontFamily: 'Bebas Neue', fontSize: '0.75rem' }}
      >
        {isComplete ? 'vs' : 'VS'}
      </span>

      {/* P2 */}
      <span
        style={{
          color:
            isComplete && match.winnerId === match.player2Id
              ? '#00d4ff'
              : isComplete
              ? '#444455'
              : '#e8e8e8',
          fontWeight: isComplete && match.winnerId === match.player2Id ? 600 : 400,
          flex: 1,
          textAlign: 'right',
        }}
      >
        {isComplete && match.score && (
          <span style={{ marginRight: '6px', fontFamily: 'Bebas Neue', fontSize: '0.9em' }}>
            {match.score.p2}
          </span>
        )}
        {p2?.name ?? '?'}
      </span>
    </button>
  );
}
