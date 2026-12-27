import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Eye,
  EyeOff,
  FileText,
  Fingerprint,
  FolderOpen,
  Image,
  Link2,
  LockKeyhole,
  Menu,
  MessageSquare,
  ReceiptText,
  ScanSearch,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { limitation } from './case-data';
import { ThemeToggle, useTheme } from './theme';
import { LanguageToggle, useLanguage } from './language';
import { useAuth } from './context/AuthContext';
import LandingRebuild, { canPlayRebuild } from './LandingRebuild';

const police = 'https://cyberbureau.nepalpolice.gov.np/';
const solidBase =
  'min-h-12 items-center justify-center gap-3 rounded-lg bg-public-action px-5 py-3 text-sm font-extrabold text-public-action-ink transition hover:bg-public-action-hover active:scale-[.98]';
const solid = `inline-flex ${solidBase}`;
const outline =
  'inline-flex min-h-12 items-center justify-center gap-3 rounded-lg border border-hero-ink/25 bg-hero-ink/[.035] px-5 py-3 text-sm font-bold text-hero-ink transition hover:bg-hero-ink/10 active:scale-[.98]';
const wrap = 'mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-[4.45%]';
const eyebrow = 'font-mono text-xs font-medium uppercase tracking-[.17em]';

export function Brand({ light = false, full = false }) {
  const { t } = useLanguage();
  return (
    <Link to="/" aria-label={t('Lekha home')} className={`inline-flex min-h-11 items-center gap-2.5 ${light ? 'text-[#f2f2e8]' : 'text-ink'}`}>
      <img
        src="/lekha-icon.svg"
        alt=""
        width={full ? 42 : 34}
        height={full ? 42 : 34}
        className="shrink-0 rounded-lg"
      />
      <span className="text-[17px] font-extrabold tracking-[.105em]">LEKHA</span>
    </Link>
  );
}

const publicLinks = [
  ['Home', '/'],
  ['How It Works', '/#how'],
  ['Features', '/#features'],
  ['Cybercrimes', '/cybercrimes'],
  ['Digital Safety', '/safety'],
];

const glassHover =
  'rounded-full border border-transparent px-3 transition-[background-color,border-color,box-shadow,color] duration-200 hover:border-white/25 hover:bg-white/[.15] hover:shadow-[inset_0_1px_0_#ffffff40] focus-visible:bg-white/10';

