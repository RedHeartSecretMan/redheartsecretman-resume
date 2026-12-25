import type { ReactNode, SVGProps } from 'react'
import type { WorkSection } from '../data/works'

// Official Tiger-'王' geometric brand crest shared identically with redheartsecretman.top
export function TigerCrest({
  className,
  size = 22,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      className={className}
      viewBox="8 8 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      {...props}
    >
      <polygon className="crest-ink" points="11,10 22,15.5 20,22 12.5,24.5 15.5,18" />
      <polygon className="crest-ink" points="53,10 42,15.5 44,22 51.5,24.5 48.5,18" />
      <polygon
        className="crest-ink"
        points="11,27.5 18,29.5 16,35.5 21.5,41.5 28.5,52 28.5,56 16.5,44.5 12.5,37 15,33.5"
      />
      <polygon
        className="crest-ink"
        points="53,27.5 46,29.5 48,35.5 42.5,41.5 35.5,52 35.5,56 47.5,44.5 51.5,37 49,33.5"
      />
      <path
        className="crest-ink"
        d="M24.5 14.5h15v3.2h-5.9v3.5h4.2v3h-4.2v3.6h6.4V31H24v-3.2h6.4v-3.6h-4.2v-3h4.2v-3.5h-5.9v-3.2Z"
      />
      <polygon className="crest-core" points="19.5,33.2 29,36.2 26.8,39.4 20.8,36.8" />
      <polygon className="crest-core" points="44.5,33.2 35,36.2 37.2,39.4 43.2,36.8" />
      <polygon className="crest-core" points="32,40.4 37,44.4 32,51.2 27,44.4" />
    </svg>
  )
}

// Minimalist borderless darkroom canvas for the 4 Works section emblems.
// Uses unique per-section SVG IDs so all 4 mounted cards never collide on <defs>.
function PlateFrame({
  children,
  defs,
}: {
  children: ReactNode
  defs?: ReactNode
}) {
  return (
    <svg className="wk-schematic" viewBox="0 0 360 170" fill="none" aria-hidden="true">
      {defs && <defs>{defs}</defs>}
      {children}
    </svg>
  )
}

