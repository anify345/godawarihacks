import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, CircleHelp, Eye, EyeOff, FileText, Menu, ShieldCheck, X } from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router'
import { limitation, useStore } from './case-data'

const police = 'https://cyberbureau.nepalpolice.gov.np/'
const solid = 'inline-flex min-h-12 items-center justify-center gap-3 whitespace-nowrap rounded-lg bg-moss px-5 py-3 text-sm font-extrabold text-[#1b2317] transition-[background-color,scale] duration-150 ease-out hover:bg-[#dbe6b1] motion-safe:active:scale-[.96]'
const wrap = 'mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-[4.45%]'
const eyebrow = 'font-mono text-xs font-medium uppercase tracking-[.17em]'
const landingButton = 'inline-flex min-h-12 w-fit items-center gap-3 whitespace-nowrap rounded-lg bg-[#263522] px-5 py-3 text-sm font-extrabold text-[#f5f6ef] transition-[background-color,scale] duration-150 ease-out hover:bg-[#3b4d33] motion-safe:active:scale-[.96]'
const landingHeading = 'font-editorial text-[clamp(2.5rem,5vw,4.75rem)] leading-[.99] font-medium tracking-[-.045em] text-balance'
export function Brand({ light = false }: { light?: boolean }) {
  return <Link to="/" aria-label="Scamtrace home" className={`inline-flex min-h-11 items-center gap-2.5 ${light ? 'text-[#f2f2e8]' : 'text-ink'}`}>
    <span className={`grid size-9 place-items-center rounded-[9px] border ${light ? 'border-[#83916b]/40 bg-[#b2bf91]/[.09] text-moss' : 'border-[#a8b491]/55 bg-[#e5ead8] text-[#38482e]'}`}><ShieldCheck size={21} strokeWidth={1.65} /></span>
    <span className="text-[17px] font-extrabold tracking-[.105em]">SCAMTRACE</span>
  </Link>
}
const publicLinks = [['How it works', '/#how'], ['Features', '/#features'], ['Digital safety', '/safety']]
export function PublicLayout() {
  const location = useLocation()
  const [menu, setMenu] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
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
    <header className={`${wrap} absolute inset-x-0 top-0 z-40 pt-4 sm:pt-6`} onKeyDown={e => { if (menu && e.key === 'Escape') { setMenu(false); menuButton.current?.focus() } }}>
      <div className={`relative flex min-h-16 items-center justify-between gap-4 ${intro ? 'text-[#263322]' : 'rounded-xl border border-white/15 bg-[#252e24] px-3 text-[#f2f3eb] sm:px-5'}`}>
        <Brand light={!intro} />
        <nav aria-label="Public navigation" className="hidden items-center gap-8 md:flex">{publicLinks.map(([label, url]) => <Link key={label} aria-current={`${pathname}${hash}` === url ? 'page' : undefined} to={url} className="inline-flex min-h-11 items-center whitespace-nowrap text-sm font-bold underline-offset-4 hover:underline aria-[current=page]:underline">{label}</Link>)}</nav>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link to="/auth/login" className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap px-2 text-sm font-extrabold underline-offset-4 hover:underline">Sign in <ArrowUpRight size={15} className="hidden sm:block" /></Link>
          <button ref={menuButton} type="button" className="grid size-11 place-items-center rounded-md hover:bg-current/5 md:hidden" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
        {menu && <nav aria-label="Mobile navigation" className={`absolute inset-x-0 top-full grid rounded-xl p-2 shadow-[0_2px_8px_#18241420] md:hidden ${intro ? 'bg-[#e6eadf]' : 'bg-[#2d3829]'}`}>
          {publicLinks.map(([label, url]) => <Link className="flex min-h-11 items-center rounded-md px-3 text-sm font-bold underline-offset-4 hover:underline" key={label} to={url} onClick={() => setMenu(false)}>{label}</Link>)}
        </nav>}
      </div>
    </header>
    <Outlet />
  </>
}

