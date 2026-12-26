export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatStatus(status) {
  if (!status) return 'Draft';
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatCategory(cat) {
  const map = {
    conversations: 'Conversations',
    financial_records: 'Financial records',
    web_evidence: 'Web evidence',
    identity_impersonation: 'Identity & impersonation',
    communication: 'Communication',
    other: 'Other',
  };
  return map[cat] || formatStatus(cat);
}

export function formatAction(action) {
  const map = {
    'case.created': 'Created case',
    'case.updated': 'Updated case details',
    'evidence.uploaded': 'Uploaded evidence',
    'evidence.downloaded': 'Downloaded evidence',
    'evidence.integrity_verified': 'Verified SHA-256 hash',
    'evidence.deleted': 'Deleted evidence',
    'timeline.created': 'Added timeline event',
    'timeline.updated': 'Edited timeline event',
    'timeline.deleted': 'Deleted timeline event',
    'note.created': 'Added case note',
    'indicator.added': 'Recorded indicator',
    'analysis.saved_to_case': 'Saved analysis findings',
    'report.exported': 'Exported PDF report',
    'manifest.exported': 'Exported evidence manifest',
  };
  return map[action] || action;
}

export const INCIDENT_TYPES = [
  'Wallet / Banking Impersonation',
  'Social Media Account Scam',
  'Phishing SMS or Email',
  'Online Marketplace / Delivery Fraud',
  'Fake Job or Investment Scheme',
  'QR Code Payment Fraud',
  'Harassment or Extortion',
  'Suspicious Link / Unknown Contact',
  'Other Digital Incident',
];

export const CASE_STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'collecting_evidence', label: 'Collecting evidence' },
  { value: 'ready_for_review', label: 'Ready for review' },
  { value: 'exported', label: 'Exported' },
  { value: 'archived', label: 'Archived' },
];

export const EVIDENCE_CATEGORIES = [
  { value: 'conversations', label: 'Conversations' },
  { value: 'financial_records', label: 'Financial records' },
  { value: 'web_evidence', label: 'Web evidence' },
  { value: 'identity_impersonation', label: 'Identity & impersonation' },
  { value: 'communication', label: 'Communication' },
  { value: 'other', label: 'Other' },
];

export const SOURCE_TYPES = [
  { value: 'user_account', label: 'Personal recollection' },
  { value: 'sms_record', label: 'SMS record' },
  { value: 'chat_export', label: 'Chat / messaging app' },
  { value: 'phone_log', label: 'Phone call log' },
  { value: 'bank_statement', label: 'Bank / wallet receipt' },
  { value: 'email_header', label: 'Email' },
  { value: 'website', label: 'Website / link' },
  { value: 'other', label: 'Other source' },
];
