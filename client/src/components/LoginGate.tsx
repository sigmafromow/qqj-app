import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { api } from '../api';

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
    <div className="gate-wrap">
      <div className="gate-card">
        <div className="gate-icon">
          <Lock size={26} />
        </div>
        <h1>Private Space</h1>
        <p>Enter the shared password to continue.</p>

        <form className="gate-form" onSubmit={handleSubmit}>
          <input
            type="password"
            className="input"
            placeholder="Enter password..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            autoComplete="current-password"
            required
          />
          {error && <div className="error-banner">{error}</div>}
          <button type="submit" className="btn btn-dark" disabled={loading || !password}>
            {loading ? 'Unlocking...' : 'Enter'}
          </button>
        </form>
      </div>
    </div>
  );
}
