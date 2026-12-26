import { createContext, useContext, useRef, useState, type ReactNode } from 'react'

export const categories = ['Digital Wallet Fraud', 'Banking Impersonation', 'Social Media Scam', 'Phishing', 'Online Shopping Fraud', 'Identity Impersonation', 'Other']
export const statuses = ['Open', 'Under Review', 'Completed', 'Archived']
export const fileKinds = ['Screenshot', 'Payment Receipt', 'Conversation', 'Email', 'Document', 'Other']
export const limitation = 'SHA-256 checks whether bytes match a previously calculated digest. It does not establish the authenticity, source, or truthfulness of evidence.'
export type Details = { title: string; category: string; date: string; time: string; description: string; platform: string; transaction: string; contact: string; url: string }
export const blank: Details = { title: '', category: '', date: '', time: '', description: '', platform: '', transaction: '', contact: '', url: '' }
export type Evidence = { id: string; file: File; category: string; description: string; digest: string; uploaded: string; eventTime: string }
export type IncidentEvent = { id: string; title: string; description: string; date: string; time: string; approx: boolean; evidence: string; recorded: string }
export type Finding = { input: string; urls: string[]; reasons: string[]; risk: string; domains: string[]; structures: string[] }
export type Case = Details & { id: string; status: string; created: string; updated: string; evidence: Evidence[]; timeline: IncidentEvent[]; findings: Finding[]; notes: string; reports: number }
export type AuditEntry = { event: string; object: string; actor: string; time: string; prev: string; hash: string }
export const newId = () => globalThis.crypto.randomUUID().slice(0, 8).toUpperCase()
export const now = () => new Date().toISOString()
export const stamp = (value: string) => value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Unknown'
export const size = (value: number) => value < 1024 ? `${value} B` : value < 1048576 ? `${(value / 1024).toFixed(1)} KB` : `${(value / 1048576).toFixed(1)} MB`
export async function hash(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('')
}
export function analyse(input: string, mode: 'message' | 'url'): Finding {
  const urls = mode === 'url' ? [input.trim()] : (input.match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi) ?? []).map(url => url.replace(/[.,!?;)]+$/, ''))
  const domains: string[] = [], structures: string[] = [], reasons = new Set<string>()
  let score = 0, valid = 0
  if (mode === 'message') {
    for (const [label, rx] of [
      ['Urgency or pressure', /\b(urgent|immediately|act now|final warning|expire[sd]?|suspend(?:ed)?)\b/i],
      ['Requests for sensitive information', /\b(otp|one.time password|password|pin|verification code)\b/i],
      ['Prize or money language', /\b(claim|lottery|prize|winner|processing fee)\b/i],
    ] as const) if (rx.test(input)) { reasons.add(label); score++ }
  }
  for (const raw of urls) {
    try {
      const explicit = /^[a-z][a-z\d+.-]*:/i.test(raw) && !/^[^/:]+:\d/.test(raw)
      const url = new URL(explicit ? raw : `https://${raw}`)
      if (!['https:', 'http:'].includes(url.protocol) || (!url.hostname.includes('.') && !url.hostname.includes(':'))) throw new Error()
      valid++
      domains.push(url.hostname)
      structures.push(`${explicit ? url.protocol.replace(':', '') : 'No scheme given'} · ${url.hostname}${url.port ? `:${url.port}` : ''} · Path: ${url.pathname}${url.search ? ' · Query present' : ''}${url.hash ? ' · Fragment present' : ''}`)
      const flags: [boolean, string, number][] = [
        [url.protocol === 'http:', 'Uses unencrypted HTTP', 1],
        [/(^|\.)xn--/i.test(url.hostname), 'Contains an internationalised domain label (Punycode)', 1],
        [/^\d+\.\d+\.\d+\.\d+$|^\[.*\]$/.test(url.hostname), 'Uses an IP address instead of a named domain', 2],
        [url.hostname.split('.').length > 4, 'Contains several nested subdomains', 1],
        [Boolean(url.username || url.password), 'Contains user information before the host', 2],
        [/(verify|login|account|wallet|update)/i.test(url.pathname), 'Path uses account or verification wording', 1],
      ]
      for (const [match, message, weight] of flags) if (match && !reasons.has(message)) { reasons.add(message); score += weight }
    } catch { reasons.add('A URL could not be parsed as an HTTP or HTTPS address.') }
  }
  return { input, urls, domains: [...new Set(domains)], structures, reasons: [...reasons], risk: mode === 'url' && !valid ? 'Inconclusive' : score >= 4 ? 'High Risk' : score >= 2 ? 'Medium Risk' : score || valid ? 'Low Risk' : 'Inconclusive' }
}

