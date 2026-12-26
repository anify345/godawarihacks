import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { ArrowDown, ArrowRight, Crosshair, Layers3, MoveDown } from 'lucide-react'
import { useLocation } from 'react-router'
import { useLanguage } from './language'

const storageKey = 'scamtrace-intro-seen'
const mediaQuery = '(min-width: 768px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)'
let seenThisSession = false
function hasSeenIntro() {
  try { return seenThisSession || sessionStorage.getItem(storageKey) === '1' } catch { return seenThisSession }
}
function rememberIntro() {
  seenThisSession = true
  try { sessionStorage.setItem(storageKey, '1') } catch { /* Keep the in-memory preference. */ }
}

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const mix = (a: number, b: number, q: number) => a + (b - a) * q
const fraction = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const ease = (q: number) => q * q * (3 - 2 * q)
const ramp = (p: number, a: number, b: number) => ease(fraction(p, a, b))
const windowed = (p: number, a: number, b: number, c: number, d: number) => ramp(p, a, b) * (1 - ramp(p, c, d))
type Point = readonly [time: number, x: number, y: number]
function at(path: readonly Point[], time: number) {
  const p = clamp(time)
  const end = path.findIndex(([t]) => t > p)
  if (end < 0) return path[path.length - 1].slice(1) as [number, number]
  const [a, x, y] = path[Math.max(0, end - 1)]
  const [b, nx, ny] = path[end]
  const q = b === a ? 0 : ramp(p, a, b)
  return [mix(x, nx, q), mix(y, ny, q)] as const
}

const chapters = [
  { name: 'Write the headline', copy: 'Type, select, and align the first words.', at: .07 },
  { name: 'Collect the evidence', copy: 'Open folders and file the supporting records.', at: .32 },
  { name: 'Build the interface', copy: 'Draw the navigation, glass card, and controls.', at: .56 },
  { name: 'Bring it together', copy: 'Align the final layout, then clear the canvas.', at: .805 },
] as const

const participants = [
  { name: 'Designer 01', color: '#7aafff', clicks: [.101, .612, .854], path: [[0, -35, 116], [.06, 116, 103], [.101, 74, 147], [.16, 76, 153], [.29, 103, 273], [.42, 167, 340], [.53, 90, 298], [.612, 676, 86], [.76, 644, 121], [.854, 344, 184], [.92, 202, 121], [.983, -104, 64]] },
  { name: 'Developer 02', color: '#c2a9ff', clicks: [.15, .48, .715], path: [[0, 414, -80], [.068, 360, 96], [.15, 111, 186], [.217, 270, 187], [.275, 283, 239], [.372, 556, 335], [.48, 512, 349], [.615, 458, 139], [.715, 680, 417], [.858, 417, 164], [.939, 600, 105], [.988, 668, -80]] },
  { name: 'Creator 03', color: '#ffad75', clicks: [.235, .45, .748], path: [[0, 800, 154], [.074, 612, 151], [.207, 355, 207], [.235, 93, 206], [.303, 232, 266], [.372, 623, 316], [.45, 560, 320], [.53, 478, 241], [.65, 241, 314], [.748, 120, 320], [.866, 328, 280], [.942, 290, 376], [.99, 190, 540]] },
  { name: 'Editor 04', color: '#97e3ba', clicks: [.284, .546, .776], path: [[0, 531, 540], [.076, 501, 361], [.202, 394, 294], [.284, 157, 261], [.357, 493, 393], [.464, 662, 365], [.546, 518, 338], [.66, 652, 285], [.776, 654, 395], [.875, 406, 303], [.928, 543, 421], [.991, 805, 477]] },
  { name: 'Builder 05', color: '#f2f4ff', clicks: [.366, .585, .796], path: [[0, 839, 358], [.08, 613, 263], [.191, 577, 232], [.292, 699, 229], [.366, 625, 280], [.439, 473, 277], [.512, 635, 249], [.585, 73, 60], [.703, 225, 344], [.796, 278, 332], [.885, 475, 241], [.942, 606, 219], [.99, 867, 179]] },
] as const
const dragFolderA = [[.366, 625, 280], [.439, 473, 277]] as const
const dragFolderB = [[.372, 623, 316], [.45, 560, 320]] as const
const dragFile = [[.464, 662, 365], [.546, 518, 338]] as const
const visible = (p: number, start: number, end: number) => {
  const q = ramp(p, start, end)
  return { opacity: q, transform: `translateY(${(1 - q) * 9}px) scale(${.95 + q * .05})`, transformBox: 'fill-box' as const, transformOrigin: 'center' }
}

