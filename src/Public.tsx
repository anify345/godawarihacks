import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, CircleHelp, Clock3, Eye, EyeOff, FileText, Fingerprint, FolderOpen, Image, Link2, LockKeyhole, Menu, MessageSquare, ReceiptText, ScanSearch, ShieldCheck, X } from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router'
import { limitation, useStore } from './case-data'

const police = 'https://cyberbureau.nepalpolice.gov.np/'
const solid = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-moss px-5 py-3 text-sm font-extrabold text-[#1b2317] transition hover:bg-[#dbe6b1] active:scale-[.98]'
const outline = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-lg border border-white/20 bg-white/[.035] px-5 py-3 text-sm font-bold text-[#f2f1e9] transition hover:bg-white/10 active:scale-[.98]'
const wrap = 'mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-[4.45%]'
const eyebrow = 'font-mono text-xs font-medium uppercase tracking-[.17em]'
export function Brand({ light = false }: { light?: boolean }) {
  return <Link to="/" aria-label="Scamtrace home" className={`inline-flex min-h-11 items-center gap-2.5 ${light ? 'text-[#f2f2e8]' : 'text-ink'}`}>
    <span className={`grid size-9 place-items-center rounded-[9px] border ${light ? 'border-[#83916b]/40 bg-[#b2bf91]/[.09] text-moss' : 'border-[#a8b491]/55 bg-[#e5ead8] text-[#38482e]'}`}><ShieldCheck size={21} strokeWidth={1.65} /></span>
    <span className="text-[17px] font-extrabold tracking-[.105em]">SCAMTRACE</span>
  </Link>
}
const publicLinks = [['Home', '/'], ['How It Works', '/#how'], ['Features', '/#features'], ['Digital Safety', '/safety']]
const introNavLink = 'rounded-full px-3 transition-colors hover:bg-white/10 focus-visible:bg-white/10'
export function PublicLayout() {
  const location = useLocation()
  const [menu, setMenu] = useState(false)
  const { pathname, hash } = location
  const intro = pathname === '/'
  useEffect(() => {
    setMenu(false)
    const frame = requestAnimationFrame(() => {
      if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
      else window.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])
  return <>
    <header className={`${wrap} absolute inset-x-0 top-0 z-40 pt-4 sm:pt-6`}>
      <div className={`relative flex min-h-[70px] items-center justify-between border border-[#a5b393]/18 px-3 text-[#f0f0e9] shadow-[0_12px_35px_#0003] sm:px-5 ${intro ? 'rounded-[30px] bg-[#252d24]' : 'rounded-[16px] bg-[#252b24]/80 backdrop-blur-xl'}`}>
        <Brand light />
        <nav aria-label="Public navigation" className={`hidden items-center lg:flex ${intro ? 'gap-1.5' : 'gap-9'}`}>{publicLinks.map(([label, url]) => <Link key={label} aria-current={`${pathname}${hash}` === url ? 'page' : undefined} to={url} className={`inline-flex min-h-11 items-center text-sm font-bold transition-colors hover:text-white ${intro ? introNavLink : ''} ${`${pathname}${hash}` === url ? 'text-moss' : 'text-[#c6cbc0]'}`}>{label}</Link>)}</nav>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link to="/auth/login" className={`hidden min-h-11 items-center text-sm font-bold sm:inline-flex ${intro ? introNavLink : 'px-2'}`}>Sign In</Link>
          <Link to="/auth/register" className={`${solid} hidden min-h-11 py-2 sm:inline-flex ${intro ? 'rounded-full' : ''}`}>Get Started {!intro && <ArrowUpRight size={15} />}</Link>
          <button type="button" className={`grid size-11 place-items-center lg:hidden ${intro ? introNavLink : 'rounded-lg'}`} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div>
        {menu && <nav aria-label="Mobile navigation" className={`absolute inset-x-0 top-[calc(100%+8px)] grid border border-white/15 bg-[#242b23] p-3 shadow-xl lg:hidden ${intro ? 'rounded-[24px]' : 'rounded-xl'}`}>
          {[...publicLinks, ['Sign In','/auth/login'], ['Get Started','/auth/register']].map(([label, url]) => <Link className={`flex min-h-11 items-center text-sm font-bold ${intro ? introNavLink : 'rounded-md px-3 hover:bg-white/10'}`} key={label} to={url} onClick={() => setMenu(false)}>{label}</Link>)}
        </nav>}
      </div>
    </header>
    <Outlet />
  </>
}

const files = [
  { Icon: Image, name: 'conversation.png' },
  { Icon: ReceiptText, name: 'wallet_receipt.pdf' },
  { Icon: Link2, name: 'suspicious_link.txt' },
]
function Orbit() {
  return <div aria-hidden="true" className="pointer-events-none relative mx-auto aspect-[1.13] w-full max-w-[700px] select-none text-[#e4e9db]">
    <svg viewBox="0 0 650 570" className="absolute inset-0 h-full w-full" fill="none">
      <defs>
        <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#a8b698" opacity=".38" /></pattern>
        <radialGradient id="halo"><stop stopColor="#85966c" stopOpacity=".31" /><stop offset=".60" stopColor="#667654" stopOpacity=".14" /><stop offset="1" stopColor="#52634a" stopOpacity="0" /></radialGradient>
        <radialGradient id="dotFade"><stop stopColor="white"/><stop offset=".72" stopColor="white" stopOpacity=".55"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
        <mask id="fade"><ellipse cx="334" cy="281" rx="321" ry="268" fill="url(#dotFade)" /></mask>
        <linearGradient id="orbitLine"><stop stopColor="#d7e3a4" stopOpacity=".08"/><stop offset=".48" stopColor="#d7e3a4" stopOpacity=".7"/><stop offset="1" stopColor="#d7e3a4" stopOpacity=".12"/></linearGradient>
        <radialGradient id="base"><stop stopColor="#b8cc8b" stopOpacity=".34"/><stop offset="1" stopColor="#adbf86" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="336" cy="279" rx="310" ry="275" fill="url(#halo)" />
      <path d="M0 0h650v570H0z" fill="url(#dots)" mask="url(#fade)" />
      <ellipse cx="333" cy="432" rx="233" ry="51" fill="url(#base)" opacity=".49" />
      <g stroke="#b4c197" strokeOpacity=".18" transform="rotate(-16 332 294)">
        <ellipse cx="332" cy="294" rx="281" ry="186"/><ellipse cx="332" cy="294" rx="242" ry="153"/><ellipse cx="332" cy="294" rx="204" ry="119"/><ellipse cx="332" cy="294" rx="155" ry="86"/>
      </g>
      <g stroke="url(#orbitLine)" strokeOpacity=".8"><path d="M75 392C138 470 368 460 511 354 597 290 633 203 586 148"/><path d="M102 266C155 163 323 90 474 106"/><path d="M206 447C312 487 514 439 573 377"/></g>
      <g stroke="#9aa987" strokeOpacity=".3" strokeDasharray="3 6"><path d="M40 285h576M332 52v465"/><path d="M108 133l449 321M515 94L136 469"/></g>
      <g fill="#d4deae"><circle cx="113" cy="237" r="3"/><circle cx="496" cy="111" r="3"/><circle cx="573" cy="377" r="3"/><circle cx="231" cy="452" r="2.5"/><circle cx="559" cy="211" r="2"/></g>
      <g stroke="#bdcba0" strokeOpacity=".64"><path d="M85 122v14m-7-7h14m491 280v14m-7-7h14M155 478v12m-6-6h12M573 90v12m-6-6h12"/><circle cx="113" cy="237" r="7"/><circle cx="573" cy="377" r="7"/></g>
    </svg>
    <span className="absolute left-[10%] top-[30%] font-mono text-[12px] tracking-wide text-[#a6b297]">+</span>
    <div className="absolute left-[23%] top-[27%] w-[58%] -rotate-[9deg] rounded-[14px] border border-[#bacc9b]/40 bg-[linear-gradient(146deg,#59644edb,#292f27f5_50%,#272d23ed)] p-[3.1%] shadow-[0_26px_55px_#0008,inset_0_1px_1px_#e4f3bb26] backdrop-blur-xl">
      <div className="mb-[7%] flex items-center gap-2">
        <div className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#bccaa2]/30 bg-[#c0cf9d]/10 text-moss sm:size-10"><FolderOpen className="size-4 sm:size-5" strokeWidth={1.6} /></div>
        <span className="min-w-0 text-sm leading-tight font-extrabold sm:text-lg">Incident workspace</span>
      </div>
      <div className="space-y-2">{files.map(({ Icon, name }) => <div key={name} className="flex items-center gap-2 rounded-md border border-white/10 bg-[#161b16]/55 px-[4%] py-[4%]">
          <Icon size={15} className="shrink-0 text-[#d2dcb9]" strokeWidth={1.55} />
          <span className="min-w-0 grow truncate text-sm font-bold">{name}</span>
          <Check className="shrink-0 text-moss" size={14} />
      </div>)}</div>
    </div>
    {[
      { Icon: MessageSquare, label: 'Conversation', position: 'right-[1%] top-[16%] rotate-[10deg]' },
      { Icon: ReceiptText, label: 'Payment receipt', position: 'bottom-[22%] left-[1%] -rotate-[12deg]' },
      { Icon: Link2, label: 'Suspicious link', position: 'bottom-[17%] right-[1%] rotate-[8deg]' },
    ].map(({ Icon, label, position }) => <div key={label} className={`absolute ${position} flex items-center gap-2 rounded-lg border border-[#a6b694]/40 bg-[linear-gradient(140deg,#4c5845ed,#252c24f5)] p-2 shadow-[0_14px_30px_#0007,inset_0_1px_0_#c1d1b738] backdrop-blur-md sm:gap-2.5 sm:p-3`}>
      <span className="grid size-7 shrink-0 place-items-center rounded-md border border-[#c0cd9c]/30 bg-[#c2d1a2]/10 text-moss sm:size-9"><Icon size={16} strokeWidth={1.6} /></span>
      <b className="hidden text-sm sm:block">{label}</b>
    </div>)}
  </div>
}

function Hero() {
  return <section aria-label="Introducing Scamtrace" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[radial-gradient(ellipse_at_76%_53%,#303a2a_0%,#1e261d_32%,#151a16_68%)] pt-[112px] text-[#f3f3e9]">
      <div className={`${wrap} grid grow content-center items-center pb-6 min-[900px]:grid-cols-[1fr_1.05fr] min-[900px]:pb-10`}>
        <div className="relative z-10 min-w-0 pt-7 min-[900px]:pt-0">
          <h1 className="text-[clamp(2.85rem,8vw,4.65rem)] leading-[1.01] font-extrabold tracking-[-.064em] min-[900px]:text-[clamp(3.3rem,5.65vw,5.95rem)]">Every digital<br />incident leaves<br /><span className="text-moss">evidence.</span></h1>
          <p className="mt-5 max-w-[410px] text-base leading-relaxed text-[#c9cdc0] sm:text-lg">One secure place to document, organise and preserve everything that happened.</p>
          <div className="mt-7 flex flex-wrap gap-3 sm:mt-8">
            <Link className={solid} to="/auth/register">Create Your Case</Link>
            <Link className={outline} to="/#how">Explore How It Works</Link>
          </div>
        </div>
        <Orbit />
      </div>
  </section>
}
const problems = [
  { Icon: MessageSquare, title: 'Messages disappear', text: 'Chats can be deleted, accounts renamed, and screenshots buried in your camera roll.' },
  { Icon: ReceiptText, title: 'Payment records get lost', text: 'Transaction references, wallet receipts, and bank messages often sit in different places.' },
  { Icon: Clock3, title: 'Details become hard to organise', text: 'Dates and conversations blur together when you try to reconstruct what happened.' },
]
const features = [
  { Icon: FolderOpen, title: 'Incident Case Management', text: 'Give each incident a dedicated workspace with its own files, status, and notes.' },
  { Icon: LockKeyhole, title: 'Evidence Vault', text: 'Keep the originals together with categories, descriptions, and file metadata.' },
  { Icon: Fingerprint, title: 'SHA-256 File Integrity', text: 'Calculate a unique digest for the bytes in each original file and compare it again later.' },
  { Icon: Clock3, title: 'Chronological Timeline', text: 'Record what happened in order, even if the exact time is unknown.' },
  { Icon: ScanSearch, title: 'Threat Analysis', text: 'Understand suspicious wording and link patterns with explainable, local checks.' },
  { Icon: FileText, title: 'PDF Report Generation', text: 'Turn the case record into a clear PDF and downloadable evidence manifest.' },
]
const steps = [
  ['Create an incident case', 'Start with what you know: a title, category, and a short description.'],
  ['Upload supporting evidence', 'Keep the screenshots, receipts, and messages you already have.'],
  ['Organise events into a timeline', 'Write down what happened and when, even if the time is approximate.'],
  ['Analyse suspicious messages and URLs', 'Review the reasons behind each finding without opening the link.'],
  ['Export an organised incident report', 'Download a PDF and evidence manifest for your own records or official reporting.'],
]
export function Home() {
  return <main>
    <Hero />
    <section id="problem" className={`${wrap} bg-paper py-16 sm:py-22`}>
      <SectionLabel label="The problem" />
      <h2 className="mt-4 max-w-[780px] text-[clamp(2.15rem,4.5vw,4.25rem)] leading-[1.05] font-extrabold tracking-[-.055em]">When a digital scam happens, <span className="text-[#59664c]">evidence gets scattered.</span></h2>
      <div className="mt-10 grid gap-4 md:grid-cols-3">{problems.map(({ Icon, title, text }) => <article key={title} className="rounded-2xl border border-[#dcded2] bg-[#faf9f4] p-6">
        <Icon className="text-[#57664a]" strokeWidth={1.5} /><h3 className="mt-8 text-xl font-extrabold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
      </article>)}</div>
    </section>
    <section id="how" className="border-y border-[#d8ddce] bg-[#e5e8db]"><div className={`${wrap} grid gap-10 py-16 sm:py-22 lg:grid-cols-[.8fr_1.2fr]`}>
      <div><SectionLabel label="How it works" /><h2 className="mt-4 max-w-lg text-4xl leading-[1.06] font-extrabold tracking-[-.055em] sm:text-6xl">A clear path from incident to report.</h2><p className="mt-5 max-w-sm leading-relaxed text-muted">Start with what you have. Add details as you remember them. You don't need to be a cybersecurity expert.</p><Link to="/auth/register" className={`${solid} mt-6`}>Get Started <ArrowUpRight size={16} /></Link></div>
      <ol className="rounded-2xl border border-[#d5d9cc] bg-white/50 px-5 sm:px-7">{steps.map(([title, text]) => <li key={title} className="flex items-start gap-4 border-b border-[#d5d9cc] py-5 last:border-0"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#d5dec4] text-[#3d4a34]"><span className="size-1.5 rounded-full bg-current" /></span><div><h3 className="font-extrabold">{title}</h3><p className="mt-1 text-sm text-muted">{text}</p></div></li>)}</ol>
    </div></section>
    <section id="features" className={`${wrap} py-16 sm:py-22`}><SectionLabel label="Features" /><h2 className="mt-4 text-4xl font-extrabold tracking-[-.055em] sm:text-6xl">Everything stays together.</h2>
      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(({ Icon, title, text }) => <article key={title} className="rounded-2xl border border-[#dcded2] bg-[#faf9f4] p-6"><Icon className="text-[#57664a]" strokeWidth={1.5} /><h3 className="mt-5 text-xl font-extrabold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{text}</p></article>)}</div>
    </section>
    <section className="bg-[#252d23] text-[#f2f2e9]"><div className={`${wrap} grid gap-8 py-14 sm:grid-cols-[.85fr_1.15fr] sm:py-18`}><div><ShieldCheck className="mb-4 text-moss" size={32} strokeWidth={1.5} /><h2 className="text-4xl font-extrabold tracking-[-.05em]">Preserve, don’t alter.</h2></div><div className="space-y-4 leading-relaxed text-[#d7ddcf]"><p>SCAMTRACE keeps original files unchanged within the workspace and records an SHA-256 digest for each. The activity log tracks important actions but is not tamper-proof.</p><p>{limitation} This frontend demo keeps data in the current tab and does not enforce account-based access. Use sample information only.</p><Link to="/privacy" className="inline-flex min-h-11 items-center gap-2 font-bold text-moss">Read the privacy information <ArrowRight size={16} /></Link></div></div></section>
    <section className={`${wrap} py-16 text-center sm:py-22`}><h2 className="mx-auto max-w-3xl text-4xl leading-[1.07] font-extrabold tracking-[-.055em] sm:text-6xl">Don't let important evidence get lost.</h2><Link to="/auth/register" className={`${solid} mt-7`}>Create Your First Case <ArrowUpRight size={16} /></Link></section>
    <footer className="bg-[#171d17] text-[#d9ded1]"><div className={`${wrap} flex flex-wrap items-center justify-between gap-5 py-7`}><Brand light /><nav aria-label="Footer" className="flex flex-wrap gap-x-5 text-sm">{[['How It Works','/#how'],['Features','/#features'],['Privacy','/privacy'],['Terms','/terms'],['Nepal reporting resources','/safety']].map(([name, route]) => <Link key={name} to={route} className="inline-flex min-h-11 items-center hover:text-white">{name}</Link>)}</nav></div></footer>
  </main>
}
function SectionLabel({ label }: { label: string }) {
  return <div className={`${eyebrow} flex items-center gap-2.5 text-[#46533d]`}><span aria-hidden="true" className="h-px w-6 bg-[#657859]" />{label}</div>
}

export function Auth() {
  const { mode } = useParams()
  const navigate = useNavigate()
  const { setProfile } = useStore()
  const [visible, setVisible] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const register = mode === 'register', forgot = mode === 'forgot', reset = mode === 'reset'
  useEffect(() => { setVisible(false); setError(''); setBusy(false) }, [mode])
  const title = register ? 'Create your account' : forgot ? 'Forgot your password?' : reset ? 'Reset your password' : 'Welcome back'
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget), name = String(data.get('name') ?? '').trim(), email = String(data.get('email') ?? '').trim(), pw = data.get('password')
    if (forgot || reset) { setError('Password recovery is not connected in this frontend demo. You can still open the demo workspace.'); return }
    if (register && !name) { setError('Enter a name to display in the workspace.'); return }
    if (register && pw !== data.get('confirm')) { setError('The passwords do not match.'); return }
    setBusy(true)
    requestAnimationFrame(() => { setProfile({ name: name || email.split('@')[0], email }); navigate('/app', { state: { welcome: true } }) })
  }
  return <main className="min-h-screen bg-[#20291f] pt-28 text-[#f2f3e9]">
    <div className={`${wrap} grid items-center gap-10 pb-14 pt-10 lg:min-h-[calc(100vh-112px)] lg:grid-cols-2 lg:gap-20`}>
      <div><Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-moss"><ArrowLeft size={16} /> Back to home</Link><h1 className="mt-4 max-w-xl text-4xl leading-[1.05] font-extrabold tracking-[-.055em] sm:text-6xl">A place for every piece of evidence.</h1><p className="mt-5 max-w-md leading-relaxed text-[#d4dccd]">Document what happened, preserve supporting files, and prepare the information you need to report a digital incident.</p></div>
      <div className="w-full max-w-lg rounded-3xl border border-white/65 bg-[#f5f5ee] p-6 text-ink shadow-2xl sm:p-9">
        <h2 className="text-3xl font-extrabold tracking-[-.045em]">{title}</h2><p className="mt-2 text-sm leading-relaxed text-muted">Demo only. No account is created and passwords aren’t stored or sent. Use sample details, not real credentials.</p>
        <form onSubmit={submit} key={mode} className="mt-6 grid gap-4">
          {register && <label className="grid gap-1.5 text-sm font-bold">Full Name<input required name="name" autoComplete="name" className={publicInput} /></label>}
          {!reset && <label className="grid gap-1.5 text-sm font-bold">Email Address<input required name="email" type="email" autoComplete="email" className={publicInput} /></label>}
          {!forgot && <label className="grid gap-1.5 text-sm font-bold">{reset ? 'New Password' : 'Password'}<span className="relative"><input required name="password" minLength={8} type={visible ? 'text' : 'password'} autoComplete={register || reset ? 'new-password' : 'current-password'} className={`${publicInput} pr-12`} /><button className="absolute inset-y-0 right-0 grid w-11 place-items-center" type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></span>{(register || reset) && <span className="font-medium text-muted">At least eight characters.</span>}</label>}
          {(register || reset) && <label className="grid gap-1.5 text-sm font-bold">Confirm Password<input required minLength={8} name="confirm" type={visible ? 'text' : 'password'} autoComplete="new-password" className={publicInput} /></label>}
          {error && <p className="text-sm font-bold text-[#942e28]" role="alert">{error}</p>}
          <button disabled={busy} className={solid}>{busy ? 'Opening workspace…' : register ? 'Continue to Demo' : forgot ? 'Request Reset Link' : reset ? 'Reset Password' : 'Sign In to Demo'} <ArrowRight size={16} /></button>
        </form>
        <div className="mt-3 flex flex-wrap gap-x-4 text-sm font-bold text-[#47563c]">
          {mode === 'login' && <Link className="inline-flex min-h-11 items-center underline" to="/auth/forgot">Forgot password?</Link>}
          <Link className="inline-flex min-h-11 items-center underline" to={register || forgot || reset ? '/auth/login' : '/auth/register'}>{register || forgot || reset ? 'Back to sign in' : 'Create an account'}</Link>
          <Link className="inline-flex min-h-11 items-center underline" to="/app">Skip to demo</Link>
        </div>
      </div>
    </div>
  </main>
}
const publicInput = 'min-h-11 w-full rounded-lg border border-[#a9b09f] bg-white px-3 py-2 font-medium text-ink'
const helpTopics = [
  ['Document the incident', 'Write down what happened in your own words. Record dates, approximate times and the contact or account involved.'],
  ['Preserve supporting evidence', 'Keep original screenshots, messages and files without editing them. Save copies in a secure location you control.'],
  ['Organise payment records', 'Record the platform, date, amount and transaction reference. Contact your provider through its official channels.'],
  ['Identify suspicious links', 'Look for misspellings, unexpected requests or pressure to act. Do not open suspicious links; paste the text into Threat Analysis if using sample data.'],
  ['Use the SCAMTRACE workspace', 'Create a case, add evidence and timeline events, then export a report and manifest. The demo is cleared when the page reloads.'],
]
export function Help({ topic }: { topic?: 'privacy' | 'terms' }) {
  const { pathname } = useLocation()
  const inside = pathname.startsWith('/app')
  return <main className={inside ? '' : 'min-h-screen border-t-[108px] border-[#20291f] bg-paper'}>
    <div className={inside ? '' : `${wrap} py-12 sm:py-16`}>
      <p className={`${eyebrow} text-[#4c5d41]`}>Scamtrace resources</p><h1 className="mt-3 text-4xl font-extrabold tracking-[-.055em] sm:text-5xl">{topic === 'privacy' ? 'Privacy information' : topic === 'terms' ? 'Terms of demo use' : 'Help & Digital Safety'}</h1>
      {topic ? <div className="mt-6 max-w-3xl space-y-4 rounded-2xl border border-[#dadecf] bg-white/60 p-5 leading-relaxed text-muted">{topic === 'privacy' ? <><p>Case text and original files remain in memory in the current tab. Nothing is uploaded to SCAMTRACE and the demo does not share files with threat intelligence services. No accounts or passwords are stored.</p><p>Downloads remain on your device. The demo does not provide access controls, encrypted storage, or secure long-term retention. Use sample data only.</p></> : <><p>This is a frontend demonstration, not certified forensic software, legal advice, or an official incident reporting service. Do not enter real credentials or upload sensitive evidence.</p><p>{limitation} Local audit records are not tamper-proof.</p></>}<Link className="inline-flex min-h-11 items-center gap-2 font-bold underline" to="/safety">View reporting resources <ArrowRight size={16} /></Link></div> :
        <><div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#263024] p-5 text-[#f2f3ea] sm:p-7"><div><h2 className="text-xl font-extrabold">Nepal Police Cyber Bureau</h2><p className="mt-2 max-w-xl text-sm leading-relaxed text-[#d9e2d2]">SCAMTRACE helps organise information. It does not submit a complaint or replace official reporting procedures.</p></div><a href={police} target="_blank" rel="noreferrer" className={solid}>Visit the official website <ArrowUpRight size={16} /></a></div>
          <div className="mt-7 grid gap-3">{helpTopics.map(([name, text]) => <details className="group rounded-xl border border-[#dadecf] bg-white/60 px-4" key={name}><summary className="flex min-h-[54px] cursor-pointer list-none items-center gap-3 font-extrabold"><CircleHelp size={18} className="text-[#52634a]" />{name}<ChevronDown size={17} className="ml-auto transition group-open:rotate-180" /></summary><p className="pb-4 text-sm leading-relaxed text-muted">{text}</p></details>)}</div></>}
    </div>
  </main>
}
