import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileText,
  Fingerprint,
  FolderOpen,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ScanSearch,
  Search,
  Settings2,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Brand } from './Public';
import { RealtimeUpdates } from './components/RealtimeUpdates';
import { ThemeToggle, useTheme } from './theme';
import { LanguageToggle, useLanguage } from './language';
import { useAuth } from './context/AuthContext';
import { apiRequest, downloadFile, fetchFile } from './lib/api';
import {
  analyse,
  categories,
  download,
  fileKinds,
  hash,
  limitation,
  manifest,
  newId,
  now,
  orderEvents,
  pdf,
  reportSections,
  size,
  stamp,
  statuses,
  useStore,
} from './case-data';

const mainButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-action px-4 py-2 text-sm font-extrabold text-action-ink transition hover:bg-action-hover active:scale-[.98] disabled:opacity-50';
const altButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-control-line bg-panel px-3.5 py-2 text-sm font-bold text-ink transition hover:bg-soft active:scale-[.98] disabled:opacity-50';
const inputCls =
  'min-h-11 w-full rounded-lg border border-control-line bg-raised px-3 py-2 text-sm font-medium text-ink placeholder:text-muted';
const card = 'min-w-0 rounded-2xl border border-line bg-panel p-4 sm:p-6';
const mono = 'break-all font-mono text-sm';
const quiet = 'text-sm leading-relaxed text-muted';

const nav = [
  [LayoutDashboard, 'Overview', '/app'],
  [FolderOpen, 'My Cases', '/app/cases'],
  [ShieldCheck, 'Evidence Vault', '/app/evidence'],
  [ScanSearch, 'Threat Analysis', '/app/analysis'],
  [FileText, 'Reports', '/app/reports'],
  [History, 'Audit History', '/app/audit'],
  [CircleHelp, 'Help & Support', '/app/help'],
  [Settings2, 'Settings', '/app/settings'],
];

const tabs = ['Overview', 'Evidence', 'Timeline', 'Indicators', 'Notes', 'Export'];
const reference = (c) => `/app/cases/${c.id}`;
const newCase = '/app/cases/new';

function Field({ label, children }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-bold">
      {label}
      {children}
    </label>
  );
}

function Title({ label, title, description, children }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="font-mono text-xs font-medium tracking-[.13em] text-detail uppercase">{label}</p>
        <h1 className="mt-2 text-[clamp(1.85rem,4.5vw,3.55rem)] leading-[1.12] font-extrabold tracking-[-.055em] wrap-anywhere">
          {title}
        </h1>
        {description && <p className={`mt-2 ${quiet}`}>{description}</p>}
      </div>
      {children}
    </header>
  );
}

