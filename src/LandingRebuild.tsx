import { useEffect, useRef, useState } from 'react'
import { useLanguage } from './language'

const key = 'scamtrace-landing-rebuild'
const duration = 6250
const motion = '(prefers-reduced-motion: reduce)'
let completedInMemory = false

export function canPlayRebuild() {
  if (matchMedia(motion).matches || completedInMemory) return false
  try { return sessionStorage.getItem(key) !== 'seen' } catch { return true }
}

type Stop = readonly [time: number, x: number, y: number]
const crew = [
  { label: 'Designer', color: '#92b9ff', click: [.155, .582], path: [[0, -32, 232], [.075, 124, 183], [.155, 62, 208], [.235, 255, 238], [.37, 324, 150], [.49, 297, 126], [.582, 765, 101], [.72, 641, 144], [.85, 432, 195], [.94, -50, 161]] },
  { label: 'Writer', color: '#c6b1ff', click: [.224, .695], path: [[0, 356, -54], [.093, 336, 143], [.177, 66, 251], [.28, 377, 252], [.381, 291, 318], [.49, 285, 368], [.695, 203, 415], [.83, 328, 257], [.95, 255, -48]] },
  { label: 'Archivist', color: '#f5ba91', click: [.43, .552], path: [[0, 884, 159], [.11, 669, 238], [.299, 724, 255], [.43, 516, 242], [.49, 529, 263], [.552, 546, 333], [.693, 703, 384], [.835, 551, 257], [.952, 893, 184]] },
  { label: 'Builder', color: '#aee3bf', click: [.493, .552, .678], path: [[0, 685, 576], [.108, 648, 421], [.247, 601, 353], [.389, 728, 347], [.493, 690, 300], [.552, 546, 333], [.58, 512, 204], [.678, 760, 442], [.851, 534, 341], [.969, 822, 574]] },
  { label: 'Editor', color: '#f2f5fc', click: [.333, .743], path: [[0, -57, 514], [.118, 242, 422], [.222, 401, 348], [.333, 72, 294], [.455, 89, 389], [.58, 73, 101], [.692, 68, 400], [.743, 310, 418], [.86, 408, 353], [.96, 349, 572]] },
] as const

const folderPath = [[.299, 724, 255], [.43, 516, 242]] as const
const filePath = [[.389, 728, 347], [.493, 690, 300], [.552, 546, 333]] as const
const clamp = (n: number) => Math.max(0, Math.min(n, 1))
const linear = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
function ease(p: number, a: number, b: number) {
  const n = linear(p, a, b)
  return n * n * (3 - 2 * n)
}
const between = (p: number, a: number, b: number, c: number, d: number) => ease(p, a, b) * (1 - ease(p, c, d))
function position(path: readonly Stop[], p: number): readonly [number, number] {
  const first = path[0]
  if (p <= first[0]) return [first[1], first[2]]
  const next = path.findIndex(([progress]) => progress >= p)
  if (next < 0) {
    const [, x, y] = path[path.length - 1]
    return [x, y]
  }
  const [t0, x0, y0] = path[next - 1], [t1, x1, y1] = path[next]
  const q = ease(p, t0, t1)
  return [x0 + q * (x1 - x0), y0 + q * (y1 - y0)]
}

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const segment = (text: string) => Array.from(segmenter.segment(text), item => item.segment)
const files = ['conversation.png', 'wallet_receipt.pdf', 'suspicious_link.txt']

function Cursor({ cursor, p, index, label }: { cursor: typeof crew[number]; p: number; index: number; label: string }) {
  const [x, y] = position(cursor.path, p)
  const hit = cursor.click.find(click => p >= click && p < click + .033)
  const ring = hit === undefined ? 1 : linear(p, hit, hit + .033)
  const badge = Math.max(76, label.length * 7 + 20)
  const lx = x > 830 - badge ? -badge + 6 : 16
  return <g opacity={between(p, .038 + index * .005, .089 + index * .006, .889, .961)}>
    {[.018, .009].map((lag, i) => {
      const [px, py] = position(cursor.path, p - lag)
      return Math.hypot(x - px, y - py) > 5 && <circle key={lag} cx={px} cy={py} r={i + 1.5} fill={cursor.color} opacity={.19 + i * .14} />
    })}
    <g transform={`translate(${x} ${y})`}>
      {ring < 1 && <circle r={5 + ring * 22} fill="none" stroke={cursor.color} strokeWidth="1.5" opacity={1 - ring} />}
      <path d="M1 1 2.2 23 7.8 17.1 12.3 25.7 16.2 23.5 11.5 15.2 20.2 14.6Z" fill={cursor.color} stroke="#101419" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x={lx} y="19" width={badge} height="25" rx="5" fill={cursor.color} />
      <text x={lx + badge / 2} y="36" textAnchor="middle" fill="#151b25" fontSize="13" fontWeight="800">{label}</text>
    </g>
  </g>
}

