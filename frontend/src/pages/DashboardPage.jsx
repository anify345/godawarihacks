import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import Layout from '../components/Layout';
import { IntegrityBadge, StatusBadge } from '../components/StatusBadge';
import { useLanguage } from '../i18n/LanguageContext';
import { apiRequest } from '../lib/api';
import { formatAction, formatBytes, formatDateTime, formatStatus } from '../lib/format';

export default function DashboardPage() {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest('/dashboard')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const integrity = data?.integrity_summary || { match: 0, mismatch: 0, unavailable: 0, not_checked: 0 };
  const totalFiles = data?.total_evidence_files || 0;
  const statusEntries = Object.entries(data?.status_breakdown || {});

  const pct = (val, total) => (total > 0 ? Math.round((val / total) * 100) : 0);

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>{t.dashboard.title}</h1>
          <p>{t.dashboard.subtitle}</p>
        </div>
        <Link to="/cases?new=1" className="btn btn-primary">
          <Plus size={16} />
          <span>{t.dashboard.newCase}</span>
        </Link>
      </div>

      {error && <div className="alert alert-error mb-4">{error}</div>}
      {loading && <p className="text-muted">Loading dashboard...</p>}

      {!loading && data && (
        <>
          <div className="summary-row">
            <div className="summary-cell">
              <div className="summary-label">{t.dashboard.totalCases}</div>
              <div className="summary-value">{data.total_cases}</div>
            </div>
            <div className="summary-cell">
              <div className="summary-label">{t.dashboard.evidenceFiles}</div>
              <div className="summary-value">{data.total_evidence_files}</div>
            </div>
            <div className="summary-cell">
              <div className="summary-label">{t.dashboard.openDrafts}</div>
              <div className="summary-value">{data.draft_reports.length}</div>
            </div>
            <div className="summary-cell">
              <div className="summary-label">{t.dashboard.storageUsed}</div>
              <div className="summary-value" style={{ fontSize: 18 }}>
                {formatBytes(data.storage_used_bytes)}
              </div>
            </div>
          </div>

          {/* Real backend visualizations */}
          {(totalFiles > 0 || statusEntries.length > 0) && (
            <div className="form-grid-2 mb-4">
              <div className="card">
                <div className="card-header">
                  <h3>{t.dashboard.integrityOverview}</h3>
                  <span className="text-xs text-muted">{totalFiles} total files</span>
                </div>
                <div className="metric-bars">
                  {[
                    { label: 'Verified match', value: integrity.match, color: '#27533b' },
                    { label: 'Mismatch detected', value: integrity.mismatch, color: '#a33c35' },
                    { label: 'Unavailable on disk', value: integrity.unavailable, color: '#b27b26' },
                    { label: 'Not yet checked', value: integrity.not_checked, color: '#8a857b' },
                  ].map((row) => (
                    <div key={row.label} className="metric-bar-row">
                      <div className="metric-bar-head">
                        <span>{row.label}</span>
                        <span className="text-mono">
                          {row.value} ({pct(row.value, totalFiles)}%)
                        </span>
                      </div>
                      <div className="metric-bar-track">
                        <div
                          className="metric-bar-fill"
                          style={{ width: `${pct(row.value, totalFiles)}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3>{t.dashboard.statusBreakdown}</h3>
                  <span className="text-xs text-muted">{data.total_cases} cases</span>
                </div>
                {statusEntries.length === 0 ? (
                  <p className="text-sm text-muted">No cases yet.</p>
                ) : (
                  <div className="metric-bars">
                    {statusEntries.map(([st, count]) => (
                      <div key={st} className="metric-bar-row">
                        <div className="metric-bar-head">
                          <span>{formatStatus(st)}</span>
                          <span className="text-mono">
                            {count} ({pct(count, data.total_cases)}%)
                          </span>
                        </div>
                        <div className="metric-bar-track">
                          <div
                            className="metric-bar-fill"
                            style={{
                              width: `${pct(count, data.total_cases)}%`,
                              backgroundColor: st === 'exported' ? '#27533b' : '#252b30',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="dashboard-grid">
            <div className="stack-lg">
              <div className="card">
                <div className="card-header">
                  <h2>{t.dashboard.recentCases}</h2>
                  <Link to="/cases" className="text-sm" style={{ textDecoration: 'underline' }}>
                    View all
                  </Link>
                </div>

                {data.recent_cases.length === 0 ? (
                  <EmptyState
                    title="No cases created yet"
                    description="Start by creating an incident case to store screenshots, transaction records, and timeline entries."
                    action={
                      <Link to="/cases?new=1" className="btn btn-primary btn-sm">
                        Create your first case
                      </Link>
                    }
                  />
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Reference</th>
                          <th>Title</th>
                          <th>Status</th>
                          <th>Files</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recent_cases.map((c) => (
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
                            <td className="text-mono">{c.evidence_count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <h2>{t.dashboard.recentEvidence}</h2>
                </div>
                {data.recent_evidence.length === 0 ? (
                  <p className="text-sm text-muted">No evidence uploaded yet.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>File</th>
                          <th>Case</th>
                          <th>Integrity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recent_evidence.map((ev) => (
                          <tr key={ev.id}>
                            <td>
                              <Link to={`/cases/${ev.case_id}?tab=evidence`} style={{ fontWeight: 500 }}>
                                {ev.original_filename}
                              </Link>
                              <div className="text-xs text-muted">
                                {ev.evidence_code} &middot; {formatBytes(ev.file_size)}
                              </div>
                            </td>
                            <td className="text-mono">{ev.case_reference}</td>
                            <td>
                              <IntegrityBadge status={ev.last_integrity_status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="stack-lg">
              <div className="card">
                <div className="card-header">
                  <h2>{t.dashboard.draftReports}</h2>
                </div>
                {data.draft_reports.length === 0 ? (
                  <p className="text-sm text-muted">No open draft cases right now.</p>
                ) : (
                  <div className="stack-sm">
                    {data.draft_reports.map((dr) => (
                      <div
                        key={dr.id}
                        className="row-between"
                        style={{ paddingBottom: 10, borderBottom: '1px solid var(--paper)' }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <Link
                            to={`/cases/${dr.id}?tab=export`}
                            style={{ fontWeight: 500, fontSize: 14, display: 'block' }}
                          >
                            {dr.title}
                          </Link>
                          <span className="text-xs text-mono text-muted">{dr.case_reference}</span>
                        </div>
                        <StatusBadge status={dr.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <h2>{t.dashboard.recentActivity}</h2>
                </div>
                {data.recent_activity.length === 0 ? (
                  <p className="text-sm text-muted">No activity recorded yet.</p>
                ) : (
                  <div className="stack-sm">
                    {data.recent_activity.map((act) => (
                      <div
                        key={act.id}
                        style={{ paddingBottom: 8, borderBottom: '1px solid var(--paper)', fontSize: 13 }}
                      >
                        <strong>{formatAction(act.action)}</strong>
                        <div className="text-xs text-muted">{formatDateTime(act.created_at)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
