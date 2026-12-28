// Silky sight-line glide + inertial wheel viscosity + magnetic detent lock ported
// directly from redheartsecretman-landing/redirect.js so résumé UX feels identical
// to https://redheartsecretman.top/.
//
// - Click / nav / CTA jumps: timed sine-cubic `easeSightLine` (`0.65` sine + `0.35` cubic).
// - Mouse wheel / trackpad: dt-invariant exponential inertia (`alpha = 1 - exp(-9 * dt)`)
//   with subtle watch-crown magnetic viscosity near anchor sweet spots, detent lock
//   that absorbs trailing trackpad coasting without overshoot, and 175ms settle glide.
// - Cancels immediately on manual wheel/touch/pointer interruption.

import { FOCUS_POINTS } from '../data/focusPoints'

const NODE_LINE = 0.2

let cinemaRaf = 0
let cinemaToken = 0
let lastCinemaY = -1

let smoothRaf = 0
let smoothTarget = 0
let smoothLastMs = 0
let isSmoothScrolling = false

let settleTimer = 0
interface DetentLock {
  anchorId: string
  lockedAt: number
  lastEventAt: number
  absorbed: number
  dir: number
}
let detentLock: DetentLock = { anchorId: '', lockedAt: 0, lastEventAt: 0, absorbed: 0, dir: 0 }
let lastWheelAbsStep = 0
let inertiaBound = false

function reduceMotionPreferred() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  )
}

function maxScrollY() {
  if (typeof document === 'undefined') return 0
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
}

function clearDetentLock() {
  detentLock = { anchorId: '', lockedAt: 0, lastEventAt: 0, absorbed: 0, dir: 0 }
}

function clearSettleTimer() {
  if (settleTimer) {
    window.clearTimeout(settleTimer)
    settleTimer = 0
  }
}

function stopCinemaGlide() {
  cinemaToken += 1
  if (cinemaRaf) {
    cancelAnimationFrame(cinemaRaf)
    cinemaRaf = 0
  }
  lastCinemaY = -1
}

function stopSmooth() {
  clearSettleTimer()
  clearDetentLock()
  if (smoothRaf) cancelAnimationFrame(smoothRaf)
  smoothRaf = 0
  isSmoothScrolling = false
  smoothLastMs = 0
  stopCinemaGlide()
}

function stepSmooth(now: number) {
  const cur = window.scrollY || 0
  const ts = typeof now === 'number' ? now : performance.now()
  const dt = smoothLastMs > 0 ? Math.min(0.05, Math.max(0.001, (ts - smoothLastMs) / 1000)) : 1 / 60
  smoothLastMs = ts
  const diff = smoothTarget - cur
  if (Math.abs(diff) < 0.8) {
    window.scrollTo(0, smoothTarget)
    smoothRaf = 0
    smoothLastMs = 0
    isSmoothScrolling = false
    return
  }
  // dt-invariant exponential ease (matches 0.14 per frame at 60Hz across 60Hz/120Hz/240Hz displays)
  const alpha = 1 - Math.exp(-9.0 * dt)
  window.scrollTo(0, cur + diff * alpha)
  if (Math.abs(window.scrollY - cur) < 0.15 && Math.abs(diff) <= 4) {
    window.scrollTo(0, smoothTarget)
    smoothRaf = 0
    smoothLastMs = 0
    isSmoothScrolling = false
    return
  }
  smoothRaf = requestAnimationFrame(stepSmooth)
}

function inertiaGlideTo(y: number) {
  stopCinemaGlide()
  if (reduceMotionPreferred()) {
    window.scrollTo(0, Math.max(0, Math.min(maxScrollY(), y)))
    return
  }
  smoothTarget = Math.max(0, Math.min(maxScrollY(), y))
  if (!isSmoothScrolling) {
    isSmoothScrolling = true
    smoothLastMs = performance.now()
    smoothRaf = requestAnimationFrame(stepSmooth)
  }
}

// Low-peak-velocity sine-cubic blend — exact formula from redheartsecretman.top
function easeSightLine(t: number): number {
  const c = Math.min(1, Math.max(0, t))
  const sine = 0.5 - Math.cos(c * Math.PI) * 0.5
  const cubic = c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) * 0.5
  return sine * 0.65 + cubic * 0.35
}

