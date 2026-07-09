import { AddHoldingModal } from './components/AddHoldingModal';
import { AuthScreen } from './components/AuthScreen';
import { BottomNav } from './components/BottomNav';
import { CommandPalette } from './components/CommandPalette';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AssetTable } from './components/screens/AssetTable';
import { Concierge } from './components/screens/Concierge';
import { Insurance } from './components/screens/Insurance';
import { Overview } from './components/screens/Overview';
import { RealEstate } from './components/screens/RealEstate';
import { useApp } from './store/store';
import type { CategoryId } from './types';

const TABLE_SCREENS: CategoryId[] = ['stocks', 'funds', 'cash', 'crypto', 'gold'];

function CurrentScreen() {
  const { screen } = useApp();
  if (screen === 'overview') return <Overview />;
  if (screen === 'realestate') return <RealEstate />;
  if (screen === 'insurance') return <Insurance />;
  if (screen === 'concierge') return <Concierge />;
  if (TABLE_SCREENS.includes(screen as CategoryId)) return <AssetTable screen={screen as CategoryId} />;
  return <Overview />;
}

export function App() {
  const { theme, accent, user } = useApp();

  if (!user) return <AuthScreen />;

  return (
    <div data-theme={theme} data-accent={accent} style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <div id="pb-main" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Header />
          <main id="pb-scroll" style={{ flex: 1, padding: 26, maxWidth: 1320, width: '100%', margin: '0 auto' }}>
            <CurrentScreen />
          </main>
        </div>
      </div>

      <BottomNav />
      <CommandPalette />
      <AddHoldingModal />
    </div>
  );
}
