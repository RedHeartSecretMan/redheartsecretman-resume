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

  if (slug === 'vllm-oxide') {
    const lanes = [
      { y: 30, label: 'R0', pW: 20, dW: 40 },
      { y: 48, label: 'R1', pW: 14, dW: 50 },
      { y: 66, label: 'R2', pW: 26, dW: 28 },
      { y: 84, label: 'R3', pW: 18, dW: 44 },
    ]
    const kvBlocks = [
      { col: 0, row: 0, shared: true },
      { col: 1, row: 0, shared: true },
      { col: 2, row: 0, shared: false },
      { col: 3, row: 0, shared: false },
      { col: 0, row: 1, shared: true },
      { col: 1, row: 1, shared: false },
      { col: 2, row: 1, shared: false },
      { col: 3, row: 1, shared: false },
    ]
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        {lanes.map((lane) => (
          <g key={lane.label} transform={`translate(0, ${lane.y})`}>
            <text
              x="16"
              y="5"
              fill={K.muted}
              fontSize="8.2"
              dominantBaseline="central"
              className="plt-tech"
            >
              {lane.label}
            </text>
            <rect x="34" y="1" width={lane.pW} height="8" rx="1.5" fill={K.indigoWash} stroke={K.indigo} strokeWidth="0.95" />
            <rect x={36 + lane.pW} y="1" width={lane.dW} height="8" rx="1.5" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="0.95" />
            <line x1={38 + lane.pW + lane.dW} y1="5" x2="112" y2="5" stroke={K.hair} strokeDasharray="2 2.5" strokeWidth="0.9" />
          </g>
        ))}
        <text x="68" y="114" textAnchor="middle" fill={K.muted} fontSize="9.2">
          Continuous Batch
        </text>

        <g transform="translate(114, 30)">
          {kvBlocks.map((b) => (
            <rect
              key={`${b.row}-${b.col}`}
              x={b.col * 20}
              y={b.row * 34}
              width="16"
              height="26"
              rx="2"
              fill={b.shared ? K.indigoWash : b.col === 3 && b.row === 1 ? K.wash : K.vermilionWash}
              stroke={b.shared ? K.indigo : b.col === 3 && b.row === 1 ? K.hair : K.vermilion}
              strokeWidth="1.05"
            />
          ))}
          <text x="38" y="84" textAnchor="middle" fill={K.indigo} fontSize="9.2">
            Paged KV
          </text>
        </g>

        <line x1="202" y1="22" x2="202" y2="126" stroke={K.hair} strokeDasharray="2.5 3.5" />
        <g transform="translate(216, 28)">
          <text x="0" y="12" fill={K.vermilion} fontSize="10.5" fontWeight="600" letterSpacing="0.03em">
            Paged KV · Rust
          </text>
          <line x1="0" y1="21" x2="128" y2="21" stroke={K.hair} />
          <text x="0" y="42" fill={K.muted} fontSize="8" className="plt-tech">STACK</text>
          <text x="42" y="42" fill={K.ink} fontSize="9.5">Candle · CUDA</text>
          <text x="0" y="62" fill={K.muted} fontSize="8" className="plt-tech">BATCH</text>
          <text x="42" y="62" fill={K.ochre} fontSize="9.5">Chunked · CoW</text>
          <text x="0" y="82" fill={K.muted} fontSize="8" className="plt-tech">4-REQ</text>
          <text x="42" y="82" fill={K.indigo} fontSize="9.5" fontWeight="600">115.82 tok/s</text>
        </g>

        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          Qwen3-0.6B · BF16 · Continuous Batching
        </text>
      </svg>
    )
  }

  if (slug === 'a-share-research-skill') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        {[34, 68, 102].map((y) => (
          <line key={y} x1="16" y1={y} x2="190" y2={y} stroke={K.hair} strokeDasharray="2.5 4" />
        ))}
        {[
          { x: 28, hi: 52, lo: 106, top: 68, bot: 96, up: true },
          { x: 52, hi: 48, lo: 94, top: 58, bot: 82, up: false },
          { x: 76, hi: 42, lo: 88, top: 50, bot: 78, up: true },
          { x: 100, hi: 34, lo: 78, top: 44, bot: 66, up: true },
          { x: 124, hi: 40, lo: 86, top: 52, bot: 74, up: false },
          { x: 148, hi: 28, lo: 72, top: 38, bot: 62, up: true },
          { x: 172, hi: 22, lo: 62, top: 30, bot: 52, up: true },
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
        <line x1="204" y1="22" x2="204" y2="126" stroke={K.hair} strokeDasharray="2.5 3.5" />
        <g transform="translate(218, 28)">
          <text x="0" y="12" fill={K.vermilion} fontSize="10.5" fontWeight="600" letterSpacing="0.03em">
            Provenance
          </text>
          <line x1="0" y1="21" x2="126" y2="21" stroke={K.hair} />
          <text x="0" y="42" fill={K.muted} fontSize="8" className="plt-tech">ID</text>
          <text x="40" y="42" fill={K.ink} fontSize="9.5">Fail-Closed</text>
          <text x="0" y="61" fill={K.muted} fontSize="8" className="plt-tech">DATE</text>
          <text x="40" y="61" fill={K.muted} fontSize="9.5">As-Of Stamped</text>
          <text x="0" y="80" fill={K.muted} fontSize="8" className="plt-tech">GATE</text>
          <text x="40" y="80" fill={K.indigo} fontSize="9.5" fontWeight="600">Supported</text>
          <text x="0" y="99" fill={K.muted} fontSize="8" className="plt-tech">CLI</text>
          <text x="40" y="99" fill={K.ochre} fontSize="9.5">Evidence First</text>
        </g>
        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          Deterministic A-Share Evidence Contract
        </text>
      </svg>
    )
  }

  if (slug === 'vllm-dsf-rearguard') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(18, 28)">
          {[0, 1].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <g key={`${row}-${col}`} transform={`translate(${col * 44}, ${row * 44})`}>
                <rect
                  width="36"
                  height="34"
                  rx="3"
                  fill={row === 0 ? K.wash : K.vermilionWash}
                  stroke={row === 0 ? K.indigo : K.vermilion}
                  strokeWidth="1.15"
                />
                <text
                  x="18"
                  y="17"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={K.ink}
                  fontSize="8.5"
                  fontWeight="600"
                  className="plt-tech"
                >
                  A{row * 4 + col}
                </text>
              </g>
            ))
          )}
          {[18, 62, 106, 150].map((x) => (
            <line key={x} x1={x} y1="34" x2={x} y2="44" stroke={K.subtle} strokeWidth="1.1" />
          ))}
        </g>
        <line x1="202" y1="22" x2="202" y2="126" stroke={K.hair} strokeDasharray="2.5 3.5" />
        <g transform="translate(216, 28)">
          <text x="0" y="12" fill={K.vermilion} fontSize="10.5" fontWeight="600" letterSpacing="0.03em">
            1M Context
          </text>
          <line x1="0" y1="21" x2="128" y2="21" stroke={K.hair} />
          <text x="0" y="42" fill={K.muted} fontSize="8" className="plt-tech">TOPO</text>
          <text x="46" y="42" fill={K.ink} fontSize="8.6" className="plt-tech">TP4 · DP2 · EP8</text>
          <text x="0" y="62" fill={K.muted} fontSize="8" className="plt-tech">MATRIX</text>
          <text x="46" y="62" fill={K.ochre} fontSize="9.5">723 / 723 Pass</text>
          <text x="0" y="82" fill={K.muted} fontSize="8" className="plt-tech">GPQA</text>
          <text x="46" y="82" fill={K.indigo} fontSize="9.5" fontWeight="600">91.54%</text>
        </g>
        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          8× A100 SXM4 80GB · SHA-256 Guarded
        </text>
      </svg>
    )
  }

  if (slug === 'dag-skill') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <line x1="20" y1="66" x2="340" y2="66" stroke={K.hair} strokeDasharray="3 5" />
        <g stroke={K.indigo} strokeOpacity="0.78" strokeWidth="1.35">
          <path d="M 56 66 C 86 66, 94 33, 122 33" />
          <path d="M 56 66 C 86 66, 94 99, 122 99" />
          <path d="M 150 33 C 180 33, 186 52, 214 58" />
          <path d="M 150 99 C 180 99, 186 80, 214 74" />
          <path d="M 242 66 L 296 66" stroke={K.vermilion} strokeWidth="1.65" />
        </g>
        <circle cx="46" cy="66" r="10" fill={K.paper} stroke={K.ink} strokeWidth="1.35" />
        <circle cx="46" cy="66" r="3" fill={K.ink} />
        <rect x="122" y="22" width="28" height="22" rx="3" fill={K.paper} stroke={K.ochre} strokeWidth="1.25" />
        <text x="136" y="33" textAnchor="middle" dominantBaseline="central" fill={K.ochre} fontSize="8.2" fontWeight="600" className="plt-tech">
          T1
        </text>
        <rect x="122" y="88" width="28" height="22" rx="3" fill={K.paper} stroke={K.indigo} strokeWidth="1.25" />
        <text x="136" y="99" textAnchor="middle" dominantBaseline="central" fill={K.indigo} fontSize="8.2" fontWeight="600" className="plt-tech">
          T2
        </text>
        <polygon points="224,48 242,66 224,84 206,66" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.4" />
        <circle cx="224" cy="66" r="3.4" fill={K.vermilion} />
        <circle cx="310" cy="66" r="13" fill={K.paper} stroke={K.ink} strokeWidth="1.35" />
        <path d="M 304 66 L 308 70 L 317 61" stroke={K.vermilion} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />

        <text x="46" y="126" textAnchor="middle" fill={K.muted} fontSize="9.2">Spec</text>
        <text x="136" y="126" textAnchor="middle" fill={K.muted} fontSize="9.2">Tickets</text>
        <text x="224" y="126" textAnchor="middle" fill={K.vermilion} fontSize="9.2">CAS Gate</text>
        <text x="310" y="126" textAnchor="middle" fill={K.ink} fontSize="9.2">Accept</text>

        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          Spec → Ticket DAG → Isolated Review
        </text>
      </svg>
    )
  }

  if (slug === 'dsh-plugins') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="18" y="22" width="152" height="102" rx="4" fill={K.wash} stroke={K.vermilion} strokeOpacity="0.62" strokeWidth="1.15" />
        <text x="32" y="46" fill={K.ink} fontSize="9.8" fontWeight="600" className="plt-tech">title-template</text>
        <text x="32" y="68" fill={K.ochre} fontSize="8.8" className="plt-tech">512 → 1024 → 2048</text>
        <text x="32" y="87" fill={K.muted} fontSize="8.6" className="plt-tech">forceRoleless</text>
        <line x1="32" y1="99" x2="118" y2="99" stroke={K.vermilion} strokeOpacity="0.45" />
        <text x="32" y="113" fill={K.vermilion} fontSize="9" className="plt-italic">Session Title Hook</text>

        <rect x="190" y="22" width="152" height="102" rx="4" fill={K.indigoWash} stroke={K.indigo} strokeOpacity="0.58" strokeWidth="1.15" />
        <text x="204" y="46" fill={K.ink} fontSize="9.8" fontWeight="600" className="plt-tech">video-intake</text>
        <text x="204" y="68" fill={K.indigo} fontSize="9.5">Capability Probe</text>
        <text x="204" y="87" fill={K.muted} fontSize="9.5">Isolated Bundle</text>
        <line x1="204" y1="99" x2="290" y2="99" stroke={K.indigo} strokeOpacity="0.42" />
        <text x="204" y="113" fill={K.indigo} fontSize="9" className="plt-italic">Zero Shared Runtime</text>

        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          Cordis · Self-Contained DSH Bundles
        </text>
      </svg>
    )
  }

  if (slug === 'agent-recipes') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="20" y="42" width="108" height="68" rx="4" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.25" />
        <text x="74" y="62" textAnchor="middle" dominantBaseline="central" fill={K.ink} fontSize="9.8" fontWeight="600" className="plt-tech">
          AGENTS.md
        </text>
        <text x="74" y="79" textAnchor="middle" dominantBaseline="central" fill={K.ochre} fontSize="8.4" className="plt-tech">
          skills · mcps
        </text>
        <text x="74" y="95" textAnchor="middle" dominantBaseline="central" fill={K.muted} fontSize="8.8" className="plt-italic">
          Bun · TypeScript
        </text>
        {[
          { y: 22, label: 'Codex' },
          { y: 50, label: 'Claude' },
          { y: 78, label: 'DSH' },
          { y: 106, label: 'Cursor' },
        ].map((t) => (
          <g key={t.label}>
            <path d={`M 128 76 C 166 76, 180 ${t.y + 11}, 224 ${t.y + 11}`} stroke={K.subtle} strokeWidth="1.2" />
            <rect x="224" y={t.y} width="108" height="22" rx="3" fill={K.wash} stroke={K.hair} strokeWidth="1" />
            <circle cx="238" cy={t.y + 11} r="2.6" fill={K.indigo} />
            <text x="250" y={t.y + 11} dominantBaseline="central" fill={K.ink} fontSize="9.8" letterSpacing="0.06em">
              {t.label}
            </text>
          </g>
        ))}
        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          Commit-Pinned Skills · Cross-Harness Sync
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
          <text x="37" y="94" textAnchor="middle" fill={K.muted} fontSize="9.5">
            Speckle
          </text>
        </g>

        <line x1="100" y1="63" x2="130" y2="63" stroke={K.subtle} strokeWidth="1.25" strokeDasharray="2.5 3" />

        <g transform="translate(136, 30)">
          <rect width="88" height="66" rx="3" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.2" />
          <path d="M 12 52 Q 44 36 76 52" stroke={K.vermilion} strokeOpacity="0.35" strokeWidth="0.85" />
          <path d="M 12 16 Q 44 30 76 16" stroke={K.indigo} strokeOpacity="0.35" strokeWidth="0.85" />
          <text x="44" y="28" textAnchor="middle" dominantBaseline="central" fill={K.ink} fontSize="10.2" fontWeight="600">
            SpT-UNet
          </text>
          <text x="44" y="43" textAnchor="middle" dominantBaseline="central" fill={K.vermilion} fontSize="9" className="plt-italic">
            Non-Local
          </text>
        </g>

        <line x1="230" y1="63" x2="260" y2="63" stroke={K.vermilion} strokeWidth="1.4" />

        <g transform="translate(266, 26)">
          <rect width="74" height="74" rx="3" fill={K.wash} stroke={K.indigo} strokeOpacity="0.52" strokeWidth="1" />
          <line x1="37" y1="10" x2="37" y2="64" stroke={K.hair} strokeDasharray="2 3" />
          <line x1="10" y1="37" x2="64" y2="37" stroke={K.hair} strokeDasharray="2 3" />
          <ellipse cx="37" cy="37" rx="22" ry="26" stroke={K.ink} strokeOpacity="0.72" strokeWidth="1.1" />
          <ellipse cx="37" cy="37" rx="14" ry="18" stroke={K.indigo} strokeOpacity="0.8" strokeWidth="1.1" />
          <ellipse cx="37" cy="37" rx="6.5" ry="9" stroke={K.vermilion} strokeWidth="1.25" />
          <circle cx="37" cy="37" r="1.8" fill={K.vermilion} />
          <text x="37" y="94" textAnchor="middle" fill={K.indigo} fontSize="9.5">
            PCC &gt; 0.989
          </text>
        </g>

        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          <tspan className="plt-italic">Opto-Electronic Adv.</tspan> · Vol. 6, No. 2 (2023)
        </text>
      </svg>
    )
  }

  if (slug === 'speckle-sacnn') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(18, 28)">
          <rect width="68" height="68" rx="3" fill={K.wash} stroke={K.hair} />
          {[
            [18, 22, 2.8], [34, 16, 2.1], [50, 26, 2.9], [24, 42, 2.3],
            [42, 40, 3.1], [56, 48, 1.9], [16, 54, 1.9],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i === 4 ? K.vermilion : K.ink} fillOpacity="0.78" />
          ))}
          <text x="34" y="88" textAnchor="middle" fill={K.muted} fontSize="9.5">
            Source
          </text>
        </g>
        <g stroke={K.subtle} strokeWidth="1.15" fill="none">
          <path d="M 92 62 C 118 62, 126 32, 152 32" />
          <path d="M 92 62 L 152 62" stroke={K.vermilion} strokeWidth="1.5" />
          <path d="M 92 62 C 118 62, 126 92, 152 92" />
        </g>
        <rect x="156" y="16" width="92" height="92" rx="3" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.2" />
        <text x="202" y="36" textAnchor="middle" dominantBaseline="central" fill={K.ink} fontSize="10.5" fontWeight="600">
          SACNN
        </text>
        <text x="202" y="52" textAnchor="middle" dominantBaseline="central" fill={K.muted} fontSize="9" className="plt-italic">
          One-to-All
        </text>
        <text x="202" y="73" textAnchor="middle" dominantBaseline="central" fill={K.vermilion} fontSize="14.5" fontWeight="600">
          75×
        </text>
        <text x="202" y="92" textAnchor="middle" dominantBaseline="central" fill={K.muted} fontSize="8.8">
          Memory Range
        </text>
        <g stroke={K.subtle} strokeWidth="1.15" fill="none">
          <path d="M 254 34 C 266 34, 270 28, 284 28" />
          <path d="M 254 62 L 284 62" stroke={K.vermilion} strokeWidth="1.4" />
          <path d="M 254 90 C 266 90, 270 96, 284 96" />
        </g>
        {[[290, 18], [290, 51], [290, 84]].map(([gx, gy], idx) => (
          <g key={idx} transform={`translate(${gx}, ${gy})`}>
            <rect width="46" height="22" rx="3" fill={K.wash} stroke={idx === 1 ? K.indigo : K.hair} strokeWidth="1" />
            <circle cx="11" cy="11" r="2.2" fill={K.vermilion} />
            <circle cx="24" cy="8" r="1.7" fill={K.indigo} />
            <circle cx="34" cy="14" r="1.9" fill={K.ink} fillOpacity="0.7" />
          </g>
        ))}
        <text x="313" y="116" textAnchor="middle" fill={K.indigo} fontSize="9.5">
          Targets
        </text>
        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          <tspan className="plt-italic">Optics Express</tspan> · Vol. 29, No. 22 (2021)
        </text>
      </svg>
    )
  }

  if (slug === 'aberration-prdcnn') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(60, 68)">
          <circle r="42" stroke={K.hair} strokeDasharray="3 4" />
          <g fill="none" stroke={K.indigo} strokeWidth="1.3">
            <path d="M -35 -4 C -33 -27, -6 -36, 13 -30 C 35 -23, 38 -2, 33 17 C 25 36, -6 38, -23 29 C -36 21, -38 8, -35 -4 Z" />
            <path d="M -23 -2 C -21 -17, -4 -24, 10 -19 C 23 -14, 25 2, 20 13 C 13 24, -8 24, -17 17 C -24 11, -25 4, -23 -2 Z" stroke={K.vermilion} />
            <ellipse cx="1" cy="0" rx="8" ry="6" stroke={K.ink} />
          </g>
          <text x="0" y="58" textAnchor="middle" fill={K.muted} fontSize="9.5">
            Zernike
          </text>
        </g>
        <line x1="108" y1="68" x2="136" y2="68" stroke={K.subtle} strokeWidth="1.3" strokeDasharray="2.5 3" />
        <rect x="140" y="34" width="80" height="68" rx="3" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.2" />
        <text x="180" y="59" textAnchor="middle" dominantBaseline="central" fill={K.ink} fontSize="10.2" fontWeight="600">
          PRDCNN
        </text>
        <text x="180" y="77" textAnchor="middle" dominantBaseline="central" fill={K.vermilion} fontSize="8.8" className="plt-italic">
          Phase Recovery
        </text>
        <line x1="224" y1="68" x2="252" y2="68" stroke={K.vermilion} strokeWidth="1.45" />
        <g transform="translate(300, 68)">
          <circle r="42" stroke={K.hair} strokeDasharray="3 4" />
          <circle r="32" stroke={K.ink} strokeWidth="1.3" fill="none" />
          <circle r="22" stroke={K.indigo} strokeWidth="1.2" fill="none" />
          <circle r="11.5" stroke={K.vermilion} strokeWidth="1.3" fill="none" />
          <circle r="2.6" fill={K.vermilion} />
          <text x="0" y="58" textAnchor="middle" fill={K.indigo} fontSize="9.5">
            Corrected
          </text>
        </g>
        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          <tspan className="plt-italic">J. Microscopy</tspan> · Vol. 286, No. 1 (2022)
        </text>
      </svg>
    )
  }

  if (slug === 'densenet-dof') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        {[0, 1, 2, 3].map((col) => (
          <g key={col} transform={`translate(${22 + col * 32}, 28)`}>
            <rect width="24" height="20" rx="2.5" fill={col === 3 ? K.vermilionWash : K.wash} stroke={col === 3 ? K.vermilion : K.ochre} strokeWidth="1.1" />
            <rect y="28" width="24" height="20" rx="2.5" fill={K.wash} stroke={K.indigo} strokeOpacity="0.65" strokeWidth="1.05" />
            <rect y="56" width="24" height="20" rx="2.5" fill={K.wash} stroke={K.hair} strokeWidth="1" />
            {col < 3 && <line x1="24" y1="38" x2="32" y2="38" stroke={K.vermilion} strokeWidth="1.15" />}
          </g>
        ))}
        <text x="82" y="124" textAnchor="middle" fill={K.muted} fontSize="9.2">
          Dense Feature Reuse
        </text>
        <g transform="translate(174, 24)">
          <line x1="0" y1="52" x2="162" y2="52" stroke={K.hair} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="0" y="48" width="38" height="8" rx="4" fill={K.subtle} fillOpacity="0.35" />
          <rect x="38" y="44" width="122" height="16" rx="8" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.15" />
          {[10, 44, 78, 112, 146].map((x, i) => (
            <line key={i} x1={x} y1="26" x2={x} y2="78" stroke={i >= 1 && i <= 3 ? K.indigo : K.hair} strokeWidth="1.2" />
          ))}
          <text x="81" y="100" textAnchor="middle" fill={K.vermilion} fontSize="9.2">
            Extended Depth of Field
          </text>
        </g>
        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          <tspan className="plt-italic">Acta Optica Sinica</tspan> · Vol. 42, No. 4 (2022)
        </text>
      </svg>
    )
  }

  if (slug === 'clash-pooling') {
    const nodes: { cx: number; cy: number; code: string; col: string; anchor: 'start' | 'end'; dx: number }[] = [
      { cx: 32, cy: -26, code: 'JP', col: K.ochre, anchor: 'start', dx: 7 },
      { cx: 36, cy: 18, code: 'SG', col: K.ink, anchor: 'start', dx: 7 },
      { cx: -34, cy: -22, code: 'US', col: K.indigo, anchor: 'end', dx: -7 },
      { cx: -28, cy: 28, code: 'HK', col: K.vermilion, anchor: 'end', dx: -7 },
    ]
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <g transform="translate(86, 72)">
          <circle r="44" stroke={K.hair} strokeDasharray="3 4" />
          <circle r="24" stroke={K.subtle} />
          <circle r="4.2" fill={K.vermilion} />
          {nodes.map((n) => (
            <g key={n.code}>
              <line x1="0" y1="0" x2={n.cx} y2={n.cy} stroke={K.hair} strokeWidth="1" />
              <circle cx={n.cx} cy={n.cy} r="3.8" fill={n.col} />
              <text
                x={n.cx + n.dx}
                y={n.cy}
                textAnchor={n.anchor}
                dominantBaseline="central"
                fill={K.ink}
                fontSize="8.2"
                className="plt-tech"
              >
                {n.code}
              </text>
            </g>
          ))}
        </g>
        <line x1="166" y1="22" x2="166" y2="126" stroke={K.hair} strokeDasharray="2.5 3.5" />
        <g transform="translate(182, 28)">
          <text x="0" y="12" fill={K.vermilion} fontSize="10.5" fontWeight="600" letterSpacing="0.03em">
            0.05s Hot Reload
          </text>
          <line x1="0" y1="21" x2="156" y2="21" stroke={K.hair} />
          <text x="0" y="42" fill={K.ink} fontSize="9.5">Zero-Disconnect Switch</text>
          <text x="0" y="62" fill={K.ochre} fontSize="9.5">Global → Pool → Node</text>
          <text x="0" y="82" fill={K.indigo} fontSize="9.5">Live Exit-IP Probing</text>
        </g>
        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          Mihomo Core · Deterministic Regional Pools
        </text>
      </svg>
    )
  }

  if (slug === 'any-translate') {
    const adapters = [
      { y: 26, name: 'OpenAI', col: K.ink },
      { y: 48, name: 'Anthropic', col: K.vermilion },
      { y: 70, name: 'Gemini', col: K.indigo },
      { y: 92, name: 'Ollama', col: K.ochre },
      { y: 114, name: 'JSON', col: K.muted },
    ]
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        {adapters.map((a) => (
          <g key={a.name}>
            <circle cx="24" cy={a.y} r="2.6" fill={a.col} />
            <text
              x="32"
              y={a.y}
              dominantBaseline="central"
              fill={K.ink}
              fontSize="8.4"
              className="plt-tech"
            >
              {a.name}
            </text>
            <path
              d={`M 90 ${a.y} C 110 ${a.y}, 114 70, 134 70`}
              stroke={K.subtle}
              strokeOpacity="0.65"
              strokeWidth="1.05"
            />
          </g>
        ))}

        <rect x="134" y="36" width="92" height="68" rx="4" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="1.25" />
        <text x="180" y="54" textAnchor="middle" dominantBaseline="central" fill={K.ink} fontSize="10.2" fontWeight="600">
          AngelScript
        </text>
        <text x="180" y="70" textAnchor="middle" dominantBaseline="central" fill={K.vermilion} fontSize="8.8" className="plt-italic">
          Single-File
        </text>
        <line x1="148" y1="80" x2="212" y2="80" stroke={K.vermilion} strokeOpacity="0.32" />
        <text x="180" y="92" textAnchor="middle" dominantBaseline="central" fill={K.muted} fontSize="7.8" className="plt-tech">
          LRU 64 · 10m
        </text>

        <line x1="226" y1="70" x2="250" y2="70" stroke={K.vermilion} strokeWidth="1.4" />
        <path d="M 246 66.5 L 251 70 L 246 73.5" stroke={K.vermilion} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />

        <g transform="translate(254, 38)">
          <rect width="88" height="60" rx="4" fill={K.wash} stroke={K.indigo} strokeOpacity="0.58" strokeWidth="1.15" />
          <line x1="0" y1="14" x2="88" y2="14" stroke={K.hair} strokeWidth="0.9" />
          <circle cx="9" cy="7" r="1.5" fill={K.vermilion} fillOpacity="0.7" />
          <circle cx="15" cy="7" r="1.5" fill={K.ochre} fillOpacity="0.7" />
          <circle cx="21" cy="7" r="1.5" fill={K.indigo} fillOpacity="0.7" />
          <text x="10" y="30" dominantBaseline="central" fill={K.muted} fontSize="7.6" className="plt-tech">
            SRC
          </text>
          <rect x="30" y="27.5" width="48" height="5" rx="2.5" fill={K.subtle} fillOpacity="0.32" />
          <text x="10" y="46" dominantBaseline="central" fill={K.vermilion} fontSize="7.6" className="plt-tech">
            TL
          </text>
          <rect x="30" y="43.5" width="42" height="5" rx="2.5" fill={K.vermilionWash} stroke={K.vermilion} strokeWidth="0.9" />
          <text x="44" y="76" textAnchor="middle" fill={K.indigo} fontSize="9.2">
            PotPlayer Live
          </text>
        </g>

        <text x="180" y="156" textAnchor="middle" className="plt-cap">
          5 Protocol Adapters · 17 Presets · Zero Daemon
        </text>
      </svg>
    )
  }

  return <SectionSchematic id={fallbackId} tone="paper" />
}
