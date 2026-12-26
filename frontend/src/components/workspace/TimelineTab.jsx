import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime, SOURCE_TYPES } from '../../lib/format';
import ConfirmDialog from '../ConfirmDialog';
import EmptyState from '../EmptyState';

export default function TimelineTab({ caseId, events, evidenceItems, onReload }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    event_timestamp: '',
    is_approximate: false,
    source_type: 'user_account',
    related_evidence_id: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      event_timestamp: '',
      is_approximate: false,
      source_type: 'user_account',
      related_evidence_id: '',
    });
  };

  const startEdit = (ev) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      description: ev.description || '',
      event_timestamp: ev.event_timestamp,
      is_approximate: Boolean(ev.is_approximate),
      source_type: ev.source_type || 'user_account',
      related_evidence_id: ev.related_evidence_id || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        related_evidence_id: form.related_evidence_id || null,
      };
      if (editingId) {
        await apiRequest(`/timeline/${editingId}`, { method: 'PATCH', body: payload });
      } else {
        await apiRequest(`/cases/${caseId}/timeline`, { method: 'POST', body: payload });
      }
      resetForm();
      await onReload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/timeline/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await onReload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <h2>{editingId ? 'Edit timeline event' : 'Add timeline event'}</h2>
        </div>
        {error && <div className="alert alert-error mb-3">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="tl-title">Event title</label>
              <input
                id="tl-title"
                className="input"
                placeholder="e.g. Received suspicious KYC SMS"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="tl-time">When it happened (user-entered)</label>
              <input
                id="tl-time"
                type="datetime-local"
                className="input"
                value={form.event_timestamp}
                onChange={(e) => setForm({ ...form, event_timestamp: e.target.value })}
                required
              />
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.is_approximate}
                  onChange={(e) => setForm({ ...form, is_approximate: e.target.checked })}
                />
                <span>Approximate or uncertain time</span>
              </label>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="tl-source">Source type</label>
              <select
                id="tl-source"
                className="select"
                value={form.source_type}
                onChange={(e) => setForm({ ...form, source_type: e.target.value })}
              >
                {SOURCE_TYPES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="tl-evidence">Related evidence (optional)</label>
              <select
                id="tl-evidence"
                className="select"
                value={form.related_evidence_id}
                onChange={(e) => setForm({ ...form, related_evidence_id: e.target.value })}
              >
                <option value="">None linked</option>
                {evidenceItems.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.evidence_code} — {ev.original_filename}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="tl-desc">Description</label>
            <textarea
              id="tl-desc"
              className="textarea"
              placeholder="Record who contacted you, what was asked, and any action you took."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Saving...' : editingId ? 'Save changes' : 'Add event'}</span>
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="stack-md">
        <h2 style={{ fontSize: 16 }}>Chronological incident timeline ({events.length})</h2>
        {events.length === 0 ? (
          <EmptyState
            title="No timeline events recorded"
            description="Add events in order of what happened. SCAMTRACE keeps your reported incident time separate from the system-recorded timestamp."
          />
        ) : (
          <div className="timeline-list">
            {events.map((ev) => (
              <div key={ev.id} className="timeline-item">
                <div className="row-between">
                  <div>
                    <div className="row" style={{ gap: 8 }}>
                      <span className="text-mono" style={{ fontWeight: 600 }}>
                        {ev.event_timestamp.replace('T', ' ')}
                      </span>
                      {ev.is_approximate && <span className="badge badge-warn">Approximate</span>}
                      <span className="badge">{ev.source_type.replace(/_/g, ' ')}</span>
                    </div>
                    <h3 style={{ fontSize: 15.5, marginTop: 6 }}>{ev.title}</h3>
                  </div>
                  <div className="row" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => startEdit(ev)}
                      aria-label="Edit event"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setDeleteTarget(ev)}
                      aria-label="Delete event"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                {ev.description && <p className="text-sm mt-2">{ev.description}</p>}
                <div className="row mt-3 text-xs text-muted">
                  <span>Recorded by system: {formatDateTime(ev.recorded_at)}</span>
                  {ev.related_evidence_code && (
                    <span className="badge">
                      Linked: {ev.related_evidence_code} ({ev.related_evidence_name})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete timeline event?"
        message="This removes the selected event from the case timeline and logs the action in the audit history."
        confirmLabel="Delete event"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
