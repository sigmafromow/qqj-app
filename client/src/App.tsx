import { useCallback, useEffect, useState } from 'react';
import { Gamepad2, Home, LogOut, Settings } from 'lucide-react';
import { api } from './api';
import { AdminPanel } from './components/AdminPanel';
import { GamesSection } from './components/GamesSection';
import { LoginGate } from './components/LoginGate';
import { PhotoOfTheDaySection } from './components/PhotoOfTheDaySection';
import { WishlistSection } from './components/WishlistSection';
import type { SiteSettings } from './types';

type ActiveView = 'home' | 'games' | 'admin';

const DEFAULT_SETTINGS: SiteSettings = {
  site_title: 'Our Little Space',
  site_subtitle: 'A cozy little corner of the internet for two',
  partner_1_name: 'Partner 1',
  partner_2_name: 'Partner 2',
  games_enabled: 'true',
  photo_ttl_hours: '24',
};

export function App() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [view, setView] = useState<ActiveView>('home');

  const refreshSession = useCallback(async () => {
    try {
      const status = await api.getAuthStatus();
      setAuthenticated(status.authenticated);
      setIsAdmin(status.isAdmin);
      if (status.authenticated) {
        const s = await api.getSettings();
        setSettings(s);
      }
    } catch {
      setAuthenticated(false);
      setIsAdmin(false);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    document.title = authenticated ? settings.site_title || 'Our Little Space' : 'Private Space';
  }, [authenticated, settings.site_title]);

  async function handleLogout() {
    await api.logout();
    setAuthenticated(false);
    setIsAdmin(false);
    setView('home');
  }

  if (checkingAuth) {
    return (
      <div className="gate-wrap">
        <div className="empty-state">Loading...</div>
      </div>
    );
  }

  if (!authenticated) {
    return <LoginGate onSuccess={() => void refreshSession()} />;
  }

  const showGamesTab = settings.games_enabled !== 'false';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <h1>{settings.site_title}</h1>
          {settings.site_subtitle && <p>{settings.site_subtitle}</p>}
        </div>

        <nav className="topbar-actions" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-pill ${view === 'home' ? 'active' : ''}`}
            onClick={() => setView('home')}
          >
            <Home size={15} /> Home
          </button>

          {showGamesTab && (
            <button
              type="button"
              className={`nav-pill ${view === 'games' ? 'active-lavender' : ''}`}
              onClick={() => setView('games')}
            >
              <Gamepad2 size={15} /> Games
            </button>
          )}

          <button
            type="button"
            className={`nav-pill ${view === 'admin' ? 'active-mint' : ''}`}
            onClick={() => setView('admin')}
          >
            <Settings size={15} /> Admin
          </button>

          <button type="button" className="icon-btn" onClick={handleLogout} title="Lock site">
            <LogOut size={15} /> Lock
          </button>
        </nav>
      </header>

      <main>
        {view === 'home' && (
          <div className="dashboard-grid">
            <WishlistSection settings={settings} />
            <PhotoOfTheDaySection settings={settings} />
          </div>
        )}

        {view === 'games' && <GamesSection settings={settings} />}

        {view === 'admin' && (
          <AdminPanel
            isAdmin={isAdmin}
            settings={settings}
            onAdminAuthChange={setIsAdmin}
            onSettingsUpdated={setSettings}
          />
        )}
      </main>
    </div>
  );
}
