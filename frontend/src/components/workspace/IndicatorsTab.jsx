import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import EmptyState from '../EmptyState';
import { SeverityBadge } from '../StatusBadge';
import IndicatorGraph from './IndicatorGraph';

export default function IndicatorsTab({ caseId, caseReference, indicators, findings, onReload }) {
  const [form, setForm] = useState({
    indicator_type: 'phone',
    value: '',
    risk_level: 'informational',
    context: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest(`/cases/${caseId}/indicators`, { method: 'POST', body: form });
      setForm({ indicator_type: 'phone', value: '', risk_level: 'informational', context: '' });
      await onReload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (linkId) => {
    try {
      await apiRequest(`/case-indicators/${linkId}`, { method: 'DELETE' });
      await onReload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <h2>Add indicator</h2>
          <Link to="/analyze" className="btn btn-secondary btn-sm">
            Open Threat Analysis
          </Link>
        </div>

        {error && <div className="alert alert-error mb-3">{error}</div>}

        <form onSubmit={handleAdd} className="form-stack">
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="ind-type">Type</label>
              <select
                id="ind-type"
                className="select"
                value={form.indicator_type}
                onChange={(e) => setForm({ ...form, indicator_type: e.target.value })}
              >
                <option value="phone">Phone number</option>
                <option value="url">URL / link</option>
                <option value="domain">Domain</option>
                <option value="email">Email address</option>
                <option value="wallet_id">Wallet / bank ID</option>
                <option value="ip">IP address</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="ind-risk">Assessed risk</label>
              <select
                id="ind-risk"
                className="select"
                value={form.risk_level}
                onChange={(e) => setForm({ ...form, risk_level: e.target.value })}
              >
                <option value="informational">Informational</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="ind-value">Value</label>
              <input
                id="ind-value"
                className="input"
                placeholder="e.g. +977-9800000000 or suspicious-domain.xyz"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="ind-context">Context (optional)</label>
              <input
                id="ind-context"
                className="input"
                placeholder="Where this indicator appeared"
                value={form.context}
                onChange={(e) => setForm({ ...form, context: e.target.value })}
              />
            </div>
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Adding...' : 'Record indicator'}</span>
            </button>
          </div>
        </form>
      </div>

      <IndicatorGraph caseReference={caseReference} indicators={indicators} />

      <div className="card">
        <div className="card-header">
          <h2>Recorded indicators ({indicators.length})</h2>
        </div>
        {indicators.length === 0 ? (
          <EmptyState
            title="No indicators recorded"
            description="Record phone numbers, URLs, domains, email addresses, or wallet identifiers connected to this incident—or save them from the Threat Analysis tool."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Value</th>
                  <th>Risk</th>
                  <th>Context / Source</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {indicators.map((ind) => (
                  <tr key={ind.id}>
                    <td className="text-mono">{ind.indicator_type.toUpperCase()}</td>
                    <td className="text-mono" style={{ wordBreak: 'break-all' }}>
                      {ind.value}
                    </td>
                    <td>
                      <SeverityBadge severity={ind.risk_level} />
                    </td>
                    <td className="text-sm">
                      {ind.context || '—'}
                      <div className="text-xs text-muted">{ind.source}</div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleRemove(ind.id)}
                        aria-label="Remove indicator"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {findings.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2>Saved analysis findings ({findings.length})</h2>
          </div>
          <div className="stack-md">
            {findings.map((fd) => (
              <div key={fd.id} style={{ borderBottom: '1px solid var(--paper)', paddingBottom: 12 }}>
                <div className="row" style={{ gap: 8 }}>
                  <SeverityBadge severity={fd.severity} />
                  <strong>{fd.title}</strong>
                </div>
                <p className="text-sm mt-2">{fd.explanation}</p>
                {fd.recommendation && (
                  <p className="text-xs text-muted mt-1">Recommendation: {fd.recommendation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