function Cursor({ person, p, index, label }: { person: typeof participants[number]; p: number; index: number; label: string }) {
  const [x, y] = at(person.path, p)
  const alpha = windowed(p, .005 + index * .004, .044 + index * .004, .936, .984)
  const click = person.clicks.find(time => p >= time && p <= time + .028)
  const pulse = click === undefined ? 1 : fraction(p, click, click + .028)
  // Keep labels on the inward side of each cursor near the canvas edge.
  const width = Math.max(90, label.length * 7.6 + 18)
  const labelX = x > 760 - width - 28 ? -width + 5 : 17
  return <g opacity={alpha}>
    {[.029, .018, .009].map((lag, i) => {
      const [tx, ty] = at(person.path, p - lag)
      return Math.hypot(x - tx, y - ty) > 7 && <circle key={lag} cx={tx} cy={ty} r={1.25 + i * .55} fill={person.color} opacity={.16 + i * .13} />
    })}
    <g transform={`translate(${x} ${y})`}>
      {pulse < 1 && <circle r={4 + pulse * 22} fill="none" stroke={person.color} strokeWidth="1.6" opacity={1 - pulse} />}
      <path d="M1 1 2 20 7.3 15.4 11.3 24 15.3 22.1 11.1 13.7 18.6 13Z" fill={person.color} stroke="#090b10" strokeWidth="1.5" strokeLinejoin="round" transform={pulse < .24 ? 'scale(.86)' : undefined} />
      <rect x={labelX} y="17" width={width} height="24" rx="6" fill={person.color} />
      <text x={labelX + width / 2} y="33" textAnchor="middle" fontSize="13" fontWeight="800" fill="#101421">{label}</text>
    </g>
  </g>
}

function Folder({ x, y, width, open, stroke, opacity }: { x: number; y: number; width: number; open: number; stroke: string; opacity: number }) {
  return <g transform={`translate(${x} ${y}) scale(${width / 116})`} opacity={opacity}>
    <path d="M2 17V10Q2 3 10 3H37L48 15H105Q114 15 114 24V77Q114 84 105 84H10Q2 84 2 76Z" fill="#252f40" stroke={stroke} strokeWidth="1.4" />
    <path d={`M 2 ${38 + open * 10} Q 2 ${29 + open * 10} 12 ${29 + open * 10} H ${103 + open * 12} Q ${114 + open * 13} ${29 + open * 10} ${114 + open * 8} ${42 + open * 5} L114 76Q114 84 104 84H11Q2 84 2 76Z`} fill="url(#swarm-folder)" stroke={stroke} strokeWidth="1.3" />
    <path d="M17 64H37" stroke={stroke} strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
  </g>
}

const canvasFiles = ['conversation.png', 'wallet_receipt.pdf', 'suspicious_link.txt']
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
function typed(text: string, amount: number) {
  const letters = Array.from(segmenter.segment(text), entry => entry.segment)
  return letters.slice(0, Math.floor(letters.length * amount)).join('')
}

