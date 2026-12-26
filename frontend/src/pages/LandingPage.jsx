import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import PublicHeader from '../components/PublicHeader';
import Reveal from '../components/Reveal';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';

const FAQ_ITEMS = [
  {
    q: 'Does a matching SHA-256 hash prove a screenshot or receipt is genuine?',
    a: 'No. A matching SHA-256 digest only confirms that the stored copy in SCAMTRACE matches the exact bytes recorded when it was uploaded. It does not prove the file was unedited before upload, nor that its contents are truthful, and it is not a digital signature.',
  },
  {
    q: 'Does SCAMTRACE visit suspicious URLs or upload my screenshots to third-party APIs?',
    a: 'No. Threat analysis runs locally using passive structural and language heuristics. Submitted URLs are never visited or fetched by the server, and private evidence files are never transmitted to VirusTotal or external services.',
  },
  {
    q: 'Is SCAMTRACE an official Nepal Police or certified forensic platform?',
    a: 'No. SCAMTRACE is a privacy-first prototype built to help individuals, students, and small teams organize digital incident records clearly before consulting official channels such as Nepal Police Cyber Bureau or their bank.',
  },
  {
    q: 'What file types can I store inside the Evidence Vault?',
    a: 'SCAMTRACE accepts PNG, JPG, JPEG, PDF, TXT, and CSV files up to 10 MB each. Uploads are checked against both the allowed extension list and actual file content signatures, then saved under random server-generated filenames outside the public web directory.',
  },
  {
    q: 'Can I remove sensitive phone numbers or emails before exporting a report?',
    a: 'Yes. In the Export tab of any case workspace, toggle "Redact sensitive contact details" to generate a masked PDF report or CSV/JSON manifest while leaving your original stored evidence and SHA-256 digests untouched.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [scrollOffset, setScrollOffset] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        setScrollOffset(Math.min(180, window.scrollY || 0));
        rafId = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleHeroMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 6, ry: px * 8 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });
  const headlineWords = t.hero.headline.split(' ');

  return (
    <div>
      <PublicHeader />

      <main>
        {/* HERO */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div>
              <h1 className="hero-title" aria-label={t.hero.headline}>
                {headlineWords.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="hero-word-mask">
                    <span className="hero-word" style={{ animationDelay: `${60 + idx * 48}ms` }}>
                      {word}
                    </span>
                  </span>
                ))}
              </h1>
              <div className="hero-rule" aria-hidden="true" />
              <p className="hero-lead hero-lead-anim">{t.hero.lead}</p>
              <div className="hero-actions hero-actions-anim">
                <Link to="/analyze" className="btn btn-primary btn-lg">
                  {t.hero.primaryCta}
                </Link>
                <a href="#platform" className="hero-link">
                  <span>{t.hero.secondaryCta}</span>
                  <ArrowRight size={15} />
                </a>
              </div>
              <p className="hero-note hero-note-anim">{t.hero.note}</p>
            </div>

            <div className="hero-stage">
              <div
                className="hero-frame"
                onMouseMove={handleHeroMove}
                onMouseLeave={resetTilt}
                style={{
                  transform: `translate3d(0, ${scrollOffset * -0.12}px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <span className="hero-corner hero-corner-tl" aria-hidden="true" />
                <span className="hero-corner hero-corner-tr" aria-hidden="true" />
                <span className="hero-corner hero-corner-bl" aria-hidden="true" />
                <span className="hero-corner hero-corner-br" aria-hidden="true" />

                <div className="preview-dossier hero-media-animated">
                  <div className="preview-bar">
                    <span>SCAMTRACE // CASE WORKSPACE</span>
                    <span>ST-2026-DEMO01</span>
                  </div>
                  <div style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', borderBottom: '1px solid #2a3137' }}>
                    <img
                      src="/hero-evidence.jpg"
                      alt="Editorial desk with a paper incident dossier, matte laptop, smartphone, and pen in soft morning light"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div className="hero-scanline" aria-hidden="true" />
                  </div>
                  <div className="preview-body">
                    <div className="preview-row">
                      <span>EV-001 &middot; synthetic_sms_screenshot.png</span>
                      <span className="preview-pill-ok">SHA-256 MATCH</span>
                    </div>
                    <div className="preview-hash">
                      digest: 29e4fd95da6113e57873eeb2fea01bae6a443337b1300d99cb3487bf8e6da675
                    </div>
                    <div className="preview-row">
                      <span>URL check &middot; esewa-kyc-demo.xyz</span>
                      <span className="preview-pill-warn">LOOKALIKE HEURISTIC</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="hero-caption hero-note-anim">{t.hero.caption}</p>
            </div>
          </div>
        </section>

        {/* 1. Problem */}
        <section id="platform" className="section">
          <div className="container two-col-split">
            <Reveal direction="left">
              <h2 style={{ fontSize: '1.7rem', lineHeight: 1.2 }}>
                Digital fraud evidence disappears quickly across apps
              </h2>
              <p className="text-muted mt-3" style={{ lineHeight: 1.68 }}>
                After an impersonation call, fake KYC message, or payment scam, key details sit scattered across SMS
                threads, chat screenshots, bank receipts, and browser links. When it is time to notify a bank or prepare
                a complaint, reconstructing what happened in order becomes stressful and error-prone.
              </p>
            </Reveal>
            <Reveal direction="right" delay={100} className="card-paper">
              <h3 style={{ fontSize: 15.5, marginBottom: 10 }}>What SCAMTRACE keeps in one dossier</h3>
              <ul className="info-list text-sm" style={{ color: 'var(--charcoal)' }}>
                <li>Original screenshots, PDFs, receipts, and text logs stored privately outside the public web.</li>
                <li>Recorded SHA-256 digests and an integrity verification log for every uploaded file.</li>
                <li>Chronological timeline separating user-recalled event times from system-recorded timestamps.</li>
                <li>Extracted phone numbers, domains, URLs, wallet identifiers, and relationship links.</li>
              </ul>
            </Reveal>
          </div>
        </section>

        {/* 2. Evidence preservation & 4. SHA-256 Integrity */}
        <section className="section section-paper">
          <div className="container">
            <Reveal className="section-header" direction="up">
              <h2>Evidence preservation &amp; SHA-256 integrity</h2>
              <p>
                Every uploaded file is validated by content signature, assigned a random server-side filename, and
                stored privately under your account with case-ownership checks on every download.
              </p>
            </Reveal>
            <div className="features-grid">
              <Reveal direction="scale" className="feature-item">
                <h3>Private Evidence Vault</h3>
                <p>
                  No public file URLs. Files are served exclusively through an authenticated download endpoint after
                  verifying you own the parent case.
                </p>
              </Reveal>
              <Reveal direction="scale" delay={80} className="feature-item">
                <h3>SHA-256 Digest Verification</h3>
                <p>
                  Recalculate any file&rsquo;s digest at any time to check match, mismatch, or unavailability against the
                  version recorded at upload.
                </p>
              </Reveal>
              <Reveal direction="scale" delay={160} className="feature-item">
                <h3>Chain-of-Custody Audit Log</h3>
                <p>
                  Every creation, upload, download, integrity check, timeline edit, and report export is logged with
                  hash-chained entries.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 3. Threat analysis */}
        <section className="section">
          <div className="container two-col-split">
            <Reveal direction="left">
              <h2 style={{ fontSize: '1.65rem', lineHeight: 1.2 }}>
                Transparent, passive threat analysis
              </h2>
              <p className="text-muted mt-3" style={{ lineHeight: 1.68 }}>
                Paste a suspicious message or URL to inspect it locally without clicking the link. SCAMTRACE explains
                each heuristic finding and extracts domains, URLs, emails, and phone numbers you can link directly to a
                case.
              </p>
              <div className="mt-4">
                <Link to="/analyze" className="btn btn-secondary">
                  <span>Open Threat Analysis</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>
            <Reveal direction="right" delay={100} className="card">
              <h3 style={{ fontSize: 15.5, marginBottom: 10 }}>What passive checks inspect</h3>
              <ul className="info-list text-sm" style={{ color: 'var(--slate)' }}>
                <li>Urgency pressure, OTP/MPIN/password requests, prize lures, and remote-access app mentions.</li>
                <li>Punycode (`xn--`), raw IP-literal URLs, embedded `@` tricks, and URL shorteners.</li>
                <li>Lookalike domain heuristics referencing common Nepal wallets, banks, and major platforms.</li>
                <li>No automated HTTP requests to suspicious URLs and no labeling purely for plain HTTP.</li>
              </ul>
            </Reveal>
          </div>
        </section>

        {/* 5. Investigation Workflow */}
        <section id="workflow" className="section section-paper">
          <div className="container">
            <Reveal className="section-header" direction="up">
              <h2>Incident investigation workflow</h2>
              <p>Move calmly from a suspicious message to a documented, export-ready incident dossier.</p>
            </Reveal>

            <div className="workflow-grid">
              {[
                {
                  num: '01',
                  title: 'Open a case file',
                  body: 'Record the incident type, suspected channel, approximate date, and a factual summary.',
                },
                {
                  num: '02',
                  title: 'Upload original evidence',
                  body: 'Store PNG, JPG, PDF, TXT, or CSV records with content verification and SHA-256 hashing.',
                },
                {
                  num: '03',
                  title: 'Link timeline & indicators',
                  body: 'Order events chronologically and visualize connected phone numbers, URLs, and domains.',
                },
                {
                  num: '04',
                  title: 'Export report or manifest',
                  body: 'Download a clean PDF case dossier (with optional redaction) plus CSV/JSON evidence manifests.',
                },
              ].map((step, i) => (
                <Reveal key={step.num} delay={i * 80} direction="up" className="workflow-step">
                  <div className="workflow-num">{step.num}</div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Privacy & 7. Nepal Relevance */}
        <section className="section">
          <div className="container two-col-split">
            <Reveal direction="left">
              <h2 style={{ fontSize: '1.5rem', marginBottom: 12 }}>Privacy and data protection</h2>
              <p className="text-muted" style={{ lineHeight: 1.65 }}>
                SCAMTRACE is designed to minimize unnecessary exposure of sensitive victim records.
              </p>
              <ul className="info-list text-sm" style={{ color: 'var(--slate)' }}>
                <li>Passwords use salted PBKDF2-HMAC-SHA256 hashing; sessions are opaque, hashed, and revocable.</li>
                <li>HttpOnly, SameSite=Lax cookies paired with double-submit CSRF verification on mutations.</li>
                <li>Uploaded screenshots and receipts are never sent to external threat-intelligence APIs.</li>
                <li>Optional sensitive-field redaction masks emails, phones, and account digits during export.</li>
              </ul>
              <div className="mt-4">
                <Link to="/privacy" className="hero-link">
                  Read privacy &amp; limitations notice
                </Link>
              </div>
            </Reveal>

            <Reveal direction="right" delay={100} className="card-paper">
              <h2 style={{ fontSize: '1.35rem', marginBottom: 10 }}>Built for Nepal&rsquo;s digital context</h2>
              <p className="text-sm text-muted" style={{ lineHeight: 1.6 }}>
                Supports English and Nepali interface switching, Nepal phone/wallet patterns, and direct official
                reporting guidance.
              </p>
              <ul className="info-list text-sm" style={{ color: 'var(--charcoal)' }}>
                <li>
                  <strong>Contact your bank or wallet first</strong> to freeze compromised accounts or cards.
                </li>
                <li>
                  <strong>Nepal Police Cyber Bureau:</strong>{' '}
                  <a
                    href="https://cyberbureau.nepalpolice.gov.np"
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: 'underline' }}
                  >
                    cyberbureau.nepalpolice.gov.np
                  </a>
                </li>
                <li>
                  <strong>Emergency police line:</strong> 100
                </li>
                <li>
                  <strong>Keep original devices intact</strong> for examination by authorized investigators.
                </li>
              </ul>
              <div className="mt-4">
                <Link to="/resources" className="hero-link">
                  Open Nepal reporting guide
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 8. FAQ */}
        <section className="section section-paper">
          <div className="container" style={{ maxWidth: 860 }}>
            <Reveal className="section-header" direction="up">
              <h2>Frequently asked questions</h2>
            </Reveal>
            <div className="faq-list">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                    {isOpen && <div className="faq-answer">{item.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Final CTA */}
        <section className="cta-band">
          <div className="container row-between">
            <div style={{ maxWidth: '58ch' }}>
              <h2 style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.1rem)', color: 'var(--paper-light)' }}>
                Start a structured case file before details are lost.
              </h2>
              <p className="mt-2" style={{ color: '#c8c2b7', fontSize: 15 }}>
                Create an account to preserve evidence privately, or run a passive check on a suspicious message first.
              </p>
            </div>
            <div className="row">
              <Link to={user ? '/cases?new=1' : '/register'} className="btn btn-urgent btn-lg">
                {user ? 'Create a new case' : 'Create an incident case'}
              </Link>
              <Link to="/analyze" className="btn btn-secondary btn-lg">
                Analyze a message
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <div className="brand-mark" style={{ color: 'var(--paper-light)' }}>
              <span className="brand-square" aria-hidden="true" />
              <span>SCAMTRACE</span>
            </div>
            <p className="text-xs mt-2" style={{ maxWidth: '46ch' }}>
              Digital incident evidence organizer and passive threat analysis prototype. Not an official law-enforcement
              or certified forensic service.
            </p>
          </div>
          <div className="footer-links">
            <Link to="/analyze">Threat analysis</Link>
            <Link to="/resources">Nepal resources</Link>
            <Link to="/privacy">Privacy &amp; security</Link>
            <Link to="/login">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