function BuildCanvas({ p }: { p: number }) {
  const { t, language } = useLanguage()
  const [fx, fy] = position(folderPath, p)
  const [dx, dy] = position(filePath, p)
  const text = [segment(t('Every digital')), segment(t('incident leaves')), segment(t('evidence.'))]
  const panel = ease(p, .581, .691)
  const opening = ease(p, .429, .503)
  const selection = between(p, .306, .335, .366, .405)
  const nav = ease(p, .5, .59)
  return <svg aria-hidden="true" viewBox="0 0 840 540" className="block h-auto max-h-[80svh] w-full max-w-[1180px] overflow-hidden">
    <defs>
      <pattern id="rebuild-grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#b8c5b9" strokeOpacity=".13" /></pattern>
      <linearGradient id="rebuild-glass" x2="0" y2="1"><stop stopColor="#2a362e" /><stop offset="1" stopColor="#131c18" /></linearGradient>
      <clipPath id="rebuild-panel-clip"><rect x="503" y="195" width={262 * panel} height={250 * panel} rx="19" /></clipPath>
    </defs>
    <g opacity={between(p, .398, .53, .79, .899)}>
      <rect x="48" y="68" width="744" height="413" rx="24" fill="url(#rebuild-grid)" />
      <path d="M69 458v-21m0 21h21m681 0h-21m21 0v-21M69 87v21m0-21h21m681 0h-21m21 0v21" stroke="#61746c" strokeWidth="1.1" fill="none" />
    </g>
    <g opacity={nav}>
      <rect x="70" y="78" width={700 * nav} height="48" rx="14" fill="url(#rebuild-glass)" stroke="#687b70" />
      <g opacity={ease(p, .559, .611)}>
        <text x="90" y="108" fill="#eef2eb" fontSize="17" fontWeight="800" letterSpacing="1.4">SCAMTRACE</text>
        <text x="410" y="108" fill="#d1dfd3" fontSize="15">{t('How It Works')}</text>
        <text x="525" y="108" fill="#d1dfd3" fontSize="15">{t('Features')}</text>
        <rect x="649" y="87" width="109" height="30" rx="6" fill="#c9d8b8" />
        <text x="704" y="107" textAnchor="middle" fill="#1a291e" fontSize="14" fontWeight="800">{t('Get Started')}</text>
      </g>
    </g>
    <g transform={`translate(${14 * (1 - ease(p, .353, .409))} 0)`}>
      <text x="70" y="195" fill="#c5d9ba" fontSize="16" fontWeight="700" opacity={ease(p, .45, .52)}>{t('Digital incident documentation')}</text>
      <rect x="67" y="265" width={306 * selection} height="57" rx="4" fill="#435b7c" opacity={selection} />
      <path d="M62 212h356v158H62z" fill="none" stroke="#8aaadb" strokeDasharray="4 5" opacity={between(p, .317, .344, .392, .424)} />
      {text.map((line, i) => <text key={i} x="70" y={243 + i * 57} fill={i === 2 ? '#c8d7ad' : '#f1f5f1'} fontSize={(language === 'ne' ? 46 : 51) + 4 * ease(p, .352, .407)} letterSpacing={language === 'ne' ? 0 : -2} fontWeight="800">{line.slice(0, Math.floor(line.length * linear(p, .163 + i * .054, .24 + i * .056))).join('')}</text>)}
      <path d="M73 208v36" stroke="#c6b1ff" strokeWidth="2" opacity={between(p, .146, .156, .179, .199)} />
      {[['Create Your Case', 70, 157], ['How It Works', 239, 139]].map(([label, x, width], i) => <g key={label} transform={`translate(0 ${10 * (1 - ease(p, .646 + i * .045, .7 + i * .045))})`} opacity={ease(p, .646 + i * .045, .7 + i * .045)}>
        <rect x={x} y="398" width={width} height="43" rx="7" fill={i ? '#18241d' : '#c9d8b8'} stroke={i ? '#6c8070' : 'none'} />
        <text x={Number(x) + Number(width) / 2} y="424" textAnchor="middle" fill={i ? '#e2ebe2' : '#1a291e'} fontSize="15" fontWeight="800">{t(String(label))}</text>
      </g>)}
    </g>
    <g opacity={between(p, .302, .346, .587, .677)} transform={`translate(${fx - 9} ${fy - 25})`}>
      <path d="M0 24V9Q0 1 9 1h30l15 15h61q10 0 10 10v60H0Z" fill="#425648" stroke="#9caf9f" strokeWidth="1.5" />
      <path d={`M0 ${32 + 13 * opening}h${125 + 14 * opening}l${-14 * opening} 42q0 11-12 11H12Q0 85 0 74Z`} fill="#617660" stroke="#a7bfaa" strokeWidth="1.5" />
    </g>
    <g transform={`translate(${dx - 5} ${dy - 25})`} opacity={between(p, .379, .413, .543, .577)}>
      <rect width="57" height="27" rx="5" fill="#d3e8d8" /><text x="28" y="18" textAnchor="middle" fontSize="13" fontWeight="800" fill="#192b20">PDF</text>
    </g>
    <g opacity={panel} clipPath="url(#rebuild-panel-clip)">
      <rect x="503" y="195" width="262" height="250" rx="19" fill="url(#rebuild-glass)" stroke="#84998a" strokeWidth="2" />
      <text x="524" y="231" fill="#edf4ed" fontSize="19" fontWeight="800">{t('Evidence Vault')}</text>
      <path d="M524 248h221" stroke="#657c6c" />
    </g>
    {files.map((name, i) => {
      const q = ease(p, .526 + i * .03, .586 + i * .03)
      const snap = ease(p, .624 + i * .019, .712 + i * .017)
      return <g key={name} opacity={q} transform={`translate(${540 - 17 * snap} ${312 - 42 * q + i * (26 + 22 * snap)}) scale(${.78 + .22 * snap})`}>
        <rect width="222" height="37" rx="7" fill="#283b30" stroke="#698574" />
        <path d="M15 9h7l5 5v14H15zM22 9v6h5" fill="none" stroke="#b9d7c0" />
        <text x="36" y="24" fontFamily="var(--font-mono)" fontSize="13" fill="#ecf6ea" lang="en">{name}</text>
      </g>
    })}
    <path d="M69 178V458m434-277v278m263-282v282M59 195h724M59 445h724" fill="none" stroke="#96b69c" strokeOpacity={between(p, .703, .757, .829, .888)} strokeDasharray="4 6" />
    {crew.map((cursor, i) => <Cursor key={cursor.label} cursor={cursor} index={i} p={p} label={t(cursor.label)} />)}
  </svg>
}