export function glideToY(destY: number, customDuration?: number) {
  stopSmooth()
  const target = Math.max(0, Math.min(maxScrollY(), destY))
  if (reduceMotionPreferred()) {
    window.scrollTo(0, target)
    return
  }

  const startY = window.scrollY || 0
  const delta = target - startY
  if (Math.abs(delta) < 2) {
    window.scrollTo(0, target)
    return
  }

  // Exact homepage sight-line glide duration envelope (calm, cinematic, never rushed)
  const duration =
    customDuration ?? Math.round(Math.min(1950, Math.max(1350, 1180 + Math.abs(delta) * 0.36)))
  const startAt = performance.now()
  const token = cinemaToken
  lastCinemaY = startY

  const tick = (now: number) => {
    if (token !== cinemaToken) return
    const curY = window.scrollY || 0
    // External scroll (native scrollbar drag / keyboard) overrides our glide cleanly
    if (lastCinemaY >= 0 && Math.abs(curY - lastCinemaY) > 3.5) {
      stopCinemaGlide()
      return
    }
    const p = Math.min(1, (now - startAt) / duration)
    window.scrollTo(0, startY + delta * easeSightLine(p))
    lastCinemaY = window.scrollY || 0
    if (p < 1 && token === cinemaToken) {
      cinemaRaf = requestAnimationFrame(tick)
    } else {
      cinemaRaf = 0
      lastCinemaY = -1
    }
  }
  cinemaRaf = requestAnimationFrame(tick)
}

interface SectionAnchor {
  id: string
  y: number
  halo: number
}

function chapterAnchorY(index: number): number | null {
  const pointName = FOCUS_POINTS[index]
  if (!pointName) return null
  const el = document.querySelector<HTMLElement>(`[data-point="${pointName}"]`)
  if (!el) return null
  const docTop = el.getBoundingClientRect().top + window.scrollY
  return Math.max(0, docTop - window.innerHeight * NODE_LINE)
}

// The Works track begins with a `100vw` 3D-entrance lane before the first card.
// Card 0 lands flush after that 100vw lane (zero clipped previous card, clean full-bleed layout);
// cards 1..N-1 land centered via `collectionStops` or evenly aligned stops.
export function collectionStops(track: HTMLElement) {
  const cards = Array.from(track.querySelectorAll<HTMLElement>('.wk-card'))
  const vw = window.innerWidth
  const range = Math.max(0, track.scrollWidth - vw)
  return cards.map((card) => {
    // Position card so its left edge aligns at `gutter + 24px` on desktop (clean left margin, neighbor peeks softly on right),
    // clamped to [0, range] so first and last cards never overshoot track bounds.
    const leftMargin = Math.round(Math.min(Math.max(22, vw * 0.044), 68))
    const target = card.offsetLeft - leftMargin
    return Math.max(0, Math.min(range, target))
  })
}

// Canonical two-stage Finale metrics shared by Scene and App, designed as an exact
// kinematic mirror of entering Works (Ch 05 -> Card 01):
//   - Entry Stage A (100vh): portrait centered, spins 0° -> -180° (front -> back)
//   - Entry Stage B (100vw): portrait glides Center -> off-screen Left (-180° -> -329°) as Card 01 enters from Right
//   - Exit  Stage B' (horiz 0->1, ~100vw): Card 04 glides off-screen Left as portrait glides off-screen Right -> Center (+330° -> +180°)
//   - Exit  Stage A' (total 0.5->1, 100vh): portrait stays Dead-Center, completes unhurried +180° -> 0° reveal as footer rises
export function finaleProgressMetrics(scrollY?: number): { total: number; horiz: number } {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { total: 0, horiz: 0 }
  }
  const ih = window.innerHeight
  const curY = scrollY ?? (window.scrollY || 0)
  if (window.innerWidth <= 760) {
    const finale = document.querySelector<HTMLElement>('.wk-finale')
    if (!finale) return { total: 0, horiz: 0 }
    const fTop = finale.getBoundingClientRect().top + (window.scrollY || 0)
    const dist = curY + ih - fTop
    const total = Math.max(0, Math.min(1, dist / Math.max(1, finale.offsetHeight)))
    const horiz = Math.max(0, Math.min(1, total / 0.52))
    return { total, horiz }
  }
  const gallery = document.querySelector<HTMLElement>('.wk-gallery')
  const track = gallery?.querySelector<HTMLElement>('.wk-track')
  if (!gallery || !track) return { total: 0, horiz: 0 }
  const stops = collectionStops(track)
  const lastStop = stops[stops.length - 1] ?? 0
  const range = Math.max(0, track.scrollWidth - track.clientWidth)
  const gTop = gallery.getBoundingClientRect().top + (window.scrollY || 0)
  const startY = gTop + lastStop
  const horizEndY = gTop + range
  const endY = maxScrollY()
  const total =
    endY <= startY + 1 ? (curY >= startY ? 1 : 0) : Math.max(0, Math.min(1, (curY - startY) / (endY - startY)))
  const horiz =
    horizEndY <= startY + 1
      ? total
      : Math.max(0, Math.min(1, (curY - startY) / (horizEndY - startY)))
  return { total, horiz }
}

