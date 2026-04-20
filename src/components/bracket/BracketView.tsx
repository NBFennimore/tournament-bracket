import { useTournamentStore } from '../../store/tournamentStore';
import { SingleEliminationBracket } from './SingleEliminationBracket';
import { DoubleEliminationBracket } from './DoubleEliminationBracket';
import { ScoreModal } from './ScoreModal';
import type { Player } from '../../types/tournament';

export function BracketView() {
  const tournament = useTournamentStore((s) => s.tournament);
  const activeMatchId = useTournamentStore((s) => s.activeMatchId);
  const openScoreModal = useTournamentStore((s) => s.openScoreModal);
  const closeScoreModal = useTournamentStore((s) => s.closeScoreModal);
  const selectWinner = useTournamentStore((s) => s.selectWinner);
  const clearMatch = useTournamentStore((s) => s.clearMatch);
  const resetTournament = useTournamentStore((s) => s.resetTournament);

  if (!tournament) return null;

  const players = new Map<string, Player>(
    tournament.players.map((p) => [p.id, p])
  );

  const isEditable = tournament.status !== 'complete';
  const activeMatch = activeMatchId
    ? tournament.matches.find((m) => m.id === activeMatchId)
    : null;

  const champion = tournament.status === 'complete'
    ? (() => {
        const gfMatches = tournament.matches.filter(
          (m) => (m.isGrandFinals || m.isGrandFinalsReset) && m.status === 'complete' && m.winnerId
        );
        const finalMatch = gfMatches[gfMatches.length - 1];
        if (!finalMatch?.winnerId) return null;
        return players.get(finalMatch.winnerId) ?? null;
      })()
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
            {tournament.format === 'double' ? 'Double Elimination' : 'Single Elimination'}
            {' · '}
            {tournament.players.length} players
          </p>
        </div>
        <div className="flex items-center gap-3">
          {tournament.status === 'complete' && (
            <div
              className="px-3 py-1 text-xs tracking-[0.15em]"
              style={{
                fontFamily: 'Bebas Neue',
                background: 'rgba(255,215,0,0.1)',
                border: '1px solid #ffd700',
                borderRadius: '3px',
                color: '#ffd700',
              }}
            >
              COMPLETE
            </div>
          )}
          <button
            onClick={resetTournament}
            className="text-xs tracking-[0.15em] uppercase px-3 py-1 transition-colors"
            style={{ color: '#888899', border: '1px solid #2a2a3a', borderRadius: '4px', background: 'none', cursor: 'pointer' }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = '#cc0000')}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = '#888899')}
          >
            NEW TOURNAMENT
          </button>
        </div>
      </div>

      {/* Champion banner */}
      {champion && (
        <div
          className="text-center py-8"
          style={{
            background: 'linear-gradient(180deg, rgba(255,215,0,0.08) 0%, transparent 100%)',
            borderBottom: '1px solid rgba(255,215,0,0.2)',
          }}
        >
          <div className="text-xs tracking-[0.4em] uppercase mb-2" style={{ color: '#888899', fontFamily: 'Bebas Neue' }}>
            CHAMPION
          </div>
          <div
            className="text-5xl tracking-widest"
            style={{ fontFamily: 'Bebas Neue', color: '#ffd700', textShadow: '0 0 40px rgba(255,215,0,0.6)' }}
          >
            {champion.name}
          </div>
        </div>
      )}

      {/* Bracket */}
      <div className="overflow-x-auto">
        {tournament.format === 'double' ? (
          <DoubleEliminationBracket
            matches={tournament.matches}
            players={players}
            onOpen={openScoreModal}
            isEditable={isEditable}
            winnersRounds={tournament.winnersRounds}
            losersRounds={tournament.losersRounds}
          />
        ) : (
          <SingleEliminationBracket
            matches={tournament.matches}
            players={players}
            onOpen={openScoreModal}
            isEditable={isEditable}
            totalRounds={tournament.winnersRounds}
          />
        )}
      </div>

      {/* Score Modal */}
      {activeMatch && (
        <ScoreModal
          match={activeMatch}
          players={players}
          onConfirm={(winnerId, score) =>
            selectWinner(activeMatch.id, winnerId, score ?? undefined)
          }
          onClear={() => clearMatch(activeMatch.id)}
          onClose={closeScoreModal}
        />
      )}
    </div>
  );
}
