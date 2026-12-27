import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, sha256File, verifyUploadDigests } from './lib/api';
import { useAuth } from './context/AuthContext';

export const categories = [
  'Digital Wallet Fraud',
  'Banking Impersonation',
  'Social Media Scam',
  'Phishing',
  'Online Shopping Fraud',
  'Identity Impersonation',
  'Other',
];
export const statuses = ['Open', 'Under Review', 'Completed', 'Archived'];
export const fileKinds = ['Screenshot', 'Payment Receipt', 'Conversation', 'Email', 'Document', 'Other'];
export const limitation =
  'SHA-256 checks whether bytes match a previously calculated digest. It does not establish the authenticity, source, or truthfulness of evidence.';

export const blank = {
  title: '',
  category: '',
  date: '',
  time: '',
  description: '',
  platform: '',
  transaction: '',
  contact: '',
  url: '',
};

export const newId = () =>
  (globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : Math.random().toString(16).slice(2)
  )
    .slice(0, 8)
    .toUpperCase();

export const now = () => new Date().toISOString();
export const stamp = (value) =>
  value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Unknown';
export const size = (value) =>
  value < 1024
    ? `${value} B`
    : value < 1048576
      ? `${(value / 1024).toFixed(1)} KB`
      : `${(value / 1048576).toFixed(1)} MB`;

export async function hash(bytes) {
  return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes)), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
}

export function analyse(input, mode) {
  const urls =
    mode === 'url'
      ? [input.trim()]
      : (input.match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi) ?? []).map((url) => url.replace(/[.,!?;)]+$/, ''));
  const domains = [];
  const structures = [];
  const reasons = new Set();
  let score = 0;
  let valid = 0;
  if (mode === 'message') {
    for (const [label, rx] of [
      ['Urgency or pressure', /\b(urgent|immediately|act now|final warning|expire[sd]?|suspend(?:ed)?)\b/i],
      ['Requests for sensitive information', /\b(otp|one.time password|password|pin|verification code)\b/i],
      ['Prize or money language', /\b(claim|lottery|prize|winner|processing fee)\b/i],
    ]) {
      if (rx.test(input)) {
        reasons.add(label);
        score++;
      }
    }
  }
  for (const raw of urls) {
    try {
      const explicit = /^[a-z][a-z\d+.-]*:/i.test(raw) && !/^[^/:]+:\d/.test(raw);
      const url = new URL(explicit ? raw : `https://${raw}`);
      if (!['https:', 'http:'].includes(url.protocol) || (!url.hostname.includes('.') && !url.hostname.includes(':'))) {
        throw new Error();
      }
      valid++;
      domains.push(url.hostname);
      structures.push(
        `${explicit ? url.protocol.replace(':', '') : 'No scheme given'} · ${url.hostname}${url.port ? `:${url.port}` : ''} · Path: ${url.pathname}${url.search ? ' · Query present' : ''}${url.hash ? ' · Fragment present' : ''}`
      );
      const flags = [
        [url.protocol === 'http:', 'Uses unencrypted HTTP', 1],
        [/(^|\.)xn--/i.test(url.hostname), 'Contains an internationalised domain label (Punycode)', 1],
        [/^\d+\.\d+\.\d+\.\d+$|^\[.*\]$/.test(url.hostname), 'Uses an IP address instead of a named domain', 2],
        [url.hostname.split('.').length > 4, 'Contains several nested subdomains', 1],
        [Boolean(url.username || url.password), 'Contains user information before the host', 2],
        [/(verify|login|account|wallet|update)/i.test(url.pathname), 'Path uses account or verification wording', 1],
      ];
      for (const [match, message, weight] of flags) {
        if (match && !reasons.has(message)) {
          reasons.add(message);
          score += weight;
        }
      }
    } catch {
      reasons.add('A URL could not be parsed as an HTTP or HTTPS address.');
    }
  }
  return {
    input,
    urls,
    domains: [...new Set(domains)],
    structures,
    reasons: [...reasons],
    risk:
      mode === 'url' && !valid
        ? 'Inconclusive'
        : score >= 4
          ? 'High Risk'
          : score >= 2
            ? 'Medium Risk'
            : score || valid
              ? 'Low Risk'
              : 'Inconclusive',
  };
}

