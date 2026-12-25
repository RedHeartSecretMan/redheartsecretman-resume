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

// Restrained, gallery-grade minimalist darkroom emblems for the 4 Works collections.
// All 4 plates share the exact luminous hairline-and-light-table craft of the optics plate:
// crisp 1.0-1.8px strokes, zero chunky boxes or UI icons, soft darkroom radial glow, and
// strictly 5 archival inks (#faf5ec ivory, #f0a888 terracotta, #e6493b vermilion,
// #ccb184 archival gold, #6d86bc slate indigo).
export function SectionSchematic({ id }: { id: WorkSection['id'] }) {
  if (id === 'inference') {
    // Active KV page coordinates & ink tiers on a 4×4 architectural wireframe lattice
    const activeCells: { col: number; row: number; stroke: string; fill: string; fillOp: number; core?: boolean }[] = [
      { col: 0, row: 0, stroke: '#e6493b', fill: '#e6493b', fillOp: 0.24, core: true },
      { col: 1, row: 0, stroke: '#f0a888', fill: '#f0a888', fillOp: 0.11 },
      { col: 2, row: 0, stroke: '#faf5ec', fill: '#faf5ec', fillOp: 0.08 },
      { col: 0, row: 1, stroke: '#f0a888', fill: '#f0a888', fillOp: 0.10 },
      { col: 1, row: 1, stroke: '#e6493b', fill: '#e6493b', fillOp: 0.22, core: true },
      { col: 2, row: 1, stroke: '#ccb184', fill: '#ccb184', fillOp: 0.10 },
      { col: 3, row: 1, stroke: '#6d86bc', fill: '#6d86bc', fillOp: 0.11 },
      { col: 1, row: 2, stroke: '#faf5ec', fill: '#faf5ec', fillOp: 0.09 },
      { col: 2, row: 2, stroke: '#e6493b', fill: '#e6493b', fillOp: 0.20, core: true },
      { col: 3, row: 2, stroke: '#f0a888', fill: '#f0a888', fillOp: 0.09 },
      { col: 2, row: 3, stroke: '#6d86bc', fill: '#6d86bc', fillOp: 0.10 },
    ]
    const ticks = [
      { x: 16, y: 80 },
      { x: 34, y: 74 },
      { x: 52, y: 65 },
      { x: 70, y: 53 },
      { x: 88, y: 39 },
      { x: 106, y: 24 },
      { x: 124, y: 11 },
    ]
    return (
      <PlateFrame
        defs={
          <>
            <radialGradient id="sec-inf-glow" cx="31%" cy="50%" r="42%">
              <stop offset="0%" stopColor="#e6493b" stopOpacity="0.28" />
              <stop offset="46%" stopColor="#f0a888" stopOpacity="0.11" />
              <stop offset="78%" stopColor="#485d8e" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#0d0c12" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sec-inf-arc" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#faf5ec" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#faf5ec" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#e6493b" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="sec-inf-drop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0a888" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#f0a888" stopOpacity="0" />
            </linearGradient>
          </>
        }
      >
        <rect x="0" y="0" width="360" height="170" fill="url(#sec-inf-glow)" />

        {/* Left: Precision luminous 4×4 Paged-KV glass lattice */}
        <g transform="translate(52, 37)">
          {/* Outer delicate crosshair axes extending slightly past lattice */}
          <line x1="-10" y1="48" x2="106" y2="48" stroke="rgba(243,237,226,0.10)" strokeDasharray="3 4" />
          <line x1="48" y1="-10" x2="48" y2="106" stroke="rgba(243,237,226,0.10)" strokeDasharray="3 4" />
          {/* Base 4×4 wireframe cells */}
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={col * 24 + 2}
                y={row * 24 + 2}
                width="20"
                height="20"
                rx="2.5"
                stroke="rgba(243,237,226,0.14)"
                strokeWidth="0.85"
              />
            ))
          )}
          {/* Active luminous KV pages (translucent tinted glass + crisp 1.1px outline) */}
          {activeCells.map((c, i) => (
            <g key={i} transform={`translate(${c.col * 24 + 2}, ${c.row * 24 + 2})`}>
              <rect
                width="20"
                height="20"
                rx="2.5"
                fill={c.fill}
                fillOpacity={c.fillOp}
                stroke={c.stroke}
                strokeOpacity={c.core ? 0.95 : 0.62}
                strokeWidth={c.core ? 1.25 : 1}
              />
              {c.core && <circle cx="10" cy="10" r="1.8" fill="#faf5ec" />}
            </g>
          ))}
          {/* Diagonal tensor-parallel resonance link across the 3 vermilion cores */}
          <line
            x1="12"
            y1="12"
            x2="60"
            y2="60"
            stroke="#faf5ec"
            strokeOpacity="0.28"
            strokeWidth="0.85"
            strokeDasharray="2 3"
          />
        </g>

        {/* Right: Multi-curve asymptotic decode caustic envelope */}
        <g transform="translate(194, 40)">
          <line x1="0" y1="88" x2="140" y2="88" stroke="rgba(243,237,226,0.18)" strokeWidth="0.85" />
          <line x1="0" y1="48" x2="140" y2="48" stroke="rgba(243,237,226,0.07)" strokeDasharray="3 5" />
          {/* Feather-thin vertical sampling hairlines under the primary curve */}
          {ticks.map((pt, i) => (
            <line
              key={i}
              x1={pt.x}
              y1={pt.y}
              x2={pt.x}
              y2="88"
              stroke="url(#sec-inf-drop)"
              strokeWidth="0.9"
            />
          ))}
          {/* Secondary harmonic curves (slate-indigo + terracotta) */}
          <path
            d="M 4 86 C 46 84, 88 70, 128 38"
            stroke="#6d86bc"
            strokeOpacity="0.62"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M 4 85 C 44 80, 86 58, 128 20"
            stroke="#f0a888"
            strokeOpacity="0.72"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Primary ivory-to-vermilion trajectory */}
          <path
            d="M 4 84 C 42 76, 84 44, 128 8"
            stroke="url(#sec-inf-arc)"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          {/* Focused convergence crest */}
          <circle cx="128" cy="8" r="10" stroke="#e6493b" strokeOpacity="0.24" strokeWidth="0.9" />
          <circle cx="128" cy="8" r="5" fill="#e6493b" fillOpacity="0.22" stroke="#e6493b" strokeWidth="1.15" />
          <circle cx="128" cy="8" r="1.8" fill="#faf5ec" />
        </g>
      </PlateFrame>
    )
  }

  if (id === 'agents') {
    return (
      <PlateFrame
        defs={
          <>
            <radialGradient id="sec-agt-glow" cx="63%" cy="50%" r="42%">
              <stop offset="0%" stopColor="#e6493b" stopOpacity="0.30" />
              <stop offset="46%" stopColor="#f0a888" stopOpacity="0.12" />
              <stop offset="78%" stopColor="#485d8e" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#0d0c12" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sec-agt-beam" gradientUnits="userSpaceOnUse" x1="251" y1="85" x2="338" y2="85">
              <stop offset="0%" stopColor="#faf5ec" stopOpacity="1" />
              <stop offset="68%" stopColor="#faf5ec" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#faf5ec" stopOpacity="0" />
            </linearGradient>
          </>
        }
      >
        <rect x="0" y="0" width="360" height="170" fill="url(#sec-agt-glow)" />

        {/* Delicate optical axis */}
        <line x1="28" y1="85" x2="338" y2="85" stroke="rgba(243,237,226,0.09)" strokeDasharray="3 5" />

        {/* Left -> Center: 4 interwoven archival filaments fanning & converging cleanly into the gate */}
        <g fill="none" strokeLinecap="round">
          <path d="M 60 85 C 94 85, 108 38, 148 38 C 186 38, 198 73, 224 81" stroke="#e6493b" strokeOpacity="0.84" strokeWidth="1.35" />
          <path d="M 60 85 C 94 85, 108 62, 148 62 C 186 62, 198 80, 224 84" stroke="#f0a888" strokeOpacity="0.82" strokeWidth="1.25" />
          <path d="M 60 85 C 94 85, 108 108, 148 108 C 186 108, 198 90, 224 86" stroke="#ccb184" strokeOpacity="0.78" strokeWidth="1.25" />
          <path d="M 60 85 C 94 85, 108 132, 148 132 C 186 132, 198 97, 224 89" stroke="#6d86bc" strokeOpacity="0.82" strokeWidth="1.35" />
        </g>

        {/* Origin focus lens */}
        <g transform="translate(52, 85)">
          <circle r="15" stroke="rgba(243,237,226,0.16)" strokeWidth="0.85" strokeDasharray="2.5 3.5" />
          <circle r="7.5" fill="#100f17" stroke="#faf5ec" strokeOpacity="0.86" strokeWidth="1.25" />
          <circle r="2.2" fill="#faf5ec" />
        </g>

        {/* Minimalist transit rings along the 4 agent filaments (zero boxy UI cards) */}
        <circle cx="148" cy="38" r="4.2" fill="#100f17" stroke="#e6493b" strokeWidth="1.2" />
        <circle cx="148" cy="62" r="3.2" fill="#100f17" stroke="#f0a888" strokeWidth="1.15" />
        <circle cx="148" cy="108" r="3.2" fill="#100f17" stroke="#ccb184" strokeWidth="1.15" />
        <circle cx="148" cy="132" r="4.2" fill="#100f17" stroke="#6d86bc" strokeWidth="1.2" />

        {/* Architectural double-diamond glass aperture gate (mirroring optics prism restraint) */}
        <g transform="translate(236, 85)">
          <line x1="0" y1="-36" x2="0" y2="36" stroke="rgba(243,237,226,0.12)" strokeDasharray="2.5 3.5" />
          <polygon
            points="0,-24 24,0 0,24 -24,0"
            fill="none"
            stroke="rgba(243,237,226,0.22)"
            strokeWidth="0.95"
          />
          <polygon
            points="0,-14 14,0 0,14 -14,0"
            fill="#14131d"
            fillOpacity="0.78"
            stroke="#faf5ec"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <polygon
            points="0,-7 7,0 0,7 -7,0"
            fill="#e6493b"
            fillOpacity="0.30"
            stroke="#e6493b"
            strokeWidth="1.1"
          />
          <circle r="1.8" fill="#faf5ec" />
        </g>

        {/* Unified coherent output beam fading organically into the darkroom */}
        <line x1="251" y1="85" x2="338" y2="85" stroke="url(#sec-agt-beam)" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="292" cy="85" r="8" stroke="#f0a888" strokeOpacity="0.34" strokeWidth="0.95" />
        <circle cx="292" cy="85" r="14" stroke="rgba(243,237,226,0.14)" strokeWidth="0.8" strokeDasharray="2 3.5" />
        <circle cx="292" cy="85" r="2.2" fill="#faf5ec" />
      </PlateFrame>
    )
  }

  if (id === 'optics') {
    return (
      <PlateFrame
        defs={
          <>
            <radialGradient id="sec-opt-halo" cx="33%" cy="50%" r="40%">
              <stop offset="0%" stopColor="#e6493b" stopOpacity="0.38" />
              <stop offset="44%" stopColor="#f0a888" stopOpacity="0.16" />
              <stop offset="76%" stopColor="#485d8e" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0d0c12" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sec-opt-fade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="78%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <mask id="sec-opt-ray-mask">
              <rect x="260" y="30" width="90" height="110" fill="url(#sec-opt-fade)" />
            </mask>
          </>
        }
      >
        <rect x="0" y="0" width="360" height="170" fill="url(#sec-opt-halo)" />

        {/* Left: Nested off-center Zernike wavefront phase ellipses */}
        <g transform="translate(106, 85)">
          <line x1="-56" y1="0" x2="56" y2="0" stroke="rgba(243,237,226,0.12)" strokeDasharray="3 4" />
          <line x1="0" y1="-56" x2="0" y2="56" stroke="rgba(243,237,226,0.12)" strokeDasharray="3 4" />
          <circle r="47" stroke="rgba(243,237,226,0.22)" strokeWidth="1" />
          <ellipse cx="-5" cy="-4" rx="35" ry="30" stroke="rgba(240,168,136,0.62)" strokeWidth="1.2" />
          <ellipse cx="-8" cy="-6" rx="22" ry="18" stroke="#faf5ec" strokeOpacity="0.78" strokeWidth="1.2" />
          <ellipse cx="-10" cy="-7" rx="10" ry="8" stroke="#e6493b" strokeWidth="1.5" />
          <circle cx="-11" cy="-7.5" r="1.8" fill="#faf5ec" />
        </g>

        {/* Right: Minimalist crystal prism refracting into 4 archival folio spectral rays */}
        <g transform="translate(194, 34)">
          <line x1="4" y1="58" x2="48" y2="48" stroke="#faf5ec" strokeWidth="1.9" strokeLinecap="round" />
          <g mask="url(#sec-opt-ray-mask)" transform="translate(-194, -34)">
            <line x1="278" y1="78" x2="344" y2="56" stroke="#e6493b" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="281" y1="83" x2="344" y2="71" stroke="#f0a888" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="284" y1="88" x2="344" y2="86" stroke="#ccb184" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="287" y1="93" x2="344" y2="101" stroke="#6d86bc" strokeWidth="2.1" strokeLinecap="round" />
          </g>
          <polygon
            points="72,20 103,78 41,78"
            fill="#14131d"
            fillOpacity="0.72"
            stroke="#faf5ec"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <line x1="70" y1="27" x2="49" y2="70" stroke="#faf5ec" strokeOpacity="0.22" strokeWidth="0.9" strokeLinecap="round" />
        </g>
      </PlateFrame>
    )
  }

  // Mathematically exact Gaussian-windowed harmonic wavepacket (sampled smoothly so
  // curves stay 100% symmetric and fluid — zero wobbly hand-plotted Beziers).
  const buildWave = (amp: number, freq: number, phase: number, sigma: number) => {
    const pts: string[] = []
    const steps = 72
    const x0 = 182
    const w = 156
    const y0 = 85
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

  // Exact parametric point on an ellipse rotated by angleDeg around (0,0)
  const orbitPt = (rx: number, ry: number, angleDeg: number, thetaDeg: number): [number, number] => {
    const a = (angleDeg * Math.PI) / 180
    const t = (thetaDeg * Math.PI) / 180
    const ex = rx * Math.cos(t)
    const ey = ry * Math.sin(t)
    return [ex * Math.cos(a) - ey * Math.sin(a), ex * Math.sin(a) + ey * Math.cos(a)]
  }

  const orbNodes: { pt: [number, number]; col: string }[] = [
    { pt: orbitPt(46, 17, -28, -24), col: '#f0a888' },
    { pt: orbitPt(46, 17, -28, 152), col: '#6d86bc' },
    { pt: orbitPt(46, 17, 28, 36), col: '#faf5ec' },
    { pt: orbitPt(46, 17, 28, 212), col: '#ccb184' },
  ]

  return (
    <PlateFrame
      defs={
        <>
          <radialGradient id="sec-utl-glow" cx="29%" cy="50%" r="40%">
            <stop offset="0%" stopColor="#6d86bc" stopOpacity="0.30" />
            <stop offset="46%" stopColor="#f0a888" stopOpacity="0.14" />
            <stop offset="78%" stopColor="#e6493b" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0d0c12" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sec-utl-wave-fade" gradientUnits="userSpaceOnUse" x1="182" y1="85" x2="338" y2="85">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="14%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="86%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <mask id="sec-utl-wave-mask">
            <rect x="180" y="34" width="160" height="102" fill="url(#sec-utl-wave-fade)" />
          </mask>
        </>
      }
    >
      <rect x="0" y="0" width="360" height="170" fill="url(#sec-utl-glow)" />

      {/* Left: Pure astronomical 3-ring armillary sphere with nodes seated on exact tilted orbits */}
      <g transform="translate(100, 85)">
        <line x1="-54" y1="0" x2="54" y2="0" stroke="rgba(243,237,226,0.10)" strokeDasharray="3 4" />
        <line x1="0" y1="-54" x2="0" y2="54" stroke="rgba(243,237,226,0.10)" strokeDasharray="3 4" />
        <circle r="44" stroke="rgba(243,237,226,0.22)" strokeWidth="1" />
        <circle r="13" stroke="rgba(240,168,136,0.34)" strokeWidth="0.9" />
        {/* Two symmetrical tilted orbital rings */}
        <ellipse
          rx="46"
          ry="17"
          transform="rotate(-28)"
          stroke="#f0a888"
          strokeOpacity="0.62"
          strokeWidth="1.15"
        />
        <ellipse
          rx="46"
          ry="17"
          transform="rotate(28)"
          stroke="#6d86bc"
          strokeOpacity="0.66"
          strokeWidth="1.15"
        />
        {/* Pinpoint orbital relay nodes seated directly on the ellipses */}
        {orbNodes.map(({ pt: [nx, ny], col }, i) => (
          <g key={i} transform={`translate(${nx.toFixed(1)}, ${ny.toFixed(1)})`}>
            <circle r="6" fill={col} fillOpacity="0.16" />
            <circle r="2.3" fill={col} />
          </g>
        ))}
        {/* Centered vermilion hot-swap focal core */}
        <circle r="4" fill="#e6493b" fillOpacity="0.24" stroke="#e6493b" strokeWidth="1.1" />
        <circle r="1.8" fill="#faf5ec" />
      </g>

      {/* Right: Symmetrical Gaussian-windowed harmonic wavepacket aligned cleanly on y=85 */}
      <g mask="url(#sec-utl-wave-mask)">
        <line x1="182" y1="85" x2="338" y2="85" stroke="rgba(243,237,226,0.12)" strokeDasharray="3 5" />
        <path
          d={buildWave(24, 1.5, Math.PI * 0.5, 0.34)}
          stroke="#6d86bc"
          strokeOpacity="0.68"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d={buildWave(34, 1.5, 0, 0.30)}
          stroke="#f0a888"
          strokeOpacity="0.86"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d={buildWave(29, 2.25, Math.PI * 0.5, 0.28)}
          stroke="#faf5ec"
          strokeOpacity="0.92"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Singular vermilion crest focus at exact harmonic peak (x=260, y=56) */}
        <circle cx="260" cy="56" r="6" fill="#e6493b" fillOpacity="0.20" />
        <circle cx="260" cy="56" r="2.4" fill="#e6493b" stroke="#faf5ec" strokeWidth="0.85" />
      </g>
    </PlateFrame>
  )
}

