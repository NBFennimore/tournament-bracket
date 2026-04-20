export type BracketSide = 'winners' | 'losers' | 'grand-finals';
export type TournamentFormat = 'single' | 'double';
export type TournamentStatus = 'setup' | 'seeding' | 'active' | 'complete';
export type MatchStatus = 'pending' | 'ready' | 'complete';

export interface Player {
  id: string;
  name: string;
  seed: number;
}

export interface Score {
  p1: number;
  p2: number;
}

export interface Match {
  id: string;
  round: number;
  position: number;
  player1Id: string | null;
  player2Id: string | null;
  winnerId: string | null;
  loserId: string | null;
  score: Score | null;
  bracket: BracketSide;
  winnerAdvancesToMatchId: string | null;
  winnerSlot: 'player1' | 'player2' | null;
  loserDropsToMatchId: string | null;
  loserSlot: 'player1' | 'player2' | null;
  status: MatchStatus;
  isGrandFinals: boolean;
  isGrandFinalsReset: boolean;
}

export interface Tournament {
  id: string;
  name: string;
  format: TournamentFormat;
  status: TournamentStatus;
  players: Player[];
  matches: Match[];
  winnersRounds: number;
  losersRounds: number;
  createdAt: number;
  completedAt: number | null;
}