function Hero() {
  const [imageFailed, setImageFailed] = useState(false)
  return <section className={`${wrap} grid min-h-[84svh] items-center gap-10 pt-28 pb-12 sm:pt-32 sm:pb-16 min-[900px]:grid-cols-[1fr_1.06fr] min-[900px]:gap-12 xl:gap-20`}>
    <div className="min-w-0">
      <h1 className="font-editorial text-[clamp(3.5rem,7.65vw,7.25rem)] leading-[.87] font-medium tracking-[-.055em]">Document a<br className="hidden min-[360px]:block" /> digital <span className="relative isolate inline-block after:absolute after:inset-x-[-.065em] after:bottom-[.1em] after:-z-10 after:h-[.29em] after:bg-[#ccd9bb]">scam.</span></h1>
      <p className="mt-6 max-w-[27rem] text-pretty text-lg leading-relaxed font-medium text-[#465440] sm:mt-8 sm:text-xl">Keep screenshots, payment receipts, and messages together. Record what happened and export one report for your records.</p>
      <Link className={`${landingButton} mt-6 sm:mt-8`} to="/auth/register">Start a demo case <ArrowRight size={17} strokeWidth={2} /></Link>
      <p className="mt-4 text-sm font-semibold text-[#4d5c46]">Use sample data. Refreshing clears the demo.</p>
    </div>
    <figure className="min-w-0">
      <div className="relative aspect-[1.13] overflow-hidden rounded-xl bg-[#dce4d5] outline outline-1 -outline-offset-1 outline-black/10 min-[900px]:aspect-[1.02]">
        {imageFailed ? <div className="grid h-full place-content-center justify-items-center gap-3 px-6 text-center text-sm font-semibold text-[#3d5136]"><FileText size={30} strokeWidth={1.5} /> Save a copy of every receipt and conversation.</div> : <img src="/scamtrace-evidence.webp" alt="Hands sorting payment receipts beside a phone with a conversation open" width={1024} height={1280} fetchPriority="high" onError={() => setImageFailed(true)} className="absolute inset-0 h-full w-full object-cover object-[center_54%]" />}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed font-semibold text-[#4d5c46]">Keep the originals, even after you make copies.</figcaption>
    </figure>
  </section>
}
const problems = [
  { title: 'Messages and account details', text: 'Save the full conversation, including the sender’s number or username and any visible dates.' },
  { title: 'Payment records', text: 'Keep receipts, wallet notifications, and bank messages. Write down the transaction reference.' },
  { title: 'Dates and times', text: 'Note when each event happened. If you only remember an approximate time, say so.' },
]
const features = [
  { title: 'Case workspace', text: 'Keep your notes, evidence, and case status together for one incident.' },
  { title: 'Original files', text: 'Inspect file details and download the original bytes, not a converted copy.' },
  { title: 'File integrity', text: 'Compare a SHA-256 digest later to check whether a file’s bytes still match.' },
  { title: 'Incident timeline', text: 'Keep the time something happened separate from the time you wrote it down.' },
  { title: 'Message and link checks', text: 'See why a phrase or URL was flagged. A flag is not proof of a scam.' },
  { title: 'PDF and evidence list', text: 'Export the incident record and a separate list of files and their metadata.' },
]
const steps = [
  ['Create an incident case', 'Start with what you know: a title, category, and a short description.'],
  ['Upload supporting evidence', 'Keep the screenshots, receipts, and messages you already have.'],
  ['Organise events into a timeline', 'Write down what happened and when, even if the time is approximate.'],
  ['Analyse suspicious messages and URLs', 'Review the reasons behind each finding without opening the link.'],
  ['Export an organised incident report', 'Download a PDF and evidence manifest for your own records or official reporting.'],
]
export function Home() {
  return <main className="bg-[#f3f3e9] text-[#202d1d]">
    <Hero />
    <aside aria-label="Urgent help" className="bg-[#e3e9db]"><div className={`${wrap} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4`}><p className="max-w-3xl text-sm leading-relaxed font-semibold sm:text-base"><strong className="font-extrabold">If you just sent money, act now.</strong> Contact your bank or wallet provider through its official number.</p><Link to="/safety" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold underline underline-offset-4">Reporting guidance <ArrowUpRight size={15} /></Link></div></aside>
    <section id="problem" className={`${wrap} py-16 sm:py-24`}>
      <h2 className={landingHeading}>What to save first</h2>
      <div className="mt-8 grid gap-x-12 gap-y-8 sm:mt-10 md:grid-cols-3">{problems.map(({ title, text }) => <article key={title} className="max-w-sm">
        <h3 className="text-lg font-extrabold">{title}</h3><p className="mt-2 text-base leading-relaxed text-[#465440]">{text}</p>
      </article>)}</div>
    </section>
    <section id="how" className="bg-[#e9ede2]"><div className={`${wrap} grid gap-8 py-16 sm:gap-12 sm:py-24 lg:grid-cols-[.94fr_1.06fr]`}>
      <div><h2 className={landingHeading}>From incident to report</h2><p className="mt-4 max-w-md text-base leading-relaxed text-[#465440]">Start with what you know. Add details as you remember them; you don’t need to fill every field today.</p></div>
      <ol className="grid gap-6">{steps.map(([title, text], i) => <li key={title} className="flex items-start gap-4"><span aria-hidden="true" className="min-w-8 font-mono text-sm leading-7 font-medium slashed-zero text-[#4d5e45]">{String(i + 1).padStart(2, '0')}</span><div><h3 className="text-lg font-extrabold">{title}</h3><p className="mt-1 text-base leading-relaxed text-[#465440]">{text}</p></div></li>)}</ol>
    </div></section>
    <section id="features" className={`${wrap} py-16 sm:py-24`}><h2 className={landingHeading}>What you can do in a case</h2>
      <div className="mt-8 grid gap-x-12 gap-y-8 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">{features.map(({ title, text }) => <article key={title} className="max-w-sm"><h3 className="text-lg font-extrabold">{title}</h3><p className="mt-2 text-base leading-relaxed text-[#465440]">{text}</p></article>)}</div>
    </section>
    <section className="bg-[#273524] text-[#f4f5ed]"><div className={`${wrap} grid gap-6 py-16 sm:grid-cols-[.9fr_1.1fr] sm:gap-12 sm:py-20`}><h2 className={landingHeading}>Keep the originals</h2><div className="max-w-xl space-y-4 leading-relaxed text-[#dce4d6]"><p>{limitation}</p><p>This demo stores evidence only in the current tab and does not submit a complaint. Use sample files, and keep real originals somewhere you control.</p><Link to="/privacy" className="inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4">Read the privacy information <ArrowRight size={16} /></Link></div></div></section>
    <footer className="bg-[#202d1d] text-[#e9eee4]"><div className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-6`}><Brand light /><nav aria-label="Footer" className="flex flex-wrap gap-x-5 text-sm">{[['How it works','/#how'],['Privacy','/privacy'],['Terms','/terms'],['Nepal reporting resources','/safety']].map(([name, route]) => <Link key={name} to={route} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{name}</Link>)}</nav></div></footer>
  </main>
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
