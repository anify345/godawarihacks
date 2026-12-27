import { useState } from 'react';
import { Download, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { apiRequest, downloadFile, sha256File, verifyUploadDigests } from '../../lib/api';
import { EVIDENCE_CATEGORIES, formatBytes, formatCategory, formatDateTime } from '../../lib/format';
import ConfirmDialog from '../ConfirmDialog';
import EmptyState from '../EmptyState';
import { IntegrityBadge } from '../StatusBadge';

export default function EvidenceTab({ caseId, items, onReload }) {
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState('conversations');
  const [description, setDescription] = useState('');
  const [eventTimestamp, setEventTimestamp] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [verifyResult, setVerifyResult] = useState(null);
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }
    setUploading(true);
    setError('');
    setMessage('');
    try {
      const digest = await sha256File(file);
      const fd = new FormData();
      fd.append('file', file);
      fd.append('sha256_hashes', digest);
      fd.append('category', category);
      fd.append('description', description);
      if (eventTimestamp) fd.append('event_timestamp', eventTimestamp);

      const response = await apiRequest(`/cases/${caseId}/evidence`, {
        method: 'POST',
        body: fd,
      });
      const [created] = verifyUploadDigests(response, [digest]);
      setMessage(`Stored ${created.evidence_code} (${created.original_filename}) with SHA-256 recorded.`);
      setFile(null);
      setDescription('');
      setEventTimestamp('');
      const inputEl = document.getElementById('evidence-file-input');
      if (inputEl) inputEl.value = '';
      await onReload();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleVerify = async (item) => {
    setVerifyingId(item.id);
    setError('');
    try {
      const res = await apiRequest(`/evidence/${item.id}/integrity`);
      setVerifyResult(res);
      await onReload();
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifyingId(null);
    }
  };

  const handleDownload = async (item) => {
    setError('');
    try {
      await downloadFile(`/evidence/${item.id}/download`, item.original_filename);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await apiRequest(`/evidence/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      if (selected?.id === deleteTarget.id) setSelected(null);
      await onReload();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <h2>Upload evidence to private vault</h2>
          <span className="text-xs text-muted">PNG, JPG, PDF, TXT, CSV &middot; max 10 MB</span>
        </div>

        {error && <div className="alert alert-error mb-3">{error}</div>}
        {message && <div className="alert alert-success mb-3">{message}</div>}

        <form onSubmit={handleUpload} className="form-stack">
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="evidence-file-input">Evidence file</label>
              <input
                id="evidence-file-input"
                type="file"
                className="input"
                accept=".png,.jpg,.jpeg,.pdf,.txt,.csv"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="evidence-category">Category</label>
              <select
                id="evidence-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {EVIDENCE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="evidence-desc">Description (optional)</label>
              <input
                id="evidence-desc"
                className="input"
                placeholder="e.g. Screenshot of SMS claiming KYC expired"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="evidence-time">When this occurred (optional)</label>
              <input
                id="evidence-time"
                type="datetime-local"
                className="input"
                value={eventTimestamp}
                onChange={(e) => setEventTimestamp(e.target.value)}
              />
            </div>
          </div>

          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={uploading}>
              <Upload size={15} />
              <span>{uploading ? 'Uploading & hashing...' : 'Upload evidence'}</span>
            </button>
            <span className="text-xs text-muted">
              SHA-256 is calculated in your browser and independently verified by the server. Evidence is never sent to third-party APIs.
            </span>
          </div>
        </form>
      </div>

      {verifyResult && (
        <div
          className={`alert ${
            verifyResult.status === 'match'
              ? 'alert-success'
              : verifyResult.status === 'mismatch'
                ? 'alert-error'
                : 'alert-warn'
          }`}
        >
          <div style={{ width: '100%' }}>
            <div className="row-between">
              <strong>
                Integrity check — {verifyResult.evidence_code} ({verifyResult.status.toUpperCase()})
              </strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setVerifyResult(null)}>
                Dismiss
              </button>
            </div>
            <p className="text-sm mt-2">{verifyResult.explanation}</p>
            <div className="mt-2 stack-sm">
              <div className="hash-box">Recorded: {verifyResult.recorded_sha256}</div>
              <div className="hash-box">Computed: {verifyResult.computed_sha256 || 'unavailable'}</div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2>Evidence inventory ({items.length})</h2>
        </div>

        {items.length === 0 ? (
          <EmptyState
            title="No evidence files yet"
            description="Upload screenshots, receipts, PDF statements, or message exports above. Each file will be hashed with SHA-256 and stored privately under this case."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>File &amp; category</th>
                  <th>Size</th>
                  <th>Integrity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="text-mono" style={{ whiteSpace: 'nowrap' }}>
                      {item.evidence_code}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          textAlign: 'left',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          textDecorationColor: '#c5bfb4',
                        }}
                      >
                        {item.original_filename}
                      </button>
                      <div className="text-xs text-muted mt-1">
                        {formatCategory(item.category)} &middot; {item.mime_type}
                      </div>
                      {item.description && <div className="text-xs mt-1">{item.description}</div>}
                    </td>
                    <td className="text-mono" style={{ whiteSpace: 'nowrap' }}>
                      {formatBytes(item.file_size)}
                    </td>
                    <td>
                      <IntegrityBadge status={item.last_integrity_status} />
                      {item.last_verified_at && (
                        <div className="text-xs text-muted mt-1">{formatDateTime(item.last_verified_at)}</div>
                      )}
                    </td>
                    <td>
                      <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleVerify(item)}
                          disabled={verifyingId === item.id}
                        >
                          <ShieldCheck size={14} />
                          <span>{verifyingId === item.id ? 'Checking' : 'Verify hash'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDownload(item)}
                          aria-label={`Download ${item.original_filename}`}
                        >
                          <Download size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.original_filename}`}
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

      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="row-between mb-3">
              <h3 style={{ fontSize: 17 }}>
                {selected.evidence_code} — {selected.original_filename}
              </h3>
              <IntegrityBadge status={selected.last_integrity_status} />
            </div>
            <div className="stack-sm text-sm">
              <div>
                <strong>Category:</strong> {formatCategory(selected.category)}
              </div>
              <div>
                <strong>MIME type:</strong> {selected.mime_type} ({formatBytes(selected.file_size)})
              </div>
              <div>
                <strong>Uploaded (system timestamp):</strong> {formatDateTime(selected.uploaded_at)}
              </div>
              <div>
                <strong>Incident event time (user-entered):</strong> {selected.event_timestamp || 'Not specified'}
              </div>
              {selected.description && (
                <div>
                  <strong>Description:</strong> {selected.description}
                </div>
              )}
              <div className="mt-2">
                <strong>Recorded SHA-256 hash</strong>
                <div className="hash-box mt-2">{selected.sha256_hash}</div>
              </div>
              {selected.metadata && Object.keys(selected.metadata).length > 0 && (
                <div className="mt-2">
                  <strong>Extracted metadata</strong>
                  <pre className="hash-box mt-2" style={{ whiteSpace: 'pre-wrap' }}>
                    {JSON.stringify(selected.metadata, null, 2)}
                  </pre>
                </div>
              )}
              <p className="text-xs text-muted mt-2">
                A matching SHA-256 hash indicates the stored file matches the previously recorded version, not that the file
                is authentic or that its original contents are truthful.
              </p>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => handleVerify(selected)}>
                Verify hash
              </button>
              <button type="button" className="btn btn-primary" onClick={() => handleDownload(selected)}>
                Download original
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete evidence file?"
        message={
          deleteTarget
            ? `This will permanently remove ${deleteTarget.evidence_code} (${deleteTarget.original_filename}) from the vault and record the deletion in the audit history.`
            : ''
        }
        confirmLabel="Delete evidence"
        danger
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