export const orderEvents = (events) =>
  [...events].sort(
    (a, b) =>
      (a.date || '9999').localeCompare(b.date || '9999') ||
      (a.time || '99:99').localeCompare(b.time || '99:99') ||
      a.recorded.localeCompare(b.recorded)
  );

export const reportSections = (c, audits) => [
  [
    'Case Information',
    `${c.id} · ${c.title}\n${c.category} · ${c.status}\nIncident: ${c.date || 'Unknown date'} ${c.time || ''}\nCreated: ${stamp(c.created)}\nUpdated: ${stamp(c.updated)}`,
  ],
  [
    'Incident Summary',
    [
      c.description,
      c.platform && `Payment platform: ${c.platform}`,
      c.transaction && `Transaction: ${c.transaction}`,
      c.contact && `Contact: ${c.contact}`,
      c.url && `Suspected URL: ${c.url}`,
    ]
      .filter(Boolean)
      .join('\n'),
  ],
  [
    'Evidence Inventory & SHA-256',
    c.evidence
      .map(
        (e) =>
          `${e.id} | ${e.file.name} | ${e.category}\n${e.file.type || 'Unknown MIME'} | ${size(e.file.size)} | Uploaded: ${stamp(e.uploaded)}\nIncident event: ${e.eventTime || 'Unknown'}\n${e.digest}\n${e.description}`
      )
      .join('\n\n'),
  ],
  [
    'Incident Timeline',
    orderEvents(c.timeline)
      .map(
        (e) =>
          `${e.title}\nEvent: ${e.date || 'Unknown date'} ${e.time || '(time unknown)'}${e.time && e.approx ? ' (approx.)' : ''} | Recorded: ${stamp(e.recorded)}\n${e.description}${e.evidence ? `\nEvidence: ${e.evidence}` : ''}`
      )
      .join('\n\n'),
  ],
  [
    'Threat Analysis Findings',
    c.findings
      .map((f) => `${f.risk} | ${f.urls.join(', ') || 'Message'}\n${f.reasons.join('; ') || 'No specific indicators detected.'}`)
      .join('\n\n'),
  ],
  ['Case Notes', c.notes],
  [
    'Audit History',
    audits
      .filter((a) => a.object === c.id)
      .map((a) => `${stamp(a.time)} | ${a.actor} | ${a.event}\nPrevious: ${a.prev}\nEvent: ${a.hash}`)
      .join('\n\n'),
  ],
  [
    'Important Limitations',
    `${limitation}\nThis report is not a forensic certification or a substitute for official reporting. Analysis is heuristic. The server-recorded audit chain is not tamper-proof.`,
  ],
];

