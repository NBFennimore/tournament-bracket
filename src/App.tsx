import { useTournamentStore } from './store/tournamentStore';
import { TournamentSetup } from './components/setup/TournamentSetup';
import { SeedingManager } from './components/setup/SeedingManager';
import { PoolsView } from './components/pools/PoolsView';
import { BracketView } from './components/bracket/BracketView';

export default function App() {
  const tournament = useTournamentStore((s) => s.tournament);
  const status = tournament?.status;

  if (!status || status === 'setup') return <TournamentSetup />;
  if (status === 'seeding') return <SeedingManager />;
  if (status === 'pools') return <PoolsView />;
  return <BracketView />;
}