const lensMap = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="32"><defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#80bb80"/><stop offset=".19" stop-color="#808080"/><stop offset=".81" stop-color="#808080"/><stop offset="1" stop-color="#804680"/></linearGradient></defs><rect width="192" height="32" fill="url(#v)"/></svg>'
)}`;

function NavbarGlass({ light }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <div
        className={`absolute inset-0 rounded-[inherit] supports-[backdrop-filter:blur(1px)]:backdrop-blur-[9px] supports-[backdrop-filter:blur(1px)]:backdrop-saturate-150 ${
          light
            ? 'bg-[#f2f6eb] supports-[backdrop-filter:blur(1px)]:bg-[#f3f8ed]/68'
            : 'bg-[#283528] supports-[backdrop-filter:blur(1px)]:bg-[#202c1f]/74'
        }`}
      />
      <svg
        viewBox="0 0 600 100"
        preserveAspectRatio="none"
        className={`absolute -left-[8%] top-0 h-full w-[68%] opacity-55 transition-opacity duration-300 group-hover/nav-glass:opacity-100 group-focus-within/nav-glass:opacity-100 motion-safe:animate-[nav-liquid-flow_5s_cubic-bezier(.45,0,.55,1)_infinite_alternate] motion-safe:[animation-play-state:paused] motion-safe:group-hover/nav-glass:[animation-play-state:running] motion-safe:group-focus-within/nav-glass:[animation-play-state:running] ${
          light ? 'text-[#8aa478]' : 'text-[#d8ebbf]'
        }`}
      >
        <defs>
          <linearGradient id="scamtrace-flow-wash">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset=".3" stopColor="currentColor" stopOpacity=".06" />
            <stop offset=".62" stopColor="currentColor" stopOpacity=".27" />
            <stop offset=".84" stopColor="currentColor" stopOpacity=".12" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="scamtrace-flow-edge">
            <stop stopColor="#fff" stopOpacity="0" />
            <stop offset=".36" stopColor="#fff" stopOpacity=".15" />
            <stop offset=".64" stopColor="#fff" stopOpacity=".52" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 59C82 42 130 78 221 59S325 18 411 29 516 58 600 31L600 51C516 78 474 57 411 45S308 61 221 77 82 57 0 73Z"
          fill="url(#scamtrace-flow-wash)"
        />
        <path
          d="M0 59C82 42 130 78 221 59S325 18 411 29 516 58 600 31"
          fill="none"
          stroke="url(#scamtrace-flow-edge)"
          strokeWidth="1.4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div
        className={`absolute inset-0 rounded-[inherit] border ${
          light
            ? 'border-[#899a7c]/55 bg-[linear-gradient(165deg,#fff9_0%,#ffffff17_33%,transparent_63%,#ffffff63_100%)] shadow-[inset_0_1px_1px_#fff,inset_0_-2px_3px_#62795425]'
            : 'border-[#c9d8bd]/32 bg-[linear-gradient(165deg,#f4ffe535_0%,#e9f9df09_38%,transparent_69%,#c8dab325_100%)] shadow-[inset_0_1px_1px_#f3ffe358,inset_0_-2px_4px_#0c150d70]'
        }`}
      />
      <div className="absolute inset-x-[6%] top-0 h-px bg-[linear-gradient(90deg,transparent,#fff9_32%,#fff4_66%,transparent)]" />
      <div
        className={`absolute inset-0 hidden rounded-[inherit] opacity-0 transition-opacity duration-200 ease-out motion-safe:group-hover/nav-glass:opacity-100 lg:block ${
          light
            ? 'bg-[radial-gradient(ellipse_145px_52px_at_var(--nav-light-x,50%)_0%,#fff9,transparent)]'
            : 'bg-[radial-gradient(ellipse_145px_52px_at_var(--nav-light-x,50%)_0%,#f2ffe64a,transparent)]'
        }`}
      />
    </div>
  );
}

function reflectNavbar(event) {
  if (event.pointerType !== 'mouse') return;
  const nav = event.currentTarget;
  nav.style.setProperty('--nav-light-x', `${event.clientX - nav.getBoundingClientRect().left}px`);
}

export function PublicLayout() {
  const { t } = useLanguage();
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  const { mode } = useTheme();
  const { pathname, hash } = location;
  const intro = pathname === '/';
  const [rebuild, setRebuild] = useState(canPlayRebuild);
  const rebuilding = intro && !hash && rebuild;
  const publicPage = useRef(null);

  function finishRebuild(restoreFocus) {
    setRebuild(false);
    if (restoreFocus) {
      requestAnimationFrame(() => publicPage.current?.querySelector('header a')?.focus({ preventScroll: true }));
    }
  }

  const lightNav = mode === 'light';
  const hover = lightNav
    ? 'rounded-full border border-transparent px-3 transition-[background-color,border-color,box-shadow] duration-200 hover:border-white/70 hover:bg-white/45 hover:shadow-[inset_0_1px_1px_#fff9] focus-visible:bg-white/45'
    : glassHover;

  useEffect(() => {
    setMenu(false);
    const frame = requestAnimationFrame(() => {
      if (hash) {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          if (window.__lekhaLenis) window.__lekhaLenis.scrollTo(target, { offset: -96 });
          else target.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        if (window.__lekhaLenis) window.__lekhaLenis.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return (
    <>
      <div ref={publicPage} inert={rebuilding ? '' : undefined}>
        <svg width="0" height="0" aria-hidden="true" className="pointer-events-none absolute">
          <defs>
            <filter id="scamtrace-nav-lens" x="0%" y="-12%" width="100%" height="124%" colorInterpolationFilters="sRGB">
              <feImage href={lensMap} x="0%" y="0%" width="100%" height="100%" preserveAspectRatio="none" result="curvature" />
              <feDisplacementMap in="SourceGraphic" in2="curvature" scale="18" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>

        <header className={`${wrap} pointer-events-none fixed inset-x-0 top-0 z-40 pt-4 max-sm:px-3 sm:pt-6`}>
          <div
            onPointerMove={reflectNavbar}
            className={`group/nav-glass pointer-events-auto relative flex min-h-[70px] items-center justify-between rounded-[28px] px-3 sm:px-5 ${
              lightNav
                ? 'text-ink shadow-[0_8px_24px_-12px_#263c3170,0_2px_6px_#263c311f]'
                : 'text-[#f0f0e9] shadow-[0_10px_28px_-12px_#000b,0_2px_6px_#0004]'
            }`}
          >
            <NavbarGlass light={lightNav} />
            <div className="relative z-10">
              <Brand light={!lightNav} />
            </div>
            <nav aria-label={t('Public navigation')} className="relative z-10 hidden items-center gap-1.5 xl:flex">
              {publicLinks.map(([label, url]) => {
                const current = `${pathname}${hash}` === url;
                return (
                  <Link
                    key={label}
                    aria-current={current ? 'page' : undefined}
                    to={url}
                    className={`inline-flex min-h-11 items-center whitespace-nowrap text-sm font-bold ${hover} ${
                      lightNav
                        ? current
                          ? 'bg-[#dbe7d2]/65 text-detail'
                          : 'text-ink'
                        : `hover:text-white ${current ? 'bg-white/10 text-[#dce8c7]' : 'text-[#e1e8dd]'}`
                    }`}
                  >
                    {t(label)}
                  </Link>
                );
              })}
            </nav>
            <div className="relative z-10 flex items-center gap-1 sm:gap-3">
              <LanguageToggle className="hidden min-[440px]:inline-flex" />
              <ThemeToggle />
              <Link to="/auth/login" className={`hidden min-h-11 items-center whitespace-nowrap text-sm font-bold md:inline-flex ${hover}`}>
                {t('Sign In')}
              </Link>
              <Link
                to="/auth/register"
                className={`${solidBase} hidden min-h-11 whitespace-nowrap rounded-full py-2 shadow-[inset_0_1px_0_#ffffff26] md:inline-flex`}
              >
                {t('Get Started')} {!intro && <ArrowUpRight size={15} />}
              </Link>
              <button
                type="button"
                className={`grid size-11 shrink-0 place-items-center xl:hidden ${intro ? hover : 'rounded-lg'}`}
                aria-label={t(menu ? 'Close menu' : 'Open menu')}
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
            {menu && (
              <nav
                aria-label={t('Mobile navigation')}
                className={`absolute inset-x-0 top-[calc(100%+8px)] z-20 grid max-h-[calc(100svh-7rem)] overflow-y-auto overscroll-contain rounded-[24px] border p-3 shadow-xl backdrop-blur-xl xl:hidden ${
                  lightNav ? 'border-line bg-panel/92' : 'border-white/20 bg-[#242b23]/94'
                }`}
              >
                {[...publicLinks, ['Sign In', '/auth/login'], ['Get Started', '/auth/register']].map(([label, url]) => (
                  <Link
                    className={`flex min-h-11 items-center text-sm font-bold ${intro ? hover : 'rounded-md px-3 hover:bg-white/10'}`}
                    key={label}
                    to={url}
                    onClick={() => setMenu(false)}
                  >
                    {t(label)}
                  </Link>
                ))}
                <LanguageToggle className="mt-2 min-[440px]:hidden" />
              </nav>
            )}
          </div>
        </header>

        <div key={pathname} className="lekha-route-enter">
          <Outlet />
        </div>
      </div>

      {rebuilding && <LandingRebuild onFinish={finishRebuild} />}
    </>
  );
}