export function finaleExitProgress(scrollY?: number): number {
  return finaleProgressMetrics(scrollY).total
}

let cachedAnchors: SectionAnchor[] | null = null
let cachedAnchorsAt = 0

function getSectionAnchors(): SectionAnchor[] {
  const now = performance.now()
  if (cachedAnchors && now - cachedAnchorsAt < 120) {
    return cachedAnchors
  }
  const vh = window.innerHeight
  const anchors: SectionAnchor[] = [{ id: 'hero', y: 0, halo: vh * 0.22 }]
  for (let i = 0; i < FOCUS_POINTS.length; i++) {
    const y = chapterAnchorY(i)
    if (y !== null) anchors.push({ id: `ch-${i}`, y, halo: vh * 0.16 })
  }
  const gallery = document.querySelector<HTMLElement>('.wk-gallery')
  const track = gallery?.querySelector<HTMLElement>('.wk-track')
  if (gallery && track) {
    const top = gallery.getBoundingClientRect().top + window.scrollY
    const range = Math.max(0, gallery.offsetHeight - vh)
    const stops = collectionStops(track)
    stops.forEach((s, i) => {
      anchors.push({ id: `wk-${i}`, y: top + Math.min(range, s), halo: vh * 0.14 })
    })
  }
  anchors.push({ id: 'footer', y: maxScrollY(), halo: vh * 0.18 })
  cachedAnchors = anchors.sort((a, b) => a.y - b.y)
  cachedAnchorsAt = now
  return cachedAnchors
}

function scheduleDetentSettle() {
  clearSettleTimer()
  settleTimer = window.setTimeout(() => {
    settleTimer = 0
    const cur = isSmoothScrolling ? smoothTarget : window.scrollY || 0
    const anchors = getSectionAnchors()
    let best: SectionAnchor | null = null
    let bestDist = Infinity
    for (const a of anchors) {
      const d = Math.abs(cur - a.y)
      if (d <= a.halo && d < bestDist) {
        bestDist = d
        best = a
      }
    }
    if (best && bestDist > 2.5) {
      glideToY(best.y, Math.round(Math.min(540, Math.max(320, 260 + bestDist * 1.1))))
    }
  }, 175)
}

function isModalOpen() {
  return Boolean(document.querySelector('.wk-detail-layer'))
}

function isScrollableInnerTarget(target: EventTarget | null, deltaY: number) {
  if (!(target instanceof HTMLElement)) return false
  const el = target.closest<HTMLElement>('.wk-detail-pane, .wk-detail-scroll, .wk-md pre, textarea, .modal-scroll')
  if (!el) return false
  if (el.scrollHeight <= el.clientHeight + 1) return false
  const canDown = el.scrollTop + el.clientHeight < el.scrollHeight - 1
  const canUp = el.scrollTop > 1
  return deltaY > 0 ? canDown : canUp
}