function Badge({ children }) {
  const color = /high/i.test(children)
    ? 'bg-danger-soft text-danger'
    : /medium|review/i.test(children)
      ? 'bg-caution-soft text-caution'
      : /open|completed|low|calculated|matches/i.test(children)
        ? 'bg-selected text-selected-ink'
        : 'bg-soft text-muted';
  return <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-extrabold ${color}`}>{children}</span>;
}

function Empty({ title, text, children }) {
  return (
    <div className={`${card} grid justify-items-center gap-3 py-9 text-center`}>
      <span className="grid size-12 place-items-center rounded-xl bg-soft text-detail">
        <FolderOpen size={22} strokeWidth={1.55} />
      </span>
      <h2 className="text-lg font-extrabold">{title}</h2>
      <p className={quiet}>{text}</p>
      {children}
    </div>
  );
}

function Modal({ name, close, children, localized = false }) {
  const { t, language } = useLanguage();
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const last = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      last?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      lang={localized ? language : 'en'}
      aria-label={name}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-[650px] overflow-auto rounded-2xl border border-line bg-panel p-5 text-ink shadow-2xl backdrop:bg-[#161c17]/65 backdrop:backdrop-blur-sm sm:p-7"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="min-w-0 text-xl font-extrabold wrap-anywhere">{name}</h2>
        <button
          className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-soft"
          type="button"
          onClick={close}
          aria-label={localized ? t('Close dialog') : 'Close dialog'}
        >
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function NewCaseLink({ first = false }) {
  return (
    <Link className={mainButton} to={newCase}>
      <Plus size={17} />
      {first ? 'Create Your First Case' : 'Create New Case'}
    </Link>
  );
}

export function Shell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { profile, compact, error, clearError, loading: workspaceLoading } = useStore();
  const { user, loading: authLoading, logout: signOut } = useAuth();
  const { mode } = useTheme();
  const [open, setOpen] = useState(false);
  const [logout, setLogout] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    setOpen(false);
    if (window.__lekhaLenis) window.__lekhaLenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  if (authLoading) {
    return <main className="grid min-h-screen place-items-center text-sm font-bold">Loading your workspace…</main>;
  }
  if (!user) return <Navigate to="/auth/login" replace />;

  const navigation = (
    <nav aria-label={t('Workspace navigation')} className="mt-8 grid gap-1">
      {nav.map(([Icon, label, href]) => (
        <NavLink
          key={href}
          to={href}
          end={href === '/app'}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold transition ${
              isActive ? 'bg-chrome-active text-chrome-active-ink' : 'text-chrome-ink hover:bg-current/10'
            }`
          }
        >
          <Icon size={18} strokeWidth={1.7} />
          {t(label)}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-paper">
      {/* Strictly fixed static sidebar that never scrolls with the page */}
      <aside
        data-lenis-prevent
        className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col overflow-y-auto border-r border-line/60 bg-chrome px-4 py-6 text-chrome-ink lg:flex"
      >
        <Brand light={mode === 'dark'} />
        {navigation}
        <div className="mt-auto pt-6">
          <LanguageToggle className="mb-2 w-full justify-start px-3" />
          <ThemeToggle label className="mb-3 w-full justify-start px-3" />
          <div className="flex min-w-0 items-center gap-3 border-t border-current/15 pt-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#cbd9b1] text-sm font-extrabold text-[#21341d]">
              {(profile.name || 'A')[0].toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{profile.name || t('Account')}</p>
              <p className="truncate text-sm text-chrome-muted">{profile.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLogout(true)}
            className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-sm font-bold hover:bg-current/10"
          >
            <LogOut size={18} />
            {t('Logout')}
          </button>
        </div>
      </aside>

      {/* Fixed mobile header */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-line/60 bg-chrome/95 px-4 py-2 text-chrome-ink backdrop-blur-md lg:hidden">
        <Brand light={mode === 'dark'} />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="grid size-11 place-items-center rounded-lg hover:bg-current/10"
            aria-label={t('Open workspace menu')}
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
        </div>
      </header>

      {open && (
        <Modal localized name={t('Workspace menu')} close={() => setOpen(false)}>
          <LanguageToggle className="mb-5" />
          <div className="-mt-3 rounded-xl bg-chrome p-3 [&>nav]:mt-0">{navigation}</div>
          <button
            type="button"
            className={`${altButton} mt-4`}
            onClick={() => {
              setOpen(false);
              setLogout(true);
            }}
          >
            <LogOut size={17} /> {t('Logout')}
          </button>
        </Modal>
      )}

      {logout && (
        <Modal localized name={t('Log out of your account?')} close={() => setLogout(false)}>
          <p className={quiet}>
            {t('This ends your current session. Your saved cases and evidence remain private to your account and will be available when you sign in again.')}
          </p>
          {logoutError && <p role="alert" className="mt-3 font-bold text-danger">{logoutError}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              className={mainButton}
              onClick={async () => {
                setLogoutError('');
                try {
                  await signOut();
                  setLogout(false);
                  navigate('/');
                } catch (err) {
                  setLogoutError(err.message);
                }
              }}
            >
              {t('Log Out')}
            </button>
            <button type="button" className={altButton} onClick={() => setLogout(false)}>
              {t('Cancel')}
            </button>
          </div>
        </Modal>
      )}

      <div className="pt-[64px] lg:pl-[248px] lg:pt-0">
        <div className={`mx-auto w-full ${compact ? 'max-w-[1010px]' : 'max-w-[1500px]'} min-w-0 px-4 pt-5 pb-12 sm:px-8 lg:px-10`}>
          <div className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line bg-soft px-3 py-2.5 text-sm text-detail">
            <ShieldCheck size={17} className="shrink-0" />
            <strong>{t('Private workspace')}</strong>
            <span>{t('Your cases and evidence are saved to your account.')}</span>
            {language === 'ne' && pathname !== '/app/help' && (
              <span className="basis-full">{t('Workspace tools are currently in English.')}</span>
            )}
          </div>
          {workspaceLoading && <p role="status" className="mb-4 text-sm text-muted">Loading your saved cases…</p>}
          {error && (
            <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-danger-soft p-3 text-sm font-bold text-danger">
              <span>{error}</span>
              <button type="button" className="min-h-11 px-2 underline" onClick={clearError}>Dismiss</button>
            </div>
          )}
          <div key={pathname} lang="en" className="lekha-route-enter">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

function CaseList({ items }) {
  return (
    <div className="grid gap-3">
      {items.map((c) => (
        <article
          key={c.id}
          className={`${card} grid items-center gap-3 transition hover:border-control-line xl:grid-cols-[1.4fr_1fr_1fr_auto]`}
        >
          <div className="min-w-0">
            <p className={`${mono} text-detail`}>{c.id}</p>
            <h3 className="mt-1 font-extrabold wrap-anywhere">{c.title}</h3>
            <p className={quiet}>{c.category}</p>
          </div>
          <dl className={quiet}>
            <div>
              <dt className="inline font-bold">Created: </dt>
              <dd className="inline">{stamp(c.created)}</dd>
            </div>
            <div>
              <dt className="inline font-bold">Updated: </dt>
              <dd className="inline">{stamp(c.updated)}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{c.status}</Badge>
            <span className={quiet}>
              {c.evidence.length} {c.evidence.length === 1 ? 'file' : 'files'}
            </span>
          </div>
          <Link className={`${altButton} w-fit`} to={reference(c)}>
            View Case <ArrowRight size={16} />
          </Link>
        </article>
      ))}
    </div>
  );
}

export function Dashboard() {
  const { profile, cases, audit } = useStore();
  const location = useLocation();
  const stats = [
    cases.length,
    cases.filter((c) => c.status === 'Open' || c.status === 'Under Review').length,
    cases.reduce((sum, c) => sum + c.evidence.length, 0),
    cases.reduce((sum, c) => sum + c.reports, 0),
  ];
  const evidence = cases
    .flatMap((c) => c.evidence.map((e) => ({ e, c })))
    .sort((a, b) => b.e.uploaded.localeCompare(a.e.uploaded))
    .slice(0, 3);

  return (
    <main>
      <Title
        label="Workspace / Overview"
        title={profile.name ? `Welcome back, ${profile.name}.` : 'Welcome to your workspace.'}
        description="Keep each incident, supporting file, and report organised in one place."
      >
        <NewCaseLink />
      </Title>
      {location.state?.welcome && (
        <p role="status" className="mb-5 rounded-lg bg-selected p-3 text-sm font-bold text-selected-ink">
          Your private workspace is ready.
        </p>
      )}
      <div className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[FolderOpen, Clock3, ShieldCheck, FileText].map((Icon, i) => (
          <div key={i} className={card}>
            <Icon className="mb-3 text-detail" size={20} />
            <p className="text-3xl font-extrabold">{stats[i]}</p>
            <p className={quiet}>{['Total Cases', 'Active Cases', 'Evidence Files', 'Reports Generated'][i]}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <section>
          <h2 className="mb-3 text-xl font-extrabold">Recent Cases</h2>
          {cases.length ? (
            <CaseList items={[...cases].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 3)} />
          ) : (
            <Empty title="You haven't created an incident case yet." text="Begin with a title and what you remember. You can add evidence later.">
              <NewCaseLink first />
            </Empty>
          )}
        </section>
        <section className={card}>
          <h2 className="text-xl font-extrabold">Quick Actions</h2>
          <div className="mt-3 grid gap-2">
            <Link className={altButton} to="/app/analysis">
              <ScanSearch size={16} /> Analyse a Message or URL
            </Link>
            <Link className={altButton} to="/app/evidence">
              <ShieldCheck size={16} /> Open Evidence Vault
            </Link>
          </div>
          <h3 className="mt-6 font-extrabold">Getting Started</h3>
          <p className={`mt-2 ${quiet}`}>Create a case, collect your files, and record events in order.</p>
          <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-bold underline" to="/app/help">
            Read the documentation guide <ArrowRight size={15} />
          </Link>
        </section>
        <section className={card}>
          <h2 className="text-xl font-extrabold">Recently Uploaded Evidence</h2>
          {evidence.length ? (
            evidence.map(({ e, c }) => (
              <Link key={e.id} to={`${reference(c)}/evidence`} className="mt-1 flex min-h-11 items-center gap-2 text-sm font-bold underline wrap-anywhere">
                <FileText className="shrink-0" size={16} />
                {e.file.name}
              </Link>
            ))
          ) : (
            <p className={`mt-3 ${quiet}`}>No files uploaded yet.</p>
          )}
        </section>
        <section className={card}>
          <h2 className="text-xl font-extrabold">Recent Activity</h2>
          {audit.length ? (
            [...audit].reverse().slice(0, 4).map((a) => (
              <div key={a.hash} className={`mt-2 ${quiet}`}>
                <b>{a.event}</b> · {stamp(a.time)}
              </div>
            ))
          ) : (
            <p className={`mt-3 ${quiet}`}>Case activity will appear here.</p>
          )}
        </section>
        <div className="xl:col-span-2">
          <RealtimeUpdates />
        </div>
      </div>
    </main>
  );
}

export function Cases() {
  const { cases } = useStore();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('updated');
  const [page, setPage] = useState(1);

  const result = cases
    .filter((c) => (!category || c.category === category) && (!status || c.status === status) && `${c.title} ${c.id}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'title' ? a.title.localeCompare(b.title) : sort === 'created' ? b.created.localeCompare(a.created) : b.updated.localeCompare(a.updated)));
  const max = Math.max(1, Math.ceil(result.length / 6));
  const current = Math.min(max, page);

  return (
    <main>
      <Title label="Workspace / Cases" title="My Cases" description="Find, organise and revisit your incident records.">
        <NewCaseLink />
      </Title>
      <div className={`${card} mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4`}>
        <Field label="Search cases">
          <span className="relative block">
            <Search className="absolute top-3 left-3 text-muted" size={17} />
            <input
              className={`${inputCls} pl-9`}
              value={q}
              placeholder="Title or case reference"
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </span>
        </Field>
        <Field label="Category">
          <select
            className={inputCls}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {categories.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select
            className={inputCls}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Sort by">
          <select
            className={inputCls}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="updated">Last updated</option>
            <option value="created">Newest created</option>
            <option value="title">Title A–Z</option>
          </select>
        </Field>
      </div>
      {result.length ? (
        <>
          <CaseList items={result.slice((current - 1) * 6, current * 6)} />
          <nav aria-label="Case pages" className="mt-4 flex items-center justify-between gap-3">
            <button type="button" className={altButton} disabled={current <= 1} onClick={() => setPage(current - 1)}>
              <ChevronLeft size={16} />
              Prev
            </button>
            <span className={quiet}>
              Page {current} of {max} · {result.length} cases
            </span>
            <button type="button" className={altButton} disabled={current >= max} onClick={() => setPage(current + 1)}>
              Next <ChevronRight size={16} />
            </button>
          </nav>
        </>
      ) : (
        <Empty
          title={cases.length ? 'No matching cases' : 'No incident cases yet'}
          text={cases.length ? 'Change your search or filters to find a case.' : 'Start a case to keep its details and evidence together.'}
        >
          {cases.length ? (
            <button
              type="button"
              className={altButton}
              onClick={() => {
                setQ('');
                setCategory('');
                setStatus('');
                setPage(1);
              }}
            >
              Clear Filters
            </button>
          ) : (
            <NewCaseLink first />
          )}
        </Empty>
      )}
    </main>
  );
}

const detailFields = [
  { key: 'title', label: 'Case Title', required: true },
  { key: 'category', label: 'Incident Category', required: true },
  { key: 'date', label: 'Incident Date', type: 'date' },
  { key: 'time', label: 'Approximate Time (optional)', type: 'time' },
  { key: 'description', label: 'Incident Description', type: 'textarea', required: true },
  { key: 'platform', label: 'Payment Platform (optional)' },
  { key: 'transaction', label: 'Transaction Reference (optional)' },
  { key: 'contact', label: 'Suspicious Account or Contact (optional)' },
  { key: 'url', label: 'Suspected Website URL (optional)' },
];

export function CreateCase() {
  const { create, draft, setDraft } = useStore();
  const [details, setDetails] = useState(draft);
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const titleRef = useRef(null);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!details.title.trim() || !details.description.trim() || !details.category) {
      setError('Enter a case title, category, and description before continuing.');
      return;
    }
    if (step < 2) {
      setStep(step + 1);
      requestAnimationFrame(() => titleRef.current?.focus());
      return;
    }
    setBusy(true);
    try {
      const id = await create({ ...details, title: details.title.trim(), description: details.description.trim() });
      navigate(`/app/cases/${id}`, { state: { created: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <Title label="Workspace / My Cases" title="Create Incident Case" description="Start with what you know. You can leave unknown information blank." />
      <ol aria-label="Case creation progress" className="mb-6 grid grid-cols-3 gap-2">
        {['Incident Details', 'Supporting Information', 'Review'].map((x, i) => (
          <li
            key={x}
            aria-current={step === i ? 'step' : undefined}
            className={`rounded-lg p-2 text-sm font-bold sm:p-3 ${step === i ? 'bg-selected text-selected-ink' : 'bg-soft text-muted'}`}
          >
            {i + 1}. {x}
          </li>
        ))}
      </ol>
      <form onSubmit={submit} className={`${card} grid max-w-4xl gap-4`}>
        <h2 ref={titleRef} tabIndex={-1} className="text-xl font-extrabold">
          {['Incident Details', 'Supporting Information', 'Review your case'][step]}
        </h2>
        {step < 2 ? (
          (step === 0 ? detailFields.slice(0, 5) : detailFields.slice(5)).map(({ key, label, type, required }) => (
            <Field key={key} label={label + (required ? ' *' : '')}>
              {key === 'category' ? (
                <select required className={inputCls} value={details[key]} onChange={(e) => setDetails({ ...details, [key]: e.target.value })}>
                  <option value="">Select a category</option>
                  {categories.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              ) : type === 'textarea' ? (
                <textarea
                  required={required}
                  rows={4}
                  maxLength={8000}
                  className={inputCls}
                  value={details[key]}
                  onChange={(e) => setDetails({ ...details, [key]: e.target.value })}
                />
              ) : (
                <input
                  className={inputCls}
                  type={type || 'text'}
                  required={required}
                  maxLength={key === 'title' ? 160 : 1500}
                  value={details[key]}
                  onChange={(e) => setDetails({ ...details, [key]: e.target.value })}
                />
              )}
            </Field>
          ))
        ) : (
          <dl className="grid gap-3 sm:grid-cols-2">
            {detailFields.map(({ key, label }) => (
              <div key={key} className="rounded-lg bg-soft p-3">
                <dt className="text-sm font-extrabold">{label.replace(' (optional)', '')}</dt>
                <dd className={`${quiet} mt-1 whitespace-pre-wrap wrap-anywhere`}>{details[key] || 'Not provided'}</dd>
              </div>
            ))}
          </dl>
        )}
        {error && (
          <p role="alert" className="text-sm font-bold text-danger">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className={quiet}>
            {notice}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {step > 0 ? (
            <button
              type="button"
              className={altButton}
              onClick={() => {
                setStep(step - 1);
                setError('');
                requestAnimationFrame(() => titleRef.current?.focus());
              }}
            >
              <ArrowLeft size={16} /> Back
            </button>
          ) : (
            <Link className={altButton} to="/app/cases">
              <ArrowLeft size={16} /> Cancel
            </Link>
          )}
          {step === 2 && (
            <button
              type="button"
              className={altButton}
              onClick={() => {
                setStep(0);
                requestAnimationFrame(() => titleRef.current?.focus());
              }}
            >
              Edit Incident Details
            </button>
          )}
          <button
            type="button"
            className={altButton}
            onClick={() => {
              setDraft({ ...details });
              setNotice('Draft saved in this tab. Reloading clears it.');
            }}
          >
            Save Draft
          </button>
          <button type="submit" disabled={busy} className={mainButton}>
            {busy ? 'Saving Case…' : step === 2 ? 'Confirm Case Creation' : 'Continue'} <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </main>
  );
}

export function Workspace() {
  const { id, tab } = useParams();
  const location = useLocation();
  const { cases, audit, update } = useStore();
  const c = cases.find((x) => x.id === id);
  const current = tabs.find((t) => t.toLowerCase() === (tab || 'overview'));

  if (!c || !current) {
    return (
      <Empty title={c ? 'Case view not found' : 'Case not found in your account'} text="The case may have been deleted or belongs to another account.">
        <Link className={altButton} to="/app/cases">
          View My Cases
        </Link>
      </Empty>
    );
  }

  const recent = [...audit].reverse().filter((a) => a.object === c.id).slice(0, 4);
  const progress = [true, c.evidence.length > 0, c.timeline.length > 0, c.findings.length > 0, c.reports > 0].filter(Boolean).length;

  return (
    <main>
      <Link to="/app/cases" className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-detail">
        <ArrowLeft size={16} /> My Cases
      </Link>
      <Title label={c.id} title={c.title} description={`${c.category} · Created ${stamp(c.created)} · Updated ${stamp(c.updated)}`}>
        <Field label="Case status">
          <select
            className={inputCls}
            value={c.status}
            onChange={(e) => update(c.id, () => ({ status: e.target.value }), `Status changed to ${e.target.value}`)}
          >
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </Title>
      {location.state?.created && (
        <p role="status" className="mb-4 rounded-lg bg-selected p-3 text-sm font-bold text-selected-ink">
          Case created. You can now upload your first file.
        </p>
      )}
      <nav aria-label="Case workspace views" className="mb-5 flex flex-wrap gap-1.5 rounded-xl border border-line bg-panel p-2">
        {tabs.map((t) => (
          <NavLink
            key={t}
            end
            to={`${reference(c)}${t === 'Overview' ? '' : `/${t.toLowerCase()}`}`}
            className={`inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-extrabold transition ${
              t === current ? 'bg-selected text-selected-ink' : 'text-muted hover:bg-soft'
            }`}
            aria-current={t === current ? 'page' : undefined}
          >
            {t}
          </NavLink>
        ))}
      </nav>
      <div key={current} className="lekha-route-enter">
        {current === 'Overview' && (
          <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
            <section className={card}>
              <h2 className="text-xl font-extrabold">Incident Summary</h2>
              <p className={`${quiet} mt-3 whitespace-pre-wrap wrap-anywhere`}>{c.description}</p>
              <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                {detailFields
                  .slice(2)
                  .filter((f) => f.key !== 'description' && c[f.key])
                  .map((f) => (
                    <div key={f.key}>
                      <dt className="text-sm font-bold">{f.label.replace(' (optional)', '')}</dt>
                      <dd className={`${quiet} wrap-anywhere`}>{c[f.key]}</dd>
                    </div>
                  ))}
              </dl>
            </section>
            <section className={card}>
              <h2 className="text-xl font-extrabold">Case Progress</h2>
              <progress aria-label="Case documentation milestone progress" className="mt-3 h-3 w-full accent-[#506745]" value={progress} max={5} />
              <p className={quiet}>{progress} of 5 documentation milestones</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {['Evidence', 'Timeline', 'Indicators'].map((t, i) => (
                  <Link className={altButton} key={t} to={`${reference(c)}/${t.toLowerCase()}`}>
                    {[c.evidence.length, c.timeline.length, c.findings.length][i]}{' '}
                    {t === 'Indicators' ? 'findings' : t === 'Timeline' ? 'events' : 'files'} <ArrowUpRight size={15} />
                  </Link>
                ))}
              </div>
            </section>
            <section className={`${card} xl:col-span-2`}>
              <h2 className="text-xl font-extrabold">Recent Activity</h2>
              {recent.length ? (
                recent.map((a) => (
                  <p className={`mt-2 ${quiet}`} key={a.hash}>
                    {a.event} · {stamp(a.time)}
                  </p>
                ))
              ) : (
                <p className={`mt-2 ${quiet}`}>No activity recorded yet.</p>
              )}
            </section>
          </div>
        )}
        {current === 'Evidence' && <CaseEvidence key={c.id} c={c} />}
        {current === 'Timeline' && <Timeline key={c.id} c={c} />}
        {current === 'Indicators' && (
          <div className="grid gap-3">
            <Link className={`${mainButton} w-fit`} to={`/app/analysis?case=${c.id}`}>
              <ScanSearch size={16} /> Run Threat Analysis
            </Link>
            {c.findings.length ? (
              c.findings.map((f, i) => <FindingCard key={i} f={f} />)
            ) : (
              <Empty title="No attached findings" text="Run a message or URL analysis, then attach the results to this case." />
            )}
          </div>
        )}
        {current === 'Notes' && <Notes key={c.id} c={c} />}
        {current === 'Export' && <ExportPanel key={c.id} c={c} audit={audit} />}
      </div>
    </main>
  );
}

function CaseEvidence({ c }) {
  const { uploadEvidence } = useStore();
  const [upload, setUpload] = useState(false);
  const [selection, setSelection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function save(e) {
    e.preventDefault();
    setError('');
    const data = new FormData(e.currentTarget);
    const files = data.getAll('files').filter((f) => f instanceof File && Boolean(f.name));
    if (!files.length) {
      setError('Choose at least one file.');
      return;
    }
    if (files.some((f) => f.size > 25 * 1024 * 1024) || files.length > 10) {
      setError('Choose up to 10 sample files, each no larger than 25 MB.');
      return;
    }
    setBusy(true);
    try {
      const digests = await Promise.all(files.map(async (file) => hash(await file.arrayBuffer())));
      const evidence = await uploadEvidence(c.id, files, {
        category: String(data.get('category')),
        description: String(data.get('description')),
        eventTime: String(data.get('time')),
      });
      if (evidence.some((entry, index) => entry.digest !== digests[index])) {
        throw new Error('The uploaded file did not match its locally calculated SHA-256 digest.');
      }
      setUpload(false);
      setNotice(`${evidence.length} file${evidence.length === 1 ? '' : 's'} added and hashed.`);
    } catch (err) {
      setError(err.message || 'The digest could not be calculated. Try again in a secure browser context.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-4">
      <button
        type="button"
        className={`${mainButton} w-fit`}
        onClick={() => {
          setError('');
          setUpload(true);
        }}
      >
        <Upload size={17} /> Upload Evidence
      </button>
      {notice && (
        <p role="status" className={quiet}>
          {notice}
        </p>
      )}
      {c.evidence.length ? (
        c.evidence.map((e) => <EvidenceRow key={e.id} e={e} open={() => setSelection(e)} />)
      ) : (
        <Empty title="No supporting files yet" text="Add original screenshots, payment receipts, messages, or documents." />
      )}
      {upload && (
        <Modal name="Upload Evidence" close={() => { if (!busy) setUpload(false); }}>
          <form className="grid gap-4" onSubmit={save}>
            <p className={quiet}>Files are stored with your private account. SHA-256 is calculated locally and again by the server after upload.</p>
            <Field label="Files">
              <input name="files" required multiple type="file" disabled={busy} className={inputCls} />
            </Field>
            <Field label="Evidence category">
              <select className={inputCls} name="category">
                {fileKinds.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
            <Field label="Description (optional)">
              <textarea className={inputCls} rows={3} name="description" />
            </Field>
            <Field label="Reported incident event date and time (optional)">
              <input name="time" className={inputCls} type="datetime-local" />
            </Field>
            {error && (
              <p role="alert" className="text-sm font-bold text-danger">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className={mainButton}>
              {busy ? 'Calculating SHA-256…' : 'Add Files to Case'}
            </button>
          </form>
        </Modal>
      )}
      {selection && <EvidenceDetail e={c.evidence.find((e) => e.id === selection.id) || selection} c={c} close={() => setSelection(null)} />}
    </section>
  );
}

function EvidenceRow({ e, c, open }) {
  return (
    <article className={`${card} flex flex-wrap items-center gap-3`}>
      <FileText size={23} className="shrink-0 text-detail" />
      <div className="min-w-0 flex-1 basis-44">
        <h3 className="font-extrabold wrap-anywhere">{e.file.name}</h3>
        <p className={quiet}>
          {e.id} · {e.category} · {size(e.file.size)} · {stamp(e.uploaded)}
        </p>
        {c && (
          <Link className="inline-flex min-h-11 items-center text-sm font-bold underline wrap-anywhere" to={reference(c)}>
            {c.title}
          </Link>
        )}
      </div>
      <Badge>Hash calculated</Badge>
      <button type="button" className={altButton} onClick={open}>
        View Details <ArrowRight size={16} />
      </button>
    </article>
  );
}

function EvidenceDetail({ e, c, close }) {
  const { updateEvidence } = useStore();
  const [test, setTest] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [preview, setPreview] = useState('');
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [operationError, setOperationError] = useState('');
  const picture = /^(image\/(png|jpeg|webp|gif|avif))$/.test(e.file.type);

  useEffect(() => {
    if (!picture) return undefined;
    let active = true;
    let url = '';
    fetchFile(`/evidence/${e.id}/content`)
      .then((blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        setPreview(url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [e.id, picture]);

  async function verify() {
    setVerifying(true);
    setOperationError('');
    try {
      const result = await apiRequest(`/evidence/${e.id}/integrity`);
      setTest(result.matched ? 'Matches the recorded digest.' : 'Does not match the recorded digest.');
    } catch (err) {
      setOperationError(err.message);
    } finally {
      setVerifying(false);
    }
  }

  return (
    <Modal name={e.file.name} close={close}>
      {preview && !failed ? (
        <img className="mb-4 max-h-64 w-full rounded-lg bg-soft object-contain" src={preview} alt={`Preview of ${e.file.name}`} onError={() => setFailed(true)} />
      ) : (
        <p className={`mb-4 ${quiet}`}>No inline preview available. You can download the original.</p>
      )}
      <dl className="grid gap-2 rounded-xl bg-soft p-4 sm:grid-cols-2">
        {[
          ['Evidence ID', e.id],
          ['MIME type', e.file.type || 'Unknown'],
          ['File size', size(e.file.size)],
          ['Uploaded', stamp(e.uploaded)],
          ['Incident event time', e.eventTime || 'Unknown'],
          ['Processing status', 'Hash calculated'],
          ['SHA-256 digest', e.digest],
        ].map(([label, value]) => (
          <div key={label} className={label === 'SHA-256 digest' ? 'sm:col-span-2' : ''}>
            <dt className="text-sm font-bold">{label}</dt>
            <dd className={label === 'SHA-256 digest' ? mono : `${quiet} wrap-anywhere`}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className={`mt-4 ${quiet}`}>{limitation}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={mainButton} onClick={verify} disabled={verifying}>
          <Fingerprint size={17} />
          {verifying ? 'Checking…' : 'Verify File Integrity'}
        </button>
        <button
          type="button"
          className={altButton}
          onClick={async () => {
            setOperationError('');
            try {
              await downloadFile(`/evidence/${e.id}/download`, e.file.name);
            } catch (err) {
              setOperationError(err.message);
            }
          }}
        >
          <ArrowDownToLine size={17} />
          Download Original
        </button>
      </div>
      {operationError && <p role="alert" className="mt-3 font-bold text-danger">{operationError}</p>}
      {test && (
        <p role="status" className={`mt-2 font-bold ${quiet}`}>
          {test}
        </p>
      )}
      <form
        className="mt-5 grid gap-3 border-t border-line pt-4"
        onSubmit={async (ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget);
          setOperationError('');
          try {
            await updateEvidence(e.id, {
              category: String(data.get('category')),
              description: String(data.get('description')),
            });
            setSaved(true);
          } catch (err) {
            setOperationError(err.message);
          }
        }}
      >
        <Field label="Category">
          <select className={inputCls} name="category" defaultValue={e.category}>
            {fileKinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </Field>
        <Field label="Description">
          <textarea name="description" className={inputCls} defaultValue={e.description} />
        </Field>
        <button type="submit" className={`${altButton} w-fit`}>
          Save Details
        </button>
        {saved && (
          <p role="status" className={quiet}>
            Evidence details saved.
          </p>
        )}
      </form>
    </Modal>
  );
}

export function EvidenceVault() {
  const { cases } = useStore();
  const [q, setQ] = useState('');
  const [caseId, setCase] = useState('');
  const [kind, setKind] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [item, setItem] = useState(null);

  const all = cases.flatMap((c) => c.evidence.map((e) => ({ e, c })));
  const rows = all
    .filter(
      ({ e, c }) =>
        (!caseId || c.id === caseId) &&
        (!kind || e.category === kind) &&
        (!date || e.uploaded.slice(0, 10) === date) &&
        (!status || e.digest) &&
        `${e.id} ${e.file.name} ${e.description}`.toLowerCase().includes(q.trim().toLowerCase())
    )
    .sort((a, b) => b.e.uploaded.localeCompare(a.e.uploaded));
  const selected = item && all.find(({ e, c }) => e.id === item.id && c.id === item.caseId);

  return (
    <main>
      <Title label="Workspace / Evidence" title="Evidence Vault" description="Search originals, review metadata, and check file consistency." />
      <div className={`${card} mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3`}>
        <Field label="Search evidence">
          <input className={inputCls} placeholder="Filename, evidence ID, or description" value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
        <Field label="Case">
          <select className={inputCls} value={caseId} onChange={(e) => setCase(e.target.value)}>
            <option value="">All cases</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Category">
          <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">All categories</option>
            {fileKinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </Field>
        <Field label="Integrity status">
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="hashed">Hash calculated</option>
          </select>
        </Field>
        <Field label="Upload date (UTC)">
          <input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>
      {rows.length ? (
        <div className="grid gap-3">
          {rows.map(({ e, c }) => (
            <EvidenceRow key={e.id} e={e} c={c} open={() => setItem({ id: e.id, caseId: c.id })} />
          ))}
        </div>
      ) : (
        <Empty
          title={all.length ? 'No files match your filters' : 'Your evidence vault is empty'}
          text={all.length ? 'Try a different search or clear the filters.' : 'Upload evidence inside an incident case to see it here.'}
        >
          {all.length ? (
            <button
              type="button"
              className={altButton}
              onClick={() => {
                setQ('');
                setCase('');
                setKind('');
                setDate('');
                setStatus('');
              }}
            >
              Clear Filters
            </button>
          ) : (
            <Link className={altButton} to="/app/cases">
              View My Cases
            </Link>
          )}
        </Empty>
      )}
      {selected && <EvidenceDetail e={selected.e} c={selected.c} close={() => setItem(null)} />}
    </main>
  );
}

function Timeline({ c }) {
  const { update } = useStore();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  async function add(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const title = String(data.get('title')).trim();
    const date = String(data.get('date'));
    if (!title) {
      setError('Enter a title for this event.');
      return;
    }
    const saved = await update(
      c.id,
      (old) => ({
        timeline: [
          ...old.timeline,
          {
            id: newId(),
            title,
            description: String(data.get('description')),
            date,
            time: String(data.get('time')),
            approx: data.has('approx'),
            evidence: String(data.get('evidence')),
            recorded: now(),
          },
        ],
      }),
      'Timeline event added'
    );
    if (saved) setOpen(false);
    else setError('The timeline event could not be saved. Try again.');
  }

  return (
    <section className="grid gap-4">
      <button
        type="button"
        className={`${mainButton} w-fit`}
        onClick={() => {
          setError('');
          setOpen(true);
        }}
      >
        <Plus size={17} /> Add Timeline Event
      </button>
      <p className={quiet}>
        <b>Event time</b> is when it reportedly happened. <b>Recorded time</b> is when you saved the entry.
      </p>
      {c.timeline.length ? (
        <ol className="grid gap-3 border-l border-control-line pl-4">
          {orderEvents(c.timeline).map((e) => (
            <li key={e.id} className={`${card} relative`}>
              <span className="absolute top-6 -left-[22px] size-2.5 rounded-full bg-detail" />
              <h3 className="font-extrabold wrap-anywhere">{e.title}</h3>
              <p className={`mt-2 ${quiet}`}>
                <b>Event:</b> {e.date || 'Unknown date'} · {e.time ? `${e.time}${e.approx ? ' (approx.)' : ''}` : 'Unknown time'}
              </p>
              <p className={quiet}>
                <b>Recorded:</b> {stamp(e.recorded)}
              </p>
              {e.description && <p className={`mt-2 ${quiet} whitespace-pre-wrap wrap-anywhere`}>{e.description}</p>}
              {e.evidence && (
                <Link to={`${reference(c)}/evidence`} className="inline-flex min-h-11 items-center text-sm font-bold underline wrap-anywhere">
                  Evidence: {c.evidence.find((f) => f.id === e.evidence)?.file.name || e.evidence}
                </Link>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <Empty title="No timeline events yet" text="Record the events you remember. Unknown times are fine." />
      )}
      {open && (
        <Modal name="Add Timeline Event" close={() => setOpen(false)}>
          <form className="grid gap-3" onSubmit={add}>
            <Field label="Event Title">
              <input name="title" className={inputCls} required maxLength={160} />
            </Field>
            <Field label="Description">
              <textarea name="description" className={inputCls} rows={3} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Event Date (if known)">
                <input name="date" type="date" className={inputCls} />
              </Field>
              <Field label="Event Time (if known)">
                <input name="time" type="time" className={inputCls} />
              </Field>
            </div>
            <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
              <input type="checkbox" name="approx" defaultChecked className="size-5 accent-detail" /> Time is approximate
            </label>
            <Field label="Associated Evidence (optional)">
              <select name="evidence" className={inputCls}>
                <option value="">No file selected</option>
                {c.evidence.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.file.name}
                  </option>
                ))}
              </select>
            </Field>
            {error && (
              <p role="alert" className="text-sm font-bold text-danger">
                {error}
              </p>
            )}
            <button type="submit" className={mainButton}>
              Save Event
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}

function Notes({ c }) {
  const { update } = useStore();
  const [notes, setNotes] = useState(c.notes);
  const [saved, setSaved] = useState(false);

  return (
    <form
      className={`${card} grid gap-3`}
      onSubmit={async (e) => {
        e.preventDefault();
        setSaved(await update(c.id, () => ({ notes }), 'Case notes updated'));
      }}
    >
      <Field label="Case Notes">
        <textarea
          rows={9}
          className={inputCls}
          placeholder="Add context or reminders for this case…"
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setSaved(false);
          }}
        />
      </Field>
      <button type="submit" className={`${mainButton} w-fit`}>
        Save Notes
      </button>
      {saved && (
        <p className={quiet} role="status">
          Case notes saved.
        </p>
      )}
    </form>
  );
}

function FindingCard({ f }) {
  return (
    <article className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold">Analysis Findings</h2>
        <Badge>{f.risk}</Badge>
      </div>
      <p className={`mt-2 ${quiet}`}>
        These are local heuristics, not a guaranteed phishing or malware verdict. A low risk result is not proof that something is safe.
      </p>
      <dl className="mt-4 grid gap-3">
        <div>
          <dt className="text-sm font-extrabold">Extracted URLs</dt>
          <dd className={`${mono} mt-1`}>{f.urls.length ? f.urls.map((u, i) => <div key={i}>{u}</div>) : 'No URLs found.'}</dd>
        </div>
        <div>
          <dt className="text-sm font-extrabold">Domain Indicators</dt>
          <dd className={`${mono} mt-1`}>{f.domains.join(', ') || 'No domain detected.'}</dd>
        </div>
        {f.structures.length > 0 && (
          <div>
            <dt className="text-sm font-extrabold">URL Structure</dt>
            <dd className={`${mono} mt-1`}>
              {f.structures.map((s, i) => (
                <div key={i}>{s}</div>
              ))}
            </dd>
          </div>
        )}
        <div>
          <dt className="text-sm font-extrabold">Reasons</dt>
          <dd className={`mt-1 ${quiet}`}>
            {f.reasons.length ? (
              <ul className="list-disc pl-5">
                {f.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : (
              'No specific warning patterns detected.'
            )}
          </dd>
        </div>
      </dl>
    </article>
  );
}

export function Threat() {
  const { cases, update } = useStore();
  const [params] = useSearchParams();
  const [mode, setMode] = useState('message');
  const [text, setText] = useState('');
  const [finding, setFinding] = useState(null);
  const [target, setTarget] = useState(params.get('case') || '');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    setNotice('');
    if (!text.trim()) {
      setError(`Enter a ${mode === 'message' ? 'message' : 'URL'} to analyse.`);
      return;
    }
    setError('');
    setFinding(analyse(text.trim(), mode));
  }

  return (
    <main>
      <Title label="Workspace / Analysis" title="Threat Analysis" description="Review suspicious wording and link patterns without visiting the URL." />
      <div className={`${card} mb-4`}>
        <div role="group" aria-label="Analysis mode" className="mb-4 flex flex-wrap gap-2">
          {['message', 'url'].map((m) => (
            <button
              key={m}
              type="button"
              className={mode === m ? mainButton : altButton}
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                setText('');
                setFinding(null);
                setNotice('');
                setError('');
              }}
            >
              {m === 'message' ? 'Message Analysis' : 'URL Analysis'}
            </button>
          ))}
        </div>
        <form className="grid gap-3" onSubmit={submit}>
          <Field label={mode === 'message' ? 'Suspicious message' : 'Suspicious URL'}>
            {mode === 'message' ? (
              <textarea
                className={inputCls}
                rows={6}
                maxLength={16000}
                placeholder="Paste a suspicious message here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
              />
            ) : (
              <input
                className={inputCls}
                placeholder="Paste a suspicious URL..."
                value={text}
                maxLength={2500}
                onChange={(e) => setText(e.target.value)}
                required
              />
            )}
          </Field>
          {error && (
            <p className="text-sm font-bold text-danger" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className={`${mainButton} w-fit`}>
            <ScanSearch size={17} />
            {mode === 'message' ? 'Analyse Message' : 'Analyse URL'}
          </button>
          <p className={quiet}>Your private evidence files are not shared with third-party threat intelligence services. These checks run in this tab without opening links.</p>
        </form>
      </div>
      {finding && (
        <div className="grid gap-4">
          <FindingCard f={finding} />
          <section className={card}>
            <h2 className="mb-3 text-lg font-extrabold">Attach findings to an existing case</h2>
            {cases.length ? (
              <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!cases.some((c) => c.id === target)) return;
                  const saved = await update(
                    target,
                    (c) => ({ findings: [...c.findings, finding] }),
                    'Threat analysis attached'
                  );
                  if (saved) setNotice('Findings attached to the selected case.');
                }}
              >
                <div className="min-w-0 grow">
                  <Field label="Choose a case">
                    <select
                      required
                      className={inputCls}
                      value={target}
                      onChange={(e) => {
                        setTarget(e.target.value);
                        setNotice('');
                      }}
                    >
                      <option value="">Select an existing case</option>
                      {cases.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <button type="submit" className={mainButton} disabled={Boolean(notice)}>
                  Attach Findings
                </button>
              </form>
            ) : (
              <Link to={newCase} className={altButton}>
                Create a case first <ArrowRight size={16} />
              </Link>
            )}
            {notice && (
              <p className={`mt-3 ${quiet}`} role="status">
                {notice}{' '}
                <Link className="inline-flex min-h-11 items-center font-bold underline" to={`/app/cases/${target}/indicators`}>
                  View case findings
                </Link>
              </p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

function ExportPanel({ c, audit }) {
  const { update } = useStore();
  const [preview, setPreview] = useState(false);
  const [pdfPreview, setPdfPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => () => { if (pdfPreview) URL.revokeObjectURL(pdfPreview); }, [pdfPreview]);

  async function openPdf() {
    setBusy(true);
    setStatus('');
    try {
      setPdfPreview(URL.createObjectURL(await pdf(c, audit)));
    } catch {
      setStatus('The PDF preview could not be generated. You can still preview the report contents.');
    } finally {
      setBusy(false);
    }
  }

  async function getPdf() {
    setBusy(true);
    setStatus('');
    try {
      download(await pdf(c, audit), `${c.id}-report.pdf`);
      update(c.id, (old) => ({ reports: old.reports + 1 }), 'PDF report generated');
      setStatus('Your PDF download is ready.');
    } catch {
      setStatus('The PDF could not be generated. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={card}>
      <h2 className="text-xl font-extrabold">Incident Report</h2>
      <p className={`mt-2 ${quiet}`}>
        Export the case summary, evidence metadata, timeline, findings, notes and case audit history. Original files are not embedded in the PDF.
      </p>
      <p className={`mt-3 rounded-lg bg-soft p-3 ${quiet}`}>{limitation}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={altButton} onClick={() => setPreview(true)}>
          <FileText size={17} />
          Preview Contents
        </button>
        <button type="button" disabled={busy} className={altButton} onClick={openPdf}>
          Preview PDF
        </button>
        <button type="button" disabled={busy} className={mainButton} onClick={getPdf}>
          <ArrowDownToLine size={17} />
          {busy ? 'Generating…' : 'Download PDF'}
        </button>
        <button
          type="button"
          className={altButton}
          onClick={() => {
            manifest(c);
            update(c.id, () => ({}), 'Evidence manifest downloaded');
            setStatus('Your evidence manifest download is ready.');
          }}
        >
          Download Evidence Manifest
        </button>
      </div>
      {status && (
        <p role="status" className={`mt-3 ${quiet}`}>
          {status}
        </p>
      )}
      {preview && (
        <Modal name="Report preview" close={() => setPreview(false)}>
          <div className="grid gap-4">
            {reportSections(c, audit).map(([heading, body]) => (
              <section className="border-t border-line pt-3" key={heading}>
                <h3 className="font-extrabold">{heading}</h3>
                <p className={`${quiet} mt-1 whitespace-pre-wrap wrap-anywhere`}>{body || 'None recorded.'}</p>
              </section>
            ))}
          </div>
        </Modal>
      )}
      {pdfPreview && (
        <Modal name="PDF preview" close={() => setPdfPreview('')}>
          <object aria-label="Incident report PDF" data={pdfPreview} type="application/pdf" className="h-[55vh] w-full rounded-lg border border-line">
            <p className={quiet}>Your browser doesn’t show inline PDFs. Open the preview in a new tab or download the report.</p>
          </object>
          <a className={`${altButton} mt-3`} href={pdfPreview} target="_blank" rel="noreferrer">
            Open PDF in New Tab <ArrowUpRight size={16} />
          </a>
        </Modal>
      )}
    </section>
  );
}

export function Reports() {
  const { cases, audit } = useStore();
  const [selected, setSelected] = useState('');
  const active = cases.find((c) => c.id === selected) || cases[0];

  return (
    <main>
      <Title label="Workspace / Reports" title="Report Builder" description="Preview and download a structured report for an incident." />
      {active ? (
        <div className="grid gap-4">
          <div className={card}>
            <Field label="Select an incident case">
              <select className={inputCls} value={active.id} onChange={(e) => setSelected(e.target.value)}>
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} · {c.id}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <ExportPanel key={active.id} c={active} audit={audit} />
        </div>
      ) : (
        <Empty title="There are no cases to report yet" text="Create a case before previewing or exporting a report.">
          <NewCaseLink first />
        </Empty>
      )}
    </main>
  );
}

export function Audit() {
  const { audit } = useStore();
  return (
    <main>
      <Title
        label="Workspace / Audit"
        title="Audit History"
        description="Review recorded actions and their SHA-256 chain links. The audit history is not tamper-proof."
      />
      {audit.length ? (
        <div className="grid gap-3 lg:overflow-x-auto">
          <table className="hidden w-full table-fixed text-left text-sm lg:table">
            <thead>
              <tr>
                {['Event', 'Actor', 'Object', 'Timestamp', 'Previous event hash', 'Event hash'].map((label) => (
                  <th key={label} scope="col" className="border-b border-line bg-soft p-3">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...audit].reverse().map((a) => (
                <tr key={a.hash} className="border-b border-line align-top">
                  {[a.event, a.actor, a.object, stamp(a.time), a.prev, a.hash].map((value, i) => (
                    <td key={i} className={`p-3 wrap-anywhere ${i >= 4 ? 'font-mono' : ''}`}>
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="grid gap-3 lg:hidden">
            {[...audit].reverse().map((a) => (
              <article key={a.hash} className={card}>
                <h2 className="font-extrabold">{a.event}</h2>
                <p className={`mt-1 ${quiet}`}>
                  {a.actor} · {a.object} · {stamp(a.time)}
                </p>
                <p className={`mt-2 ${mono}`}>Previous: {a.prev}</p>
                <p className={mono}>Event: {a.hash}</p>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <Empty title="No activity recorded" text="Create a case or add evidence to begin recording activity." />
      )}
    </main>
  );
}

export function Settings() {
  const { profile, setProfile, compact, setCompact, reset } = useStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { appearance, setAppearance } = useTheme();
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [operationError, setOperationError] = useState('');

  return (
    <main>
      <Title label="Workspace / Account" title="Settings" description="Manage your account and workspace preferences." />
      <div className="grid gap-4">
        <form
          className={`${card} grid gap-3`}
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            setNotice('');
            const saved = await setProfile({ name: String(data.get('name')).trim() });
            if (saved) setNotice('Account name updated.');
          }}
        >
          <h2 className="text-xl font-extrabold">Profile Information</h2>
          <Field label="Full Name">
            <input className={inputCls} name="name" defaultValue={profile.name} minLength={2} maxLength={80} required />
          </Field>
          <Field label="Email Address">
            <input className={inputCls} name="email" type="email" value={profile.email} readOnly />
          </Field>
          <button type="submit" className={`${mainButton} w-fit`}>
            <Check size={16} /> Save Profile
          </button>
          {notice && (
            <p className={quiet} role="status">
              {notice}
            </p>
          )}
        </form>

        <section className={card}>
          <h2 className="text-xl font-extrabold">Account Preferences</h2>
          <div className="mt-4 max-w-xs">
            <Field label="Appearance">
              <select className={inputCls} value={appearance} onChange={(e) => setAppearance(e.target.value)}>
                <option value="system">Match device</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </Field>
            <p className={`mt-2 ${quiet}`}>Your appearance choice is saved in this browser.</p>
          </div>
          <label className="mt-2 flex min-h-11 items-center gap-2 text-sm font-bold">
            <input className="size-5 accent-detail" type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
            Use a narrower workspace on wide screens
          </label>
        </section>

        <section className={card}>
          <h2 className="text-xl font-extrabold">Change Password</h2>
          <p className={`mt-2 ${quiet}`}>
            Password changes and recovery are not available yet. Keep your account password secure.
          </p>
          <Link className={`${altButton} mt-3`} to="/auth/reset">
            Password recovery information
          </Link>
        </section>

        <section className={card}>
          <h2 className="text-xl font-extrabold">Privacy and Workspace Data</h2>
          <p className={`mt-2 ${quiet}`}>
            Case records, audit history, and original evidence files are stored in your account. Logging out does not delete saved data.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link className={altButton} to="/privacy">
              Privacy Information
            </Link>
            <button type="button" className={altButton} onClick={() => { setOperationError(''); setConfirm('reset'); }}>
              Delete All Workspace Data
            </button>
            <button type="button" className={altButton} onClick={() => { setOperationError(''); setConfirm('logout'); }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </section>
      </div>
      {confirm && (
        <Modal name={confirm === 'logout' ? 'Log out of your account?' : 'Delete all workspace data?'} close={() => setConfirm(null)}>
          <p className={quiet}>
            {confirm === 'logout'
              ? 'Your saved cases and files stay on your account and will be available after you sign in again.'
              : 'This permanently deletes all of your cases, original evidence files, timeline events, findings, and audit history. This cannot be undone.'}
          </p>
          {operationError && <p role="alert" className="mt-3 font-bold text-danger">{operationError}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={mainButton}
              onClick={async () => {
                setOperationError('');
                try {
                  if (confirm === 'logout') await logout();
                  else await reset();
                  navigate(confirm === 'logout' ? '/' : '/app');
                  setConfirm(null);
                } catch (err) {
                  setOperationError(err.message);
                }
              }}
            >
              {confirm === 'logout' ? 'Log Out' : 'Delete All Data'}
            </button>
            <button type="button" className={altButton} onClick={() => setConfirm(null)}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