function Canvas({ p }: { p: number }) {
  const { t, language } = useLanguage()
  const [fx, fy] = at(dragFolderA, p)
  const [sx, sy] = at(dragFolderB, p)
  const [dx, dy] = at(dragFile, p)
  const nav = ramp(p, .582, .635)
  const panel = ramp(p, .619, .713)
  const alignment = ramp(p, .258, .319)
  const selection = windowed(p, .209, .237, .279, .32)
  const folderOpen = ramp(p, .48, .511)
  const finalAlign = ramp(p, .804, .862)
  const type1 = fraction(p, .125, .205)
  const type2 = fraction(p, .187, .269)
  const draft = p < .325
  return <svg aria-hidden="true" viewBox="0 0 760 500" className="absolute inset-0 size-full overflow-hidden select-none">
    <defs>
      <pattern id="swarm-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a8c5ee" strokeOpacity=".095" /></pattern>
      <linearGradient id="swarm-glass" x2=".85" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#344256" stopOpacity=".88" /><stop offset="1" stopColor="#141c2b" stopOpacity=".96" /></linearGradient>
      <linearGradient id="swarm-folder" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#495c77" /><stop offset="1" stopColor="#29354a" /></linearGradient>
      <radialGradient id="swarm-ground"><stop stopColor="#172332" /><stop offset="1" stopColor="#0d1119" /></radialGradient>
      <clipPath id="swarm-panel-clip"><rect x="438" y="133" width={245 * panel} height={286 * panel} rx="18" /></clipPath>
    </defs>
    <rect width="760" height="500" fill="url(#swarm-ground)" />
    <rect width="760" height="500" fill="url(#swarm-grid)" opacity={.55 + .36 * windowed(p, .565, .608, .859, .901)} />
    <path d="M30 51V31H50M710 31h20v20M30 449v20h20M710 469h20v-20" fill="none" stroke="#57708e" strokeWidth="1.1" />
    <g opacity={windowed(p, .091, .11, .143, .172)} stroke="#7aafff" fill="none">
      <path d="M63 147H85M74 136V158" /><circle cx="74" cy="147" r="14" strokeDasharray="2 3" />
    </g>
    <g opacity={nav}>
      <rect x="72" y="46" width={612 * nav} height="44" rx="12" fill="url(#swarm-glass)" stroke="#62748b" />
      <g style={visible(p, .617, .655)}>
        <text x="89" y="73" fill="#f3f5ff" fontSize="15" fontWeight="800" letterSpacing="1.2">SCAMTRACE</text>
        <text x="460" y="73" fill="#d2dbe9" fontSize="14">{t('Features')}</text>
        <rect x="567" y="54" width="106" height="28" rx="6" fill="#d6e3f5" />
        <text x="620" y="73" textAnchor="middle" fill="#172033" fontSize="13" fontWeight="800">{t('Get Started')}</text>
      </g>
    </g>
    <g transform={`translate(${mix(22, 0, alignment) + mix(5, 0, finalAlign)} 0)`}>
      <rect x="69" y="140" width={mix(310, 330, alignment)} height="114" rx="3" fill="none" stroke="#8aaaff" strokeOpacity={selection * .85} strokeDasharray="4 4" />
      <rect x="73" y="205" width={mix(22, 206, selection)} height="42" rx="3" fill="#557eb9" opacity={selection * .52} />
      <text x="75" y={mix(185, 194, alignment)} fill="#f5f7ff" fontSize={mix(28, language === 'ne' ? 37 : 35, alignment)} fontWeight="800" letterSpacing={language === 'ne' ? 0 : -1.6}>{typed(t('Every digital incident'), type1)}</text>
      <text x="75" y={mix(226, 244, alignment)} fill="#d3e5ff" fontSize={mix(30, language === 'ne' ? 37 : 42, alignment)} fontWeight="800" letterSpacing={language === 'ne' ? 0 : -1.6}>{typed(t('leaves evidence.'), type2)}</text>
      {draft && <rect x={80 + type1 * 296} y="150" width="2" height="28" fill="#c2a9ff" opacity={windowed(p, .118, .134, .202, .217)} />}
      <g opacity={windowed(p, .246, .266, .307, .339)}>
        <rect x="75" y="260" width="159" height="28" rx="5" fill="#243046" stroke="#506681" />
        <text x="87" y="279" fill="#edf3ff" fontSize="13">{t('Type size')} {Math.round(mix(30, 42, alignment))} · {t('Align left')}</text>
      </g>
      <text x="75" y="277" fill="#c2cfdf" fontSize="15" style={visible(p, .735, .782)}>{t('Organise and preserve what happened.')}</text>
      <g style={visible(p, .721, .765)}>
        <rect x="75" y="299" width="146" height="38" rx="7" fill="#d5e5fa" />
        <text x="148" y="323" textAnchor="middle" fontSize="14" fontWeight="800" fill="#162033">{t('Create Your Case')}</text>
      </g>
      <g style={visible(p, .768, .812)}>
        <rect x="232" y="299" width="144" height="38" rx="7" fill="#131e2b" stroke="#62748b" />
        <text x="304" y="323" textAnchor="middle" fontSize="14" fontWeight="700" fill="#eef4ff">{t('How It Works')}</text>
      </g>
    </g>
    <g opacity={panel} clipPath="url(#swarm-panel-clip)">
      <rect x="438" y="133" width="245" height="286" rx="18" fill="url(#swarm-glass)" stroke="#9daec2" strokeOpacity=".8" strokeWidth="2" />
      <path d="M455 179H666" stroke="#687d96" strokeOpacity=".58" />
      <path d="M455 152h17v14h-17zM455 157h17" stroke="#c9dbf3" fill="none" strokeLinejoin="round" style={visible(p, .698, .749)} />
      <text x="481" y="164" fill="#ecf4ff" fontSize="16" fontWeight="800" style={visible(p, .698, .749)}>{t('Evidence Vault')}</text>
      <g style={visible(p, .743, .775)}>
        <path d="m638 390 5 5 10-11" fill="none" stroke="#97e3ba" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="455" y="395" fill="#c2d5ea" fontSize="14">{t('Originals preserved')}</text>
      </g>
    </g>
    {(p > .35 && p < .73) && <g opacity={1 - ramp(p, .652, .729)}>
      <Folder x={fx - 10} y={fy - 12} width={102} open={folderOpen} stroke="#9bb7ed" opacity={ramp(p, .358, .382)} />
      <Folder x={sx - 6} y={sy - 9} width={89} open={0} stroke="#e8b99a" opacity={ramp(p, .368, .39)} />
    </g>}
    {canvasFiles.map((file, i) => {
      const q = ramp(p, .498 + i * .024, .542 + i * .025)
      const snap = ramp(p, .613 + i * .022, .734 + i * .013)
      const x = mix(455 + i * 13, 454, snap)
      const y = mix(307 - q * (63 - i * 11), 192 + i * 51, snap)
      return <g key={file} transform={`translate(${x} ${y}) scale(${.84 + .16 * q})`} opacity={q}>
        <rect width="213" height="39" rx="8" fill="#192536" stroke="#67819e" />
        <path d="M14 10h8l5 5v15H14zM22 10v6h5M17 22h7" stroke="#a9c7ee" fill="none" strokeLinejoin="round" />
        <text x="37" y="25" fill="#e7effd" fontFamily="var(--font-mono)" fontSize="13" lang="en">{file}</text>
      </g>
    })}
    <g transform={`translate(${dx - 5} ${dy - 27})`} opacity={windowed(p, .452, .47, .537, .551)}>
      <rect width="77" height="26" rx="6" fill="#254135" stroke="#97e3ba" />
      <text x="38" y="17" textAnchor="middle" fill="#defff0" fontSize="12">PDF</text>
    </g>
    <g opacity={windowed(p, .684, .713, .843, .889)} fill="none" stroke="#92b0dc" strokeDasharray="4 6">
      <path d="M75 101V369M438 104V434M684 105V433M53 133H707M55 337H708" />
      <rect x="437" y="132" width="247" height="288" rx="18" strokeDasharray="3 5" />
    </g>
    {participants.map((person, i) => <Cursor key={person.name} person={person} index={i} p={p} label={t(person.name)} />)}
  </svg>
}

