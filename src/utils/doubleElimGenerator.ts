import { v4 as uuidv4 } from 'uuid';
import type { Match, Player } from '../types/tournament';
import { advanceWinner } from './bracketGenerator';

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
  bracket: Match['bracket'],
  extra?: Partial<Match>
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
    ...extra,
  };
}

export function generateDoubleElimBracket(players: Player[]): Match[] {
  const n = players.length;
  const bracketSize = nextPow2(n);
  const wrRounds = Math.log2(bracketSize);
  const lbRounds = 2 * (wrRounds - 1);

  // ── Winners bracket ─────────────────────────────────────────
  const wbRoundMatches: Match[][] = [];
  for (let r = 1; r <= wrRounds; r++) {
    const count = bracketSize / Math.pow(2, r);
    wbRoundMatches.push(
      Array.from({ length: count }, (_, pos) => makeEmptyMatch(r, pos, 'winners'))
    );
  }

  // Wire WB advancement
  for (let r = 0; r < wrRounds - 1; r++) {
    const current = wbRoundMatches[r];
    const next = wbRoundMatches[r + 1];
    for (let i = 0; i < current.length; i++) {
      const target = next[Math.floor(i / 2)];
      current[i].winnerAdvancesToMatchId = target.id;
      current[i].winnerSlot = i % 2 === 0 ? 'player1' : 'player2';
    }
  }

  // ── Losers bracket ─────────────────────────────────────────
  // Correct LB structure for standard DE:
  //   LB R1: WB R1 losers fight each other       (bracketSize/4 matches)
  //   LB R2: LB R1 winners vs WB R2 losers       (bracketSize/4 matches)
  //   LB R3: LB R2 winners consolidate           (bracketSize/8 matches)
  //   LB R4: LB R3 winner vs WB R3 loser         (bracketSize/8 matches)
  //   ...alternating major/minor until LB Finals (1 match)
  //
  // Match counts: lbR1 = bracketSize/4, each pair of LB rounds halves
  // Total lbRounds = 2*(wrRounds-1)

  const lbRoundMatches: Match[][] = [];
  {
    let count = Math.max(1, bracketSize / 4);
    for (let r = 0; r < lbRounds; r++) {
      lbRoundMatches.push(
        Array.from({ length: count }, (_, pos) => makeEmptyMatch(r + 1, pos, 'losers'))
      );
      // Every two LB rounds (after each major round), halve the match count
      if (r % 2 === 1) count = Math.max(1, Math.floor(count / 2));
    }
  }

  // Wire LB internal advancement
  for (let r = 0; r < lbRounds - 1; r++) {
    const current = lbRoundMatches[r];
    const next = lbRoundMatches[r + 1];
    for (let i = 0; i < current.length; i++) {
      // Even next-round index = major round (LB survivors consolidate, count halves)
      // Odd next-round index  = minor round (WB loser drops in as player2)
      const nextIsMajor = (r + 1) % 2 === 0;
      const targetIdx = nextIsMajor
        ? Math.floor(i / 2)   // consolidating: 2 matches → 1
        : i;                   // same count: 1:1 mapping
      const target = next[Math.min(targetIdx, next.length - 1)];
      current[i].winnerAdvancesToMatchId = target.id;
      if (nextIsMajor) {
        // Both slots come from LB — pair by position
        current[i].winnerSlot = i % 2 === 0 ? 'player1' : 'player2';
      } else {
        // WB loser fills player2 — LB survivor always goes into player1
        current[i].winnerSlot = 'player1';
      }
    }
  }

  // ── Wire WB losers → LB rounds ─────────────────────────────
  // WB R1  → LB R1 (index 0): both slots come from WB, paired 2:1
  // WB R2  → LB R2 (index 1): player2 slot; player1 comes from LB R1 winner
  // WB R3  → LB R4 (index 3): player2 slot (skips the major consolidation round)
  // WB Rk  → LB R(2k-3) (0-indexed) for k >= 2: max(0, 2*k - 3)
  //
  // General 0-indexed formula:
  //   wbR=1 → lbIdx = 0
  //   wbR≥2 → lbIdx = 2*wbR - 3
  for (let wbR = 1; wbR <= wrRounds; wbR++) {
    const wbMatches = wbRoundMatches[wbR - 1];
    const lbMinorRoundIdx = wbR === 1 ? 0 : 2 * wbR - 3;
    const lbMinorRound = lbRoundMatches[lbMinorRoundIdx];
    if (!lbMinorRound) continue;

    for (let i = 0; i < wbMatches.length; i++) {
      let lbIdx: number;
      let loserSlot: 'player1' | 'player2';

      if (wbR === 1) {
        // LB R1: both slots come from WB. Pair matches 2:1 (floor(i/2))
        lbIdx = Math.floor(i / 2);
        loserSlot = i % 2 === 0 ? 'player1' : 'player2';
      } else {
        // Subsequent minor rounds: 1:1 mapping, WB loser always player2
        lbIdx = i;
        loserSlot = 'player2';
      }

      const lbMatch = lbMinorRound[Math.min(lbIdx, lbMinorRound.length - 1)];
      if (!lbMatch) continue;

      wbMatches[i].loserDropsToMatchId = lbMatch.id;
      wbMatches[i].loserSlot = loserSlot;
    }
  }

  // ── Grand Finals ─────────────────────────────────────────────
  const gfMatch = makeEmptyMatch(1, 0, 'grand-finals', { isGrandFinals: true });
  const gfReset = makeEmptyMatch(2, 0, 'grand-finals', {
    isGrandFinals: true,
    isGrandFinalsReset: true,
    status: 'pending',
  });

  // WB finalist → GF player1
  const wbFinal = wbRoundMatches[wrRounds - 1][0];
  wbFinal.winnerAdvancesToMatchId = gfMatch.id;
  wbFinal.winnerSlot = 'player1';

  // LB finalist → GF player2
  const lbFinal = lbRoundMatches[lbRounds - 1][0];
  lbFinal.winnerAdvancesToMatchId = gfMatch.id;
  lbFinal.winnerSlot = 'player2';

  // ── Seed round 1 ─────────────────────────────────────────────
  const seeds = seedOrder(bracketSize);
  const playerBySeed = new Map(players.map((p) => [p.seed, p]));
  const wbRound1 = wbRoundMatches[0];

  for (let i = 0; i < wbRound1.length; i++) {
    wbRound1[i].player1Id = playerBySeed.get(seeds[i * 2])?.id ?? null;
    wbRound1[i].player2Id = playerBySeed.get(seeds[i * 2 + 1])?.id ?? null;
  }

  const allMatches = [
    ...wbRoundMatches.flat(),
    ...lbRoundMatches.flat(),
    gfMatch,
    gfReset,
  ];

  // Auto-resolve BYEs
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
      if (match.bracket === 'grand-finals') continue;

      const hasP1 = match.player1Id !== null;
      const hasP2 = match.player2Id !== null;
      if (!hasP1 && !hasP2) continue;

      if (hasP1 && hasP2 && match.status === 'pending') {
        match.status = 'ready';
        changed = true;
        continue;
      }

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
