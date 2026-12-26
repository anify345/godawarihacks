import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicHeader from '../components/PublicHeader';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PublicHeader />
      <div className="auth-page">
        <div className="auth-card">
          <h1 style={{ fontSize: 22 }}>Sign in to SCAMTRACE</h1>
          <p className="text-sm text-muted mt-2 mb-4">
            Access your private incident cases and evidence vault.
          </p>

          {error && <div className="alert alert-error mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                className="input"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="input"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-sm text-muted mt-6">
            Need an account?{' '}
            <Link to="/register" style={{ color: 'var(--charcoal)', fontWeight: 500, textDecoration: 'underline' }}>
              Create an incident case account
            </Link>
          </p>

          <div className="alert alert-info mt-4 text-xs">
            <div>
              <strong>Synthetic demo account:</strong>{' '}
              <span className="mono">demo@scamtrace.local</span> / <span className="mono">DemoPass123!</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