export default function SwarmIntro({ children }: { children: ReactNode }) {
  const { t } = useLanguage()
  const { hash } = useLocation()
  const root = useRef<HTMLDivElement>(null)
  const pinned = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(() => !hasSeenIntro() && matchMedia(mediaQuery).matches)
  const [done, setDone] = useState(false)
  const [p, setProgress] = useState(0)
  const playing = enabled && !done && !hash
  const reveal = playing ? ramp(p, .91, .997) : 1
  const chapter = p >= .805 ? 3 : p >= .56 ? 2 : p >= .32 ? 1 : 0

  useEffect(() => {
    const media = matchMedia(mediaQuery)
    const sync = () => { setEnabled(!hasSeenIntro() && media.matches); setProgress(0) }
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  function finish(after: number, focus: boolean) {
    rememberIntro()
    // Release the sticky runway without moving the hero or content below it on screen.
    flushSync(() => setDone(true))
    window.scrollTo({ top: after, behavior: 'instant' })
    if (focus) root.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (!playing) return
    let frame = 0
    const start = performance.now() + 250
    const update = (now: number) => {
      frame = 0
      if (!root.current || !pinned.current) return
      const top = root.current.getBoundingClientRect().top
      const travel = Math.max(1, root.current.offsetHeight - pinned.current.offsetHeight)
      const scroll = clamp(-top / travel)
      if (scroll >= 1) {
        finish(Math.max(0, -top - travel), root.current.contains(document.activeElement))
        return
      }
      const entrance = .081 * ease(fraction(now, start, start + 820))
      setProgress(Math.max(entrance, scroll))
      if (now < start + 820) frame = requestAnimationFrame(update)
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    request()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [playing])

  function goTo(progress: number) {
    if (!root.current || !pinned.current) return
    const start = window.scrollY + root.current.getBoundingClientRect().top
    const travel = root.current.offsetHeight - pinned.current.offsetHeight
    window.scrollTo({ top: start + travel * progress, behavior: 'smooth' })
  }

  return <div ref={root} className={playing ? 'relative h-[345svh] bg-[#090B10] [overflow-anchor:none]' : undefined}>
    <div ref={pinned} className={playing ? 'sticky top-0 isolate grid min-h-svh bg-[#090B10]' : undefined}>
      <div inert={playing && reveal < .85} className={playing ? 'col-start-1 row-start-1 min-w-0' : undefined} style={playing ? { opacity: reveal } : undefined}>{children}</div>
      {playing && <section aria-label={t('Collaborative introduction')} inert={reveal >= .85} className="absolute inset-0 z-10 flex flex-col justify-center overflow-hidden bg-[#090B10] px-[4.45%] pt-[104px] pb-4 text-[#f5f7fc] xl:pt-[112px]" style={{ opacity: 1 - reveal }}>
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-6 md:grid-cols-[minmax(215px,.72fr)_minmax(0,1.85fr)] lg:gap-10 xl:grid-cols-[minmax(315px,.82fr)_minmax(0,1.85fr)] xl:gap-14">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-bold text-[#a9c9f6]"><Crosshair aria-hidden="true" size={16} /> {t('Collaborative build')}</p>
            <h2 className="mt-4 text-[clamp(2rem,4.35vw,4.5rem)] font-extrabold leading-[1.04] tracking-[-.065em] lang-[ne]:leading-[1.15] lang-[ne]:tracking-normal">{t('Multiple minds.')} <span className="block text-[#b6c3d6]">{t('One creation.')}</span></h2>
            <p className="mt-4 max-w-[30ch] text-sm leading-relaxed text-[#aebacf] lg:text-base">{t('Watch five collaborators assemble the SCAMTRACE workspace as you scroll.')}</p>
            <ol className="mt-5 grid max-w-[320px] gap-1 lg:mt-7" aria-label={t('Build chapters')}>
              {chapters.map(({ name, at: target }, i) => <li key={name}><button type="button" onClick={() => goTo(target + .075)} aria-current={chapter === i ? 'step' : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-bold transition-colors ${chapter === i ? 'bg-[#1b2636] text-white' : 'text-[#b1bed1] hover:bg-[#151d29] hover:text-white'}`}>
                <span className={`font-mono text-xs ${chapter === i ? 'text-[#a9ccff]' : 'text-[#94a5bd]'}`}>0{i + 1}</span>{t(name)}{chapter === i && <ArrowRight aria-hidden="true" className="ml-auto shrink-0 text-[#a9ccff]" size={16} />}
              </button></li>)}
            </ol>
          </div>
          <div className="min-w-0 overflow-hidden rounded-[20px] border border-[#344156] bg-[#101621] shadow-[0_22px_60px_#0008,inset_0_1px_0_#ffffff12]">
            <div className="flex min-h-12 items-center justify-between gap-3 px-4 lg:px-5">
              <span className="flex items-center gap-2 text-sm font-bold text-[#edf2fb]"><Layers3 aria-hidden="true" size={16} className="text-[#a6c3ea]" /> {t('Build canvas')}</span>
              <span className="hidden items-center gap-2 text-sm text-[#bac8db] lg:flex"><span className="size-1.5 rounded-full bg-[#a0deb9]" />{t('5 collaborators')}</span>
              <button type="button" onClick={() => finish(0, true)} className="-mr-2 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md px-2 text-sm font-bold text-[#d3deef] hover:bg-white/10 hover:text-white">{t('Skip intro')} <ArrowRight aria-hidden="true" size={15} /></button>
            </div>
            <div className="relative aspect-[760/500] max-h-[min(49svh,520px)] border-y border-[#2a374a] bg-[#0d1119]"><Canvas p={p} /></div>
            <div className="flex min-h-12 items-center justify-between gap-4 px-4 lg:px-5">
              <span className="text-sm text-[#c1cde0]">{t(chapters[chapter].copy)}</span>
              <span className="shrink-0 font-mono text-xs text-[#b5ceef] tabular-nums">{Math.round(p <= .081 ? 0 : fraction(p, .081, 1) * 100).toString().padStart(2, '0')}%</span>
            </div>
            <div aria-hidden="true" className="h-0.5 bg-[#293649]"><div className="h-full origin-left bg-[#96bcf5]" style={{ transform: `scaleX(${fraction(p, .081, 1)})` }} /></div>
          </div>
        </div>
        <div className="mx-auto mt-2 flex w-full max-w-[1440px] justify-end lg:mt-3">
          <button type="button" onClick={() => goTo(p <= .081 ? .19 : [.355, .595, .835, 1][chapter])} className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md px-2 text-sm font-bold text-[#c4d5ec] hover:bg-white/10 hover:text-white">
            {p <= .081 ? <MoveDown size={16} aria-hidden="true" /> : <ArrowDown size={16} aria-hidden="true" />}{t(p <= .081 ? 'Scroll to begin' : chapter === 3 ? 'Reveal the website' : 'Continue the build')}
          </button>
        </div>
      </section>}
    </div>
  </div>
}
