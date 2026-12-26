import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Layout from '../components/Layout';
import { StatusBadge } from '../components/StatusBadge';
import EvidenceTab from '../components/workspace/EvidenceTab';
import ExportTab from '../components/workspace/ExportTab';
import IndicatorsTab from '../components/workspace/IndicatorsTab';
import NotesTab from '../components/workspace/NotesTab';
import OverviewTab from '../components/workspace/OverviewTab';
import TimelineTab from '../components/workspace/TimelineTab';
import { apiRequest } from '../lib/api';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'timeline', label: 'Timeline' },
  { key: 'indicators', label: 'Indicators' },
  { key: 'notes', label: 'Notes' },
  { key: 'export', label: 'Export' },
];

export default function CaseWorkspacePage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = TABS.some((t) => t.key === searchParams.get('tab')) ? searchParams.get('tab') : 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [caseData, setCaseData] = useState(null);
  const [evidence, setEvidence] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [findings, setFindings] = useState([]);
  const [notes, setNotes] = useState([]);
  const [auditEvents, setAuditEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const switchTab = (tabKey) => {
    setActiveTab(tabKey);
    setSearchParams({ tab: tabKey });
  };

  const loadWorkspace = useCallback(async () => {
    try {
      const [c, ev, tl, ind, fd, nt, au] = await Promise.all([
        apiRequest(`/cases/${id}`),
        apiRequest(`/cases/${id}/evidence`),
        apiRequest(`/cases/${id}/timeline`),
        apiRequest(`/cases/${id}/indicators`),
        apiRequest(`/cases/${id}/findings`),
        apiRequest(`/cases/${id}/notes`),
        apiRequest(`/cases/${id}/audit`),
      ]);
      setCaseData(c);
      setEvidence(ev);
      setTimeline(tl);
      setIndicators(ind);
      setFindings(fd);
      setNotes(nt);
      setAuditEvents(au);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  return (
    <Layout>
      <div className="mb-3">
        <Link to="/cases" className="text-sm text-muted row" style={{ gap: 6, width: 'fit-content' }}>
          <ArrowLeft size={14} />
          <span>Back to My Cases</span>
        </Link>
      </div>

      {loading && <p className="text-muted">Loading case workspace...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && caseData && (
        <>
          <div className="page-header">
            <div>
              <div className="row" style={{ gap: 10, marginBottom: 6 }}>
                <span className="text-mono text-sm text-muted">{caseData.case_reference}</span>
                <StatusBadge status={caseData.status} />
              </div>
              <h1>{caseData.title}</h1>
              <p>{caseData.incident_type}</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => switchTab('export')}>
              Export report
            </button>
          </div>

          <div className="tab-bar" role="tablist" aria-label="Case workspace sections">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={activeTab === t.key}
                className={`tab-btn${activeTab === t.key ? ' active' : ''}`}
                onClick={() => switchTab(t.key)}
              >
                {t.label}
                {t.key === 'evidence' && <span className="text-xs text-muted">({evidence.length})</span>}
                {t.key === 'timeline' && <span className="text-xs text-muted">({timeline.length})</span>}
                {t.key === 'indicators' && <span className="text-xs text-muted">({indicators.length})</span>}
              </button>
            ))}
          </div>

          <div key={activeTab} className="tab-panel-enter">
            {activeTab === 'overview' && (
              <OverviewTab
                caseData={caseData}
                onUpdated={(updated) => setCaseData(updated)}
                onNavigateTab={switchTab}
              />
            )}
            {activeTab === 'evidence' && (
              <EvidenceTab caseId={caseData.id} items={evidence} onReload={loadWorkspace} />
            )}
            {activeTab === 'timeline' && (
              <TimelineTab
                caseId={caseData.id}
                events={timeline}
                evidenceItems={evidence}
                onReload={loadWorkspace}
              />
            )}
            {activeTab === 'indicators' && (
              <IndicatorsTab
                caseId={caseData.id}
                caseReference={caseData.case_reference}
                indicators={indicators}
                findings={findings}
                onReload={loadWorkspace}
              />
            )}
            {activeTab === 'notes' && (
              <NotesTab caseId={caseData.id} notes={notes} onReload={loadWorkspace} />
            )}
            {activeTab === 'export' && (
              <ExportTab caseData={caseData} auditEvents={auditEvents} onReload={loadWorkspace} />
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
