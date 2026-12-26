import { formatStatus } from '../lib/format';

export function StatusBadge({ status }) {
  const cls =
    status === 'exported'
      ? 'badge badge-ok'
      : status === 'ready_for_review'
        ? 'badge badge-dark'
        : status === 'collecting_evidence'
          ? 'badge badge-warn'
          : status === 'archived'
            ? 'badge'
            : 'badge';
  return <span className={cls}>{formatStatus(status)}</span>;
}

export function IntegrityBadge({ status }) {
  if (!status) return <span className="badge">Not checked</span>;
  if (status === 'match') return <span className="badge badge-ok">Hash match</span>;
  if (status === 'mismatch') return <span className="badge badge-urgent">Hash mismatch</span>;
  return <span className="badge badge-warn">Unavailable</span>;
}

export function SeverityBadge({ severity }) {
  if (severity === 'high' || severity === 'high_concern') {
    return <span className="badge badge-urgent">{formatStatus(severity)}</span>;
  }
  if (severity === 'medium' || severity === 'elevated') {
    return <span className="badge badge-warn">{formatStatus(severity)}</span>;
  }
  if (severity === 'low' || severity === 'cautious') {
    return <span className="badge">{formatStatus(severity)}</span>;
  }
  return <span className="badge">{formatStatus(severity || 'informational')}</span>;
}
