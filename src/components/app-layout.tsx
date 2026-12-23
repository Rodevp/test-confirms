import { Outlet } from 'react-router-dom';
import { Header } from './header';
import { useAppPreferences } from '../hooks/use-app-preferences';

export function AppLayout() {
  useAppPreferences();

  return (
    <div className="app-shell">
      <div className="app-window">
        <Header />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