const scenes = [
  { label: 'Introduction', tag: 'Digital incident documentation', title: ['Every digital', 'incident leaves', 'evidence.'], desc: 'One secure place to document, organise and preserve everything that happened.' },
  { label: 'The incident', tag: 'Capture what happened', title: ['It starts with', 'a few scattered', 'clues.'], desc: 'A message, a payment receipt, a suspicious link. Give each piece of evidence a place.' },
  { label: 'Collection', tag: 'Build an evidence collection', title: ['Bring the pieces', 'into one place.'], desc: 'Keep original files together with clear names, categories and recorded timestamps.' },
  { label: 'Integrity', tag: 'Preserve the original', title: ['Check that the', 'bytes still match.'], desc: 'A SHA-256 digest checks file consistency against a prior digest, not authenticity.' },
  { label: 'Timeline', tag: 'Put events in order', title: ['See the sequence.', 'Tell the story.'], desc: 'Separate when an event happened from when you wrote it down.' },
  { label: 'Your case', tag: 'Ready to report', title: ['From confusion to', 'organised evidence.'], desc: 'Turn your files, timeline and findings into a clear report you can take to the proper authorities.' },
];

const files = [
  { Icon: Image, name: 'conversation.png', type: 'Screenshot' },
  { Icon: ReceiptText, name: 'wallet_receipt.pdf', type: 'Payment receipt' },
  { Icon: Link2, name: 'suspicious_link.txt', type: 'URL indicator' },
];

const clamp = (value) => Math.max(0, Math.min(1, value));
const ease = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
function sample(phase, values) {
  const i = Math.min(values.length - 2, Math.floor(phase));
  return values[i] + (values[i + 1] - values[i]) * ease(phase - i);
}
function sceneWeight(phase, scene) {
  return 1 - ease((Math.abs(phase - scene) - 0.19) / 0.62);
}

