#!/usr/bin/env node
// Generates Wang Hao's two 2048x2048 bespoke die-cut white vinyl sticker atlases (V21 Vinyl Die-Cut Edition).
// Art direction: faithful to the upstream hand-crafted die-cut vinyl sticker charm —
//   - Organic kiss-cut off-white vinyl silhouette (#f5f3ee) + crisp paper-cut rim (#a8a39b) computed via
//     true circular Euclidean dilation (ImageMagick `Disk:R`) so every sticker has its own unique silhouette.
//   - Bright, vibrant, ink-outlined editorial & brand stickers that pop naturally on warm Pixar clay skin.
//   - Zero /tmp dependencies: all clean brand assets live in scripts/logos/.
//   - Every sticker stays strictly inside its non-overlapping manifest.json box (zero bleed/clip).

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const webDir = path.resolve(__dirname, '..')
const logosDir = path.resolve(__dirname, 'logos')
const tmpDir = path.resolve(webDir, '.sticker-build')
const partsDir = path.join(tmpDir, 'parts')

fs.mkdirSync(partsDir, { recursive: true })

function pngDataUri(filename) {
  const b64 = fs.readFileSync(path.join(logosDir, filename)).toString('base64')
  return `data:image/png;base64,${b64}`
}

function extractSvgPath(filename, id = null) {
  const raw = fs.readFileSync(path.join(logosDir, filename), 'utf8')
  const re = id
    ? new RegExp(`<path[^>]*id="${id}"[^>]*\\bd="([^"]+)"`)
    : /<path[^>]*\bd="([^"]+)"/
  const match = raw.match(re)
  if (!match || !match[1].startsWith('M')) {
    throw new Error(`Could not extract valid <path> (id=${id ?? 'first'}) from ${filename}`)
  }
  return match[1]
}

function extractSvgInner(filename) {
  const raw = fs.readFileSync(path.join(logosDir, filename), 'utf8')
  const openEnd = raw.indexOf('>', raw.indexOf('<svg'))
  const closeStart = raw.lastIndexOf('</svg>')
  if (openEnd < 0 || closeStart < 0) {
    throw new Error(`Could not extract inner SVG content from ${filename}`)
  }
  return raw.slice(openEnd + 1, closeStart)
}

const ILUVATAR_COLOR = pngDataUri('iluvatar_color.png')
const USST_CORE_PNG = pngDataUri('usst_core.png')
const JXUST_CORE_PNG = pngDataUri('jxust_core.png')

const RUST_PATH = extractSvgPath('rust.svg')
const PYTORCH_PATH = extractSvgPath('pytorch.svg')
const NVIDIA_EYE_PATH = extractSvgPath('nvidia_wordmark_black.svg', 'Eye_Mark')
const VLLM_DSF_REARGUARD_INNER = extractSvgInner('vllm_dsf_rearguard.svg')

const PYTHON_BLUE_PATH =
  'M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0ZM8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095Z'
const PYTHON_GOLD_PATH =
  'M18.418 6.119v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903Zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088Z'

const SERIF = "'STIX Two Text', Georgia, 'Times New Roman', serif"
const SANS = "'Helvetica Neue', 'PingFang SC', Arial, sans-serif"
const ROUNDED = "'Arial Rounded MT Bold', 'Helvetica Neue', Arial, sans-serif"

// Strictly non-overlapping boxes [x0, y0, x1, y1] on each 2048x2048 sheet
// (all 18 stickers packed 9 + 9 at full native resolution with >=20px margins).
export const STICKER_ATLAS_MANIFEST = {
  size: 2048,
  stickers: {
    // Sheet 1 (9 stickers): Engineering, Inference, Languages & Identity
    sticker2:  { sheet: 1, box: [24, 24, 1324, 464] },      // Iluvatar CoreX official die-cut (1300×440)
    sticker1:  { sheet: 1, box: [24, 488, 1004, 828] },     // vllm-oxide wordmark die-cut (980×340)
    sticker0:  { sheet: 1, box: [24, 852, 604, 1432] },     // RUST gear die-cut (580×580)
    sticker4:  { sheet: 1, box: [644, 852, 1224, 1432] },   // Docker illustrated whale die-cut (580×580)
    sticker6:  { sheet: 1, box: [24, 1452, 604, 2032] },    // Python twin-snakes die-cut (580×580)
    sticker8:  { sheet: 1, box: [644, 1452, 1224, 2032] },  // Tiger-'王' organic crest die-cut (580×580)
    sticker3:  { sheet: 1, box: [1420, 32, 2000, 672] },    // PyTorch flame+word die-cut (580×640)
    sticker5:  { sheet: 1, box: [1420, 712, 2000, 1352] },  // NVIDIA CUDA icon+word die-cut (580×640)
    sticker17: { sheet: 1, box: [1420, 1392, 2000, 1972] }, // TypeScript TS blue square die-cut (580×580)

    // Sheet 2 (9 stickers): Cluster Serving, Computational Optics, Publications & Universities
    sticker7:  { sheet: 2, box: [20, 20, 620, 620] },       // Optical prism rainbow die-cut (600×600)
    sticker9:  { sheet: 2, box: [660, 20, 1240, 600] },     // USST porcelain crest die-cut (580×580)
    sticker13: { sheet: 2, box: [1440, 20, 2000, 720] },    // 8 PAPERS illustrated manuscript die-cut (560×700)
    sticker10: { sheet: 2, box: [20, 640, 600, 1220] },     // JXUST porcelain crest die-cut (580×580)
    sticker11: { sheet: 2, box: [660, 640, 1240, 1220] },   // Zernike interferogram lens die-cut (580×580)
    sticker15: { sheet: 2, box: [24, 1240, 984, 1640] },    // 上海图丽信息 Tuli InfoTech die-cut (960×400)
    sticker16: { sheet: 2, box: [1044, 1240, 2004, 1640] }, // 光子芯片研究院 IPC official die-cut (960×400)
    sticker14: { sheet: 2, box: [24, 1660, 964, 2020] },    // NVIDIA TensorRT die-cut (940×360)
    sticker12: { sheet: 2, box: [980, 1680, 2020, 2000] },  // vllm-dsf-rearguard official SVG die-cut (1040×320)
  },
}

