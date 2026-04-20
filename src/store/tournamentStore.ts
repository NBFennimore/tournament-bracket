import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Tournament, TournamentFormat, Player, Score, Match } from '../types/tournament';
import { generateSingleElimBracket, advanceWinner } from '../utils/bracketGenerator';
import { generateDoubleElimBracket } from '../utils/doubleElimGenerator';
import { generatePools, generatePoolMatches, seedPlayersFromPools } from '../utils/poolGenerator';

interface TournamentStore {
  tournament: Tournament | null;
  activeMatchId: string | null;
  activePoolMatchId: string | null;

  createTournament: (
    name: string,
    format: TournamentFormat,
    poolOptions?: { numPools: number; advancePerPool: number }
  ) => void;
  addPlayer: (name: string) => void;
  addPlayers: (names: string[]) => void;
  removePlayer: (id: string) => void;

  reorderPlayers: (orderedIds: string[]) => void;
  randomizeSeeds: () => void;
  confirmSeeding: () => void;

  // Pool play
  startPoolPlay: () => void;
  selectPoolWinner: (matchId: string, winnerId: string, score?: Score) => void;
  clearPoolMatch: (matchId: string) => void;
  finalizePoolPlay: () => void;
  openPoolScoreModal: (matchId: string) => void;
  closePoolScoreModal: () => void;

  selectWinner: (matchId: string, winnerId: string, score?: Score) => void;
  clearMatch: (matchId: string) => void;

  openScoreModal: (matchId: string) => void;
  closeScoreModal: () => void;
  resetTournament: () => void;
}

