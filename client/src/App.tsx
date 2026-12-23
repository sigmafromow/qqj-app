import { useCallback, useEffect, useState } from 'react';
import { Gamepad2, Home, Lock, Settings } from 'lucide-react';
import { api } from './api';
import { AdminPanel } from './components/AdminPanel';
import { GamesSection } from './components/GamesSection';
import {
  CloudFooterBanner,
  FloatingCloudSvg,
  FloatingMarginDecor,
  FlowingBowSvg,
  HeaderCloudWave,
  PastelStarSvg,
  SparkleSvg,
} from './components/KawaiiArt';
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
        <div className="kawaii-card kawaii-card-blue" style={{ maxWidth: 340, width: '100%' }}>
          <div className="kawaii-card-body" style={{ textAlign: 'center', padding: '28px 20px' }}>
            Loading our little space...
          </div>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <LoginGate onSuccess={() => void refreshSession()} />;
  }

  const showGamesTab = settings.games_enabled !== 'false';
  const titleText = settings.site_title || 'Our Little Space';

  return (
    <div className="app-shell">
      <header className="sky-header">
        <div className="sky-header-inner">
          {/* Top-left floating bow, cloud & stars */}
          <div className="sky-bow-decor" aria-hidden="true">
            <FloatingCloudSvg className="sky-mini-cloud-left" />
            <FlowingBowSvg variant="pink" className="sky-hero-bow" />
            <PastelStarSvg color="pink" className="sky-bow-star" />
            <SparkleSvg color="#ffffff" className="sky-bow-sparkle" />
          </div>

          {/* Top-right navigation pills */}
          <div className="sky-topbar">
            <nav className="topbar-actions" aria-label="Main navigation">
              <button
                type="button"
                className={`nav-pill nav-pill-home ${view === 'home' ? 'active' : ''}`}
                onClick={() => setView('home')}
              >
                <Home size={14} strokeWidth={2.3} /> Home
              </button>

              {showGamesTab && (
                <button
                  type="button"
                  className={`nav-pill nav-pill-sky ${view === 'games' ? 'active' : ''}`}
                  onClick={() => setView('games')}
                >
                  <Gamepad2 size={14} strokeWidth={2.3} /> Games
                </button>
              )}

              <button
                type="button"
                className={`nav-pill nav-pill-sky ${view === 'admin' ? 'active' : ''}`}
                onClick={() => setView('admin')}
              >
                <Settings size={14} strokeWidth={2.3} /> Admin
              </button>

              <button
                type="button"
                className="nav-pill nav-pill-sky"
                onClick={handleLogout}
                title="Lock site"
              >
                <Lock size={14} strokeWidth={2.3} /> Lock
              </button>
            </nav>
          </div>

          {/* Centered brand title & subtitle */}
          <div className="sky-brand">
            <SparkleSvg color="#ffffff" className="sky-brand-sparkle-left" />
            <SparkleSvg color="#ffa8cb" className="sky-brand-sparkle-right" />
            <FloatingCloudSvg className="sky-mini-cloud-right" />

            <h1 className="sky-title" data-text={titleText}>
              {titleText}
            </h1>
            {settings.site_subtitle && <p className="sky-subtitle">{settings.site_subtitle}</p>}
          </div>
        </div>

        <HeaderCloudWave />
      </header>

      <div className="page-stage">
        <FloatingMarginDecor />

        <main className={view === 'home' ? 'main-container' : 'main-container main-container-wide'}>
          {view === 'home' && (
            <div className="dashboard-stack">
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

      <CloudFooterBanner />
    </div>
  );
}