export const reportSections = (c: Case, audits: AuditEntry[]) => [
  ['Case Information', `${c.id} · ${c.title}\n${c.category} · ${c.status}\nIncident: ${c.date || 'Unknown date'} ${c.time || ''}\nCreated: ${stamp(c.created)}\nUpdated: ${stamp(c.updated)}`],
  ['Incident Summary', [c.description, c.platform && `Payment platform: ${c.platform}`, c.transaction && `Transaction: ${c.transaction}`, c.contact && `Contact: ${c.contact}`, c.url && `Suspected URL: ${c.url}`].filter(Boolean).join('\n')],
  ['Evidence Inventory & SHA-256', c.evidence.map(e => `${e.id} | ${e.file.name} | ${e.category}\n${e.file.type || 'Unknown MIME'} | ${size(e.file.size)} | Uploaded: ${stamp(e.uploaded)}\nIncident event: ${e.eventTime || 'Unknown'}\n${e.digest}\n${e.description}`).join('\n\n')],
  ['Incident Timeline', orderEvents(c.timeline).map(e => `${e.title}\nEvent: ${e.date || 'Unknown date'} ${e.time || '(time unknown)'}${e.time && e.approx ? ' (approx.)' : ''} | Recorded: ${stamp(e.recorded)}\n${e.description}${e.evidence ? `\nEvidence: ${e.evidence}` : ''}`).join('\n\n')],
  ['Threat Analysis Findings', c.findings.map(f => `${f.risk} | ${f.urls.join(', ') || 'Message'}\n${f.reasons.join('; ') || 'No specific indicators detected.'}`).join('\n\n')],
  ['Case Notes', c.notes],
  ['Audit History', audits.filter(a => a.object === c.id).map(a => `${stamp(a.time)} | ${a.actor} | ${a.event}\nPrevious: ${a.prev}\nEvent: ${a.hash}`).join('\n\n')],
  ['Important Limitations', `${limitation}\nThis report is not a forensic certification or a substitute for official reporting. Analysis is heuristic. The local audit chain is not tamper-proof.`],
]
export const orderEvents = (events: IncidentEvent[]) => [...events].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '99:99').localeCompare(b.time || '99:99') || a.recorded.localeCompare(b.recorded))
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob), link = document.createElement('a')
  link.href = url; link.download = name; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
export function manifest(c: Case) {
  download(new Blob([JSON.stringify({ caseReference: c.id, limitation, evidence: c.evidence.map(({ file, ...metadata }) => ({ ...metadata, filename: file.name, mime: file.type, bytes: file.size, status: 'Hash calculated' })) }, null, 2)], { type: 'application/json' }), `${c.id}-manifest.json`)
}
export async function pdf(c: Case, audit: AuditEntry[]) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF()
  let y = 22
  const page = () => { if (y > 274) { doc.addPage(); y = 22 } }
  doc.setFont('helvetica', 'bold').setFontSize(22).text('SCAMTRACE / Incident Report', 16, y); y += 15
  for (const [title, body] of reportSections(c, audit)) {
    page(); doc.setFont('helvetica', 'bold').setFontSize(13).text(title, 16, y); y += 7
    doc.setFont('helvetica', 'normal').setFontSize(10)
    for (const line of doc.splitTextToSize(body || 'None recorded.', 175) as string[]) { page(); doc.text(line, 16, y); y += 5 }
    y += 8
  }
  return doc.output('blob')
}

const Context = createContext<ReturnType<typeof useModel> | null>(null)
function useModel() {
  const [profile, setProfile] = useState({ name: '', email: '' })
  const [cases, setCases] = useState<Case[]>([])
  const [audit, setAudit] = useState<AuditEntry[]>([])
  const [draft, setDraft] = useState<Details>(blank)
  const [compact, setCompact] = useState(false)
  const chain = useRef(Promise.resolve('Genesis')), generation = useRef(0)
  function log(event: string, object: string) {
    const version = generation.current
    chain.current = chain.current.then(async prev => {
      const payload = { event, object, actor: profile.name || 'Demo user', time: now(), prev }
      const digest = await hash(new TextEncoder().encode(JSON.stringify(payload)).buffer)
      if (version === generation.current) setAudit(entries => [...entries, { ...payload, hash: digest }])
      return digest
    }).catch(() => 'Unavailable')
  }
  function create(details: Details) {
    const id = `ST-${newId()}`, created = now()
    setCases(list => [{ ...details, id, created, updated: created, status: 'Open', evidence: [], timeline: [], findings: [], notes: '', reports: 0 }, ...list])
    setDraft(blank); log('Case created', id); return id
  }
  function update(id: string, change: (c: Case) => Partial<Case>, event: string) {
    setCases(list => list.map(c => c.id === id ? { ...c, ...change(c), updated: now() } : c))
    log(event, id)
  }
  function reset() {
    generation.current++; chain.current = Promise.resolve('Genesis')
    setCases([]); setAudit([]); setDraft(blank); setProfile({ name: '', email: '' }); setCompact(false)
  }
  return { profile, setProfile, cases, audit, draft, setDraft, compact, setCompact, create, update, reset }
}
export function StoreProvider({ children }: { children: ReactNode }) {
  return <Context.Provider value={useModel()}>{children}</Context.Provider>
}
export function useStore() { return useContext(Context)! }
