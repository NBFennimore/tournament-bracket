import { useTournamentStore } from '../../store/tournamentStore';
import type { Player } from '../../types/tournament';
import { PoolCard } from './PoolCard';
import { PoolScoreModal } from './PoolScoreModal';

export function PoolsView() {
  const tournament = useTournamentStore((s) => s.tournament);
  const activePoolMatchId = useTournamentStore((s) => s.activePoolMatchId);
  const openPoolScoreModal = useTournamentStore((s) => s.openPoolScoreModal);
  const closePoolScoreModal = useTournamentStore((s) => s.closePoolScoreModal);
  const selectPoolWinner = useTournamentStore((s) => s.selectPoolWinner);
  const clearPoolMatch = useTournamentStore((s) => s.clearPoolMatch);
  const finalizePoolPlay = useTournamentStore((s) => s.finalizePoolPlay);
  const resetTournament = useTournamentStore((s) => s.resetTournament);

  if (!tournament) return null;

  const players = new Map<string, Player>(tournament.players.map((p) => [p.id, p]));

  const totalMatches = tournament.poolMatches.length;
  const completedMatches = tournament.poolMatches.filter((m) => m.status === 'complete').length;
  const allDone = completedMatches === totalMatches && totalMatches > 0;

  const activeMatch = activePoolMatchId
    ? tournament.poolMatches.find((m) => m.id === activePoolMatchId)
    : null;

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-8 py-3"
        style={{
          borderBottom: '1px solid #1a1a26',
          background: '#0d0d14',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div>
          <h1
            className="text-2xl tracking-widest"
            style={{ fontFamily: 'Bebas Neue', color: '#ffd700' }}
          >
            {tournament.name}
          </h1>
          <p className="text-xs tracking-[0.2em] uppercase" style={{ color: '#888899' }}>
            Pool Play · {tournament.players.length} players · {tournament.numPools} pools
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Progress */}
          <div className="text-xs" style={{ color: '#888899' }}>
            <span style={{ color: allDone ? '#00d4ff' : '#ffd700' }}>
              {completedMatches}
            </span>
            <span>/{totalMatches} matches</span>
          </div>

          {allDone && (
            <button
              onClick={finalizePoolPlay}
              className="px-4 py-2 text-xs tracking-[0.15em] transition-all"
              style={{
                fontFamily: 'Bebas Neue',
                background: '#ffd700',
                color: '#0a0a0f',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                letterSpacing: '0.1em',
              }}
            >
              SEED BRACKET →
            </button>
          )}

          <button
            onClick={resetTournament}
            className="text-xs tracking-[0.15em] uppercase px-3 py-1 transition-colors"
            style={{
              color: '#888899',
              border: '1px solid #2a2a3a',
              borderRadius: '4px',
              background: 'none',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = '#cc0000')}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = '#888899')}
          >
            NEW TOURNAMENT
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: '2px', background: '#1a1a26' }}>
        <div
          style={{
            height: '100%',
            width: `${totalMatches > 0 ? (completedMatches / totalMatches) * 100 : 0}%`,
            background: allDone ? '#00d4ff' : '#ffd700',
            transition: 'width 0.3s ease',
          }}
        />
      </div>

      {/* Section label */}
      <div className="px-8 pt-6 pb-2">
        <div
          className="text-xs tracking-[0.3em] uppercase"
          style={{ fontFamily: 'Bebas Neue', color: '#00d4ff', fontSize: '0.72rem', letterSpacing: '0.28em' }}
        >
          POOL PLAY
        </div>
        <p className="text-xs mt-1" style={{ color: '#555566' }}>
          Top {tournament.advancePerPool} from each pool advance to the bracket
        </p>
      </div>

      {/* Pool grid */}
      <div
        className="flex flex-wrap gap-6 px-8 py-4"
        style={{ alignItems: 'flex-start' }}
      >
        {tournament.pools.map((pool) => (
          <PoolCard
            key={pool.id}
            pool={pool}
            poolMatches={tournament.poolMatches}
            players={players}
            onOpen={openPoolScoreModal}
            isComplete={allDone}
          />
        ))}
      </div>

      {/* Completion callout */}
      {allDone && (
        <div
          className="mx-8 my-4 px-6 py-4 flex items-center justify-between"
          style={{
            background: 'rgba(0,212,255,0.06)',
            border: '1px solid rgba(0,212,255,0.3)',
            borderRadius: '6px',
          }}
        >
          <div>
            <div
              className="text-sm tracking-widest mb-1"
              style={{ fontFamily: 'Bebas Neue', color: '#00d4ff' }}
            >
              ALL POOL MATCHES COMPLETE
            </div>
            <div className="text-xs" style={{ color: '#666677' }}>
              Click "SEED BRACKET" to auto-seed players by pool placement and continue to the bracket.
            </div>
          </div>
          <button
            onClick={finalizePoolPlay}
            className="ml-6 px-6 py-3 text-sm tracking-[0.15em] flex-shrink-0"
            style={{
              fontFamily: 'Bebas Neue',
              background: '#00d4ff',
              color: '#0a0a0f',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            SEED BRACKET →
          </button>
        </div>
      )}

      {/* Score modal */}
      {activeMatch && (
        <PoolScoreModal
          match={activeMatch}
          players={players}
          onConfirm={(winnerId, score) => selectPoolWinner(activeMatch.id, winnerId, score)}
          onClear={() => clearPoolMatch(activeMatch.id)}
          onClose={closePoolScoreModal}
        />
      )}
    </div>
  );
}
