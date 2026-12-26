import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import PublicHeader from '../components/PublicHeader';
import { SeverityBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

function AnalysisBody() {
  const { user } = useAuth();
  const [mode, setMode] = useState('message');
  const [text, setText] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [cases, setCases] = useState([]);
  const [saveToCaseId, setSaveToCaseId] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    apiRequest('/cases')
      .then((list) => setCases(list))
      .catch(() => setCases([]));
  }, [user]);

  const runAnalysis = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);
    try {
      if (mode === 'message') {
        const res = await apiRequest('/analysis/message', {
          method: 'POST',
          body: { text, save_to_case_id: saveToCaseId || null },
        });
        setResult(res);
      } else {
        const res = await apiRequest('/analysis/url', {
          method: 'POST',
          body: { url: urlInput, save_to_case_id: saveToCaseId || null, allow_external_lookup: false },
        });
        setResult(res);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const riskColor = (score) => {
    if (score >= 60) return 'var(--urgent)';
    if (score >= 35) return '#b27b26';
    if (score >= 15) return '#6c665b';
    return '#27533b';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Threat Analysis</h1>
          <p>
            Passive inspection for suspicious messages and URLs. SCAMTRACE does not visit or fetch submitted links.
          </p>
        </div>
      </div>

      <div className="tab-bar" role="tablist">
        <button
          type="button"
          className={`tab-btn${mode === 'message' ? ' active' : ''}`}
          onClick={() => {
            setMode('message');
            setResult(null);
            setError('');
          }}
        >
          Suspicious message
        </button>
        <button
          type="button"
          className={`tab-btn${mode === 'url' ? ' active' : ''}`}
          onClick={() => {
            setMode('url');
            setResult(null);
            setError('');
          }}
        >
          URL / link structure
        </button>
      </div>

      <div key={mode} className="card mb-4 tab-panel-enter">
        {error && <div className="alert alert-error mb-3">{error}</div>}
        <form onSubmit={runAnalysis} className="form-stack">
          {mode === 'message' ? (
            <div className="field">
              <label htmlFor="analysis-message">Paste the suspicious SMS, email, or chat message</label>
              <textarea
                id="analysis-message"
                className="textarea"
                style={{ minHeight: 140 }}
                placeholder="Example: Urgent! Your wallet KYC expires today. Verify at http://esewa-kyc-demo.xyz or share your OTP."
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
                minLength={3}
              />
            </div>
          ) : (
            <div className="field">
              <label htmlFor="analysis-url">Paste the URL or domain to inspect passively</label>
              <input
                id="analysis-url"
                className="input mono"
                placeholder="https://example-lookalike.xyz/kyc/verify"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
              />
            </div>
          )}

          {user && cases.length > 0 && (
            <div className="field">
              <label htmlFor="save-case-select">Optionally save extracted indicators to a case</label>
              <select
                id="save-case-select"
                className="select"
                value={saveToCaseId}
                onChange={(e) => setSaveToCaseId(e.target.value)}
              >
                <option value="">Do not save to a case</option>
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.case_reference} — {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Analyzing...' : mode === 'message' ? 'Analyze message' : 'Inspect URL'}
            </button>
            <span className="text-xs text-muted">
              Local structural and language checks only. No external browsing or scanning APIs called.
            </span>
          </div>
        </form>
      </div>

      {result && (
        <div className="stack-lg tab-panel-enter">
          <div className="card">
            <div className="row-between">
              <div>
                <h2 style={{ fontSize: 17 }}>Passive assessment</h2>
                <p className="text-sm text-muted mt-1">{result.summary}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="text-mono" style={{ fontSize: 22, fontWeight: 600 }}>
                  {result.risk_score}/100
                </div>
                <SeverityBadge severity={result.risk_label} />
              </div>
            </div>
            <div className="risk-meter mt-4">
              <div
                className="risk-meter-fill"
                style={{ width: `${Math.max(4, result.risk_score)}%`, backgroundColor: riskColor(result.risk_score) }}
              />
            </div>

            {result.saved_to_case_id && (
              <div className="alert alert-success mt-4">
                <div>
                  Extracted indicators and findings were saved.{' '}
                  <Link
                    to={`/cases/${result.saved_to_case_id}?tab=indicators`}
                    style={{ fontWeight: 600, textDecoration: 'underline' }}
                  >
                    Open case indicators
                  </Link>
                </div>
              </div>
            )}
          </div>

          {result.parsed_url && (
            <div className="card">
              <h3 style={{ fontSize: 15.5, marginBottom: 12 }}>Parsed URL structure</h3>
              <div className="form-grid-2 text-sm">
                <div>
                  <span className="text-muted">Scheme:</span> <span className="mono">{result.parsed_url.scheme}</span>
                </div>
                <div>
                  <span className="text-muted">Host:</span> <span className="mono">{result.parsed_url.host}</span>
                </div>
                <div>
                  <span className="text-muted">IP literal:</span> {result.parsed_url.is_ip_literal ? 'Yes' : 'No'}
                </div>
                <div>
                  <span className="text-muted">Punycode (xn--):</span> {result.parsed_url.is_punycode ? 'Yes' : 'No'}
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <h3 style={{ fontSize: 15.5, marginBottom: 12 }}>Findings ({result.findings.length})</h3>
            <div className="stack-md">
              {result.findings.map((fd, idx) => (
                <div key={idx} style={{ borderBottom: '1px solid var(--paper)', paddingBottom: 12 }}>
                  <div className="row" style={{ gap: 8 }}>
                    <SeverityBadge severity={fd.severity} />
                    <strong>{fd.title}</strong>
                  </div>
                  <p className="text-sm mt-2">{fd.explanation}</p>
                  {fd.excerpt && <div className="hash-box mt-2">Excerpt: {fd.excerpt}</div>}
                  {fd.recommendation && (
                    <p className="text-xs text-muted mt-2">Suggested action: {fd.recommendation}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {result.indicators.length > 0 && (
            <div className="card">
              <h3 style={{ fontSize: 15.5, marginBottom: 12 }}>
                Extracted indicators ({result.indicators.length})
              </h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Value</th>
                      <th>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.indicators.map((ind, idx) => (
                      <tr key={idx}>
                        <td className="text-mono">{ind.indicator_type.toUpperCase()}</td>
                        <td className="text-mono" style={{ wordBreak: 'break-all' }}>
                          {ind.value}
                        </td>
                        <td className="text-sm text-muted">{ind.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="card-paper">
            <h3 style={{ fontSize: 15.5, marginBottom: 8 }}>Protective recommendations</h3>
            <ul className="info-list text-sm">
              {result.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
            <p className="text-xs text-muted mt-4">{result.passive_notice}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ThreatAnalysisPage() {
  const { user } = useAuth();
  if (user) {
    return (
      <Layout>
        <AnalysisBody />
      </Layout>
    );
  }
  return (
    <div>
      <PublicHeader />
      <main className="container" style={{ paddingTop: 32, paddingBottom: 64, maxWidth: 960 }}>
        <AnalysisBody />
      </main>
    </div>
  );
}