function Orbit({ phase }) {
  const { t } = useLanguage();
  const pull = ease((phase - 0.95) / 1.15);
  const spread = ease(phase) * (1 - pull);
  const integrity = sceneWeight(phase, 3);
  const timeline = sceneWeight(phase, 4);
  const fileWeight = 1 - integrity - timeline;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto aspect-[1.13] w-full max-w-[700px] select-none text-art-ink"
      style={{
        transform: `translate3d(${sample(phase, [0, 2, -3, -2, 2, -4])}%, ${sample(phase, [0, 4, -3, 3, -4, 1])}%, 0) scale(${sample(phase, [1, 1.04, 1.04, 1.1, 1.03, 1.08])})`,
      }}
    >
      <svg viewBox="0 0 650 570" className="absolute inset-0 h-full w-full" fill="none">
        <defs>
          <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".8" fill="#a8b698" opacity=".38" />
          </pattern>
          <radialGradient id="halo">
            <stop stopColor="#85966c" stopOpacity=".31" />
            <stop offset=".60" stopColor="#667654" stopOpacity=".14" />
            <stop offset="1" stopColor="#52634a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="dotFade">
            <stop stopColor="white" />
            <stop offset=".72" stopColor="white" stopOpacity=".55" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="fade">
            <ellipse cx="334" cy="281" rx="321" ry="268" fill="url(#dotFade)" />
          </mask>
          <linearGradient id="orbitLine">
            <stop stopColor="var(--orbit-line)" stopOpacity=".08" />
            <stop offset=".48" stopColor="var(--orbit-line)" stopOpacity=".7" />
            <stop offset="1" stopColor="var(--orbit-line)" stopOpacity=".12" />
          </linearGradient>
          <radialGradient id="base">
            <stop stopColor="#b8cc8b" stopOpacity=".34" />
            <stop offset="1" stopColor="#adbf86" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="336" cy="279" rx="310" ry="275" fill="url(#halo)" />
        <path d="M0 0h650v570H0z" fill="url(#dots)" mask="url(#fade)" />
        <ellipse cx="333" cy="432" rx="233" ry="51" fill="url(#base)" opacity=".49" />
        <g stroke="#b4c197" strokeOpacity=".18" transform="rotate(-16 332 294)">
          <ellipse cx="332" cy="294" rx="281" ry="186" />
          <ellipse cx="332" cy="294" rx="242" ry="153" />
          <ellipse cx="332" cy="294" rx="204" ry="119" />
          <ellipse cx="332" cy="294" rx="155" ry="86" />
        </g>
        <g stroke="url(#orbitLine)" strokeOpacity=".8">
          <path d="M75 392C138 470 368 460 511 354 597 290 633 203 586 148" />
          <path d="M102 266C155 163 323 90 474 106" />
          <path d="M206 447C312 487 514 439 573 377" />
        </g>
        <g stroke="#9aa987" strokeOpacity=".3" strokeDasharray="3 6">
          <path d="M40 285h576M332 52v465" />
          <path d="M108 133l449 321M515 94L136 469" />
        </g>
        <g fill="#d4deae">
          <circle cx="113" cy="237" r="3" />
          <circle cx="496" cy="111" r="3" />
          <circle cx="573" cy="377" r="3" />
          <circle cx="231" cy="452" r="2.5" />
          <circle cx="559" cy="211" r="2" />
        </g>
        <g stroke="#bdcba0" strokeOpacity=".64">
          <path d="M85 122v14m-7-7h14m491 280v14m-7-7h14M155 478v12m-6-6h12M573 90v12m-6-6h12" />
          <circle cx="113" cy="237" r="7" />
          <circle cx="573" cy="377" r="7" />
        </g>
      </svg>

      <span className="absolute left-[10%] top-[30%] font-mono text-[12px] tracking-wide text-hero-muted">+</span>
      <span className="absolute bottom-[13%] right-[13%] hidden font-mono text-xs tracking-[.13em] text-hero-muted sm:block">
        {t('CASE RECORD')}
      </span>

      <div
        className="absolute left-[23%] top-[27%] w-[58%] border border-art-line p-[3.1%] backdrop-blur-xl [background:var(--art-panel)] [box-shadow:var(--art-depth)]"
        style={{
          transform: `translate3d(0, ${sample(phase, [0, 3, -2, -3, -2, 0])}%, 0) rotate(${sample(phase, [-9, -13, -3, 0, 2, -2])}deg) scale(${sample(phase, [1, 0.94, 1.03, 1.06, 1.02, 1.08])})`,
          borderRadius: `${sample(phase, [14, 16, 21, 27, 19, 24])}px`,
        }}
      >
        <div className="mb-[7%] flex items-center gap-2">
          <div className="grid size-8 shrink-0 place-items-center rounded-lg border border-art-line bg-art-mark text-art-accent sm:size-10">
            <FolderOpen className="size-4 sm:size-5" strokeWidth={1.6} />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-xs font-medium tracking-[.08em] text-art-muted">{t('CASE FILE')}</div>
            <div className="grid text-sm font-extrabold sm:text-lg">
              {[
                ['Incident workspace', fileWeight],
                ['Integrity check', integrity],
                ['Incident timeline', timeline],
              ].map(([name, opacity]) => (
                <span key={name} className="col-start-1 row-start-1 truncate" style={{ opacity }}>
                  {t(name)}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid">
          <div
            className="col-start-1 row-start-1 grid h-full content-center gap-2 rounded-lg border border-art-line/45 bg-art-row p-3"
            style={{ opacity: integrity, transform: `scale(${0.93 + 0.07 * integrity})` }}
          >
            <Fingerprint size={22} className="text-art-accent" />
            <span className="text-sm font-bold">{t('Digest matches')}</span>
          </div>
          <div
            className="col-start-1 row-start-1 space-y-1.5"
            style={{ opacity: 1 - integrity, transform: `scale(${1 - integrity * 0.06})` }}
          >
            {files.map(({ Icon, name, type }, i) => (
              <div
                key={name}
                className="flex items-center gap-2 rounded-md border border-art-line/45 bg-art-row p-[2.6%]"
                style={{ transform: `translateX(${timeline * (i - 1) * 5}%)` }}
              >
                <Icon size={15} className="shrink-0 text-art-accent" strokeWidth={1.55} />
                <div className="grid min-w-0 grow text-xs font-bold sm:text-sm">
                  <span lang="en" className="col-start-1 row-start-1 truncate" style={{ opacity: 1 - timeline }}>
                    {name}
                  </span>
                  <span className="col-start-1 row-start-1 truncate" style={{ opacity: timeline }}>
                    {t(type)}
                  </span>
                  <div className="hidden font-mono text-xs font-normal text-art-muted sm:block">{t(type)}</div>
                </div>
                <div className="grid shrink-0 text-art-accent">
                  <Check size={14} className="col-start-1 row-start-1" style={{ opacity: 1 - timeline }} />
                  <Clock3 size={14} className="col-start-1 row-start-1" style={{ opacity: timeline }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-[5%] flex items-center gap-1.5 font-mono text-xs text-art-accent">
          <span className="size-1.5 rounded-full bg-current" />
          <span className="grid">
            <span className="col-start-1 row-start-1" style={{ opacity: 1 - timeline }}>
              {t('Originals preserved')}
            </span>
            <span className="col-start-1 row-start-1" style={{ opacity: timeline }}>
              {t('Events recorded')}
            </span>
          </span>
        </div>
      </div>

      {[
        { Icon: MessageSquare, label: 'Conversation', detail: 'Message screenshot', position: 'right-[1%] top-[16%]', x: -80, y: 100, rotate: 10 },
        { Icon: ReceiptText, label: 'Payment receipt', detail: 'PDF document', position: 'bottom-[22%] left-[1%]', x: 90, y: -45, rotate: -12 },
        { Icon: Link2, label: 'Suspicious link', detail: 'URL indicator', position: 'bottom-[17%] right-[1%]', x: -85, y: -85, rotate: 8 },
      ].map(({ Icon, label, detail, position, x, y, rotate }) => (
        <div
          key={label}
          className={`absolute ${position} flex items-center gap-2 rounded-lg border border-art-line p-2 text-xs backdrop-blur-md [background:var(--art-float)] [box-shadow:var(--art-depth)] sm:gap-2.5 sm:p-3`}
          style={{
            opacity: 1 - pull,
            transform: `translate3d(${x * (pull - spread * 0.12)}%, ${y * (pull - spread * 0.22)}%, 0) rotate(${rotate * (1 - pull) + spread * 3}deg) scale(${1 + 0.06 * spread - 0.36 * pull})`,
          }}
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-md border border-art-line bg-art-mark text-art-accent sm:size-9">
            <Icon size={16} strokeWidth={1.6} />
          </span>
          <span>
            <b className="block sm:text-sm">{t(label)}</b>
            <span className="hidden font-mono text-xs text-art-muted sm:block">{t(detail)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function Hero() {
  const { t, language } = useLanguage();
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const active = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    const compute = () => {
      frame = 0;
      if (!active.matches || !ref.current) {
        setProgress(0);
        return;
      }
      const { top, height } = ref.current.getBoundingClientRect();
      const pinned = ref.current.firstElementChild?.getBoundingClientRect().height || window.innerHeight;
      setProgress(Math.max(0, Math.min(1, -top / Math.max(1, height - pinned))));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    request();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    active.addEventListener('change', request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      active.removeEventListener('change', request);
    };
  }, []);

  const phase = clamp((progress - 0.035) / 0.925) * 5;
  const index = Math.round(phase);
  const textX = sample(phase, [0, 5, 1, 7, 0, 4]);
  const textY = sample(phase, [0, -42, 38, -38, 35, 0]);

  return (
    <section ref={ref} aria-label={t('Introducing Lekha')} className="relative bg-hero text-hero-ink min-[900px]:motion-safe:h-[365svh]">
      <div className="relative isolate flex min-h-svh flex-col overflow-hidden [background:var(--hero-background)] pt-[112px] min-[900px]:motion-safe:sticky min-[900px]:motion-safe:top-0">
        <div className={`${wrap} grid grow content-center items-center pb-4 min-[900px]:grid-cols-[1fr_1.05fr] min-[900px]:pb-6`}>
          <div className="relative z-10 min-w-0 pt-7 min-[900px]:pt-0" style={{ transform: `translate3d(${textX}%, ${textY}px, 0)` }}>
            <h1 className="sr-only">{t('Every digital incident leaves evidence.')}</h1>
            <div className="grid">
              {scenes.map((scene, i) => {
                const weight = sceneWeight(phase, i);
                const opacity = weight ** 1.65;
                const active = i === index;
                return (
                  <div
                    key={scene.label}
                    aria-hidden={!active}
                    className={`col-start-1 row-start-1 self-end ${i ? 'hidden min-[900px]:motion-safe:block' : ''} ${active ? '' : 'pointer-events-none select-none'}`}
                    style={{
                      opacity,
                      transform: `translate3d(${(1 - weight) * (i < phase ? -12 : 14)}px, ${(1 - weight) * (i < phase ? -27 : 28)}px, 0) scale(${0.975 + weight * 0.025})`,
                      transformOrigin: 'left center',
                    }}
                  >
                    <div className={`${eyebrow} mb-5 inline-flex max-w-full items-center gap-2.5 rounded-full border border-hero-detail/25 bg-hero-detail/[.07] px-3.5 py-2 text-hero-detail sm:mb-7`}>
                      <span className="size-1.5 shrink-0 rounded-full bg-current" />
                      {t(scene.tag)}
                    </div>
                    <p
                      aria-hidden={i === 0 || undefined}
                      className={`font-extrabold ${
                        language === 'ne'
                          ? 'text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.2] min-[900px]:text-[clamp(2.5rem,3.8vw,4.25rem)]'
                          : 'text-[clamp(2.85rem,8vw,4.65rem)] leading-[1.01] tracking-[-.064em] min-[900px]:text-[clamp(3.3rem,5.65vw,5.95rem)]'
                      }`}
                    >
                      {scene.title.map((line, lineIndex) => (
                        <span key={line} className={`block ${lineIndex === scene.title.length - 1 ? 'text-hero-detail' : ''}`}>
                          {t(line)}
                        </span>
                      ))}
                    </p>
                    <p className="mt-5 max-w-[410px] text-base leading-relaxed text-hero-muted sm:text-lg">{t(scene.desc)}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-7 flex flex-wrap gap-3 sm:mt-8">
              <Link className={`${solid} whitespace-nowrap`} to="/auth/register">
                {t(index === 5 ? 'Start Documenting Your Incident' : 'Create Your Case')}
              </Link>
              <Link className={`${outline} whitespace-nowrap`} to="/#how">
                {t('Explore How It Works')}
              </Link>
            </div>
          </div>
          <Orbit phase={phase} />
        </div>

        <div className={`${wrap} relative z-10 pb-5`}>
          <div className="flex items-center justify-between gap-4 border-t border-hero-detail/25 pt-3">
            <Link to="/#problem" className={`${eyebrow} inline-flex min-h-11 items-center text-hero-muted underline-offset-4 hover:underline`}>
              {t('Scroll to explore')}
            </Link>
            <div className="hidden items-center gap-3 min-[900px]:motion-safe:flex">
              <span className="font-mono text-xs text-hero-muted">{t(scenes[index].label)}</span>
              <span aria-hidden="true" className="flex items-center gap-1.5">
                {scenes.map((scene, i) => (
                  <span
                    key={scene.label}
                    className="h-1 w-3 rounded-full bg-hero-detail"
                    style={{ opacity: 0.24 + 0.76 * sceneWeight(phase, i), transform: `scaleX(${0.68 + 0.32 * sceneWeight(phase, i)})` }}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const problems = [
  { Icon: MessageSquare, title: 'Messages disappear', text: 'Chats can be deleted, accounts renamed, and screenshots buried in your camera roll.' },
  { Icon: ReceiptText, title: 'Payment records get lost', text: 'Transaction references, wallet receipts, and bank messages often sit in different places.' },
  { Icon: Clock3, title: 'Details become hard to organise', text: 'Dates and conversations blur together when you try to reconstruct what happened.' },
];

const features = [
  { Icon: FolderOpen, title: 'Incident Case Management', text: 'Give each incident a dedicated workspace with its own files, status, and notes.' },
  { Icon: LockKeyhole, title: 'Evidence Vault', text: 'Keep the originals together with categories, descriptions, and file metadata.' },
  { Icon: Fingerprint, title: 'SHA-256 File Integrity', text: 'Calculate a unique digest for the bytes in each original file and compare it again later.' },
  { Icon: Clock3, title: 'Chronological Timeline', text: 'Record what happened in order, even if the exact time is unknown.' },
  { Icon: ScanSearch, title: 'Threat Analysis', text: 'Understand suspicious wording and link patterns with explainable, local checks.' },
  { Icon: FileText, title: 'PDF Report Generation', text: 'Turn the case record into a clear PDF and downloadable evidence manifest.' },
];

const steps = [
  ['Create an incident case', 'Start with what you know: a title, category, and a short description.'],
  ['Upload supporting evidence', 'Keep the screenshots, receipts, and messages you already have.'],
  ['Organise events into a timeline', 'Write down what happened and when, even if the time is approximate.'],
  ['Analyse suspicious messages and URLs', 'Review the reasons behind each finding without opening the link.'],
  ['Export an organised incident report', 'Download a PDF and evidence manifest for your own records or official reporting.'],
];

function SectionLabel({ label }) {
  const { t } = useLanguage();
  return (
    <div className={`${eyebrow} flex items-center gap-2.5 text-detail`}>
      <span aria-hidden="true" className="h-px w-6 bg-current" />
      {t(label)}
    </div>
  );
}

export function Home() {
  const { mode } = useTheme();
  const { t } = useLanguage();

  return (
    <main>
      <Hero />
      <section id="problem" className={`${wrap} scroll-mt-28 bg-paper py-16 sm:py-22`}>
        <SectionLabel label="The problem" />
        <h2 className="mt-4 max-w-[780px] text-[clamp(2.15rem,4.5vw,4.25rem)] leading-[1.05] font-extrabold tracking-[-.055em]">
          {t('When a digital scam happens,')}{' '}
          <span className="text-detail">{t('evidence gets scattered.')}</span>
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {problems.map(({ Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-line bg-panel p-6 transition hover:-translate-y-0.5 hover:border-control-line">
              <Icon className="text-detail" strokeWidth={1.5} />
              <h3 className="mt-8 text-xl font-extrabold">{t(title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(text)}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how" className="scroll-mt-28 border-y border-line bg-soft">
        <div className={`${wrap} grid gap-10 py-16 sm:py-22 lg:grid-cols-[.8fr_1.2fr]`}>
          <div>
            <SectionLabel label="How it works" />
            <h2 className="mt-4 max-w-lg text-4xl leading-[1.06] font-extrabold tracking-[-.055em] sm:text-6xl">
              {t('A clear path from incident to report.')}
            </h2>
            <p className="mt-5 max-w-sm leading-relaxed text-muted">
              {t("Start with what you have. Add details as you remember them. You don't need to be a cybersecurity expert.")}
            </p>
            <Link to="/auth/register" className={`${solid} mt-6`}>
              {t('Get Started')} <ArrowUpRight size={16} />
            </Link>
          </div>
          <ol className="rounded-2xl border border-line bg-panel px-5 sm:px-7">
            {steps.map(([title, text]) => (
              <li key={title} className="flex items-start gap-4 border-b border-line py-5 last:border-0">
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-selected text-selected-ink">
                  <span className="size-1.5 rounded-full bg-current" />
                </span>
                <div>
                  <h3 className="font-extrabold">{t(title)}</h3>
                  <p className="mt-1 text-sm text-muted">{t(text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="features" className={`${wrap} scroll-mt-28 py-16 sm:py-22`}>
        <SectionLabel label="Features" />
        <h2 className="mt-4 text-4xl font-extrabold tracking-[-.055em] sm:text-6xl">
          {t('Everything stays together.')}
        </h2>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-line bg-panel p-6 transition hover:-translate-y-0.5 hover:border-control-line">
              <Icon className="text-detail" strokeWidth={1.5} />
              <h3 className="mt-5 text-xl font-extrabold">{t(title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(text)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={mode === 'light' ? 'bg-chrome text-chrome-ink' : 'bg-[#252d23] text-[#f2f2e9]'}>
        <div className={`${wrap} grid gap-8 py-14 sm:grid-cols-[.85fr_1.15fr] sm:py-18`}>
          <div>
            <ShieldCheck className={`mb-4 ${mode === 'light' ? 'text-detail' : 'text-moss'}`} size={32} strokeWidth={1.5} />
            <h2 className="text-4xl font-extrabold tracking-[-.05em]">{t('Preserve, don’t alter.')}</h2>
          </div>
          <div className={`space-y-4 leading-relaxed ${mode === 'light' ? 'text-chrome-muted' : 'text-[#d7ddcf]'}`}>
            <p>
              {t('Lekha keeps original files unchanged within the workspace and records an SHA-256 digest for each. The activity log tracks important actions but is not tamper-proof.')}
            </p>
            <p>
              {t(limitation)} {t('Your cases and uploaded evidence are associated with your account and stored by the application. The audit history is hash-linked but is not tamper-proof.')}
            </p>
            <Link to="/privacy" className={`inline-flex min-h-11 items-center gap-2 font-bold ${mode === 'light' ? 'text-detail' : 'text-moss'}`}>
              {t('Read the privacy information')} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-16 text-center sm:py-22`}>
        <h2 className="mx-auto max-w-3xl text-4xl leading-[1.07] font-extrabold tracking-[-.055em] sm:text-6xl">
          {t("Don't let important evidence get lost.")}
        </h2>
        <Link to="/auth/register" className={`${solid} mt-7`}>
          {t('Create Your First Case')} <ArrowUpRight size={16} />
        </Link>
      </section>

      <footer className={mode === 'light' ? 'bg-chrome text-chrome-ink' : 'bg-[#171d17] text-[#d9ded1]'}>
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-5 py-7`}>
          <Brand full light={mode === 'dark'} />
          <nav aria-label={t('Footer')} className="flex flex-wrap gap-x-5 text-sm">
            {[
              ['How It Works', '/#how'],
              ['Features', '/#features'],
              ['Cybercrimes', '/cybercrimes'],
              ['Privacy', '/privacy'],
              ['Terms', '/terms'],
              ['Nepal reporting resources', '/safety'],
            ].map(([name, route]) => (
              <Link key={name} to={route} className={`inline-flex min-h-11 items-center ${mode === 'light' ? 'hover:underline' : 'hover:text-white'}`}>
                {t(name)}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </main>
  );
}

const publicInput = 'min-h-11 w-full rounded-lg border border-control-line bg-raised px-3 py-2 font-medium text-ink';

export function Auth() {
  const { t } = useLanguage();
  const { mode } = useParams();
  const { mode: themeMode } = useTheme();
  const navigate = useNavigate();
  const { login, register: createAccount } = useAuth();
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const register = mode === 'register';
  const forgot = mode === 'forgot';
  const reset = mode === 'reset';

  useEffect(() => {
    setVisible(false);
    setError('');
    setBusy(false);
  }, [mode]);

  const title = register ? 'Create your account' : forgot ? 'Forgot your password?' : reset ? 'Reset your password' : 'Welcome back';

  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const pw = data.get('password');
    if (register && !name) {
      setError('Enter a name to display in the workspace.');
      return;
    }
    if (register && pw !== data.get('confirm')) {
      setError('The passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (register) await createAccount({ name, email, password: pw });
      else await login(email, pw);
      navigate('/app', { state: { welcome: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={`min-h-screen pt-28 ${themeMode === 'light' ? 'bg-hero text-hero-ink [background:var(--hero-background)]' : 'bg-[#20291f] text-[#f2f3e9]'}`}>
      <div className={`${wrap} grid items-center gap-10 pb-14 pt-10 lg:min-h-[calc(100vh-112px)] lg:grid-cols-2 lg:gap-20`}>
        <div>
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-hero-detail">
            <ArrowLeft size={16} /> {t('Back to home')}
          </Link>
          <h1 className="mt-4 max-w-xl text-4xl leading-[1.05] font-extrabold tracking-[-.055em] sm:text-6xl">
            {t('A place for every piece of evidence.')}
          </h1>
          <p className={`mt-5 max-w-md leading-relaxed ${themeMode === 'light' ? 'text-hero-muted' : 'text-[#d4dccd]'}`}>
            {t('Document what happened, preserve supporting files, and prepare the information you need to report a digital incident.')}
          </p>
        </div>

        <div className={`w-full max-w-lg rounded-3xl border border-line bg-panel p-6 text-ink sm:p-9 ${themeMode === 'light' ? 'shadow-[0_12px_32px_#293d2015]' : 'shadow-2xl'}`}>
          <h2 className="text-3xl font-extrabold tracking-[-.045em]">{t(title)}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {t(forgot || reset
              ? 'Password recovery is not available yet. Contact support if you cannot access your account.'
              : 'Your account and private workspace are securely stored. Passwords are hashed before they are saved.')}
          </p>
          {forgot || reset ? (
            <Link className="mt-5 inline-flex min-h-11 items-center underline" to="/auth/login">
              {t('Back to sign in')}
            </Link>
          ) : (
          <form onSubmit={submit} key={mode} className="mt-6 grid gap-4">
            {register && (
              <label className="grid gap-1.5 text-sm font-bold">
                {t('Full Name')}
                <input required name="name" minLength={2} maxLength={80} autoComplete="name" className={publicInput} />
              </label>
            )}
            {!reset && (
              <label className="grid gap-1.5 text-sm font-bold">
                {t('Email Address')}
                <input required name="email" type="email" maxLength={254} autoComplete="email" className={publicInput} />
              </label>
            )}
            {!forgot && (
              <label className="grid gap-1.5 text-sm font-bold">
                {t(reset ? 'New Password' : 'Password')}
                <span className="relative block">
                  <input
                    required
                    name="password"
                    minLength={8}
                    maxLength={128}
                    type={visible ? 'text' : 'password'}
                    autoComplete={register || reset ? 'new-password' : 'current-password'}
                    className={`${publicInput} pr-12`}
                  />
                  <button
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center"
                    type="button"
                    aria-label={t(visible ? 'Hide password' : 'Show password')}
                    aria-pressed={visible}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
                {(register || reset) && <span className="font-medium text-muted">{t('At least eight characters.')}</span>}
              </label>
            )}
            {(register || reset) && (
              <label className="grid gap-1.5 text-sm font-bold">
                {t('Confirm Password')}
                <input required minLength={8} maxLength={128} name="confirm" type={visible ? 'text' : 'password'} autoComplete="new-password" className={publicInput} />
              </label>
            )}
            {error && (
              <p className="text-sm font-bold text-danger" role="alert">
                {t(error)}
              </p>
            )}
            <button disabled={busy} className={solid}>
              {t(busy ? 'Opening workspace…' : register ? 'Create Account' : forgot ? 'Request Reset Link' : reset ? 'Reset Password' : 'Sign In')}{' '}
              <ArrowRight size={16} />
            </button>
          </form>
          )}
          {!forgot && !reset && (
            <div className="mt-3 flex flex-wrap gap-x-4 text-sm font-bold text-detail">
              {mode === 'login' && (
                <Link className="inline-flex min-h-11 items-center underline" to="/auth/forgot">
                  {t('Forgot password?')}
                </Link>
              )}
              <Link className="inline-flex min-h-11 items-center underline" to={register ? '/auth/login' : '/auth/register'}>
                {t(register ? 'Back to sign in' : 'Create an account')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

const helpTopics = [
  ['Document the incident', 'Write down what happened in your own words. Record dates, approximate times and the contact or account involved.'],
  ['Preserve supporting evidence', 'Keep original screenshots, messages and files without editing them. Save copies in a secure location you control.'],
  ['Organise payment records', 'Record the platform, date, amount and transaction reference. Contact your provider through its official channels.'],
  ['Identify suspicious links', 'Look for misspellings, unexpected requests or pressure to act. Do not open suspicious links; paste the text into Threat Analysis if using sample data.'],
  ['Use the Lekha workspace', 'Create a case, add evidence and timeline events, then export a report and manifest. Your workspace is saved to your account.'],
];

export function Help({ topic }) {
  const { t, language } = useLanguage();
  const { pathname } = useLocation();
  const { mode } = useTheme();
  const inside = pathname.startsWith('/app');

  return (
    <main lang={language} className={inside ? '' : `min-h-screen border-t-[108px] bg-paper ${mode === 'light' ? 'border-paper' : 'border-[#20291f]'}`}>
      <div className={inside ? '' : `${wrap} py-12 sm:py-16`}>
        <p className={`${eyebrow} text-detail`}>{t('Lekha resources')}</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-[-.055em] sm:text-5xl">
          {t(topic === 'privacy' ? 'Privacy information' : topic === 'terms' ? 'Terms of use' : 'Help & Digital Safety')}
        </h1>
        {topic ? (
          <div className="mt-6 max-w-3xl space-y-4 rounded-2xl border border-line bg-panel p-5 leading-relaxed text-muted">
            {topic === 'privacy' ? (
              <>
                <p>{t('Your account profile, case details, notes, timeline events, findings, audit history, and original evidence files are stored in the application database and associated with your account.')}</p>
                <p>{t('Threat analysis is performed locally and does not open submitted links or contact external threat intelligence services. Downloads are saved to your device. You can delete your workspace data in Settings.')}</p>
              </>
            ) : (
              <>
                <p>{t('This application is not certified forensic software, legal advice, or an official incident reporting service. Keep your account credentials secure and submit official complaints through the appropriate authorities.')}</p>
                <p>
                  {t(limitation)} {t('Local audit records are not tamper-proof.')}
                </p>
              </>
            )}
            <Link className="inline-flex min-h-11 items-center gap-2 font-bold underline" to="/safety">
              {t('View reporting resources')} <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className={`mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-7 ${mode === 'light' ? 'bg-chrome text-chrome-ink' : 'bg-[#263024] text-[#f2f3ea]'}`}>
              <div>
                <h2 className="text-xl font-extrabold">{t('Nepal Police Cyber Bureau')}</h2>
                <p className={`mt-2 max-w-xl text-sm leading-relaxed ${mode === 'light' ? 'text-chrome-muted' : 'text-[#d9e2d2]'}`}>
                  {t('Lekha helps organise information. It does not submit a complaint or replace official reporting procedures.')}
                </p>
              </div>
              <a href={police} target="_blank" rel="noreferrer" className={solid}>
                {t('Visit the official website')} <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="mt-7 grid gap-3">
              {helpTopics.map(([name, text]) => (
                <details className="group rounded-xl border border-line bg-panel px-4" key={name}>
                  <summary className="flex min-h-[54px] cursor-pointer list-none items-center gap-3 font-extrabold">
                    <CircleHelp size={18} className="text-detail" />
                    {t(name)}
                    <ChevronDown size={17} className="ml-auto transition group-open:rotate-180" />
                  </summary>
                  <p className="pb-4 text-sm leading-relaxed text-muted">{t(text)}</p>
                </details>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