export function initHomepageScrollUx() {
  if (inertiaBound || typeof window === 'undefined') return
  inertiaBound = true

  window.addEventListener('resize', () => {
    cachedAnchors = null
  }, { passive: true })

  const finePointer = window.matchMedia?.('(pointer: fine)').matches

  window.addEventListener(
    'wheel',
    (event) => {
      if (reduceMotionPreferred() || !finePointer || isModalOpen()) {
        stopSmooth()
        return
      }
      if (event.ctrlKey) return // pinch zoom
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.15) return // horizontal works track gestures
      if (isScrollableInnerTarget(event.target, event.deltaY)) {
        stopSmooth()
        return
      }

      if (event.cancelable) event.preventDefault()
      if (cinemaRaf || settleTimer) {
        stopCinemaGlide()
        clearSettleTimer()
        clearDetentLock()
      }

      if (!isSmoothScrolling) {
        smoothTarget = window.scrollY || 0
        clearDetentLock()
      }

      const factor = event.deltaMode === 1 ? 36 : event.deltaMode === 2 ? window.innerHeight : 1
      const rawStep = event.deltaY * factor * 0.9
      const dir = Math.sign(rawStep)
      if (!dir) return

      const now = performance.now()
      const anchors = getSectionAnchors()
      const curY = window.scrollY || 0
      const absStep = Math.abs(rawStep)
      const prevAbs = lastWheelAbsStep
      lastWheelAbsStep = absStep

      // 1. Gesture-aware detent cushion: absorb trailing inertial coasting of the same flick
      if (detentLock.anchorId) {
        const gap = now - detentLock.lastEventAt
        const elapsed = now - detentLock.lockedAt
        const freshReFlick = elapsed > 190 && absStep > Math.max(prevAbs * 1.45, 38)
        const sustainedPush = elapsed > 520 && detentLock.absorbed > 620
        if (dir !== detentLock.dir || gap > 165 || freshReFlick || sustainedPush) {
          clearDetentLock()
        } else {
          detentLock.lastEventAt = now
          detentLock.absorbed += absStep
          const locked = anchors.find((a) => a.id === detentLock.anchorId)
          if (locked) {
            inertiaGlideTo(locked.y)
            scheduleDetentSettle()
            return
          }
        }
      }

      // 2. Subtle watch-crown magnetic viscosity near an anchor's sweet spot
      let dampedStep = rawStep
      const ordered = dir > 0 ? anchors : [...anchors].reverse()
      for (const a of ordered) {
        const distToAnchor = a.y - smoothTarget
        if (Math.sign(distToAnchor) === dir && Math.abs(distToAnchor) < 135) {
          const proximity = 1 - Math.abs(distToAnchor) / 135
          dampedStep *= 1 - proximity * 0.28
          break
        }
      }

      const prevTarget = smoothTarget
      let nextTarget = Math.max(0, Math.min(maxScrollY(), prevTarget + dampedStep))

      // 3. Cushion cleanly into the first sweet spot crossed in the travel direction
      for (const a of ordered) {
        const crossedDown = dir > 0 && prevTarget < a.y - 2 && nextTarget >= a.y && curY < a.y - 28
        const crossedUp = dir < 0 && prevTarget > a.y + 2 && nextTarget <= a.y && curY > a.y + 28
        if (crossedDown || crossedUp) {
          nextTarget = a.y
          detentLock = { anchorId: a.id, lockedAt: now, lastEventAt: now, absorbed: 0, dir }
          break
        }
      }

      inertiaGlideTo(nextTarget)
      scheduleDetentSettle()
    },
    { passive: false, capture: false }
  )

  window.addEventListener('touchstart', stopSmooth, { passive: true })
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target instanceof Element && e.target.closest('button, a')) return
      stopSmooth()
    },
    { capture: true, passive: true }
  )

  // Smooth keyboard paging matching the inertial scroll feel
  window.addEventListener('keydown', (e) => {
    if (isModalOpen() || e.metaKey || e.ctrlKey || e.altKey) {
      stopSmooth()
      return
    }
    const tag = (e.target as HTMLElement | null)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
    // Do not hijack Space/Arrow when a focused button handles it natively (e.g. rail button activation)
    if (e.target instanceof HTMLElement && e.target.closest('button, a') && (e.key === ' ' || e.key === 'Enter')) return

    const vh = window.innerHeight
    if (e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
      e.preventDefault()
      glideToY((window.scrollY || 0) + vh * 0.85)
    } else if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      e.preventDefault()
      glideToY((window.scrollY || 0) - vh * 0.85)
    } else if (e.key === 'ArrowDown' && !(e.target instanceof HTMLElement && e.target.closest('button, a'))) {
      e.preventDefault()
      inertiaGlideTo((isSmoothScrolling ? smoothTarget : window.scrollY || 0) + vh * 0.16)
    } else if (e.key === 'ArrowUp' && !(e.target instanceof HTMLElement && e.target.closest('button, a'))) {
      e.preventDefault()
      inertiaGlideTo((isSmoothScrolling ? smoothTarget : window.scrollY || 0) - vh * 0.16)
    } else if (e.key === 'Home' && !(e.target instanceof HTMLElement && e.target.closest('button, a'))) {
      e.preventDefault()
      glideToY(0)
    } else if (e.key === 'End' && !(e.target instanceof HTMLElement && e.target.closest('button, a'))) {
      e.preventDefault()
      glideToY(maxScrollY())
    } else if (['Escape'].includes(e.key)) {
      stopSmooth()
    }
  })
}

export function glideToHero() {
  glideToY(0)
}

// Glides exactly to NODE_LINE (20% from viewport top) so the 3D camera locks squarely on focus-(index+1)
export function glideToChapter(index: number) {
  const y = chapterAnchorY(index)
  if (y === null) return
  glideToY(y)
}

export function glideToWorks(cardIndex = 0) {
  const gallery = document.querySelector<HTMLElement>('.wk-gallery')
  if (!gallery) return
  const top = gallery.getBoundingClientRect().top + window.scrollY
  const track = gallery.querySelector<HTMLElement>('.wk-track')
  const range = Math.max(0, gallery.offsetHeight - window.innerHeight)
  let offset = 0
  if (track && window.innerWidth > 760) {
    const stops = collectionStops(track)
    offset = Math.min(range, stops[Math.max(0, Math.min(stops.length - 1, cardIndex))] ?? 0)
  }
  glideToY(top + offset)
}