// Bespoke per-work architectural instrument plate rendered in the archival monograph header
export function WorkSchematic({
  slug,
  fallbackId,
}: {
  slug?: string
  fallbackId: WorkSection['id']
}) {
  if (slug === 'a-share-research-skill') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        {/* Faint ledger grid */}
        {[34, 68, 102].map((y) => (
          <line key={y} x1="20" y1={y} x2="210" y2={y} stroke="rgba(243,237,226,0.07)" strokeDasharray="3 4" />
        ))}
        {/* A-share candlestick series (Chinese convention: red=up, muted-slate=down) */}
        {[
          { x: 34, hi: 52, lo: 106, top: 68, bot: 96, up: true },
          { x: 58, hi: 48, lo: 94, top: 58, bot: 82, up: false },
          { x: 82, hi: 42, lo: 88, top: 50, bot: 78, up: true },
          { x: 106, hi: 34, lo: 78, top: 44, bot: 66, up: true },
          { x: 130, hi: 40, lo: 86, top: 52, bot: 74, up: false },
          { x: 154, hi: 28, lo: 72, top: 38, bot: 62, up: true },
          { x: 178, hi: 22, lo: 62, top: 30, bot: 52, up: true },
        ].map((c, idx) => (
          <g key={idx}>
            <line x1={c.x} y1={c.hi} x2={c.x} y2={c.lo} stroke={c.up ? '#e6493b' : '#7c8fae'} strokeWidth="1.4" />
            <rect
              x={c.x - 5}
              y={c.top}
              width="10"
              height={c.bot - c.top}
              rx="1.5"
              fill={c.up ? '#e6493b' : '#2a3346'}
              stroke={c.up ? '#f0a888' : '#7c8fae'}
              strokeWidth="1"
            />
          </g>
        ))}
        {/* Right provenance lineage card */}
        <rect x="224" y="20" width="116" height="104" rx="6" fill="#181520" stroke="rgba(240,168,136,0.28)" />
        <text x="236" y="38" fill="#f0a888" fontSize="8.5" fontFamily="monospace" letterSpacing="1.2">
          PROVENANCE
        </text>
        <line x1="236" y1="45" x2="328" y2="45" stroke="rgba(243,237,226,0.12)" />
        <text x="236" y="62" fill="#faf5ec" fontSize="9" fontFamily="monospace">ID   FAIL-CLOSED</text>
        <text x="236" y="79" fill="rgba(243,237,226,0.72)" fontSize="9" fontFamily="monospace">DATE AS-OF VER.</text>
        <text x="236" y="96" fill="#4ade80" fontSize="9" fontFamily="monospace">GATE SUPPORTED</text>
        <text x="236" y="113" fill="rgba(240,168,136,0.8)" fontSize="8.5" fontFamily="monospace">VERIFIED CLI</text>
        <text x="20" y="148" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.4">
          EVIDENCE / RESULT CONTRACT
        </text>
      </svg>
    )
  }

  if (slug === 'vllm-dsf-rearguard') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        {/* 8x A100 SXM4 NVSwitch mesh (2x4 GPU grid) */}
        <g transform="translate(24, 24)">
          {[0, 1].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <g key={`${row}-${col}`} transform={`translate(${col * 46}, ${row * 46})`}>
                <rect
                  width="36"
                  height="34"
                  rx="4"
                  fill="#181520"
                  stroke={row === 0 ? '#f0a888' : '#e6493b'}
                  strokeWidth="1.2"
                />
                <text x="18" y="20" textAnchor="middle" fill="#faf5ec" fontSize="8.5" fontFamily="monospace">
                  A{row * 4 + col}
                </text>
              </g>
            ))
          )}
          <line x1="18" y1="34" x2="18" y2="46" stroke="rgba(240,168,136,0.45)" strokeWidth="1.2" />
          <line x1="64" y1="34" x2="64" y2="46" stroke="rgba(240,168,136,0.45)" strokeWidth="1.2" />
          <line x1="110" y1="34" x2="110" y2="46" stroke="rgba(240,168,136,0.45)" strokeWidth="1.2" />
          <line x1="156" y1="34" x2="156" y2="46" stroke="rgba(240,168,136,0.45)" strokeWidth="1.2" />
        </g>
        <g transform="translate(220, 26)">
          <rect width="118" height="92" rx="6" fill="#181520" stroke="rgba(243,237,226,0.16)" />
          <text x="12" y="22" fill="#e6493b" fontSize="9" fontFamily="monospace" fontWeight="700">1M CONTEXT</text>
          <text x="12" y="42" fill="#faf5ec" fontSize="9" fontFamily="monospace">TP4 / DP2 / EP8</text>
          <text x="12" y="60" fill="#f0a888" fontSize="9" fontFamily="monospace">723/723 MATRIX</text>
          <text x="12" y="78" fill="#4ade80" fontSize="9" fontFamily="monospace">GPQA 91.54%</text>
        </g>
        <text x="24" y="148" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.4">
          8× A100 SXM4 80GB · SHA256 GUARDED
        </text>
      </svg>
    )
  }

  if (slug === 'dag-skill') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        <line x1="22" y1="78" x2="338" y2="78" stroke="rgba(243,237,226,0.06)" strokeDasharray="4 5" />
        <g stroke="rgba(240,168,136,0.58)" strokeWidth="1.5">
          <path d="M 56 78 C 86 78, 94 42, 128 42" />
          <path d="M 56 78 C 86 78, 94 114, 128 114" />
          <path d="M 148 42 C 180 42, 186 64, 214 70" />
          <path d="M 148 114 C 180 114, 186 92, 214 86" />
          <path d="M 236 78 L 296 78" stroke="#e6493b" strokeWidth="1.9" />
        </g>
        <circle cx="48" cy="78" r="11" fill="#181520" stroke="#faf5ec" strokeWidth="1.5" />
        <circle cx="48" cy="78" r="3.5" fill="#faf5ec" />
        <rect x="122" y="31" width="28" height="22" rx="4" fill="#181520" stroke="#f0a888" strokeWidth="1.4" />
        <rect x="122" y="103" width="28" height="22" rx="4" fill="#181520" stroke="#f0a888" strokeWidth="1.4" />
        <polygon points="224,60 242,78 224,96 206,78" fill="#e6493b" fillOpacity="0.24" stroke="#e6493b" strokeWidth="1.6" />
        <circle cx="224" cy="78" r="4" fill="#e6493b" />
        <circle cx="308" cy="78" r="14" fill="#181520" stroke="#4ade80" strokeWidth="1.5" />
        <path d="M 302 78 L 306 82 L 315 73" stroke="#faf5ec" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="24" y="148" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.5">
          SPEC → TICKET DAG → CAS GATE
        </text>
      </svg>
    )
  }

  if (slug === 'dsh-plugins') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        {/* Two self-contained isolated bundle modules */}
        <rect x="26" y="24" width="144" height="94" rx="6" fill="#181520" stroke="#f0a888" strokeWidth="1.3" />
        <text x="38" y="45" fill="#faf5ec" fontSize="9.5" fontFamily="monospace" fontWeight="700">title-template</text>
        <text x="38" y="64" fill="#f0a888" fontSize="8.5" fontFamily="monospace">512 → 1024 → 2048</text>
        <text x="38" y="82" fill="rgba(243,237,226,0.68)" fontSize="8.5" fontFamily="monospace">forceRoleless</text>
        <rect x="38" y="94" width="54" height="14" rx="3" fill="rgba(230,73,59,0.22)" stroke="#e6493b" strokeWidth="0.9" />
        <text x="65" y="104" textAnchor="middle" fill="#faf5ec" fontSize="8" fontFamily="monospace">session-title</text>

        <rect x="190" y="24" width="144" height="94" rx="6" fill="#181520" stroke="rgba(243,237,226,0.28)" strokeWidth="1.2" />
        <text x="202" y="45" fill="#faf5ec" fontSize="9.5" fontFamily="monospace" fontWeight="700">video-intake</text>
        <text x="202" y="64" fill="#f0a888" fontSize="8.5" fontFamily="monospace">CAPABILITY PROBE</text>
        <text x="202" y="82" fill="rgba(243,237,226,0.68)" fontSize="8.5" fontFamily="monospace">ISOLATED BUNDLE</text>
        <rect x="202" y="94" width="72" height="14" rx="3" fill="rgba(240,168,136,0.14)" stroke="#f0a888" strokeWidth="0.9" />
        <text x="238" y="104" textAnchor="middle" fill="#f0a888" fontSize="8" fontFamily="monospace">ZERO SHARED</text>

        <text x="26" y="148" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.4">
          CORDIS · SELF-CONTAINED DSH BUNDLES
        </text>
      </svg>
    )
  }

  if (slug === 'agent-recipes') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        {/* Single source of truth hub fanning to 4 harnesses */}
        <rect x="26" y="44" width="102" height="66" rx="6" fill="#181520" stroke="#e6493b" strokeWidth="1.4" />
        <text x="77" y="68" textAnchor="middle" fill="#faf5ec" fontSize="9.5" fontFamily="monospace" fontWeight="700">AGENTS.md</text>
        <text x="77" y="84" textAnchor="middle" fill="#f0a888" fontSize="8.5" fontFamily="monospace">skills · mcps</text>
        <text x="77" y="99" textAnchor="middle" fill="rgba(243,237,226,0.6)" fontSize="8" fontFamily="monospace">Bun/TS</text>
        {[
          { y: 30, label: 'CODEX' },
          { y: 58, label: 'CLAUDE' },
          { y: 86, label: 'DSH' },
          { y: 114, label: 'CURSOR' },
        ].map((t) => (
          <g key={t.label}>
            <path d={`M 128 77 C 166 77, 178 ${t.y + 9}, 224 ${t.y + 9}`} stroke="rgba(240,168,136,0.52)" strokeWidth="1.3" />
            <rect x="224" y={t.y - 2} width="106" height="22" rx="4" fill="#181520" stroke="rgba(243,237,226,0.22)" />
            <circle cx="236" cy={t.y + 9} r="3" fill="#4ade80" />
            <text x="247" y={t.y + 12} fill="#faf5ec" fontSize="9" fontFamily="monospace" letterSpacing="1">{t.label}</text>
          </g>
        ))}
        <text x="26" y="152" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.4">
          COMMIT-PINNED SKILLS · CROSS-HARNESS
        </text>
      </svg>
    )
  }

  if (slug === 'speckle-transformer') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        {/* Speckle pattern -> SpT-UNet prism -> Clean face/wave reconstruction */}
        <g transform="translate(26, 28)">
          <rect width="74" height="74" rx="6" fill="#171420" stroke="rgba(243,237,226,0.2)" />
          {[
            [14, 18, 2.6], [28, 14, 1.8], [46, 22, 3], [60, 16, 2],
            [20, 38, 2.2], [38, 34, 3.2], [56, 40, 2.4], [26, 56, 2.8],
            [44, 58, 2], [62, 56, 2.5], [14, 62, 1.8],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i % 3 === 0 ? '#e6493b' : '#f0a888'} opacity={0.78} />
          ))}
          <text x="37" y="92" textAnchor="middle" fill="rgba(243,237,226,0.55)" fontSize="8" fontFamily="monospace">SPECKLE</text>
        </g>
        <path d="M 106 65 L 136 65" stroke="#f0a888" strokeWidth="1.6" strokeDasharray="3 3" />
        <g transform="translate(142, 32)">
          <rect width="76" height="66" rx="6" fill="#181520" stroke="#e6493b" strokeWidth="1.4" />
          <text x="38" y="30" textAnchor="middle" fill="#faf5ec" fontSize="9.5" fontFamily="monospace" fontWeight="700">SpT-UNet</text>
          <text x="38" y="48" textAnchor="middle" fill="#f0a888" fontSize="8" fontFamily="monospace">NON-LOCAL</text>
        </g>
        <path d="M 224 65 L 254 65" stroke="#e6493b" strokeWidth="1.8" />
        <g transform="translate(260, 28)">
          <rect width="74" height="74" rx="6" fill="#171420" stroke="#f0a888" strokeWidth="1.3" />
          <circle cx="37" cy="34" r="19" stroke="#faf5ec" strokeWidth="1.4" />
          <path d="M 28 32 Q 31 29 34 32 M 40 32 Q 43 29 46 32" stroke="#f0a888" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M 31 43 Q 37 47 43 43" stroke="#e6493b" strokeWidth="1.4" strokeLinecap="round" />
          <text x="37" y="92" textAnchor="middle" fill="#f0a888" fontSize="8" fontFamily="monospace">RECONSTRUCT</text>
        </g>
        <text x="26" y="150" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.3">
          OPTO-ELECTRONIC ADV. · VOL.6 NO.2 (2023)
        </text>
      </svg>
    )
  }

  if (slug === 'speckle-sacnn') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        {/* 'One-to-all' SACNN: single reference speckle fans out to diverse output speckles — 75x optical memory effect */}
        <g transform="translate(24, 30)">
          <rect width="68" height="68" rx="6" fill="#171420" stroke="rgba(243,237,226,0.22)" />
          {[
            [18, 22, 3.2], [34, 16, 2.4], [50, 26, 3.4], [24, 42, 2.6],
            [42, 40, 3.6], [56, 48, 2.2], [16, 54, 2.2],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i === 4 ? '#e6493b' : '#f0a888'} opacity="0.88" />
          ))}
          <text x="34" y="88" textAnchor="middle" fill="rgba(243,237,226,0.55)" fontSize="8" fontFamily="monospace">SOURCE</text>
        </g>
        {/* Self-attention cross-link fan */}
        <g stroke="rgba(240,168,136,0.48)" strokeWidth="1.2" fill="none">
          <path d="M 98 64 C 122 64, 130 34, 158 34" />
          <path d="M 98 64 L 158 64" stroke="#e6493b" strokeWidth="1.8" />
          <path d="M 98 64 C 122 64, 130 94, 158 94" />
        </g>
        <rect x="162" y="18" width="86" height="92" rx="6" fill="#181520" stroke="#e6493b" strokeWidth="1.4" />
        <text x="205" y="44" textAnchor="middle" fill="#faf5ec" fontSize="10" fontFamily="monospace" fontWeight="700">SACNN</text>
        <text x="205" y="62" textAnchor="middle" fill="#f0a888" fontSize="8" fontFamily="monospace">1-TO-ALL</text>
        <text x="205" y="80" textAnchor="middle" fill="#f7f1e6" fontSize="11" fontFamily="monospace" fontWeight="700">75×</text>
        <text x="205" y="96" textAnchor="middle" fill="rgba(243,237,226,0.58)" fontSize="7.5" fontFamily="monospace">MEMORY</text>
        <g stroke="rgba(240,168,136,0.48)" strokeWidth="1.2" fill="none">
          <path d="M 254 36 C 268 36, 272 30, 284 30" />
          <path d="M 254 64 L 284 64" stroke="#e6493b" strokeWidth="1.6" />
          <path d="M 254 92 C 268 92, 272 98, 284 98" />
        </g>
        {[[292, 20], [292, 54], [292, 88]].map(([gx, gy], idx) => (
          <g key={idx} transform={`translate(${gx}, ${gy})`}>
            <rect width="42" height="22" rx="4" fill="#171420" stroke={idx === 1 ? '#f0a888' : 'rgba(243,237,226,0.26)'} strokeWidth="1.1" />
            <circle cx="10" cy="11" r="2.4" fill="#e6493b" />
            <circle cx="22" cy="8" r="1.8" fill="#f0a888" />
            <circle cx="30" cy="14" r="2" fill="#faf5ec" />
          </g>
        ))}
        <text x="24" y="150" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.3">
          OPTICS EXPRESS · VOL.29 NO.22 (2021)
        </text>
      </svg>
    )
  }

  if (slug === 'aberration-prdcnn') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        {/* Left: distorted Zernike wavefront rings -> PRDCNN -> clean compensated optical pupil */}
        <g transform="translate(62, 72)">
          <circle r="44" stroke="rgba(243,237,226,0.14)" strokeDasharray="3 4" />
          <g fill="none" stroke="#f0a888" strokeWidth="1.5">
            <path d="M -36 -4 C -34 -28, -6 -38, 14 -32 C 36 -24, 40 -2, 34 18 C 26 38, -6 40, -24 30 C -38 22, -40 8, -36 -4 Z" />
            <path d="M -24 -2 C -22 -18, -4 -25, 10 -20 C 24 -15, 26 2, 21 14 C 14 25, -8 25, -18 18 C -25 12, -26 4, -24 -2 Z" stroke="#e6493b" />
            <ellipse cx="1" cy="0" rx="8" ry="6" stroke="#faf5ec" />
          </g>
          <text x="0" y="62" textAnchor="middle" fill="rgba(243,237,226,0.55)" fontSize="8" fontFamily="monospace">ZERNIKE</text>
        </g>
        <path d="M 112 72 L 142 72" stroke="#f0a888" strokeWidth="1.6" strokeDasharray="3 3" />
        <rect x="146" y="38" width="74" height="68" rx="6" fill="#181520" stroke="#e6493b" strokeWidth="1.4" />
        <text x="183" y="64" textAnchor="middle" fill="#faf5ec" fontSize="10" fontFamily="monospace" fontWeight="700">PRDCNN</text>
        <text x="183" y="82" textAnchor="middle" fill="#f0a888" fontSize="8" fontFamily="monospace">PHASE·R</text>
        <path d="M 226 72 L 254 72" stroke="#e6493b" strokeWidth="1.8" />
        <g transform="translate(298, 72)">
          <circle r="44" stroke="rgba(243,237,226,0.14)" strokeDasharray="3 4" />
          <circle r="34" stroke="#faf5ec" strokeWidth="1.5" fill="none" />
          <circle r="23" stroke="#f0a888" strokeWidth="1.3" fill="none" />
          <circle r="12" stroke="#e6493b" strokeWidth="1.4" fill="none" />
          <circle r="3" fill="#e6493b" />
          <text x="0" y="62" textAnchor="middle" fill="#f0a888" fontSize="8" fontFamily="monospace">CORRECTED</text>
        </g>
        <text x="24" y="150" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.3">
          J. MICROSCOPY · VOL.286 NO.1 (2022)
        </text>
      </svg>
    )
  }

  if (slug === 'densenet-dof') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        {/* Dense feature-reuse blocks along extended depth-of-field axis */}
        {[0, 1, 2, 3].map((col) => (
          <g key={col} transform={`translate(${28 + col * 32}, 30)`}>
            <rect width="24" height="20" rx="3" fill={col === 3 ? 'rgba(230,73,59,0.35)' : '#181520'} stroke={col === 3 ? '#e6493b' : '#f0a888'} strokeWidth="1.1" />
            <rect y="28" width="24" height="20" rx="3" fill="#181520" stroke="rgba(240,168,136,0.65)" strokeWidth="1.1" />
            <rect y="56" width="24" height="20" rx="3" fill="#181520" stroke="rgba(243,237,226,0.28)" strokeWidth="1.1" />
            {col < 3 && <line x1="24" y1="38" x2="32" y2="38" stroke="#e6493b" strokeWidth="1.2" />}
          </g>
        ))}
        <text x="86" y="126" textAnchor="middle" fill="rgba(243,237,226,0.52)" fontSize="8" fontFamily="monospace">DENSE FEATURE REUSE</text>
        {/* Extended depth-of-field bar + sharp focal planes */}
        <g transform="translate(178, 28)">
          <line x1="0" y1="54" x2="154" y2="54" stroke="rgba(243,237,226,0.20)" strokeWidth="2" strokeLinecap="round" />
          <rect x="0" y="50" width="38" height="8" rx="4" fill="#4a4658" />
          <rect x="38" y="46" width="116" height="16" rx="8" fill="rgba(230,73,59,0.22)" stroke="#e6493b" strokeWidth="1.2" />
          {[10, 44, 78, 112, 144].map((x, i) => (
            <g key={i}>
              <line x1={x} y1="28" x2={x} y2="80" stroke={i >= 1 && i <= 3 ? '#f0a888' : 'rgba(243,237,226,0.25)'} strokeWidth="1.3" />
            </g>
          ))}
          <text x="96" y="102" textAnchor="middle" fill="#f0a888" fontSize="8" fontFamily="monospace">EXTENDED DOF</text>
        </g>
        <text x="24" y="150" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.3">
          ACTA OPTICA SINICA · VOL.42 NO.4 (2022)
        </text>
      </svg>
    )
  }

  if (slug === 'clash-pooling') {
    return (
      <svg className="wk-plate-svg" viewBox="0 0 360 170" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="359" height="169" rx="8" fill="#100e15" stroke="rgba(243,237,226,0.14)" />
        <g transform="translate(86, 74)">
          <circle r="44" stroke="rgba(243,237,226,0.14)" strokeDasharray="3 4" />
          <circle r="24" stroke="rgba(240,168,136,0.38)" />
          <circle r="5" fill="#e6493b" />
          {[
            [32, -26, 'JP', '#f0a888'],
            [38, 18, 'SG', '#faf5ec'],
            [-34, -22, 'US', '#7a92c4'],
            [-28, 30, 'HK', '#4ade80'],
          ].map(([cx, cy, code, col], idx) => (
            <g key={idx}>
              <line x1="0" y1="0" x2={cx as number} y2={cy as number} stroke="rgba(243,237,226,0.22)" strokeWidth="1" />
              <circle cx={cx as number} cy={cy as number} r="4.5" fill={col as string} />
              <text x={(cx as number) + 8} y={(cy as number) + 3} fill="rgba(243,237,226,0.72)" fontSize="8" fontFamily="monospace">
                {code as string}
              </text>
            </g>
          ))}
        </g>
        <g transform="translate(178, 28)">
          <rect width="156" height="90" rx="6" fill="#181520" stroke="rgba(243,237,226,0.16)" />
          <text x="14" y="24" fill="#4ade80" fontSize="9.5" fontFamily="monospace" fontWeight="700">0.05s HOT RELOAD</text>
          <text x="14" y="44" fill="#faf5ec" fontSize="8.5" fontFamily="monospace">ZERO DISCONNECT</text>
          <text x="14" y="62" fill="#f0a888" fontSize="8.5" fontFamily="monospace">GLOBAL → POOL → NODE</text>
          <text x="14" y="79" fill="rgba(243,237,226,0.55)" fontSize="8" fontFamily="monospace">LIVE EXIT-IP</text>
        </g>
        <text x="24" y="150" fill="rgba(243,237,226,0.52)" fontSize="9" fontFamily="monospace" letterSpacing="1.4">
          MIHOMO CORE · DETERMINISTIC REGIONAL POOLS
        </text>
      </svg>
    )
  }

  return <SectionSchematic id={fallbackId} />
}
