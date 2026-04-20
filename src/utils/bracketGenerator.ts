import { v4 as uuidv4 } from 'uuid';
import type { Match, Player } from '../types/tournament';

function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

function seedOrder(size: number): number[] {
  if (size === 1) return [1];
  const half = seedOrder(size / 2);
  return half.flatMap((s) => [s, size + 1 - s]);
}

function makeEmptyMatch(
  round: number,
  position: number,
  bracket: Match['bracket']
): Match {
  return {
    id: uuidv4(),
    round,
    position,
    player1Id: null,
    player2Id: null,
    winnerId: null,
    loserId: null,
    score: null,
    bracket,
    winnerAdvancesToMatchId: null,
    winnerSlot: null,
    loserDropsToMatchId: null,
    loserSlot: null,
    status: 'pending',
    isGrandFinals: false,
    isGrandFinalsReset: false,
  };
}

export function generateSingleElimBracket(players: Player[]): Match[] {
  const n = players.length;
  const bracketSize = nextPow2(n);
  const totalRounds = Math.log2(bracketSize);

  // Build round map: round -> Match[]
  const roundMatches: Match[][] = [];
  for (let r = 1; r <= totalRounds; r++) {
    const count = bracketSize / Math.pow(2, r);
    roundMatches.push(
      Array.from({ length: count }, (_, pos) => makeEmptyMatch(r, pos, 'winners'))
    );
  }

  // Wire advancement pointers
  for (let r = 0; r < totalRounds - 1; r++) {
    const current = roundMatches[r];
    const next = roundMatches[r + 1];
    for (let i = 0; i < current.length; i++) {
      const targetMatch = next[Math.floor(i / 2)];
      current[i].winnerAdvancesToMatchId = targetMatch.id;
      current[i].winnerSlot = i % 2 === 0 ? 'player1' : 'player2';
    }
  }

  // Seed round 1
  const round1 = roundMatches[0];
  const seeds = seedOrder(bracketSize);
  const playerBySeed = new Map(players.map((p) => [p.seed, p]));

  for (let i = 0; i < round1.length; i++) {
    const s1 = seeds[i * 2];
    const s2 = seeds[i * 2 + 1];
    round1[i].player1Id = playerBySeed.get(s1)?.id ?? null;
    round1[i].player2Id = playerBySeed.get(s2)?.id ?? null;
  }

  const allMatches = roundMatches.flat();

  // Mark finals
  const finalMatch = allMatches.find((m) => m.round === totalRounds);
  if (finalMatch) finalMatch.isGrandFinals = true;

  // Auto-complete BYE matches and set ready status
  autoResolveByes(allMatches, players);

  return allMatches;
}

function autoResolveByes(matches: Match[], players: Player[]): void {
  const playerMap = new Map(players.map((p) => [p.id, p]));

  let changed = true;
  while (changed) {
    changed = false;
    for (const match of matches) {
      if (match.status === 'complete') continue;

      const hasP1 = match.player1Id !== null;
      const hasP2 = match.player2Id !== null;

      // Both null = not yet populated (pending deeper in bracket)
      if (!hasP1 && !hasP2) continue;

      // Mark as ready if both slots filled with real players
      if (hasP1 && hasP2 && match.status === 'pending') {
        match.status = 'ready';
        changed = true;
        continue;
      }

      // One slot is a BYE — auto-advance the real player
      if (hasP1 && !hasP2) {
        advanceWinner(match, match.player1Id!, null, matches, playerMap);
        changed = true;
      } else if (!hasP1 && hasP2) {
        advanceWinner(match, match.player2Id!, null, matches, playerMap);
        changed = true;
      }
    }
  }
}

export function advanceWinner(
  match: Match,
  winnerId: string,
  loserId: string | null,
  allMatches: Match[],
  _playerMap: Map<string, Player>,
  score?: { p1: number; p2: number }
): void {
  match.winnerId = winnerId;
  match.loserId = loserId;
  match.score = score ?? null;
  match.status = 'complete';

  if (match.winnerAdvancesToMatchId) {
    const next = allMatches.find((m) => m.id === match.winnerAdvancesToMatchId);
    if (next) {
      if (match.winnerSlot === 'player1') next.player1Id = winnerId;
      else next.player2Id = winnerId;

      if (next.player1Id && next.player2Id && next.status === 'pending') {
        next.status = 'ready';
      }
    }
  }

  if (loserId && match.loserDropsToMatchId) {
    const lbMatch = allMatches.find((m) => m.id === match.loserDropsToMatchId);
    if (lbMatch) {
      if (match.loserSlot === 'player1') lbMatch.player1Id = loserId;
      else lbMatch.player2Id = loserId;

      if (lbMatch.player1Id && lbMatch.player2Id && lbMatch.status === 'pending') {
        lbMatch.status = 'ready';
      }
    }
  }
}
