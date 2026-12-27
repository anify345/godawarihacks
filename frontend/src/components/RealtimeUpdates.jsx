import { useCallback, useEffect, useState } from 'react';
import { useLiveQuery } from '@neon/realtime-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { realtimeClient } from '../lib/realtime-client';

const card = 'min-w-0 rounded-2xl border border-line bg-panel p-4 sm:p-6';
const button =
  'inline-flex min-h-11 items-center justify-center rounded-lg bg-action px-4 py-2 text-sm font-extrabold text-action-ink transition hover:bg-action-hover disabled:opacity-50';
const input =
  'min-h-11 w-full rounded-lg border border-control-line bg-raised px-3 py-2 text-sm font-medium text-ink placeholder:text-muted';

export function RealtimeUpdates() {
  if (!realtimeClient) {
    return (
      <section className={card} aria-labelledby="live-updates-title">
        <h2 id="live-updates-title" className="text-xl font-extrabold">Live Workspace Updates</h2>
        <p className="mt-2 text-sm text-muted">Realtime is not configured. Check the local Vite environment.</p>
      </section>
    );
  }

  return <AuthenticatedUpdates />;
}

function AuthenticatedUpdates() {
  const { user } = useAuth();
  const [sealedQuery, setSealedQuery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [queryError, setQueryError] = useState('');
  const refreshQuery = useCallback(
    () => apiRequest('/api/realtime/sealed-query', { method: 'POST', body: {} }),
    [user?.id],
  );

  useEffect(() => {
    let active = true;
    setSealedQuery(null);
    setQueryError('');
    setLoading(true);

    if (!user) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    refreshQuery()
      .then((query) => {
        if (active) setSealedQuery(query);
      })
      .catch((error) => {
        if (active) setQueryError(error.message || 'Unable to prepare live updates.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshQuery, user]);

  if (!user) {
    return (
      <section className="rounded-2xl border border-line bg-panel p-4 sm:p-6">
        <h2 id="live-updates-title" className="text-xl font-extrabold">Live Workspace Updates</h2>
        <p className="mt-2 text-sm text-muted">Sign in to view live updates for your workspace.</p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-line bg-panel p-4 sm:p-6" aria-busy="true">
        <h2 id="live-updates-title" className="text-xl font-extrabold">Live Workspace Updates</h2>
        <p className="mt-2 text-sm text-muted">Connecting to live updates…</p>
      </section>
    );
  }

  if (queryError || !sealedQuery) {
    return (
      <section className="rounded-2xl border border-line bg-panel p-4 sm:p-6" role="alert">
        <h2 id="live-updates-title" className="text-xl font-extrabold">Live Workspace Updates</h2>
        <p className="mt-2 text-sm text-danger">{queryError || 'Unable to prepare live updates.'}</p>
      </section>
    );
  }

  return <LiveUpdates query={sealedQuery} refreshQuery={refreshQuery} />;
}

function LiveUpdates({ query, refreshQuery }) {
  const { data, status, error, utils } = useLiveQuery(query, { refreshQuery });
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [writeError, setWriteError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const message = body.trim();
    if (!message || saving) return;

    setSaving(true);
    setNotice('');
    setWriteError('');
    try {
      const saved = await apiRequest('/api/realtime/updates', {
        method: 'POST',
        body: { body: message },
      });
      setBody('');
      if (saved.txid) await utils.awaitTxId(saved.txid, 10000);
      setNotice('Update received from Neon Realtime.');
    } catch (error) {
      setWriteError(error.message || 'Unable to save or confirm this update.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={card} aria-labelledby="live-updates-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="live-updates-title" className="text-xl font-extrabold">Live Workspace Updates</h2>
          <p className="mt-1 text-sm text-muted">Changes from your workspace appear here in real time.</p>
        </div>
        <span className="rounded-full border border-line px-3 py-1 text-xs font-bold capitalize text-muted">
          {status}
        </span>
      </div>

      <form className="mt-5 flex flex-col gap-2 sm:flex-row" onSubmit={submit}>
        <label className="sr-only" htmlFor="live-update-body">Workspace update</label>
        <input
          id="live-update-body"
          className={input}
          maxLength={500}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Share a short workspace update"
          required
          value={body}
        />
        <button className={button} disabled={saving || !body.trim()} type="submit">
          {saving ? 'Publishing…' : 'Publish update'}
        </button>
      </form>

      {notice && <p className="mt-3 text-sm font-bold text-success" role="status">{notice}</p>}
      {writeError && <p className="mt-3 text-sm font-bold text-danger" role="alert">{writeError}</p>}
      {error && <p className="mt-3 text-sm text-danger" role="alert">{error.message}</p>}

      <ul className="mt-4 divide-y divide-line">
        {(data || []).map((item) => (
          <li key={item.id} className="py-3">
            <p className="break-words text-sm font-semibold">{item.body}</p>
            <time className="mt-1 block text-xs text-muted" dateTime={item.created_at}>
              {new Date(item.created_at).toLocaleString()}
            </time>
          </li>
        ))}
      </ul>
      {data && data.length === 0 && (
        <p className="mt-4 text-sm text-muted">No live updates yet. Publish one to see it appear here.</p>
      )}
    </section>
  );
}
