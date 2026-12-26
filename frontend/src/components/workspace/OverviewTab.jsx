import { useState } from 'react';
import { apiRequest } from '../../lib/api';
import { CASE_STATUSES, formatBytes, formatDateTime, INCIDENT_TYPES } from '../../lib/format';
import { StatusBadge } from '../StatusBadge';

export default function OverviewTab({ caseData, onUpdated, onNavigateTab }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: caseData.title,
    incident_type: caseData.incident_type,
    description: caseData.description || '',
    incident_date: caseData.incident_date || '',
    incident_date_approximate: Boolean(caseData.incident_date_approximate),
    status: caseData.status,
    reported_loss_npr: caseData.reported_loss_npr ?? '',
    suspected_channel: caseData.suspected_channel || '',
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        reported_loss_npr: form.reported_loss_npr === '' ? null : Number(form.reported_loss_npr),
      };
      const updated = await apiRequest(`/cases/${caseData.id}`, { method: 'PATCH', body: payload });
      onUpdated(updated);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="summary-row" style={{ marginBottom: 0 }}>
        <div className="summary-cell">
          <div className="summary-label">Evidence files</div>
          <div className="summary-value">{caseData.evidence_count}</div>
        </div>
        <div className="summary-cell">
          <div className="summary-label">Timeline entries</div>
          <div className="summary-value">{caseData.timeline_count}</div>
        </div>
        <div className="summary-cell">
          <div className="summary-label">Recorded indicators</div>
          <div className="summary-value">{caseData.indicator_count}</div>
        </div>
        <div className="summary-cell">
          <div className="summary-label">Stored size</div>
          <div className="summary-value" style={{ fontSize: 18 }}>
            {formatBytes(caseData.total_evidence_bytes)}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Case record details</h2>
          {!editing && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
              Edit details
            </button>
          )}
        </div>

        {error && <div className="alert alert-error mb-4">{error}</div>}

        {editing ? (
          <form onSubmit={handleSave} className="form-stack">
            <div className="field">
              <label htmlFor="edit-case-title">Case title</label>
              <input
                id="edit-case-title"
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="edit-case-type">Incident type</label>
                <select
                  id="edit-case-type"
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
                <label htmlFor="edit-case-status">Status</label>
                <select
                  id="edit-case-status"
                  className="select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {CASE_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="edit-case-date">Incident date</label>
                <input
                  id="edit-case-date"
                  type="date"
                  className="input"
                  value={form.incident_date}
                  onChange={(e) => setForm({ ...form, incident_date: e.target.value })}
                />
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.incident_date_approximate}
                    onChange={(e) => setForm({ ...form, incident_date_approximate: e.target.checked })}
                  />
                  <span>Date is approximate</span>
                </label>
              </div>

              <div className="field">
                <label htmlFor="edit-case-loss">Reported loss (NPR, optional)</label>
                <input
                  id="edit-case-loss"
                  type="number"
                  min="0"
                  className="input"
                  value={form.reported_loss_npr}
                  onChange={(e) => setForm({ ...form, reported_loss_npr: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="edit-case-channel">Suspected channel (e.g., SMS, WhatsApp, Facebook)</label>
              <input
                id="edit-case-channel"
                className="input"
                value={form.suspected_channel}
                onChange={(e) => setForm({ ...form, suspected_channel: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="edit-case-desc">Incident summary</label>
              <textarea
                id="edit-case-desc"
                className="textarea"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="row">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="stack-md">
            <div className="form-grid-2">
              <div>
                <div className="text-xs text-muted">Case reference</div>
                <div className="text-mono">{caseData.case_reference}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Status</div>
                <div className="mt-2">
                  <StatusBadge status={caseData.status} />
                </div>
              </div>
              <div>
                <div className="text-xs text-muted">Incident type</div>
                <div>{caseData.incident_type}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Incident date</div>
                <div>
                  {caseData.incident_date || 'Not recorded'}
                  {caseData.incident_date && caseData.incident_date_approximate ? ' (approximate)' : ''}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted">Suspected channel</div>
                <div>{caseData.suspected_channel || 'Not specified'}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Reported loss</div>
                <div>
                  {caseData.reported_loss_npr !== null && caseData.reported_loss_npr !== undefined
                    ? `NPR ${caseData.reported_loss_npr.toLocaleString()}`
                    : 'Not specified'}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted">Created</div>
                <div className="text-sm">{formatDateTime(caseData.created_at)}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Last modified</div>
                <div className="text-sm">{formatDateTime(caseData.updated_at)}</div>
              </div>
            </div>

            <div>
              <div className="text-xs text-muted mb-2">Incident summary</div>
              <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {caseData.description || 'No incident summary recorded yet.'}
              </p>
            </div>

            <div className="row mt-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('evidence')}>
                Open Evidence Vault
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('timeline')}>
                Open Timeline
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('export')}>
                Export PDF report
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="alert alert-info">
        <div>
          <strong>About file integrity hashes:</strong> SCAMTRACE calculates a SHA-256 digest when each file is uploaded.
          A matching hash confirms the stored copy has not changed since upload. It does not prove the file was genuine
          before upload and is not a digital signature.
        </div>
      </div>
    </div>
  );
}