// Bespoke gallery-grade copperplate / darkroom technical emblems for the 4 Works collections.
// Supports both the obsidian darkroom gallery (`tone="dark"`) and the warm laid cotton-paper
// monograph (`tone="paper"`), using distinct <defs> IDs per tone so mounted cards never collide.
export function SectionSchematic({
  id,
  tone = 'dark',
}: {
  id: WorkSection['id']
  tone?: 'dark' | 'paper'
}) {
  const isPaper = tone === 'paper'
  const pfx = isPaper ? 'pap' : 'sec'
  const C = isPaper
    ? {
        ink: '#221b15',
        soft: 'rgba(34,27,21,0.52)',
        hair: 'rgba(34,27,21,0.16)',
        faint: 'rgba(34,27,21,0.09)',
        surface: '#f2eadb',
        vermilion: '#a8372a',
        terracotta: '#b36236',
        gold: '#8f6c38',
        indigo: '#3a5078',
      }
    : {
        ink: '#faf5ec',
        soft: 'rgba(243,237,226,0.44)',
        hair: 'rgba(243,237,226,0.22)',
        faint: 'rgba(243,237,226,0.10)',
        surface: '#0d0c12',
        vermilion: '#e6493b',
        terracotta: '#f0a888',
        gold: '#ccb184',
        indigo: '#6d86bc',
      }

  if (id === 'inference') {
    const gpuCells: { col: number; row: number; stroke: string; fill?: string; fillOp?: number; active?: boolean }[] = [
      { col: 0, row: 0, stroke: C.vermilion, fill: C.vermilion, fillOp: isPaper ? 0.11 : 0.16, active: true },
      { col: 1, row: 0, stroke: C.terracotta, fill: C.terracotta, fillOp: isPaper ? 0.06 : 0.08 },
      { col: 2, row: 0, stroke: C.soft },
      { col: 3, row: 0, stroke: C.indigo, fill: C.indigo, fillOp: isPaper ? 0.07 : 0.09 },
      { col: 0, row: 1, stroke: C.gold, fill: C.gold, fillOp: isPaper ? 0.06 : 0.08 },
      { col: 1, row: 1, stroke: C.vermilion, fill: C.vermilion, fillOp: isPaper ? 0.11 : 0.16, active: true },
      { col: 2, row: 1, stroke: C.terracotta, fill: C.terracotta, fillOp: isPaper ? 0.06 : 0.08 },
      { col: 3, row: 1, stroke: C.vermilion, fill: C.vermilion, fillOp: isPaper ? 0.10 : 0.14, active: true },
    ]
    const rulerTicks = [0, 14, 28, 42, 56, 70, 84, 98, 112, 126]
    return (
      <PlateFrame
        defs={
          <>
            <linearGradient id={`${pfx}-inf-bus-in`} gradientUnits="userSpaceOnUse" x1="14" y1="0" x2="54" y2="0">
              <stop offset="0%" stopColor={C.ink} stopOpacity="0" />
              <stop offset="100%" stopColor={C.ink} stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id={`${pfx}-inf-curve`} gradientUnits="userSpaceOnUse" x1="210" y1="124" x2="340" y2="38">
              <stop offset="0%" stopColor={C.indigo} stopOpacity="0.72" />
              <stop offset="58%" stopColor={C.terracotta} stopOpacity="0.92" />
              <stop offset="100%" stopColor={C.vermilion} stopOpacity="1" />
            </linearGradient>
          </>
        }
      >
        {/* Left incoming 4-lane token stream into 2×4 A100 matrix */}
        <g stroke={`url(#${pfx}-inf-bus-in)`} strokeWidth="1">
          <line x1="14" y1="62" x2="52" y2="62" />
          <line x1="14" y1="74" x2="52" y2="74" />
          <line x1="14" y1="96" x2="52" y2="96" />
          <line x1="14" y1="108" x2="52" y2="108" />
        </g>

        {/* 2×4 A100 SXM4 / NVSwitch die lattice */}
        <g transform="translate(56, 48)">
          <line x1="-6" y1="16" x2="128" y2="16" stroke={C.hair} strokeWidth="0.85" />
          <line x1="-6" y1="58" x2="128" y2="58" stroke={C.hair} strokeWidth="0.85" />
          <g stroke={C.terracotta} strokeOpacity={isPaper ? 0.34 : 0.24} strokeWidth="0.85">
            <line x1="14" y1="30" x2="46" y2="44" />
            <line x1="46" y1="30" x2="14" y2="44" />
            <line x1="46" y1="30" x2="78" y2="44" />
            <line x1="78" y1="30" x2="46" y2="44" />
            <line x1="78" y1="30" x2="110" y2="44" />
            <line x1="110" y1="30" x2="78" y2="44" />
          </g>
          {gpuCells.map((c, idx) => (
            <g key={idx} transform={`translate(${c.col * 32 + 2}, ${c.row * 42 + 4})`}>
              <rect
                width="24"
                height="24"
                rx="2.5"
                fill={c.fill ?? C.surface}
                fillOpacity={c.fillOp ?? (isPaper ? 0.5 : 0.85)}
                stroke={c.stroke}
                strokeWidth={c.active ? 1.2 : 0.95}
              />
              <rect
                x="5"
                y="5"
                width="14"
                height="14"
                rx="1"
                stroke={c.stroke}
                strokeOpacity="0.34"
                strokeWidth="0.7"
              />
              {c.active && <circle cx="12" cy="12" r="1.9" fill={isPaper ? C.vermilion : C.ink} />}
            </g>
          ))}
        </g>

        <line x1="184" y1="85" x2="206" y2="85" stroke={C.hair} strokeDasharray="2.5 3.5" strokeWidth="1" />

        {/* Right: Stepped context-horizon envelope (262K / 524K / 1M cadence) */}
        <g transform="translate(210, 36)">
          <line x1="0" y1="92" x2="128" y2="92" stroke={C.hair} strokeWidth="0.9" />
          {rulerTicks.map((tx, i) => (
            <line
              key={tx}
              x1={tx}
              y1="92"
              x2={tx}
              y2={i % 3 === 0 ? '98' : '95'}
              stroke={C.hair}
              strokeWidth="0.8"
            />
          ))}
          <path d="M 4 84 H 38 V 68 H 82 V 46 H 124" stroke={C.hair} strokeWidth="0.95" strokeDasharray="3 3" />
          <line x1="38" y1="68" x2="38" y2="92" stroke={C.indigo} strokeOpacity="0.38" strokeWidth="0.85" />
          <line x1="82" y1="46" x2="82" y2="92" stroke={C.terracotta} strokeOpacity="0.42" strokeWidth="0.85" />
          <line x1="124" y1="12" x2="124" y2="92" stroke={C.vermilion} strokeOpacity="0.46" strokeWidth="0.9" />
          <path d="M 4 88 C 40 84, 78 58, 124 12" stroke={`url(#${pfx}-inf-curve)`} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="38" cy="77" r="2.2" fill={C.surface} stroke={C.indigo} strokeWidth="1.15" />
          <circle cx="82" cy="52" r="2.4" fill={C.surface} stroke={C.terracotta} strokeWidth="1.2" />
          <circle cx="124" cy="12" r="5" fill="none" stroke={C.vermilion} strokeWidth="1.15" />
          <circle cx="124" cy="12" r="1.9" fill={isPaper ? C.vermilion : C.ink} />
        </g>
      </PlateFrame>
    )
  }

  if (id === 'agents') {
    return (
      <PlateFrame
        defs={
          <linearGradient id={`${pfx}-agt-trunk`} gradientUnits="userSpaceOnUse" x1="268" y1="85" x2="344" y2="85">
            <stop offset="0%" stopColor={C.ink} stopOpacity="0.92" />
            <stop offset="62%" stopColor={C.ink} stopOpacity="0.58" />
            <stop offset="100%" stopColor={C.ink} stopOpacity="0" />
          </linearGradient>
        }
      >
        <line x1="22" y1="85" x2="344" y2="85" stroke={C.faint} strokeDasharray="3 5" />
        <line x1="254" y1="30" x2="254" y2="140" stroke={C.hair} strokeWidth="0.85" strokeDasharray="2.5 4" />

        <g fill="none" strokeLinecap="round">
          <path
            d="M 48 85 C 76 85, 80 42, 112 42 L 188 42 C 216 42, 224 76, 244 82"
            stroke={C.terracotta}
            strokeOpacity="0.88"
            strokeWidth="1.35"
          />
          <path d="M 48 85 L 244 85" stroke={C.ink} strokeOpacity="0.72" strokeWidth="1.3" />
          <path
            d="M 122 85 C 134 85, 138 64, 156 64 C 174 64, 178 85, 190 85"
            stroke={C.vermilion}
            strokeOpacity="0.90"
            strokeWidth="1.2"
          />
          <path
            d="M 48 85 C 78 85, 86 126, 126 126 L 198 126 C 222 126, 228 94, 244 88"
            stroke={C.indigo}
            strokeOpacity="0.86"
            strokeWidth="1.35"
          />
          <path
            d="M 118 42 C 134 42, 134 126, 154 126"
            stroke={C.gold}
            strokeOpacity="0.58"
            strokeWidth="0.95"
            strokeDasharray="2.5 3.5"
          />
        </g>

        <g transform="translate(42, 85)">
          <circle r="11" stroke={C.hair} strokeWidth="0.85" />
          <circle r="5.5" fill={C.surface} stroke={C.ink} strokeWidth="1.35" />
          <circle r="1.8" fill={C.ink} />
        </g>

        <circle cx="118" cy="42" r="4.2" fill={C.surface} stroke={C.terracotta} strokeWidth="1.3" />
        <circle cx="182" cy="42" r="3.4" fill={C.surface} stroke={C.terracotta} strokeWidth="1.2" />
        <circle cx="156" cy="64" r="3.2" fill={C.surface} stroke={C.vermilion} strokeWidth="1.25" />
        <circle cx="154" cy="126" r="3.8" fill={C.surface} stroke={C.gold} strokeWidth="1.25" />
        <circle cx="198" cy="126" r="4.2" fill={C.surface} stroke={C.indigo} strokeWidth="1.3" />

        <g transform="translate(254, 85)">
          <polygon
            points="0,-16 16,0 0,16 -16,0"
            fill={C.surface}
            stroke={C.ink}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <polygon
            points="0,-8 8,0 0,8 -8,0"
            fill={C.vermilion}
            fillOpacity={isPaper ? 0.14 : 0.22}
            stroke={C.vermilion}
            strokeWidth="1.1"
          />
          <circle r="1.9" fill={isPaper ? C.vermilion : C.ink} />
        </g>

        <line x1="270" y1="85" x2="344" y2="85" stroke={`url(#${pfx}-agt-trunk)`} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="304" cy="85" r="3.6" fill={C.surface} stroke={C.terracotta} strokeWidth="1.15" />
      </PlateFrame>
    )
  }

  if (id === 'optics') {
    const speckles: [number, number, number][] = [
      [-40, -28, 1.3], [-24, -40, 1.0], [34, -30, 1.4], [42, -12, 1.1],
      [-42, 22, 1.1], [-22, 38, 1.4], [28, 34, 1.2], [44, 16, 0.95],
    ]
    return (
      <PlateFrame
        defs={
          <>
            <linearGradient id={`${pfx}-opt-glass`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={C.ink} stopOpacity={isPaper ? 0.08 : 0.16} />
              <stop offset="52%" stopColor={C.indigo} stopOpacity={isPaper ? 0.05 : 0.06} />
              <stop offset="100%" stopColor={C.surface} stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id={`${pfx}-opt-fade`} gradientUnits="userSpaceOnUse" x1="258" y1="0" x2="346" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="76%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <mask id={`${pfx}-opt-ray-mask`}>
              <rect x="256" y="30" width="92" height="114" fill={`url(#${pfx}-opt-fade)`} />
            </mask>
          </>
        }
      >
        <g transform="translate(94, 85)">
          <line x1="-54" y1="0" x2="54" y2="0" stroke={C.faint} strokeDasharray="3 4" />
          <line x1="0" y1="-50" x2="0" y2="50" stroke={C.faint} strokeDasharray="3 4" />
          {speckles.map(([sx, sy, sr], idx) => (
            <circle key={idx} cx={sx} cy={sy} r={sr} fill={idx % 3 === 0 ? C.terracotta : C.ink} fillOpacity="0.45" />
          ))}
          <circle r="44" stroke={C.hair} strokeWidth="0.95" />
          <ellipse cx="-5" cy="-4" rx="33" ry="28" stroke={C.terracotta} strokeOpacity="0.72" strokeWidth="1.15" />
          <ellipse cx="-8" cy="-6" rx="21" ry="17" stroke={C.ink} strokeOpacity="0.82" strokeWidth="1.2" />
          <ellipse cx="-10" cy="-7" rx="9.5" ry="7.5" stroke={C.vermilion} strokeWidth="1.45" />
          <circle cx="-11" cy="-7.5" r="1.8" fill={isPaper ? C.vermilion : C.ink} />
        </g>

        <g transform="translate(0, 7)">
          <line x1="166" y1="88" x2="214" y2="78" stroke={C.ink} strokeWidth="1.85" strokeLinecap="round" />
          <polygon points="214,78 249,70 256,84" fill={C.ink} fillOpacity={isPaper ? 0.06 : 0.10} />
          <g mask={`url(#${pfx}-opt-ray-mask)`}>
            <line x1="248" y1="70" x2="344" y2="46" stroke={C.vermilion} strokeWidth="1.95" strokeLinecap="round" />
            <line x1="251" y1="75" x2="344" y2="63" stroke={C.terracotta} strokeWidth="1.95" strokeLinecap="round" />
            <line x1="254" y1="80" x2="344" y2="80" stroke={C.gold} strokeWidth="1.95" strokeLinecap="round" />
            <line x1="257" y1="85" x2="344" y2="97" stroke={C.indigo} strokeWidth="1.95" strokeLinecap="round" />
          </g>
          <polygon
            points="236,36 272,110 200,110"
            fill={`url(#${pfx}-opt-glass)`}
            stroke={C.ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line x1="234" y1="45" x2="210" y2="101" stroke={C.ink} strokeOpacity="0.24" strokeWidth="0.9" strokeLinecap="round" />
        </g>
      </PlateFrame>
    )
  }

  const buildWave = (amp: number, freq: number, phase: number, sigma: number) => {
    const pts: string[] = []
    const steps = 84
    const x0 = 26
    const w = 308
    const y0 = 114
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const d = (u - 0.5) / sigma
      const env = Math.exp(-d * d)
      const y = y0 - amp * env * Math.sin(Math.PI * 2 * freq * (u - 0.5) + phase)
      const x = x0 + u * w
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    }
    return pts.join(' ')
  }

  const relayNodes = [
    { x: 42, col: C.ink },
    { x: 112, col: C.indigo },
    { x: 184, col: C.terracotta },
    { x: 256, col: C.gold },
    { x: 318, col: C.vermilion },
  ]
  const subSegments = [
    { x: 38, w: 56, stroke: C.soft, fill: C.faint },
    { x: 104, w: 82, stroke: C.terracotta, fill: isPaper ? 'rgba(179,98,54,0.10)' : 'rgba(240,168,136,0.12)' },
    { x: 196, w: 68, stroke: C.gold, fill: isPaper ? 'rgba(143,108,56,0.10)' : 'rgba(204,177,132,0.10)' },
    { x: 274, w: 48, stroke: C.indigo, fill: isPaper ? 'rgba(58,80,120,0.09)' : 'rgba(109,134,188,0.08)' },
  ]

  return (
    <PlateFrame
      defs={
        <>
          <linearGradient id={`${pfx}-utl-wave-fade`} gradientUnits="userSpaceOnUse" x1="26" y1="0" x2="334" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="12%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="88%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <mask id={`${pfx}-utl-wave-mask`}>
            <rect x="24" y="84" width="312" height="60" fill={`url(#${pfx}-utl-wave-fade)`} />
          </mask>
        </>
      }
    >
      <g>
        <line x1="26" y1="70" x2="334" y2="70" stroke={C.hair} strokeWidth="0.9" />
        <path d="M 42 70 Q 113 30 184 70" stroke={C.indigo} strokeOpacity="0.72" strokeWidth="1.15" />
        <path d="M 112 70 Q 184 26 256 70" stroke={C.gold} strokeOpacity="0.68" strokeWidth="1.1" />
        <path d="M 184 70 Q 251 36 318 70" stroke={C.terracotta} strokeOpacity="0.78" strokeWidth="1.2" />
        <path d="M 42 70 Q 180 -6 318 70" stroke={C.vermilion} strokeOpacity="0.92" strokeWidth="1.5" />
        <circle cx="180" cy="32" r="4.5" fill={C.surface} stroke={C.vermilion} strokeWidth="1.2" />
        <circle cx="180" cy="32" r="1.6" fill={isPaper ? C.vermilion : C.ink} />
        {relayNodes.map((n, i) => (
          <g key={i} transform={`translate(${n.x}, 70)`}>
            <circle r="4.2" fill={C.surface} stroke={n.col} strokeWidth="1.25" />
            <circle r="1.4" fill={n.col} />
          </g>
        ))}
      </g>

      <g mask={`url(#${pfx}-utl-wave-mask)`}>
        <line x1="26" y1="114" x2="334" y2="114" stroke={C.faint} strokeDasharray="3 5" />
        <path d={buildWave(14, 2.5, Math.PI * 0.5, 0.34)} stroke={C.indigo} strokeOpacity="0.68" strokeWidth="1.05" strokeLinecap="round" />
        <path d={buildWave(20, 2.5, 0, 0.28)} stroke={C.terracotta} strokeOpacity="0.88" strokeWidth="1.3" strokeLinecap="round" />
        <path d={buildWave(16, 4.0, Math.PI * 0.5, 0.24)} stroke={C.ink} strokeOpacity="0.88" strokeWidth="1.3" strokeLinecap="round" />
      </g>

      <g>
        <line x1="26" y1="145" x2="334" y2="145" stroke={C.faint} strokeWidth="0.8" />
        {subSegments.map((seg, i) => (
          <rect
            key={i}
            x={seg.x}
            y="141"
            width={seg.w}
            height="8"
            rx="1.5"
            fill={seg.fill}
            stroke={seg.stroke}
            strokeWidth="0.95"
          />
        ))}
      </g>
    </PlateFrame>
  )
}

// Archival ink-on-cotton-paper copperplate diagrams rendered directly inside the monograph masthead
// (borderless transparent ground, espresso charcoal + vermilion seal + Prussian indigo inks).
const PAPER_INK = {
  ink: '#221b15',
  muted: 'rgba(34,27,21,0.58)',
  subtle: 'rgba(34,27,21,0.34)',
  hair: 'rgba(34,27,21,0.16)',
  wash: 'rgba(34,27,21,0.038)',
  paper: '#f1e9da',
  vermilion: '#a8372a',
  vermilionWash: 'rgba(168,55,42,0.09)',
  indigo: '#3a5078',
  indigoWash: 'rgba(58,80,120,0.08)',
  ochre: '#9a6938',
}

export function WorkSchematic({
  slug,
  fallbackId,
}: {
  slug?: string
  fallbackId: WorkSection['id']
}) {
  const K = PAPER_INK

  if (slug === 'a-share-research-skill') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        {[34, 68, 102].map((y) => (
          <line key={y} x1="16" y1={y} x2="204" y2={y} stroke={K.hair} strokeDasharray="2.5 4" />
        ))}
        {[
          { x: 30, hi: 52, lo: 106, top: 68, bot: 96, up: true },
          { x: 54, hi: 48, lo: 94, top: 58, bot: 82, up: false },
          { x: 78, hi: 42, lo: 88, top: 50, bot: 78, up: true },
          { x: 102, hi: 34, lo: 78, top: 44, bot: 66, up: true },
          { x: 126, hi: 40, lo: 86, top: 52, bot: 74, up: false },
          { x: 150, hi: 28, lo: 72, top: 38, bot: 62, up: true },
          { x: 174, hi: 22, lo: 62, top: 30, bot: 52, up: true },
        ].map((c, idx) => (
          <g key={idx}>
            <line x1={c.x} y1={c.hi} x2={c.x} y2={c.lo} stroke={c.up ? K.vermilion : K.indigo} strokeWidth="1.25" />
            <rect
              x={c.x - 4.5}
              y={c.top}
              width="9"
              height={c.bot - c.top}
              rx="1"
              fill={c.up ? K.vermilion : K.paper}
              fillOpacity={c.up ? 0.85 : 1}
              stroke={c.up ? K.vermilion : K.indigo}
              strokeWidth="1.05"
            />
          </g>
        ))}
        <line x1="216" y1="22" x2="216" y2="124" stroke={K.hair} strokeDasharray="2.5 3.5" />
        <g transform="translate(230, 22)">
          <text x="0" y="14" fill={K.vermilion} fontSize="8.5" fontFamily="monospace" letterSpacing="1.4" fontWeight="600">
            PROVENANCE
          </text>
          <line x1="0" y1="22" x2="112" y2="22" stroke={K.hair} />
          <text x="0" y="42" fill={K.ink} fontSize="9" fontFamily="monospace">ID   FAIL-CLOSED</text>
          <text x="0" y="61" fill={K.muted} fontSize="9" fontFamily="monospace">DATE AS-OF VER.</text>
          <text x="0" y="80" fill={K.indigo} fontSize="9" fontFamily="monospace" fontWeight="600">GATE SUPPORTED</text>
          <text x="0" y="99" fill={K.ochre} fontSize="8.5" fontFamily="monospace">VERIFIED CLI</text>
        </g>
        <text x="16" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
          EVIDENCE / RESULT CONTRACT
        </text>
      </svg>
    )
  }

  if (slug === 'vllm-dsf-rearguard') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(18, 26)">
          {[0, 1].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <g key={`${row}-${col}`} transform={`translate(${col * 46}, ${row * 46})`}>
                <rect
                  width="36"
                  height="34"
                  rx="3"
                  fill={row === 0 ? K.wash : K.vermilionWash}
                  stroke={row === 0 ? K.indigo : K.vermilion}
                  strokeWidth="1.15"
                />
                <text x="18" y="20" textAnchor="middle" fill={K.ink} fontSize="8.5" fontFamily="monospace" fontWeight="600">
                  A{row * 4 + col}
                </text>
              </g>
            ))
          )}
          {[18, 64, 110, 156].map((x) => (
            <line key={x} x1={x} y1="34" x2={x} y2="46" stroke={K.subtle} strokeWidth="1.1" />
          ))}
        </g>
        <line x1="208" y1="24" x2="208" y2="122" stroke={K.hair} strokeDasharray="2.5 3.5" />
        <g transform="translate(224, 30)">
          <text x="0" y="14" fill={K.vermilion} fontSize="9" fontFamily="monospace" fontWeight="700" letterSpacing="0.8">
            1M CONTEXT
          </text>
          <line x1="0" y1="22" x2="114" y2="22" stroke={K.hair} />
          <text x="0" y="42" fill={K.ink} fontSize="9" fontFamily="monospace">TP4 / DP2 / EP8</text>
          <text x="0" y="61" fill={K.ochre} fontSize="9" fontFamily="monospace">723/723 MATRIX</text>
          <text x="0" y="80" fill={K.indigo} fontSize="9" fontFamily="monospace" fontWeight="600">GPQA 91.54%</text>
        </g>
        <text x="18" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">
          8× A100 SXM4 80GB · SHA256 GUARDED
        </text>
      </svg>
    )
  }

  if (slug === 'dag-skill') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <line x1="20" y1="78" x2="340" y2="78" stroke={K.hair} strokeDasharray="3 5" />
        <g stroke={K.indigo} strokeOpacity="0.78" strokeWidth="1.35">
          <path d="M 56 78 C 86 78, 94 42, 128 42" />
          <path d="M 56 78 C 86 78, 94 114, 128 114" />
          <path d="M 148 42 C 180 42, 186 64, 214 70" />
          <path d="M 148 114 C 180 114, 186 92, 214 86" />
          <path d="M 236 78 L 296 78" stroke={K.vermilion} strokeWidth="1.65" />
        </g>
        <circle cx="46" cy="78" r="10" fill={K.paper} stroke={K.ink} strokeWidth="1.35" />
        <circle cx="46" cy="78" r="3" fill={K.ink} />
        <rect x="122" y="31" width="28" height="22" rx="3" fill={K.paper} stroke={K.ochre} strokeWidth="1.25" />
        <rect x="122" y="103" width="28" height="22" rx="3" fill={K.paper} stroke={K.indigo} strokeWidth="1.25" />
        <polygon points="224,60 242,78 224,96 206,78" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.4" />
        <circle cx="224" cy="78" r="3.4" fill={K.vermilion} />
        <circle cx="310" cy="78" r="13" fill={K.paper} stroke={K.ink} strokeWidth="1.35" />
        <path d="M 304 78 L 308 82 L 317 73" stroke={K.vermilion} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <text x="20" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
          SPEC → TICKET DAG → CAS GATE
        </text>
      </svg>
    )
  }

  if (slug === 'dsh-plugins') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="20" y="24" width="146" height="94" rx="4" fill={K.wash} stroke={K.vermilion} strokeOpacity="0.62" strokeWidth="1.15" />
        <text x="34" y="46" fill={K.ink} fontSize="9.5" fontFamily="monospace" fontWeight="700">title-template</text>
        <text x="34" y="65" fill={K.ochre} fontSize="8.5" fontFamily="monospace">512 → 1024 → 2048</text>
        <text x="34" y="83" fill={K.muted} fontSize="8.5" fontFamily="monospace">forceRoleless</text>
        <line x1="34" y1="96" x2="108" y2="96" stroke={K.vermilion} strokeOpacity="0.45" />
        <text x="34" y="109" fill={K.vermilion} fontSize="8" fontFamily="monospace" letterSpacing="0.6">session-title</text>

        <rect x="192" y="24" width="146" height="94" rx="4" fill={K.indigoWash} stroke={K.indigo} strokeOpacity="0.58" strokeWidth="1.15" />
        <text x="206" y="46" fill={K.ink} fontSize="9.5" fontFamily="monospace" fontWeight="700">video-intake</text>
        <text x="206" y="65" fill={K.indigo} fontSize="8.5" fontFamily="monospace">CAPABILITY PROBE</text>
        <text x="206" y="83" fill={K.muted} fontSize="8.5" fontFamily="monospace">ISOLATED BUNDLE</text>
        <line x1="206" y1="96" x2="282" y2="96" stroke={K.indigo} strokeOpacity="0.42" />
        <text x="206" y="109" fill={K.indigo} fontSize="8" fontFamily="monospace" letterSpacing="0.6">ZERO SHARED</text>

        <text x="20" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">
          CORDIS · SELF-CONTAINED DSH BUNDLES
        </text>
      </svg>
    )
  }

  if (slug === 'agent-recipes') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="20" y="44" width="104" height="66" rx="4" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.25" />
        <text x="72" y="68" textAnchor="middle" fill={K.ink} fontSize="9.5" fontFamily="monospace" fontWeight="700">AGENTS.md</text>
        <text x="72" y="84" textAnchor="middle" fill={K.ochre} fontSize="8.5" fontFamily="monospace">skills · mcps</text>
        <text x="72" y="99" textAnchor="middle" fill={K.muted} fontSize="8" fontFamily="monospace">Bun / TS</text>
        {[
          { y: 28, label: 'CODEX' },
          { y: 56, label: 'CLAUDE' },
          { y: 84, label: 'DSH' },
          { y: 112, label: 'CURSOR' },
        ].map((t) => (
          <g key={t.label}>
            <path d={`M 124 77 C 164 77, 178 ${t.y + 9}, 224 ${t.y + 9}`} stroke={K.subtle} strokeWidth="1.2" />
            <rect x="224" y={t.y - 2} width="108" height="22" rx="3" fill={K.wash} stroke={K.hair} strokeWidth="1" />
            <circle cx="236" cy={t.y + 9} r="2.6" fill={K.indigo} />
            <text x="247" y={t.y + 12} fill={K.ink} fontSize="9" fontFamily="monospace" letterSpacing="1">{t.label}</text>
          </g>
        ))}
        <text x="20" y="154" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">
          COMMIT-PINNED SKILLS · CROSS-HARNESS
        </text>
      </svg>
    )
  }

  if (slug === 'speckle-transformer') {
    // Copperplate optical diagram: stochastic speckle field -> SpT-UNet non-local attention -> reconstructed phase contour
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(20, 26)">
          <rect width="74" height="74" rx="3" fill={K.wash} stroke={K.hair} strokeWidth="1" />
          {[
            [14, 18, 2.3], [28, 14, 1.5], [46, 22, 2.6], [60, 16, 1.8],
            [20, 38, 1.9], [38, 34, 2.9], [56, 40, 2.1], [26, 56, 2.4],
            [44, 58, 1.7], [62, 56, 2.2], [14, 62, 1.5], [52, 12, 1.4],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i % 3 === 0 ? K.vermilion : K.ink} fillOpacity={i % 3 === 0 ? 0.85 : 0.62} />
          ))}
          <text x="37" y="92" textAnchor="middle" fill={K.muted} fontSize="8" fontFamily="monospace" letterSpacing="0.8">SPECKLE</text>
        </g>

        <line x1="100" y1="63" x2="132" y2="63" stroke={K.subtle} strokeWidth="1.25" strokeDasharray="2.5 3" />

        <g transform="translate(138, 30)">
          <rect width="84" height="66" rx="3" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.2" />
          {/* Delicate non-local self-attention arcs inside transformer block */}
          <path d="M 12 52 Q 42 36 72 52" stroke={K.vermilion} strokeOpacity="0.35" strokeWidth="0.85" />
          <path d="M 12 16 Q 42 30 72 16" stroke={K.indigo} strokeOpacity="0.35" strokeWidth="0.85" />
          <text x="42" y="33" textAnchor="middle" fill={K.ink} fontSize="9.5" fontFamily="monospace" fontWeight="700">SpT-UNet</text>
          <text x="42" y="47" textAnchor="middle" fill={K.vermilion} fontSize="7.5" fontFamily="monospace" letterSpacing="0.8">NON-LOCAL</text>
        </g>

        <line x1="228" y1="63" x2="258" y2="63" stroke={K.vermilion} strokeWidth="1.4" />

        <g transform="translate(264, 26)">
          <rect width="74" height="74" rx="3" fill={K.wash} stroke={K.indigo} strokeOpacity="0.52" strokeWidth="1" />
          {/* Precision topographic harmonic reconstruction contours (replaces cartoon smiley) */}
          <line x1="37" y1="10" x2="37" y2="64" stroke={K.hair} strokeDasharray="2 3" />
          <line x1="10" y1="37" x2="64" y2="37" stroke={K.hair} strokeDasharray="2 3" />
          <ellipse cx="37" cy="37" rx="22" ry="26" stroke={K.ink} strokeOpacity="0.72" strokeWidth="1.1" />
          <ellipse cx="37" cy="37" rx="14" ry="18" stroke={K.indigo} strokeOpacity="0.8" strokeWidth="1.1" />
          <ellipse cx="37" cy="37" rx="6.5" ry="9" stroke={K.vermilion} strokeWidth="1.25" />
          <circle cx="37" cy="37" r="1.8" fill={K.vermilion} />
          <text x="37" y="92" textAnchor="middle" fill={K.indigo} fontSize="8" fontFamily="monospace" letterSpacing="0.8">PCC &gt; 0.989</text>
        </g>

        <text x="20" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.3">
          OPTO-ELECTRONIC ADV. · VOL.6 NO.2 (2023)
        </text>
      </svg>
    )
  }

  if (slug === 'speckle-sacnn') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(18, 30)">
          <rect width="68" height="68" rx="3" fill={K.wash} stroke={K.hair} />
          {[
            [18, 22, 2.8], [34, 16, 2.1], [50, 26, 2.9], [24, 42, 2.3],
            [42, 40, 3.1], [56, 48, 1.9], [16, 54, 1.9],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i === 4 ? K.vermilion : K.ink} fillOpacity="0.78" />
          ))}
          <text x="34" y="88" textAnchor="middle" fill={K.muted} fontSize="8" fontFamily="monospace">SOURCE</text>
        </g>
        <g stroke={K.subtle} strokeWidth="1.15" fill="none">
          <path d="M 92 64 C 118 64, 126 34, 154 34" />
          <path d="M 92 64 L 154 64" stroke={K.vermilion} strokeWidth="1.5" />
          <path d="M 92 64 C 118 64, 126 94, 154 94" />
        </g>
        <rect x="158" y="18" width="88" height="92" rx="3" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.2" />
        <text x="202" y="44" textAnchor="middle" fill={K.ink} fontSize="10" fontFamily="monospace" fontWeight="700">SACNN</text>
        <text x="202" y="61" textAnchor="middle" fill={K.muted} fontSize="8" fontFamily="monospace">1-TO-ALL</text>
        <text x="202" y="80" textAnchor="middle" fill={K.vermilion} fontSize="12" fontFamily="monospace" fontWeight="700">75×</text>
        <text x="202" y="96" textAnchor="middle" fill={K.muted} fontSize="7.5" fontFamily="monospace">MEMORY</text>
        <g stroke={K.subtle} strokeWidth="1.15" fill="none">
          <path d="M 252 36 C 266 36, 270 30, 284 30" />
          <path d="M 252 64 L 284 64" stroke={K.vermilion} strokeWidth="1.4" />
          <path d="M 252 92 C 266 92, 270 98, 284 98" />
        </g>
        {[[290, 20], [290, 54], [290, 88]].map(([gx, gy], idx) => (
          <g key={idx} transform={`translate(${gx}, ${gy})`}>
            <rect width="46" height="22" rx="3" fill={K.wash} stroke={idx === 1 ? K.indigo : K.hair} strokeWidth="1" />
            <circle cx="11" cy="11" r="2.2" fill={K.vermilion} />
            <circle cx="24" cy="8" r="1.7" fill={K.indigo} />
            <circle cx="34" cy="14" r="1.9" fill={K.ink} fillOpacity="0.7" />
          </g>
        ))}
        <text x="18" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.3">
          OPTICS EXPRESS · VOL.29 NO.22 (2021)
        </text>
      </svg>
    )
  }

  if (slug === 'aberration-prdcnn') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(60, 72)">
          <circle r="44" stroke={K.hair} strokeDasharray="3 4" />
          <g fill="none" stroke={K.indigo} strokeWidth="1.3">
            <path d="M -36 -4 C -34 -28, -6 -38, 14 -32 C 36 -24, 40 -2, 34 18 C 26 38, -6 40, -24 30 C -38 22, -40 8, -36 -4 Z" />
            <path d="M -24 -2 C -22 -18, -4 -25, 10 -20 C 24 -15, 26 2, 21 14 C 14 25, -8 25, -18 18 C -25 12, -26 4, -24 -2 Z" stroke={K.vermilion} />
            <ellipse cx="1" cy="0" rx="8" ry="6" stroke={K.ink} />
          </g>
          <text x="0" y="61" textAnchor="middle" fill={K.muted} fontSize="8" fontFamily="monospace">ZERNIKE</text>
        </g>
        <line x1="110" y1="72" x2="140" y2="72" stroke={K.subtle} strokeWidth="1.3" strokeDasharray="2.5 3" />
        <rect x="144" y="38" width="76" height="68" rx="3" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.2" />
        <text x="182" y="65" textAnchor="middle" fill={K.ink} fontSize="10" fontFamily="monospace" fontWeight="700">PRDCNN</text>
        <text x="182" y="82" textAnchor="middle" fill={K.vermilion} fontSize="8" fontFamily="monospace">PHASE·R</text>
        <line x1="226" y1="72" x2="254" y2="72" stroke={K.vermilion} strokeWidth="1.45" />
        <g transform="translate(300, 72)">
          <circle r="44" stroke={K.hair} strokeDasharray="3 4" />
          <circle r="34" stroke={K.ink} strokeWidth="1.3" fill="none" />
          <circle r="23" stroke={K.indigo} strokeWidth="1.2" fill="none" />
          <circle r="12" stroke={K.vermilion} strokeWidth="1.3" fill="none" />
          <circle r="2.6" fill={K.vermilion} />
          <text x="0" y="61" textAnchor="middle" fill={K.indigo} fontSize="8" fontFamily="monospace">CORRECTED</text>
        </g>
        <text x="18" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.3">
          J. MICROSCOPY · VOL.286 NO.1 (2022)
        </text>
      </svg>
    )
  }

  if (slug === 'densenet-dof') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        {[0, 1, 2, 3].map((col) => (
          <g key={col} transform={`translate(${22 + col * 32}, 30)`}>
            <rect width="24" height="20" rx="2.5" fill={col === 3 ? K.vermilionWash : K.wash} stroke={col === 3 ? K.vermilion : K.ochre} strokeWidth="1.1" />
            <rect y="28" width="24" height="20" rx="2.5" fill={K.wash} stroke={K.indigo} strokeOpacity="0.65" strokeWidth="1.05" />
            <rect y="56" width="24" height="20" rx="2.5" fill={K.wash} stroke={K.hair} strokeWidth="1" />
            {col < 3 && <line x1="24" y1="38" x2="32" y2="38" stroke={K.vermilion} strokeWidth="1.15" />}
          </g>
        ))}
        <text x="80" y="126" textAnchor="middle" fill={K.muted} fontSize="8" fontFamily="monospace">DENSE FEATURE REUSE</text>
        <g transform="translate(174, 28)">
          <line x1="0" y1="54" x2="162" y2="54" stroke={K.hair} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="0" y="50" width="38" height="8" rx="4" fill={K.subtle} fillOpacity="0.35" />
          <rect x="38" y="46" width="122" height="16" rx="8" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.15" />
          {[10, 44, 78, 112, 146].map((x, i) => (
            <line key={i} x1={x} y1="28" x2={x} y2="80" stroke={i >= 1 && i <= 3 ? K.indigo : K.hair} strokeWidth="1.2" />
          ))}
          <text x="98" y="102" textAnchor="middle" fill={K.vermilion} fontSize="8" fontFamily="monospace">EXTENDED DOF</text>
        </g>
        <text x="20" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.3">
          ACTA OPTICA SINICA · VOL.42 NO.4 (2022)
        </text>
      </svg>
    )
  }

  if (slug === 'clash-pooling') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(84, 74)">
          <circle r="44" stroke={K.hair} strokeDasharray="3 4" />
          <circle r="24" stroke={K.subtle} />
          <circle r="4.2" fill={K.vermilion} />
          {[
            [32, -26, 'JP', K.ochre],
            [38, 18, 'SG', K.ink],
            [-34, -22, 'US', K.indigo],
            [-28, 30, 'HK', K.vermilion],
          ].map(([cx, cy, code, col], idx) => (
            <g key={idx}>
              <line x1="0" y1="0" x2={cx as number} y2={cy as number} stroke={K.hair} strokeWidth="1" />
              <circle cx={cx as number} cy={cy as number} r="3.8" fill={col as string} />
              <text x={(cx as number) + 8} y={(cy as number) + 3} fill={K.ink} fontSize="8" fontFamily="monospace">
                {code as string}
              </text>
            </g>
          ))}
        </g>
        <line x1="168" y1="26" x2="168" y2="122" stroke={K.hair} strokeDasharray="2.5 3.5" />
        <g transform="translate(186, 32)">
          <text x="0" y="16" fill={K.vermilion} fontSize="9.5" fontFamily="monospace" fontWeight="700">0.05s HOT RELOAD</text>
          <line x1="0" y1="25" x2="146" y2="25" stroke={K.hair} />
          <text x="0" y="45" fill={K.ink} fontSize="8.5" fontFamily="monospace">ZERO DISCONNECT</text>
          <text x="0" y="63" fill={K.ochre} fontSize="8.5" fontFamily="monospace">GLOBAL → POOL → NODE</text>
          <text x="0" y="81" fill={K.indigo} fontSize="8" fontFamily="monospace">LIVE EXIT-IP</text>
        </g>
        <text x="20" y="150" fill={K.muted} fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">
          MIHOMO CORE · DETERMINISTIC REGIONAL POOLS
        </text>
      </svg>
    )
  }

  return <SectionSchematic id={fallbackId} tone="paper" />
}