export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function manifest(c) {
  download(
    new Blob(
      [
        JSON.stringify(
          {
            caseReference: c.id,
            limitation,
            evidence: c.evidence.map(({ file, ...metadata }) => ({
              ...metadata,
              filename: file.name,
              mime: file.type,
              bytes: file.size,
              status: 'Hash calculated',
            })),
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    ),
    `${c.id}-manifest.json`
  );
}

export async function pdf(c, audit) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  let y = 22;
  const page = () => {
    if (y > 274) {
      doc.addPage();
      y = 22;
    }
  };
  doc.setFont('helvetica', 'bold').setFontSize(22).text('Lekha / Incident Report', 16, y);
  y += 15;
  for (const [title, body] of reportSections(c, audit)) {
    page();
    doc.setFont('helvetica', 'bold').setFontSize(13).text(title, 16, y);
    y += 7;
    doc.setFont('helvetica', 'normal').setFontSize(10);
    for (const line of doc.splitTextToSize(body || 'None recorded.', 175)) {
      page();
      doc.text(line, 16, y);
      y += 5;
    }
    y += 8;
  }
  return doc.output('blob');
}

const Context = createContext(null);

function useModel() {
  const [cases, setCases] = useState([]);
  const [audit, setAudit] = useState([]);
  const [draft, setDraft] = useState(blank);
  const [compact, setCompact] = useState(false);
  const [allegations, setAllegations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, updateProfile } = useAuth();
  const profile = { name: user?.name || '', email: user?.email || '' };

  const refreshAudit = useCallback(async () => {
    try {
      setAudit(await apiRequest('/audit'));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!user) {
      setCases([]);
      setAudit([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    setError('');
    Promise.all([apiRequest('/cases'), apiRequest('/audit')])
      .then(([caseRecords, auditRecords]) => {
        if (!active) return;
        setCases(caseRecords);
        setAudit(auditRecords);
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
  }, [user?.id]);

  async function create(details) {
    const created = await apiRequest('/cases', {
      method: 'POST',
      body: { ...details, status: 'Open' },
    });
    setCases((list) => [created, ...list]);
    setDraft(blank);
    await refreshAudit();
    return created.id;
  }

  async function update(id, change, event) {
    const current = cases.find((item) => item.id === id);
    if (!current) {
      setError('The selected case is no longer available.');
      return false;
    }
    const changes = change(current);
    try {
      const updated = await apiRequest(`/cases/${id}`, {
        method: 'PATCH',
        body: { ...changes, audit_event: event },
      });
      setCases((list) => list.map((item) => (item.id === id ? updated : item)));
      await refreshAudit();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function uploadEvidence(caseId, files, metadata) {
    const body = new FormData();
    const digests = [];
    for (const file of files) {
      digests.push(await sha256File(file));
      body.append('files', file);
    }
    digests.forEach((digest) => body.append('sha256_hashes', digest));
    body.append('category', metadata.category);
    body.append('description', metadata.description || '');
    body.append('time', metadata.eventTime || '');
    const stored = await apiRequest(`/cases/${caseId}/evidence`, { method: 'POST', body });
    const records = verifyUploadDigests(stored, digests);
    setCases((list) =>
      list.map((item) =>
        item.id === caseId ? { ...item, evidence: [...item.evidence, ...records] } : item
      )
    );
    await refreshAudit();
    return records;
  }

  async function updateEvidence(evidenceId, changes) {
    const updated = await apiRequest(`/evidence/${evidenceId}`, {
      method: 'PATCH',
      body: changes,
    });
    setCases((list) =>
      list.map((item) =>
        item.id === updated.case_id
          ? { ...item, evidence: item.evidence.map((entry) => (entry.id === evidenceId ? updated : entry)) }
          : item
      )
    );
    await refreshAudit();
  }

  async function setProfile(nextProfile) {
    try {
      await updateProfile(nextProfile.name);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  function submitAllegation(item) {
    const record = { ...item, id: `ALG-${newId()}`, submittedAt: now(), status: 'Submitted (local demo)' };
    setAllegations((list) => [record, ...list]);
    return record;
  }

  async function reset() {
    await apiRequest('/workspace', { method: 'DELETE' });
    setCases([]);
    setAudit([]);
    setDraft(blank);
    setCompact(false);
    setAllegations([]);
  }

  return {
    profile,
    setProfile,
    cases,
    audit,
    loading,
    error,
    clearError: () => setError(''),
    draft,
    setDraft,
    compact,
    setCompact,
    allegations,
    submitAllegation,
    create,
    update,
    uploadEvidence,
    updateEvidence,
    reset,
  };
}

export function StoreProvider({ children }) {
  return <Context.Provider value={useModel()}>{children}</Context.Provider>;
}

export function useStore() {
  return useContext(Context);
}
