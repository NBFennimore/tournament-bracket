import { v4 as uuidv4 } from 'uuid';
import type { Player, Pool, PoolMatch, PoolStanding } from '../types/tournament';

/**
 * Distributes players into pools using a snake draft so strength is
 * balanced: round 1 goes left→right, round 2 right→left, etc.
 * e.g. 8 players, 2 pools:  A=1,4,5,8  B=2,3,6,7
 */
export function generatePools(players: Player[], numPools: number): Pool[] {
  const pools: Pool[] = Array.from({ length: numPools }, (_, i) => ({
    id: uuidv4(),
    name: `Pool ${String.fromCharCode(65 + i)}`,
    playerIds: [],
  }));

  const sorted = [...players].sort((a, b) => a.seed - b.seed);

  for (let i = 0; i < sorted.length; i++) {
    const round = Math.floor(i / numPools);
    const posInRound = i % numPools;
    const poolIdx = round % 2 === 0 ? posInRound : numPools - 1 - posInRound;
    pools[poolIdx].playerIds.push(sorted[i].id);
  }

  return pools;
}

/** Round-robin: every player in the pool faces every other player once. */
export function generatePoolMatches(pool: Pool): PoolMatch[] {
  const matches: PoolMatch[] = [];
  const { playerIds, id: poolId } = pool;

  for (let i = 0; i < playerIds.length; i++) {
    for (let j = i + 1; j < playerIds.length; j++) {
      matches.push({
        id: uuidv4(),
        poolId,
        player1Id: playerIds[i],
        player2Id: playerIds[j],
        winnerId: null,
        score: null,
        status: 'ready',
      });
    }
  }

  return matches;
}

/** Compute live standings for a single pool sorted by wins → game diff. */
export function calcPoolStandings(
  pool: Pool,
  poolMatches: PoolMatch[]
): PoolStanding[] {
  const map = new Map<string, PoolStanding>(
    pool.playerIds.map((id) => [
      id,
      { playerId: id, wins: 0, losses: 0, gamesFor: 0, gamesAgainst: 0 },
    ])
  );

  for (const m of poolMatches) {
    if (m.poolId !== pool.id || m.status !== 'complete') continue;
    const s1 = map.get(m.player1Id);
    const s2 = map.get(m.player2Id);
    if (!s1 || !s2) continue;

    if (m.score) {
      s1.gamesFor += m.score.p1;
      s1.gamesAgainst += m.score.p2;
      s2.gamesFor += m.score.p2;
      s2.gamesAgainst += m.score.p1;
    }

    if (m.winnerId === m.player1Id) {
      s1.wins++;
      s2.losses++;
    } else if (m.winnerId === m.player2Id) {
      s2.wins++;
      s1.losses++;
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    const diffA = a.gamesFor - a.gamesAgainst;
    const diffB = b.gamesFor - b.gamesAgainst;
    return diffB - diffA;
  });
}

/**
 * After all pool play is complete, return players ordered by seed
 * for bracket generation.
 *
 * Seeding strategy — cross-pool interleaving to minimise early rematches:
 *   1st place finishers get seeds 1..numPools  (A=1, B=2, C=3, …)
 *   2nd place finishers get the next block in REVERSE pool order
 *     so pool winner A meets pool runner-up A only in the final.
 *
 * Example: 2 pools, 2 advance each → 4 players
 *   Seed 1: 1A  Seed 2: 1B  Seed 3: 2B  Seed 4: 2A
 */
export function seedPlayersFromPools(
  pools: Pool[],
  poolMatches: PoolMatch[],
  advancePerPool: number
): string[] {
  const standings = pools.map((p) => calcPoolStandings(p, poolMatches));
  const orderedIds: string[] = [];

  for (let place = 0; place < advancePerPool; place++) {
    const order = place % 2 === 0 ? standings : [...standings].reverse();
    for (const poolStandings of order) {
      if (poolStandings[place]) {
        orderedIds.push(poolStandings[place].playerId);
      }
    }
  }

  return orderedIds;
}
