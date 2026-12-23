import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { api } from '../api';
import {
  CloudFooterBanner,
  CompactBowSvg,
  FloatingCloudSvg,
  FloatingMarginDecor,
  HeaderCloudWave,
  KawaiiHeartIcon,
  SparkleSvg,
} from './KawaiiArt';

interface LoginGateProps {
  onSuccess: () => void;
}

export function LoginGate({ onSuccess }: LoginGateProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.login(password);
      setPassword('');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="sky-header sky-header-compact">
        <div className="sky-header-inner">
          <div className="sky-brand" style={{ paddingTop: 18 }}>
            <h1 className="sky-title" data-text="Our Little Space">
              Our Little Space
            </h1>
            <p className="sky-subtitle">A cozy little corner of the internet for two</p>
          </div>
        </div>
        <HeaderCloudWave />
      </header>

      <div className="page-stage gate-stage">
        <FloatingMarginDecor />

        <div className="kawaii-card kawaii-card-pink gate-kawaii-card">
          <div className="kawaii-card-banner banner-pink">
            <div className="panel-title-wrap">
              <div className="panel-badge badge-pink" style={{ color: '#cc5283' }}>
                <Lock size={21} strokeWidth={2.3} />
              </div>
              <div>
                <h2 className="panel-title">Private Space</h2>
                <p className="panel-subtitle">Enter the shared password to continue</p>
              </div>
            </div>

            <div className="banner-decor" aria-hidden="true">
              <FloatingCloudSvg className="banner-pink-cloud-top" />
              <SparkleSvg color="#ffffff" className="banner-pink-sparkle-1" />
              <CompactBowSvg className="banner-pink-bow" />
            </div>
          </div>

          <div className="kawaii-card-body">
            <form className="gate-form" onSubmit={handleSubmit}>
              <div className="icon-input-wrap">
                <span className="input-prefix-icon">
                  <KawaiiHeartIcon />
                </span>
                <input
                  type="password"
                  className="input input-pink has-icon"
                  placeholder="Enter password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  autoComplete="current-password"
                  required
                />
              </div>
              {error && <div className="error-banner">{error}</div>}
              <button type="submit" className="btn btn-add-pink" disabled={loading}>
                {loading ? 'Unlocking...' : 'Enter Our Space ♡'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <CloudFooterBanner />
    </div>
  );
}
