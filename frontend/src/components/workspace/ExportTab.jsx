import { useState } from 'react';
import { FileDown, FileJson, FileSpreadsheet } from 'lucide-react';
import { downloadFile } from '../../lib/api';
import { formatAction, formatDateTime } from '../../lib/format';

export default function ExportTab({ caseData, auditEvents, onReload }) {
  const [busy, setBusy] = useState('');
  const [redact, setRedact] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleExport = async (type) => {
    setBusy(type);
    setError('');
    setNotice('');
    const qs = redact ? '&redact=true' : '';
    const pdfQs = redact ? '?redact=true' : '';
    const tag = redact ? '-REDACTED' : '';
    try {
      if (type === 'pdf') {
        const fn = await downloadFile(
          `/cases/${caseData.id}/report${pdfQs}`,
          `${caseData.case_reference}${tag}-report.pdf`
        );
        setNotice(`Generated and downloaded ${fn}.`);
      } else if (type === 'csv') {
        const fn = await downloadFile(
          `/cases/${caseData.id}/manifest?format=csv${qs}`,
          `${caseData.case_reference}${tag}-manifest.csv`
        );
        setNotice(`Downloaded evidence manifest ${fn}.`);
      } else {
        const fn = await downloadFile(
          `/cases/${caseData.id}/manifest?format=json${qs}`,
          `${caseData.case_reference}${tag}-manifest.json`
        );
        setNotice(`Downloaded evidence manifest ${fn}.`);
      }
      await onReload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <h2>Case report &amp; evidence manifest</h2>
        </div>
        {error && <div className="alert alert-error mb-3">{error}</div>}
        {notice && <div className="alert alert-success mb-3">{notice}</div>}

        <p className="text-sm text-muted mb-4">
          Export a structured PDF summary for {caseData.case_reference} containing incident details, chronological
          timeline, evidence inventory with SHA-256 hashes, recorded indicators, notes, and a clear evidence limitations
          statement.
        </p>

        <label className="checkbox-row mb-4">
          <input type="checkbox" checked={redact} onChange={(e) => setRedact(e.target.checked)} />
          <span>
            <strong>Redact sensitive contact details</strong> (masks phone numbers, emails, and long account digit
            sequences in the exported copy only; original stored evidence stays untouched).
          </span>
        </label>

        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleExport('pdf')}
            disabled={busy !== ''}
          >
            <FileDown size={16} />
            <span>{busy === 'pdf' ? 'Generating PDF...' : redact ? 'Download redacted PDF' : 'Download PDF report'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleExport('csv')}
            disabled={busy !== ''}
          >
            <FileSpreadsheet size={16} />
            <span>{busy === 'csv' ? 'Preparing CSV...' : 'Export manifest (CSV)'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleExport('json')}
            disabled={busy !== ''}
          >
            <FileJson size={16} />
            <span>{busy === 'json' ? 'Preparing JSON...' : 'Export manifest (JSON)'}</span>
          </button>
        </div>

        <div className="alert alert-info mt-4">
          <div className="text-xs">
            <strong>Notice:</strong> SCAMTRACE is a hackathon prototype for organizing digital incident records, not a
            certified forensic tool. Keep original files and devices intact when submitting a complaint to authorities.
          </div>
        </div>
      </div>

      {/* Visual Chain of Custody */}
      <div className="card">
        <div className="card-header">
          <h2>Chain-of-custody audit history ({auditEvents.length})</h2>
          <span className="text-xs text-muted">Hash-chained record log</span>
        </div>

        {auditEvents.length === 0 ? (
          <p className="text-sm text-muted">No audit events recorded yet.</p>
        ) : (
          <div className="custody-chain">
            {auditEvents.map((ev, idx) => (
              <div key={ev.id} className="custody-step">
                <div className="custody-rail">
                  <span className="custody-node" aria-hidden="true" />
                  {idx < auditEvents.length - 1 && <span className="custody-line" aria-hidden="true" />}
                </div>
                <div className="custody-card">
                  <div className="row-between">
                    <strong style={{ fontSize: 13.5 }}>{formatAction(ev.action)}</strong>
                    <span className="text-xs text-muted">{formatDateTime(ev.created_at)}</span>
                  </div>
                  <div className="row mt-1 text-xs text-muted" style={{ gap: 12 }}>
                    <span>Actor: {ev.actor_email}</span>
                    <span>Object: {ev.object_type}</span>
                    <span className="mono" title={ev.entry_hash}>
                      Chain: {ev.entry_hash.slice(0, 12)}&hellip; &larr; {ev.previous_hash.slice(0, 8)}&hellip;
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