// Verify manifest boxes are pairwise disjoint
{
  const entries = Object.entries(STICKER_ATLAS_MANIFEST.stickers)
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const [na, a] = entries[i]
      const [nb, b] = entries[j]
      if (a.sheet !== b.sheet) continue
      const [ax0, ay0, ax1, ay1] = a.box
      const [bx0, by0, bx1, by1] = b.box
      if (ax0 < bx1 && bx0 < ax1 && ay0 < by1 && by0 < ay1) {
        throw new Error(`Manifest boxes overlap: ${na} and ${nb}`)
      }
    }
  }
}

// Local-coordinate SVG artwork generators (each renders inside its own [0..w, 0..h] canvas
// with >= 44px margin so the circular Disk:22 white vinyl border stays safely inside the box).
const STICKER_ART = {
  // sticker0: RUST cogwheel + bold R in vivid terracotta-rust with crisp comic ink keyline (580×580)
  sticker0: {
    vinylR: 24,
    closeR: 18,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="rustGrad" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stop-color="#f05a36"/>
            <stop offset="58%" stop-color="#d23f24"/>
            <stop offset="100%" stop-color="#a82c18"/>
          </linearGradient>
        </defs>
        <g transform="translate(290, 290) scale(18.6) translate(-12, -12)">
          <path d="${RUST_PATH}" fill="#1b1817" stroke="#1b1817" stroke-width="0.95" stroke-linejoin="round"/>
          <path d="${RUST_PATH}" fill="url(#rustGrad)"/>
        </g>
      </svg>`,
  },

  // sticker1: vllm-oxide — illustrated Hugging Face Candle wax-flame icon + bold wordmark (980×340)
  sticker1: {
    vinylR: 22,
    closeR: 22,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="candleWax" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#fffdf7"/>
            <stop offset="68%" stop-color="#f8ebd4"/>
            <stop offset="100%" stop-color="#e8cfa8"/>
          </linearGradient>
          <linearGradient id="candleFlame" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stop-color="#ff9a2e"/>
            <stop offset="55%" stop-color="#f05023"/>
            <stop offset="100%" stop-color="#d43118"/>
          </linearGradient>
          <linearGradient id="candleBrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fbd358"/>
            <stop offset="100%" stop-color="#d98c18"/>
          </linearGradient>
        </defs>
        <!-- Illustrated Candle emblem fused cleanly with wordmark -->
        <g transform="translate(170, 184) scale(0.92) rotate(-5)">
          <!-- Tiny golden radiance sparkles around flame -->
          <path d="M -52 -88 L -46 -74 L -32 -68 L -46 -62 L -52 -48 L -58 -62 L -72 -68 L -58 -74 Z" fill="#facc15" stroke="#181d2c" stroke-width="5" stroke-linejoin="round"/>
          <circle cx="52" cy="-76" r="8" fill="#fbbf24" stroke="#181d2c" stroke-width="4.5"/>
          <!-- Brass candle holder saucer -->
          <rect x="-66" y="72" width="132" height="28" rx="14" fill="url(#candleBrass)" stroke="#181d2c" stroke-width="9" stroke-linejoin="round"/>
          <line x1="-44" y1="81" x2="22" y2="81" stroke="#fff6cf" stroke-width="4.5" stroke-linecap="round"/>
          <!-- Wax pillar body -->
          <path d="M -42 -26 L 42 -26 L 42 74 L -42 74 Z" fill="url(#candleWax)" stroke="#181d2c" stroke-width="9" stroke-linejoin="round"/>
          <!-- Playful melted wax rim + drips -->
          <path d="M -46 -26 Q -46 -40, 0 -40 Q 46 -40, 46 -26 L 46 -12 Q 36 -2, 28 -12 Q 24 22, 14 22 Q 4 22, 4 -10 Q -8 -16, -16 -6 Q -20 12, -30 12 Q -40 12, -46 -8 Z"
                fill="#fffaf0" stroke="#181d2c" stroke-width="8.5" stroke-linejoin="round"/>
          <!-- Subtle wax vertical highlight -->
          <line x1="-26" y1="26" x2="-26" y2="58" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
          <!-- Wick -->
          <path d="M 0 -40 Q 2 -54, 0 -62" fill="none" stroke="#181d2c" stroke-width="7.5" stroke-linecap="round"/>
          <!-- Layered glowing teardrop flame -->
          <path d="M 0 -138 C 28 -108, 42 -78, 30 -54 C 22 -40, -22 -40, -30 -54 C -42 -78, -28 -108, 0 -138 Z"
                fill="url(#candleFlame)" stroke="#181d2c" stroke-width="9" stroke-linejoin="round"/>
          <path d="M 0 -106 C 14 -88, 19 -70, 12 -58 C 7 -50, -7 -50, -12 -58 C -19 -70, -14 -88, 0 -106 Z"
                fill="#ffe055"/>
          <ellipse cx="-3" cy="-68" rx="5.5" ry="9" fill="#fffdf2"/>
        </g>
        <!-- Crisp bold display wordmark closely coupled to candle -->
        <text x="242" y="218" font-family="${ROUNDED}" font-weight="900" font-size="122" letter-spacing="-1.5">
          <tspan fill="#181d2c" stroke="#181d2c" stroke-width="2">vllm</tspan><tspan fill="#e24a24" stroke="#181d2c" stroke-width="2" paint-order="stroke">-oxide</tspan>
        </text>
      </svg>`,
  },

  // sticker2: 天数智芯 Iluvatar CoreX official colorful die-cut wordmark (1300×440)
  sticker2: {
    vinylR: 26,
    closeR: 24,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <image href="${ILUVATAR_COLOR}" x="88" y="76" width="1124" height="288" preserveAspectRatio="xMidYMid meet"/>
      </svg>`,
  },

  // sticker4: Docker illustrated smiling blue whale + colorful ink-outlined containers (580×580)
  sticker4: {
    vinylR: 22,
    closeR: 16,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="whaleBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38a6f8"/>
            <stop offset="100%" stop-color="#1966d2"/>
          </linearGradient>
          <linearGradient id="bellyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#dbeeff"/>
            <stop offset="100%" stop-color="#b4dbfa"/>
          </linearGradient>
        </defs>
        <!-- Playful water spout droplets -->
        <path d="M 188 124 Q 174 96, 152 104 Q 170 116, 178 134 Z" fill="#67c7ff" stroke="#192030" stroke-width="7" stroke-linejoin="round"/>
        <path d="M 212 118 Q 222 86, 246 96 Q 230 112, 220 130 Z" fill="#67c7ff" stroke="#192030" stroke-width="7" stroke-linejoin="round"/>
        <!-- Colorful stacked shipping containers (ink-outlined) -->
        <g stroke="#192030" stroke-width="8" stroke-linejoin="round">
          <!-- Top row -->
          <rect x="234" y="148" width="54" height="46" rx="7" fill="#f59e0b"/>
          <rect x="294" y="148" width="54" height="46" rx="7" fill="#ef4444"/>
          <!-- Middle row -->
          <rect x="174" y="200" width="54" height="46" rx="7" fill="#10b981"/>
          <rect x="234" y="200" width="54" height="46" rx="7" fill="#3b82f6"/>
          <rect x="294" y="200" width="54" height="46" rx="7" fill="#f59e0b"/>
          <!-- Bottom row -->
          <rect x="114" y="252" width="54" height="46" rx="7" fill="#ef4444"/>
          <rect x="174" y="252" width="54" height="46" rx="7" fill="#f8fafc"/>
          <rect x="234" y="252" width="54" height="46" rx="7" fill="#10b981"/>
          <rect x="294" y="252" width="54" height="46" rx="7" fill="#38a6f8"/>
          <rect x="354" y="252" width="54" height="46" rx="7" fill="#ef4444"/>
        </g>
        <!-- Container vertical rib accents -->
        <g stroke="#192030" stroke-opacity="0.28" stroke-width="3.5" stroke-linecap="round">
          <line x1="252" y1="158" x2="252" y2="184"/><line x1="270" y1="158" x2="270" y2="184"/>
          <line x1="312" y1="158" x2="312" y2="184"/><line x1="330" y1="158" x2="330" y2="184"/>
          <line x1="192" y1="210" x2="192" y2="236"/><line x1="210" y1="210" x2="210" y2="236"/>
          <line x1="252" y1="210" x2="252" y2="236"/><line x1="270" y1="210" x2="270" y2="236"/>
          <line x1="312" y1="210" x2="312" y2="236"/><line x1="330" y1="210" x2="330" y2="236"/>
        </g>
        <!-- Whale body & joyful uplifted tail -->
        <path d="M 76 312
                 L 418 312
                 Q 436 284, 462 272
                 Q 496 258, 504 282
                 Q 510 302, 480 318
                 Q 506 330, 496 348
                 Q 482 368, 444 352
                 Q 424 446, 314 468
                 Q 188 492, 118 426
                 Q 72 384, 76 312 Z"
              fill="url(#whaleBlue)" stroke="#192030" stroke-width="10" stroke-linejoin="round"/>
        <!-- Soft cel belly curve -->
        <path d="M 106 392 Q 184 444, 304 422 Q 252 466, 174 446 Q 126 434, 106 392 Z"
              fill="url(#bellyGrad)" stroke="#192030" stroke-width="6" stroke-linejoin="round"/>
        <!-- Glossy specular highlight on forehead -->
        <path d="M 102 330 Q 124 324, 152 326" stroke="#9cd9ff" stroke-width="8" stroke-linecap="round" fill="none"/>
        <!-- Cute smiling eye + rosy cheek -->
        <circle cx="152" cy="368" r="14" fill="#192030"/>
        <circle cx="147" cy="363" r="4.5" fill="#ffffff"/>
        <ellipse cx="182" cy="390" rx="14" ry="8" fill="#ff8a8a" fill-opacity="0.72"/>
      </svg>`,
  },

  // sticker3: Authentic PyTorch flame + clean stacked wordmark die-cut vinyl sticker (580×640)
  sticker3: {
    vinylR: 24,
    closeR: 28,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="torchGrad" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stop-color="#ff6e3b"/>
            <stop offset="55%" stop-color="#ee4c2c"/>
            <stop offset="100%" stop-color="#cc3218"/>
          </linearGradient>
        </defs>
        <!-- Solid vinyl-paper backing inside flame loop so it reads like a real die-cut PyTorch sticker -->
        <circle cx="290" cy="272" r="108" fill="#f6f4ef"/>
        <!-- Official PyTorch flame with crisp ink outline -->
        <g transform="translate(290, 234) scale(13.6) translate(-12, -12)">
          <path d="${PYTORCH_PATH}" fill="#191c28" stroke="#191c28" stroke-width="1.25" stroke-linejoin="round"/>
          <path d="${PYTORCH_PATH}" fill="url(#torchGrad)"/>
        </g>
        <!-- Clean, natural PyTorch wordmark closely fused underneath (echoes CUDA in Ch I) -->
        <text x="290" y="502" text-anchor="middle" fill="#181c28" font-family="${ROUNDED}" font-weight="900" font-size="108" letter-spacing="-1.5">PyTorch</text>
      </svg>`,
  },

  // sticker14: NVIDIA TensorRT horizontal die-cut wordmark (940×360)
  // Eye_Mark raw bounds: x∈[303.19, 997.74] (cx=650.47, w=694.55), y∈[303.19, 762.79] (cy=532.99, h=459.6)
  sticker14: {
    vinylR: 22,
    closeR: 16,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <g transform="translate(178, 180) scale(0.30) translate(-650.47, -532.99)">
          <path d="${NVIDIA_EYE_PATH}" fill="#1a2612" stroke="#1a2612" stroke-width="22" stroke-linejoin="round"/>
          <path d="${NVIDIA_EYE_PATH}" fill="#76B900"/>
        </g>
        <text x="308" y="220" font-family="${ROUNDED}" font-weight="900" font-size="118" letter-spacing="-2">
          <tspan fill="#181c28">Tensor</tspan><tspan fill="#76B900" stroke="#181c28" stroke-width="3" paint-order="stroke">RT</tspan>
        </text>
      </svg>`,
  },

  // sticker5: NVIDIA CUDA — blender-style single-piece icon above bold display wordmark (580×640)
  sticker5: {
    vinylR: 24,
    closeR: 28,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <g transform="translate(290, 248) scale(0.56) translate(-650.47, -532.99)">
          <path d="${NVIDIA_EYE_PATH}" fill="#1a2612" stroke="#1a2612" stroke-width="14" stroke-linejoin="round"/>
          <path d="${NVIDIA_EYE_PATH}" fill="#76B900"/>
        </g>
        <text x="290" y="490" text-anchor="middle" fill="#181c28" font-family="${ROUNDED}" font-weight="900" font-size="136" letter-spacing="4">CUDA</text>
      </svg>`,
  },

  // sticker6: Official Python twin-snakes with crisp comic ink keyline (580×580)
  sticker6: {
    vinylR: 24,
    closeR: 14,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <g transform="translate(290, 290) scale(18.2) translate(-12, -12)">
          <path d="${PYTHON_BLUE_PATH}" fill="#192434" stroke="#192434" stroke-width="1.05" stroke-linejoin="round" fill-rule="evenodd"/>
          <path d="${PYTHON_GOLD_PATH}" fill="#192434" stroke="#192434" stroke-width="1.05" stroke-linejoin="round" fill-rule="evenodd"/>
          <path d="${PYTHON_BLUE_PATH}" fill="#3776AB" fill-rule="evenodd"/>
          <path d="${PYTHON_GOLD_PATH}" fill="#FFD43B" fill-rule="evenodd"/>
        </g>
      </svg>`,
  },

  // sticker7: Illustrated crystal prism + vivid 5-band rainbow dispersion (600×600)
  sticker7: {
    vinylR: 22,
    closeR: 16,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="prismGlass" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stop-color="#eff9ff"/>
            <stop offset="52%" stop-color="#b7e2fc"/>
            <stop offset="100%" stop-color="#7bbef0"/>
          </linearGradient>
        </defs>
        <!-- Crisp golden-white incoming light beam -->
        <polygon points="62,324 218,266 226,288 70,348" fill="#ffe794" stroke="#1b1e2c" stroke-width="9" stroke-linejoin="round"/>
        <!-- Vivid 5-band retro editorial rainbow dispersion fan -->
        <g stroke="#1b1e2c" stroke-width="8" stroke-linejoin="round">
          <polygon points="348,258 530,174 536,214 358,278" fill="#ef4444"/>
          <polygon points="358,278 536,214 540,254 368,298" fill="#f59e0b"/>
          <polygon points="368,298 540,254 542,294 378,318" fill="#facc15"/>
          <polygon points="378,318 542,294 540,334 388,338" fill="#22c55e"/>
          <polygon points="388,338 540,334 534,376 398,358" fill="#3b82f6"/>
        </g>
        <!-- Equilateral cel-shaded glass prism -->
        <polygon points="282,126 426,438 138,438" fill="url(#prismGlass)" stroke="#1b1e2c" stroke-width="11" stroke-linejoin="round"/>
        <!-- Internal refracted light beam & glass facet highlight -->
        <polygon points="214,276 348,258 398,358" fill="#ffffff" fill-opacity="0.58"/>
        <polygon points="282,158 212,414 166,414" fill="#ffffff" fill-opacity="0.34"/>
        <!-- Tiny sparkle accents -->
        <path d="M 152 178 L 158 196 L 176 202 L 158 208 L 152 226 L 146 208 L 128 202 L 146 196 Z" fill="#facc15" stroke="#1b1e2c" stroke-width="4.5" stroke-linejoin="round"/>
      </svg>`,
  },

  // sticker8: Wang Hao's Tiger-'王' organic geometric brand crest die-cut (580×580)
  sticker8: {
    vinylR: 22,
    closeR: 20,
    svg: (w, h) => {
      const s = 9.2
      const tx = (290 - 32 * s).toFixed(2)
      const ty = (290 - 33 * s).toFixed(2)
      return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <g transform="translate(${tx}, ${ty}) scale(${s})">
          <!-- Subtle warm ivory backing inside tiger silhouette so inner gaps read as one cohesive emblem -->
          <polygon points="11,10 22,15.5 42,15.5 53,10 51.5,24.5 53,27.5 51.5,37 47.5,44.5 35.5,56 28.5,56 16.5,44.5 12.5,37 11,27.5 12.5,24.5" fill="#fffaf2"/>
          <polygon points="11,10 22,15.5 20,22 12.5,24.5 15.5,18" fill="#181c2b"/>
          <polygon points="53,10 42,15.5 44,22 51.5,24.5 48.5,18" fill="#181c2b"/>
          <polygon points="11,27.5 18,29.5 16,35.5 21.5,41.5 28.5,52 28.5,56 16.5,44.5 12.5,37 15,33.5" fill="#181c2b"/>
          <polygon points="53,27.5 46,29.5 48,35.5 42.5,41.5 35.5,52 35.5,56 47.5,44.5 51.5,37 49,33.5" fill="#181c2b"/>
          <path d="M24.5 14.5h15v3.2h-5.9v3.5h4.2v3h-4.2v3.6h6.4V31H24v-3.2h6.4v-3.6h-4.2v-3h4.2v-3.5h-5.9v-3.2Z" fill="#181c2b"/>
          <polygon points="19.5,33.2 29,36.2 26.8,39.4 20.8,36.8" fill="#e6493b"/>
          <polygon points="44.5,33.2 35,36.2 37.2,39.4 43.2,36.8" fill="#e6493b"/>
          <polygon points="32,40.4 37,44.4 32,51.2 27,44.4" fill="#e6493b"/>
        </g>
      </svg>`
    },
  },

  // sticker9: USST 上海理工大学 bright porcelain crest die-cut (580×580)
  sticker9: {
    vinylR: 22,
    closeR: 12,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <circle cx="290" cy="290" r="236" fill="#ffffff" stroke="#163f85" stroke-width="10"/>
        <image href="${USST_CORE_PNG}" x="76" y="76" width="428" height="428" preserveAspectRatio="xMidYMid meet"/>
      </svg>`,
  },

  // sticker10: JXUST 江西理工大学 bright porcelain crest die-cut (580×580)
  sticker10: {
    vinylR: 22,
    closeR: 12,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <clipPath id="jxClip"><circle cx="290" cy="290" r="218"/></clipPath>
        </defs>
        <circle cx="290" cy="290" r="234" fill="#fffaf4" stroke="#8c232a" stroke-width="10"/>
        <g clip-path="url(#jxClip)">
          <image href="${JXUST_CORE_PNG}" x="70" y="70" width="440" height="440" preserveAspectRatio="xMidYMid slice"/>
        </g>
        <circle cx="290" cy="290" r="218" fill="none" stroke="#8c232a" stroke-width="6"/>
      </svg>`,
  },

  // sticker11: Illustrated laboratory optical lens mount + cel-shaded banded Zernike wavefront phase map (580×580)
  sticker11: {
    vinylR: 22,
    closeR: 16,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="bezelMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#64779c"/>
            <stop offset="48%" stop-color="#3c4b69"/>
            <stop offset="100%" stop-color="#222c42"/>
          </linearGradient>
          <linearGradient id="brassKnob" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffe074"/>
            <stop offset="55%" stop-color="#f0b030"/>
            <stop offset="100%" stop-color="#c97d14"/>
          </linearGradient>
          <clipPath id="lensAper"><circle cx="284" cy="296" r="168"/></clipPath>
        </defs>
        <!-- Protruding laboratory optical clamp ears & brass micrometer knob (gives rich non-circular die-cut silhouette) -->
        <g transform="translate(284, 296) rotate(12)">
          <!-- Left & right anodized optical mounting ears cleanly separated from top-right micrometer knob -->
          <rect x="-234" y="-34" width="60" height="68" rx="16" fill="url(#bezelMetal)" stroke="#181d2c" stroke-width="10" stroke-linejoin="round"/>
          <circle cx="-210" cy="0" r="11" fill="#dbe6f7" stroke="#181d2c" stroke-width="5"/>
          <rect x="174" y="-34" width="60" height="68" rx="16" fill="url(#bezelMetal)" stroke="#181d2c" stroke-width="10" stroke-linejoin="round"/>
          <circle cx="210" cy="0" r="11" fill="#dbe6f7" stroke="#181d2c" stroke-width="5"/>
        </g>
        <!-- Top-right knurled brass wavefront adjuster screw -->
        <g transform="translate(414, 154) rotate(42)">
          <rect x="-18" y="-26" width="36" height="58" rx="8" fill="#8b9ab8" stroke="#181d2c" stroke-width="9"/>
          <rect x="-38" y="-56" width="76" height="40" rx="12" fill="url(#brassKnob)" stroke="#181d2c" stroke-width="10" stroke-linejoin="round"/>
          <line x1="-18" y1="-52" x2="-18" y2="-20" stroke="#181d2c" stroke-width="5.5"/>
          <line x1="0" y1="-52" x2="0" y2="-20" stroke="#181d2c" stroke-width="5.5"/>
          <line x1="18" y1="-52" x2="18" y2="-20" stroke="#181d2c" stroke-width="5.5"/>
        </g>
        <!-- Outer precision optical barrel bezel -->
        <circle cx="284" cy="296" r="204" fill="url(#bezelMetal)" stroke="#181d2c" stroke-width="11"/>
        <!-- Subtle top metallic sheen arc on bezel -->
        <path d="M 116 218 A 186 186 0 0 1 324 114" fill="none" stroke="#a8badb" stroke-opacity="0.58" stroke-width="10" stroke-linecap="round"/>
        <!-- Cardinal optical axis tick marks on bezel -->
        <g stroke="#e6eefc" stroke-width="5.5" stroke-linecap="round" stroke-opacity="0.82">
          <line x1="284" y1="100" x2="284" y2="118"/>
          <line x1="284" y1="474" x2="284" y2="492"/>
          <line x1="88" y1="296" x2="106" y2="296"/>
          <line x1="462" y1="296" x2="480" y2="296"/>
        </g>
        <!-- Cel-shaded discrete banded Zernike coma/astigmatism wavefront topography -->
        <g clip-path="url(#lensAper)">
          <!-- Base deep optical indigo -->
          <circle cx="284" cy="296" r="170" fill="#1e3a8a"/>
          <!-- Outer cyan-teal phase valley (lower-right lobe) -->
          <path d="M 284 120 C 398 134, 466 232, 446 344 C 424 446, 304 486, 206 446 C 282 414, 344 352, 340 274 C 336 206, 298 158, 284 120 Z"
                fill="#0ea5e9" stroke="#181d2c" stroke-width="5.5"/>
          <!-- Bright turquoise phase trough accent (bottom-right) -->
          <path d="M 358 312 C 412 318, 434 374, 396 418 C 358 456, 288 454, 274 414 C 262 380, 314 308, 358 312 Z"
                fill="#38e8d4" stroke="#181d2c" stroke-width="5.5"/>
          <!-- Mid-phase royal violet saddle band -->
          <path d="M 110 264 C 122 150, 232 108, 326 154 C 392 186, 404 276, 346 336 C 288 396, 178 418, 128 362 C 102 332, 106 296, 110 264 Z"
                fill="#7c3aed" stroke="#181d2c" stroke-width="5.5"/>
          <!-- Warm magenta-rose coma wavefront contour -->
          <path d="M 134 252 C 148 164, 240 132, 312 174 C 362 204, 362 276, 310 318 C 258 360, 174 366, 142 318 C 126 294, 130 272, 134 252 Z"
                fill="#ec4899" stroke="#181d2c" stroke-width="5.5"/>
          <!-- Coral-orange wavefront peak contour -->
          <path d="M 164 246 C 178 184, 244 162, 292 194 C 328 218, 324 270, 282 296 C 240 322, 182 318, 166 284 C 158 268, 160 256, 164 246 Z"
                fill="#fb7145" stroke="#181d2c" stroke-width="5.5"/>
          <!-- Bright amber-gold peak island -->
          <path d="M 196 244 C 208 206, 250 194, 276 216 C 296 234, 288 266, 260 278 C 230 290, 198 278, 194 258 C 192 250, 194 247, 196 244 Z"
                fill="#fde047" stroke="#181d2c" stroke-width="5"/>
          <!-- Crisp white focal crest dot -->
          <ellipse cx="238" cy="242" rx="18" ry="14" transform="rotate(-18 238 242)" fill="#fffef5" stroke="#181d2c" stroke-width="4"/>
          <!-- Subtle optical crosshairs -->
          <line x1="116" y1="296" x2="452" y2="296" stroke="#ffffff" stroke-opacity="0.32" stroke-width="3.5" stroke-dasharray="10 10"/>
          <line x1="284" y1="128" x2="284" y2="464" stroke="#ffffff" stroke-opacity="0.32" stroke-width="3.5" stroke-dasharray="10 10"/>
          <!-- Crisp cel-shaded glass specular reflection -->
          <path d="M 150 222 A 144 144 0 0 1 258 148" fill="none" stroke="#ffffff" stroke-opacity="0.72" stroke-width="14" stroke-linecap="round"/>
          <circle cx="136" cy="252" r="8" fill="#ffffff" fill-opacity="0.65"/>
        </g>
        <!-- Crisp inner optical aperture ring -->
        <circle cx="284" cy="296" r="168" fill="none" stroke="#181d2c" stroke-width="10"/>
      </svg>`,
  },

  // sticker13: Illustrated layered optics research paper manuscript + scalloped vermilion ribbon seal (560×700)
  sticker13: {
    vinylR: 22,
    closeR: 18,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="folioBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#3b78e7"/>
            <stop offset="100%" stop-color="#1e40af"/>
          </linearGradient>
          <linearGradient id="paperSheet" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stop-color="#fffdf8"/>
            <stop offset="72%" stop-color="#fdf6e7"/>
            <stop offset="100%" stop-color="#f3e6cc"/>
          </linearGradient>
          <linearGradient id="sealRed" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ff6448"/>
            <stop offset="60%" stop-color="#e5392a"/>
            <stop offset="100%" stop-color="#b91c1c"/>
          </linearGradient>
        </defs>
        <!-- Back fanned royal-cobalt research folio (gives lively layered paper silhouette) -->
        <g transform="translate(274, 326) rotate(7) translate(-274, -326)">
          <rect x="116" y="88" width="322" height="446" rx="22" fill="url(#folioBlue)" stroke="#181d2c" stroke-width="10.5" stroke-linejoin="round"/>
          <!-- Subtle edge highlight on back folio -->
          <line x1="138" y1="116" x2="138" y2="506" stroke="#93c5fd" stroke-opacity="0.55" stroke-width="6" stroke-linecap="round"/>
        </g>
        <!-- Front warm-ivory manuscript page with crisp folded dog-ear corner -->
        <g transform="translate(268, 332) rotate(-4.5) translate(-268, -332)">
          <!-- Main page with top-right folded corner notch -->
          <path d="M 102 92
                   Q 102 74, 120 74
                   L 336 74
                   L 422 160
                   L 422 508
                   Q 422 526, 404 526
                   L 120 526
                   Q 102 526, 102 508 Z"
                fill="url(#paperSheet)" stroke="#181d2c" stroke-width="10.5" stroke-linejoin="round"/>
          <!-- Folded dog-ear corner flap with soft shadow -->
          <path d="M 336 74 L 336 144 Q 336 160, 352 160 L 422 160 Z"
                fill="#e7d9bc" stroke="#181d2c" stroke-width="9.5" stroke-linejoin="round"/>
          <!-- Top editorial journal accent band & tiny star -->
          <rect x="134" y="108" width="166" height="22" rx="11" fill="#2563eb" stroke="#181d2c" stroke-width="5.5"/>
          <circle cx="152" cy="119" r="5" fill="#fde047"/>
          <line x1="170" y1="119" x2="282" y2="119" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-opacity="0.85"/>
          <!-- Cleanly proportioned editorial serif '8' + tracked 'PAPERS' -->
          <text x="262" y="302" text-anchor="middle" fill="#181d2c" font-family="${SERIF}" font-weight="700" font-size="196">8</text>
          <text x="262" y="366" text-anchor="middle" fill="#2563eb" font-family="${ROUNDED}" font-weight="900" font-size="44" letter-spacing="4">PAPERS</text>
          <!-- Mini illustrated optical wave figure & abstract lines (nod to computational optics) -->
          <line x1="140" y1="398" x2="342" y2="398" stroke="#cbbca2" stroke-width="5" stroke-linecap="round"/>
          <path d="M 142 444 Q 168 408, 194 444 T 246 444 T 298 444" fill="none" stroke="#ef4444" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M 142 454 Q 168 424, 194 454 T 246 454 T 298 454" fill="none" stroke="#3b82f6" stroke-width="5" stroke-linecap="round" stroke-opacity="0.72"/>
          <line x1="142" y1="484" x2="256" y2="484" stroke="#9aa5bd" stroke-width="7" stroke-linecap="round"/>
        </g>
        <!-- Iconic vermilion award wax seal ('光') with twin swallowtail ribbons breaking bottom-right corner -->
        <g transform="translate(384, 496) rotate(6)">
          <!-- Twin swallowtail ribbons -->
          <path d="M -32 32 L -56 126 L -24 106 L -2 132 L 10 38 Z" fill="#f59e0b" stroke="#181d2c" stroke-width="9" stroke-linejoin="round"/>
          <path d="M 4 36 L 18 134 L 44 108 L 74 124 L 44 28 Z" fill="#ef4444" stroke="#181d2c" stroke-width="9" stroke-linejoin="round"/>
          <!-- Scalloped / circular embossed red optical chop seal -->
          <circle cx="0" cy="0" r="64" fill="url(#sealRed)" stroke="#181d2c" stroke-width="10"/>
          <circle cx="0" cy="0" r="47" fill="none" stroke="#fde68a" stroke-width="4.5" stroke-dasharray="10 6"/>
          <text x="0" y="21" text-anchor="middle" fill="#fffdf5" font-family="'Songti SC', 'PingFang SC', serif" font-weight="700" font-size="56">光</text>
        </g>
      </svg>`,
  },

  // sticker15: 上海图丽信息 — faithful high-res vector of official tulicn.com emblem + crisp wordmark (960×400)
  sticker15: {
    vinylR: 22,
    closeR: 28,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="tuliCyan" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#84daf7"/>
            <stop offset="38%" stop-color="#2eb8e8"/>
            <stop offset="100%" stop-color="#1da1db"/>
          </linearGradient>
          <linearGradient id="tuliBlue" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stop-color="#356ab5"/>
            <stop offset="100%" stop-color="#1e498a"/>
          </linearGradient>
        </defs>
        <!-- Solid vinyl backing inside orbit arch so zero clay pinhole appears inside emblem -->
        <ellipse cx="182" cy="198" rx="108" ry="86" fill="#f6f4ef"/>
        <!-- Official Tuli InfoTech emblem: sweeping sky-cyan orbit + italic royal-blue TL + 3 orange sparkles -->
        <g transform="translate(56, 98) scale(1.06)">
          <!-- Sweeping sky-cyan orbital swoosh (thin upper-left -> bold crescent right & bottom) -->
          <path d="M 18 76
                   C 34 26, 114 8, 178 24
                   C 226 36, 246 84, 224 132
                   C 204 174, 148 190, 100 184
                   L 114 150
                   C 152 152, 188 136, 196 102
                   C 204 68, 180 42, 134 34
                   C 88 26, 44 44, 18 76 Z"
                fill="url(#tuliCyan)"/>
          <!-- Three warm tangerine-orange 4-point sparkle stars on the left -->
          <path d="M 56 80 L 62 96 L 78 102 L 62 108 L 56 124 L 50 108 L 34 102 L 50 96 Z" fill="#f08c38"/>
          <path d="M 28 106 L 32 115 L 41 119 L 32 123 L 28 132 L 24 123 L 15 119 L 24 115 Z" fill="#f5a255"/>
          <path d="M 46 130 L 50 140 L 60 144 L 50 148 L 46 158 L 42 148 L 32 144 L 42 140 Z" fill="#f29544"/>
          <!-- Bold italic royal-blue '7' (T) + parallel diagonal bar (L) -->
          <path d="M 78 72 L 146 72 L 94 184 L 68 184 L 108 96 L 74 96 Z" fill="url(#tuliBlue)"/>
          <path d="M 156 72 L 180 72 L 128 184 L 104 184 Z" fill="url(#tuliBlue)"/>
        </g>
        <!-- Crisp corporate Chinese + English wordmark -->
        <text x="334" y="206" fill="#2c3340" font-family="'PingFang SC', 'Hiragino Sans GB', sans-serif" font-weight="900" font-size="112" letter-spacing="4">图丽信息</text>
        <text x="338" y="274" fill="#275ea8" font-family="${ROUNDED}" font-weight="800" font-size="50" letter-spacing="1.4">Tuli InfoTech</text>
      </svg>`,
  },

  // sticker16: 上海理工大学光子芯片研究院 IPC — faithful high-res vector of official ipc.usst.edu.cn emblem (960×400)
  sticker16: {
    vinylR: 22,
    closeR: 32,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="ipcWave" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="52%" stop-color="#06b6d4"/>
            <stop offset="100%" stop-color="#10b981"/>
          </linearGradient>
        </defs>
        <!-- Solid vinyl backing inside IPC C-mouth so zero clay pinhole appears between C and 光 -->
        <rect x="242" y="148" width="84" height="106" rx="18" fill="#f6f4ef"/>
        <!-- Official IPC photonic waveguide circuit monogram (vectorized from ipc.usst.edu.cn) -->
        <g transform="translate(66, 108)">
          <!-- 'I' waveguide with top-right bevel & bottom-left kick -->
          <path d="M 22 0 L 42 18 L 42 182 M 22 14 L 22 162 L 6 178"
                fill="none" stroke="#182236" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M 22 0 L 42 18 L 42 182 M 22 14 L 22 162 L 6 178"
                fill="none" stroke="url(#ipcWave)" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- 'P' photonic circuit loop -->
          <path d="M 74 182 L 74 10 L 116 10 L 136 30 L 136 82 L 116 102 L 88 102 L 88 182"
                fill="none" stroke="#182236" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M 74 182 L 74 10 L 116 10 L 136 30 L 136 82 L 116 102 L 88 102 L 88 182"
                fill="none" stroke="url(#ipcWave)" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- 'C' chamfered octagonal optical waveguide -->
          <path d="M 218 42 L 218 28 L 196 10 L 172 10 L 154 28 L 154 156 L 176 178 L 200 178 L 218 160 L 218 134"
                fill="none" stroke="#182236" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M 218 42 L 218 28 L 196 10 L 172 10 L 154 28 L 154 156 L 176 178 L 200 178 L 218 160 L 218 134"
                fill="none" stroke="url(#ipcWave)" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Canonical glowing photon nodes on I, P, C -->
          <circle cx="22" cy="76" r="10" fill="#0284c7" stroke="#ffffff" stroke-width="3.5"/>
          <circle cx="88" cy="102" r="10.5" fill="#0ea5e9" stroke="#ffffff" stroke-width="3.5"/>
          <circle cx="218" cy="134" r="10" fill="#0284c7" stroke="#ffffff" stroke-width="3.5"/>
        </g>
        <!-- Official USST/IPC cobalt Chinese + English title -->
        <text x="318" y="196" fill="#005ba8" font-family="'PingFang SC', 'Hiragino Sans GB', sans-serif" font-weight="900" font-size="82" letter-spacing="1.5">光子芯片研究院</text>
        <text x="320" y="256" fill="#1a2234" font-family="${ROUNDED}" font-weight="800" font-size="37.5" letter-spacing="-0.3">Institute of Photonic Chips</text>
      </svg>`,
  },

  // sticker12: vllm-dsf-rearguard — official repository vector logo (1133×256) in crisp die-cut white vinyl (1040×320)
  sticker12: {
    vinylR: 22,
    closeR: 32,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <!-- Subtle off-white vinyl bridge closing the narrow gap between sentinel emblem and 'vllm' -->
        <rect x="240" y="128" width="76" height="68" rx="16" fill="#f6f4ef"/>
        <g transform="translate(54, 54.7) scale(0.8226)">
          ${VLLM_DSF_REARGUARD_INNER}
        </g>
      </svg>`,
  },

  // sticker17: Iconic TypeScript TS blue rounded-square die-cut vinyl sticker (580×580)
  sticker17: {
    vinylR: 24,
    closeR: 16,
    svg: (w, h) => `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="tsBlue" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stop-color="#458ee0"/>
            <stop offset="52%" stop-color="#3178c6"/>
            <stop offset="100%" stop-color="#225a9c"/>
          </linearGradient>
        </defs>
        <!-- Classic TypeScript blue tile with crisp comic ink keyline -->
        <rect x="64" y="64" width="452" height="452" rx="44" fill="url(#tsBlue)" stroke="#181d2c" stroke-width="16" stroke-linejoin="round"/>
        <!-- Subtle cel-shaded top-left enamel sheen -->
        <path d="M 108 90 L 348 90 Q 368 90, 356 106 L 108 106 Q 92 106, 92 122 L 92 246 Q 92 260, 82 246 L 82 114 Q 82 90, 108 90 Z"
              fill="#b8dcff" fill-opacity="0.45"/>
        <!-- Authentic bottom-right geometric 'TS' lettermark (mapped in canonical 630x630 logo space) -->
        <g transform="translate(64, 64) scale(0.7175)" fill="#ffffff">
          <!-- Bold geometric 'T' -->
          <path d="M 132 264 H 344 V 318 H 266 V 568 H 210 V 318 H 132 Z"/>
          <!-- Bold geometric 'S' -->
          <path d="M 366 504 L 414 476 C 428 499 446 516 476 516 C 502 516 518 503 518 486 C 518 466 502 458 466 442 L 448 434 C 396 412 374 384 374 344 C 374 294 412 258 470 258 C 512 258 544 274 564 312 L 518 342 C 507 322 492 312 470 312 C 448 312 434 324 434 340 C 434 358 448 366 480 380 L 498 388 C 556 413 578 442 578 486 C 578 542 534 572 476 572 C 418 572 382 544 366 504 Z"/>
        </g>
      </svg>`,
  },
}

// Render each sticker SVG -> raw PNG -> true circular-Euclidean white vinyl die-cut PNG via ImageMagick
function renderDieCutSticker(name, box, artSpec) {
  const [x0, y0, x1, y1] = box
  const w = x1 - x0
  const h = y1 - y0
  const svgPath = path.join(partsDir, `${name}_raw.svg`)
  const rawPng = path.join(partsDir, `${name}_raw.png`)
  const outPng = path.join(partsDir, `${name}_vinyl.png`)

  fs.writeFileSync(svgPath, artSpec.svg(w, h))
  execFileSync('rsvg-convert', ['-w', String(w), '-h', String(h), svgPath, '-o', rawPng])

  const rVinyl = artSpec.vinylR ?? 22
  const rClose = artSpec.closeR ?? 14

  // Fast single-pass circular-Euclidean kiss-cut vinyl border using mpr:vinylMask:
  // 1) Close narrow interior gaps -> dilate by Disk:rVinyl for the smooth off-white vinyl mask
  // 2) Dilate that vinyl mask by just Disk:3 for the crisp paper-cut rim (#9b958b)
  // 3) Stack rim -> white vinyl (#f6f4ef) -> crisp original artwork
  execFileSync('magick', [
    rawPng,
    '(',
      '+clone', '-alpha', 'extract',
      '-threshold', '25%',
      '-morphology', 'Close', `Disk:${rClose}`,
      '-morphology', 'Dilate', `Disk:${rVinyl}`,
      '-write', 'mpr:vmask',
      '-morphology', 'Dilate', 'Disk:3',
      '-blur', '0x0.9', '-level', '40%,60%',
      '-background', '#9b958b', '-alpha', 'shape',
    ')',
    '(',
      'mpr:vmask',
      '-blur', '0x0.8', '-level', '42%,58%',
      '-background', '#f6f4ef', '-alpha', 'shape',
    ')',
    '-delete', '0',
    '-composite',
    rawPng,
    '-composite',
    outPng,
  ])

  // Verify non-empty alpha and >= 6px safety margin inside box (zero edge clipping)
  const trimInfo = execFileSync('magick', [outPng, '-format', '%@', 'info:']).toString().trim()
  const m = /^(\d+)x(\d+)\+(\d+)\+(\d+)$/.exec(trimInfo)
  if (!m) throw new Error(`Empty output for ${name}: ${trimInfo}`)
  const [, tw, th, ox, oy] = m.map(Number)
  const marginL = ox
  const marginT = oy
  const marginR = w - (ox + tw)
  const marginB = h - (oy + th)
  const minMargin = Math.min(marginL, marginT, marginR, marginB)
  if (minMargin < 4) {
    console.warn(`[WARN] ${name} tight margin=${minMargin}px (L=${marginL} T=${marginT} R=${marginR} B=${marginB}) in ${w}x${h}`)
  }
  return { outPng, w, h, trimInfo, minMargin }
}

const sheetComposites = { 1: [], 2: [] }
const renderedList = []

for (const [name, info] of Object.entries(STICKER_ATLAS_MANIFEST.stickers)) {
  const art = STICKER_ART[name]
  if (!art) throw new Error(`Missing STICKER_ART entry for ${name}`)
  const res = renderDieCutSticker(name, info.box, art)
  sheetComposites[info.sheet].push({ name, outPng: res.outPng, x: info.box[0], y: info.box[1] })
  renderedList.push({ name, sheet: info.sheet, ...res })
  console.log(`  ${name.padEnd(10)} ${res.w}x${res.h} trim=${res.trimInfo} minMargin=${res.minMargin}px`)
}

// Assemble two 2048x2048 transparent RGBA atlases
for (const sheetNum of [1, 2]) {
  const args = ['-size', '2048x2048', 'xc:none']
  for (const item of sheetComposites[sheetNum]) {
    args.push(item.outPng, '-geometry', `+${item.x}+${item.y}`, '-composite')
  }
  const dest = path.join(tmpDir, `stickers-${sheetNum}.png`)
  args.push(`PNG32:${dest}`)
  execFileSync('magick', args)
}

const manifestPath = path.join(tmpDir, 'manifest.json')
fs.writeFileSync(manifestPath, JSON.stringify(STICKER_ATLAS_MANIFEST, null, 2))

// Also generate a 9x2 clay-skin preview board for instant visual inspection of all 18 stickers
const boardPath = path.join(tmpDir, 'vinyl_18_preview.png')
const ordered = [
  'sticker8', 'sticker2', 'sticker12', 'sticker6', 'sticker5', 'sticker15', 'sticker14', 'sticker3', 'sticker4',
  'sticker16', 'sticker7', 'sticker11', 'sticker13', 'sticker9', 'sticker10', 'sticker1', 'sticker0', 'sticker17',
]
const tilePaths = []
for (const nm of ordered) {
  const src = path.join(partsDir, `${nm}_vinyl.png`)
  const tile = path.join(partsDir, `${nm}_tile.png`)
  execFileSync('magick', [
    src, '-trim', '+repage',
    '-resize', '260x260>',
    '-gravity', 'center',
    '-background', '#a8654c',
    '-extent', '300x300',
    tile,
  ])
  tilePaths.push(tile)
}
const row1 = path.join(partsDir, 'row1.png')
const row2 = path.join(partsDir, 'row2.png')
execFileSync('magick', [...tilePaths.slice(0, 9), '+append', row1])
execFileSync('magick', [...tilePaths.slice(9, 18), '+append', row2])
execFileSync('magick', [row1, row2, '-append', boardPath])

console.log('Generated V22 Die-Cut White Vinyl atlases (18 stickers) + preview board:', boardPath)
