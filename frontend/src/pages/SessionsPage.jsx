import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { apiRequest } from '../lib/api';
import { formatDateTime } from '../lib/format';

export default function SessionsPage() {
  const { logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/auth/sessions');
      setSessions(data.sessions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleRevoke = async (session) => {
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/auth/sessions/${session.id}`, { method: 'DELETE' });
      if (res.revoked_current) {
        await logout();
        navigate('/login');
        return;
      }
      setNotice('Session revoked.');
      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRevokeOthers = async () => {
    setError('');
    setNotice('');
    try {
      const res = await apiRequest('/auth/sessions/revoke-others', { method: 'POST' });
      setNotice(`Revoked ${res.revoked_count} other active session(s).`);
      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  };

  const otherCount = sessions.filter((s) => !s.is_current).length;

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>{t.sessions.title}</h1>
          <p>{t.sessions.subtitle}</p>
        </div>
        {otherCount > 0 && (
          <button type="button" className="btn btn-danger-outline" onClick={handleRevokeOthers}>
            {t.sessions.revokeOthers} ({otherCount})
          </button>
        )}
      </div>

      {error && <div className="alert alert-error mb-4">{error}</div>}
      {notice && <div className="alert alert-success mb-4">{notice}</div>}

      <div className="card">
        {loading ? (
          <p className="text-muted">Loading active sessions...</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Session ID</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Expires</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td className="text-mono">{s.id.slice(0, 12)}&hellip;</td>
                    <td>
                      {s.is_current ? (
                        <span className="badge badge-ok">
                          <ShieldCheck size={12} style={{ marginRight: 4 }} />
                          Current session
                        </span>
                      ) : (
                        <span className="badge">Active</span>
                      )}
                    </td>
                    <td className="text-sm">{formatDateTime(s.created_at)}</td>
                    <td className="text-sm">{formatDateTime(s.expires_at)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleRevoke(s)}
                      >
                        <Trash2 size={13} />
                        <span>{s.is_current ? 'Sign out' : 'Revoke'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="alert alert-info mt-4 text-xs">
        <div>
          Session tokens are stored exclusively as SHA-256 hashes on the server and delivered via HttpOnly SameSite=Lax
          cookies. Raw tokens are never exposed in this view.
        </div>
      </div>
    </Layout>
  );
}