export default function LandingRebuild({ onFinish }: { onFinish: (restoreFocus: boolean) => void }) {
  const { t } = useLanguage()
  const [p, setProgress] = useState(0)
  const skip = useRef<HTMLButtonElement>(null)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  function complete() {
    completedInMemory = true
    try { sessionStorage.setItem(key, 'seen') } catch { /* The current page still completes. */ }
    onFinishRef.current(document.activeElement === skip.current)
  }

  useEffect(() => {
    let frame = 0
    const media = matchMedia(motion)
    const start = performance.now()
    const tick = (now: number) => {
      const progress = clamp((now - start) / duration)
      if (progress >= 1) { complete(); return }
      setProgress(progress)
      frame = requestAnimationFrame(tick)
    }
    const motionChanged = () => { if (media.matches) complete() }
    const keydown = (event: KeyboardEvent) => { if (event.key === 'Escape') complete() }
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    frame = requestAnimationFrame(tick)
    media.addEventListener('change', motionChanged)
    window.addEventListener('keydown', keydown)
    return () => {
      cancelAnimationFrame(frame)
      root.style.overflow = previous
      media.removeEventListener('change', motionChanged)
      window.removeEventListener('keydown', keydown)
    }
  }, [])

  return <section aria-label={t('Website introduction')} className="fixed inset-0 z-60 grid place-items-center overflow-hidden overscroll-none bg-[#090b10] px-3 text-[#f1f5f1] sm:px-8" style={{ opacity: 1 - ease(p, .89, 1) }}>
    <BuildCanvas p={p} />
    <button ref={skip} type="button" onClick={complete} className={`absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] min-h-11 whitespace-nowrap rounded-lg border border-white/25 bg-[#161b1a] px-4 text-sm font-bold transition-opacity hover:bg-[#242d26] focus-visible:opacity-100 sm:right-8 ${p < .12 ? 'opacity-0' : 'opacity-100'}`}>{t('Skip intro')}</button>
  </section>
}
