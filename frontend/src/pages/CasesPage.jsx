import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Archive, Plus, Search, Trash2 } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Layout from '../components/Layout';
import { StatusBadge } from '../components/StatusBadge';
import { apiRequest } from '../lib/api';
import { CASE_STATUSES, formatDateTime, INCIDENT_TYPES } from '../lib/format';

export default function CasesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(searchParams.get('new') === '1');
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    incident_type: INCIDENT_TYPES[0],
    description: '',
    incident_date: '',
    incident_date_approximate: false,
    suspected_channel: '',
    reported_loss_npr: '',
  });

  const loadCases = useCallback(async (q = query, st = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (st !== 'all') params.set('status', st);
      const data = await apiRequest(`/cases?${params.toString()}`);
      setCases(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter]);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      const payload = {
        ...form,
        reported_loss_npr: form.reported_loss_npr === '' ? null : Number(form.reported_loss_npr),
        incident_date: form.incident_date || null,
      };
      const created = await apiRequest('/cases', { method: 'POST', body: payload });
      setShowCreate(false);
      setSearchParams({});
      navigate(`/cases/${created.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleArchive = async (c) => {
    try {
      const nextStatus = c.status === 'archived' ? 'collecting_evidence' : 'archived';
      await apiRequest(`/cases/${c.id}`, { method: 'PATCH', body: { status: nextStatus } });
      await loadCases();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/cases/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await loadCases();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>My Cases</h1>
          <p>Create, search, organize, and archive your private incident dossiers.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} />
          <span>New case</span>
        </button>
      </div>

      {error && <div className="alert alert-error mb-4">{error}</div>}

      <div className="card mb-4">
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            loadCases(query, statusFilter);
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <input
              className="input"
              placeholder="Search by title, reference, or incident type..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 180 }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              loadCases(query, e.target.value);
            }}
          >
            <option value="all">All statuses</option>
            {CASE_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-secondary">
            <Search size={15} />
            <span>Search</span>
          </button>
        </form>
      </div>

      <div className="card">
        {loading ? (
          <p className="text-muted">Loading cases...</p>
        ) : cases.length === 0 ? (
          <EmptyState
            title="No matching cases"
            description="Create a new incident case to begin preserving evidence, timeline events, and indicators."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
                Create a case
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Case</th>
                  <th>Status</th>
                  <th>Items</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c.id}>
                    <td className="text-mono" style={{ whiteSpace: 'nowrap' }}>
                      <Link to={`/cases/${c.id}`} style={{ textDecoration: 'underline' }}>
                        {c.case_reference}
                      </Link>
                    </td>
                    <td>
                      <Link to={`/cases/${c.id}`} style={{ fontWeight: 500 }}>
                        {c.title}
                      </Link>
                      <div className="text-xs text-muted">{c.incident_type}</div>
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="text-xs text-muted" style={{ whiteSpace: 'nowrap' }}>
                      {c.evidence_count} files &middot; {c.timeline_count} events
                    </td>
                    <td className="text-xs text-muted" style={{ whiteSpace: 'nowrap' }}>
                      {formatDateTime(c.updated_at)}
                    </td>
                    <td>
                      <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                        <Link to={`/cases/${c.id}`} className="btn btn-secondary btn-sm">
                          Open
                        </Link>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleArchive(c)}
                          title={c.status === 'archived' ? 'Restore case' : 'Archive case'}
                          aria-label={c.status === 'archived' ? 'Restore case' : 'Archive case'}
                        >
                          <Archive size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setDeleteTarget(c)}
                          aria-label={`Delete ${c.case_reference}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowCreate(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 19, marginBottom: 6 }}>Create an incident case</h2>
            <p className="text-sm text-muted mb-4">
              You can upload evidence and build the timeline right after creating the record.
            </p>
            <form onSubmit={handleCreate} className="form-stack">
              <div className="field">
                <label htmlFor="new-case-title">Case title</label>
                <input
                  id="new-case-title"
                  className="input"
                  placeholder="e.g. Suspicious eSewa KYC SMS impersonation"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  minLength={3}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="new-case-type">Incident type</label>
                  <select
                    id="new-case-type"
                    className="select"
                    value={form.incident_type}
                    onChange={(e) => setForm({ ...form, incident_type: e.target.value })}
                  >
                    {INCIDENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="new-case-date">Incident date (optional)</label>
                  <input
                    id="new-case-date"
                    type="date"
                    className="input"
                    value={form.incident_date}
                    onChange={(e) => setForm({ ...form, incident_date: e.target.value })}
                  />
                </div>
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.incident_date_approximate}
                  onChange={(e) => setForm({ ...form, incident_date_approximate: e.target.checked })}
                />
                <span>Incident date is approximate</span>
              </label>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="new-case-channel">Suspected channel</label>
                  <input
                    id="new-case-channel"
                    className="input"
                    placeholder="SMS, WhatsApp, Facebook..."
                    value={form.suspected_channel}
                    onChange={(e) => setForm({ ...form, suspected_channel: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="new-case-loss">Reported loss (NPR)</label>
                  <input
                    id="new-case-loss"
                    type="number"
                    min="0"
                    className="input"
                    placeholder="Optional"
                    value={form.reported_loss_npr}
                    onChange={(e) => setForm({ ...form, reported_loss_npr: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="new-case-desc">What happened?</label>
                <textarea
                  id="new-case-desc"
                  className="textarea"
                  placeholder="Write a brief factual summary of what occurred."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowCreate(false);
                    setSearchParams({});
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating...' : 'Create case'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete case permanently?"
        message={
          deleteTarget
            ? `This will permanently delete ${deleteTarget.case_reference} (${deleteTarget.title}) and all uploaded evidence files, timeline events, notes, and audit records inside it.`
            : ''
        }
        confirmLabel="Delete case"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