function assignSeeds(players: Player[]): Player[] {
  return players.map((p, i) => ({ ...p, seed: i + 1 }));
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const useTournamentStore = create<TournamentStore>()(
  persist(
    (set, get) => ({
      tournament: null,
      activeMatchId: null,
      activePoolMatchId: null,

      createTournament(name, format, poolOptions) {
        set({
          tournament: {
            id: uuidv4(),
            name,
            format,
            status: 'setup',
            players: [],
            matches: [],
            winnersRounds: 0,
            losersRounds: 0,
            createdAt: Date.now(),
            completedAt: null,
            hasPoolPlay: !!poolOptions,
            numPools: poolOptions?.numPools ?? 2,
            advancePerPool: poolOptions?.advancePerPool ?? 2,
            pools: [],
            poolMatches: [],
          },
        });
      },

      addPlayer(name) {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => {
          if (!state.tournament) return state;
          const newPlayer: Player = {
            id: uuidv4(),
            name: trimmed,
            seed: state.tournament.players.length + 1,
          };
          return {
            tournament: {
              ...state.tournament,
              players: [...state.tournament.players, newPlayer],
            },
          };
        });
      },

      addPlayers(names) {
        set((state) => {
          if (!state.tournament) return state;
          const existing = state.tournament.players.length;
          const newPlayers: Player[] = names
            .map((n) => n.trim())
            .filter((n) => n.length > 0)
            .map((name, i) => ({
              id: uuidv4(),
              name,
              seed: existing + i + 1,
            }));
          return {
            tournament: {
              ...state.tournament,
              players: [...state.tournament.players, ...newPlayers],
            },
          };
        });
      },

      removePlayer(id) {
        set((state) => {
          if (!state.tournament) return state;
          const players = assignSeeds(
            state.tournament.players.filter((p) => p.id !== id)
          );
          return { tournament: { ...state.tournament, players } };
        });
      },

      reorderPlayers(orderedIds) {
        set((state) => {
          if (!state.tournament) return state;
          const map = new Map(state.tournament.players.map((p) => [p.id, p]));
          const players = assignSeeds(
            orderedIds.map((id) => map.get(id)!).filter(Boolean)
          );
          return { tournament: { ...state.tournament, players } };
        });
      },

      randomizeSeeds() {
        set((state) => {
          if (!state.tournament) return state;
          const players = assignSeeds(shuffle(state.tournament.players));
          return { tournament: { ...state.tournament, players } };
        });
      },

      confirmSeeding() {
        set((state) => {
          if (!state.tournament) return state;
          const { players, format } = state.tournament;
          if (players.length < 2) return state;

          const matches =
            format === 'double'
              ? generateDoubleElimBracket(players)
              : generateSingleElimBracket(players);

          const wbMatches = matches.filter((m) => m.bracket === 'winners');
          const lbMatches = matches.filter((m) => m.bracket === 'losers');
          const winnersRounds = wbMatches.length > 0
            ? Math.max(...wbMatches.map((m) => m.round))
            : 0;
          const losersRounds = lbMatches.length > 0
            ? Math.max(...lbMatches.map((m) => m.round))
            : 0;

          return {
            tournament: {
              ...state.tournament,
              status: 'active',
              matches,
              winnersRounds,
              losersRounds,
            },
          };
        });
      },

      // ── Pool play ──────────────────────────────────────────────────
      startPoolPlay() {
        set((state) => {
          if (!state.tournament) return state;
          const { players, numPools } = state.tournament;
          const pools = generatePools(players, numPools);
          const poolMatches = pools.flatMap(generatePoolMatches);
          return {
            tournament: {
              ...state.tournament,
              status: 'pools',
              pools,
              poolMatches,
            },
          };
        });
      },

      selectPoolWinner(matchId, winnerId, score) {
        set((state) => {
          if (!state.tournament) return state;
          const poolMatches = state.tournament.poolMatches.map((m) => {
            if (m.id !== matchId) return m;
            return { ...m, winnerId, score: score ?? null, status: 'complete' as const };
          });
          return {
            tournament: { ...state.tournament, poolMatches },
            activePoolMatchId: null,
          };
        });
      },

      clearPoolMatch(matchId) {
        set((state) => {
          if (!state.tournament) return state;
          const poolMatches = state.tournament.poolMatches.map((m) => {
            if (m.id !== matchId) return m;
            return { ...m, winnerId: null, score: null, status: 'ready' as const };
          });
          return { tournament: { ...state.tournament, poolMatches } };
        });
      },

      finalizePoolPlay() {
        set((state) => {
          if (!state.tournament) return state;
          const { pools, poolMatches, advancePerPool, format } = state.tournament;

          // Seed advancing players by pool placement (cross-pool interleaved)
          const orderedIds = seedPlayersFromPools(pools, poolMatches, advancePerPool);
          const playerMap = new Map(state.tournament.players.map((p) => [p.id, p]));
          const players: Player[] = orderedIds
            .map((id, i) => {
              const p = playerMap.get(id);
              return p ? { ...p, seed: i + 1 } : null;
            })
            .filter(Boolean) as Player[];

          if (players.length < 2) return state;

          // Generate bracket directly — skip manual seeding screen
          const matches =
            format === 'double'
              ? generateDoubleElimBracket(players)
              : generateSingleElimBracket(players);

          const wbMatches = matches.filter((m) => m.bracket === 'winners');
          const lbMatches = matches.filter((m) => m.bracket === 'losers');
          const winnersRounds = wbMatches.length > 0
            ? Math.max(...wbMatches.map((m) => m.round))
            : 0;
          const losersRounds = lbMatches.length > 0
            ? Math.max(...lbMatches.map((m) => m.round))
            : 0;

          return {
            tournament: {
              ...state.tournament,
              status: 'active',
              players,
              matches,
              winnersRounds,
              losersRounds,
            },
          };
        });
      },

      openPoolScoreModal(matchId) {
        set({ activePoolMatchId: matchId });
      },

      closePoolScoreModal() {
        set({ activePoolMatchId: null });
      },

      // ── Bracket ────────────────────────────────────────────────────
      selectWinner(matchId, winnerId, score) {
        set((state) => {
          if (!state.tournament) return state;
          const matches = state.tournament.matches.map((m) => ({ ...m }));
          const match = matches.find((m) => m.id === matchId);
          if (!match || match.status !== 'ready') return state;

          const loserId =
            match.player1Id === winnerId ? match.player2Id : match.player1Id;

          const playerMap = new Map(
            state.tournament.players.map((p) => [p.id, p])
          );

          advanceWinner(match, winnerId, loserId, matches, playerMap, score);

          // Handle Grand Finals reset logic
          let updatedTournament = { ...state.tournament, matches };

          if (match.isGrandFinals && !match.isGrandFinalsReset) {
            const resetMatch = matches.find((m) => m.isGrandFinalsReset);
            if (resetMatch) {
              // Determine who came from LB (player2 of GF)
              const lbPlayerId = match.player2Id;
              if (winnerId === lbPlayerId) {
                // LB player won — activate reset match
                resetMatch.player1Id = winnerId;
                resetMatch.player2Id = loserId;
                resetMatch.status = 'ready';
                // Undo automatic advancement to reset match (clear it)
                resetMatch.winnerId = null;
                resetMatch.loserId = null;
                resetMatch.score = null;
              } else {
                // WB player won — tournament over, keep reset match dormant
                updatedTournament = {
                  ...updatedTournament,
                  status: 'complete',
                  completedAt: Date.now(),
                };
              }
            }
          }

          if (match.isGrandFinalsReset) {
            updatedTournament = {
              ...updatedTournament,
              status: 'complete',
              completedAt: Date.now(),
            };
          }

          // Single elim: check if final match completed
          if (
            state.tournament.format === 'single' &&
            match.isGrandFinals &&
            match.status === 'complete'
          ) {
            updatedTournament = {
              ...updatedTournament,
              status: 'complete',
              completedAt: Date.now(),
            };
          }

          return { tournament: updatedTournament };
        });
      },

      clearMatch(matchId) {
        set((state) => {
          if (!state.tournament) return state;

          const matches = state.tournament.matches.map((m) => ({ ...m }));
          const match = matches.find((m) => m.id === matchId);
          if (!match || match.status !== 'complete') return state;

          // Recursively clear downstream matches
          clearMatchCascade(match, matches);

          return {
            tournament: {
              ...state.tournament,
              matches,
              status: 'active',
              completedAt: null,
            },
          };
        });
      },

      openScoreModal(matchId) {
        set({ activeMatchId: matchId });
      },

      closeScoreModal() {
        set({ activeMatchId: null });
      },

      resetTournament() {
        set({ tournament: null, activeMatchId: null });
      },
    }),
    {
      name: 'tournament-bracket-v1',
      partialize: (state) => ({ tournament: state.tournament }),
    }
  )
);

function clearMatchCascade(match: Match, allMatches: Match[]): void {
  const { winnerId, loserId } = match;
  match.winnerId = null;
  match.loserId = null;
  match.score = null;
  match.status = match.player1Id && match.player2Id ? 'ready' : 'pending';

  if (winnerId && match.winnerAdvancesToMatchId) {
    const next = allMatches.find((m) => m.id === match.winnerAdvancesToMatchId);
    if (next) {
      if (next.player1Id === winnerId) next.player1Id = null;
      else if (next.player2Id === winnerId) next.player2Id = null;
      if (next.status === 'complete') clearMatchCascade(next, allMatches);
      else next.status = 'pending';
    }
  }

  if (loserId && match.loserDropsToMatchId) {
    const lb = allMatches.find((m) => m.id === match.loserDropsToMatchId);
    if (lb) {
      if (lb.player1Id === loserId) lb.player1Id = null;
      else if (lb.player2Id === loserId) lb.player2Id = null;
      if (lb.status === 'complete') clearMatchCascade(lb, allMatches);
      else lb.status = 'pending';
    }
  }
}
