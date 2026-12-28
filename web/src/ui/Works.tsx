import { memo, useCallback, useEffect, useMemo, useRef, useState, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import {
  WORKS,
  type WorkListItem,
  type WorkSection,
  type WorksLang,
} from '../data/works'
import { getWorkDoc } from '../data/workDocs'
import { SectionSchematic, TigerCrest, WorkSchematic } from './Artwork'
import {
  ChevronIcon,
  CloseIcon,
  GlobeSealIcon,
  LaurelIcon,
} from './SocialIcons'
import { useStore, type Lang } from '../store'
import { collectionStops, glideToHero, glideToWorks } from '../utils/scrollGlide'

const EASE = [0.22, 1, 0.36, 1] as const
const GH = 'https://github.com/RedHeartSecretMan'
const SCHOLAR = 'https://scholar.google.com/citations?user=DSZT_oUAAAAJ&hl=zh-CN'
const HOME_URL = 'https://redheartsecretman.top/'

interface ActiveEntry {
  item: WorkListItem
  section: WorkSection
}

function WorkLine({
  item,
  section,
  onOpen,
}: {
  item: WorkListItem
  section: WorkSection
  onOpen: (entry: ActiveEntry) => void
}) {
  return (
    <li className="wk-line">
      <button
        type="button"
        className="wk-line-btn"
        onClick={() => onOpen({ item, section })}
      >
        <div className="wk-line-main">
          <div className="wk-line-top">
            <span className="wk-line-name">{item.name}</span>
          </div>
          {item.summary && <p className="wk-line-summary">{item.summary}</p>}
        </div>

        <div className="wk-line-right">
          {item.meta && <span className="wk-line-num">{item.meta}</span>}
          {item.tags && item.tags.length > 0 && (
            <span className="wk-line-tags">{item.tags.join(' · ')}</span>
          )}
        </div>
      </button>
    </li>
  )
}

function SectionCard({
  section,
  data,
  onOpen,
  isCurrent = true,
}: {
  section: WorkSection
  data: WorksLang
  onOpen: (entry: ActiveEntry) => void
  isCurrent?: boolean
}) {
  return (
    <article
      className={`wk-card${isCurrent ? ' is-current' : ' is-adjacent'}`}
      data-section-id={section.id}
      aria-hidden={!isCurrent}
    >
      <div className="wk-card-top">
        <div className="wk-card-head">
          <span className="wk-card-no">{section.no}</span>
          <h3 className="wk-card-title">{section.title}</h3>
          <span className="wk-card-tagline">{section.tagline}</span>
        </div>
        <div className="wk-card-cover">
          <SectionSchematic id={section.id} />
        </div>
      </div>

      <div className="wk-card-body">
        {section.items && (
          <ul className="wk-list">
            {section.items.map((it) => (
              <WorkLine key={it.slug || it.name} item={it} section={section} onOpen={onOpen} />
            ))}
          </ul>
        )}

        {(section.awards || section.footer) && (
          <div className="wk-foot">
            {section.awards && (
              <p className="wk-foot-line">
                <span className="wk-foot-label">{data.awardsLabel}</span>
                <span className="wk-foot-val accent">{section.awards.join(' · ')}</span>
              </p>
            )}
            {section.footer && <p className="wk-foot-line wk-foot-stack">{section.footer}</p>}
          </div>
        )}
      </div>
    </article>
  )
}

// Memoized article body so exiting panes never re-parse Markdown during cross-slides
const WorkDetailArticle = memo(function WorkDetailArticle({
  entry,
  lang,
  data,
  isActive,
}: {
  entry: ActiveEntry
  lang: Lang
  data: WorksLang
  isActive: boolean
}) {
  const { item, section } = entry
  const doc = getWorkDoc(item.slug, lang)
  const title = (doc && doc.title) || item.name
  const link = (doc && doc.link) || item.link
  const tags = (doc && doc.tags) || item.tags || []
  const year = doc?.year
  const roleText = doc?.role || item.meta
  const ctaText = item.kind === 'paper' ? data.paperLabel : data.visitLabel
  const doiMatch = doc?.body ? doc.body.match(/https:\/\/doi\.org\/[0-9.]+\/[A-Za-z0-9.\-_()]+/) : null
  const doiUrl = doiMatch ? doiMatch[0].replace(/[.-]+$/, '') : null
  // Deduplicate: DOI is surfaced once in the masthead action row, so strip any redundant DOI bullet from body
  const cleanBody = doc?.body
    ? doc.body.replace(/^\s*-\s*\*\*(?:官方出版链接（DOI）|Publisher DOI)\*\*[^\n]*\n?/gm, '').trim()
    : ''

  return (
    <article className="wk-detail-article">
      {/* Editorial 2-column Monograph Masthead */}
      <header className="wk-detail-masthead">
        <div className="wk-detail-masthead-copy">
          <div className="wk-detail-eyebrow">
            {year && <span className="wk-detail-year">{year}</span>}
            {roleText && <span className="wk-detail-role">{roleText}</span>}
          </div>

          <h3 id={isActive ? 'wk-detail-title' : undefined} className="wk-detail-title">
            {title}
          </h3>

          {tags.length > 0 && (
            <div className="wk-detail-ledger" aria-label="Stack">
              {tags.map((t, i) => (
                <span key={i} className="wk-ledger-token">
                  {i > 0 && (
                    <span className="wk-ledger-sep" aria-hidden="true" />
                  )}
                  {t}
                </span>
              ))}
            </div>
          )}

          {(link || doiUrl) && (
            <div className="wk-detail-cta-row">
              {link && (
                <a
                  className="wk-detail-link"
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ctaText}
                </a>
              )}
              {link && doiUrl && (
                <span className="wk-detail-cta-sep" aria-hidden="true">
                  ·
                </span>
              )}
              {doiUrl && (
                <a
                  className="wk-detail-doi-link"
                  href={doiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {lang === 'zh' ? '出版商原文（DOI）' : 'Publisher DOI'}
                </a>
              )}
            </div>
          )}
        </div>

        <div className="wk-detail-plate">
          <WorkSchematic slug={item.slug} fallbackId={section.id} />
        </div>
      </header>

      <div className="wk-detail-divider" aria-hidden="true" />

      {cleanBody ? (
        <div className="wk-md">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={{
              a: ({ node: _node, ...props }) => (
                <a {...props} target="_blank" rel="noopener noreferrer" />
              ),
            }}
          >
            {cleanBody}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="wk-detail-desc">{item.summary || data.detailPlaceholder}</p>
      )}

      <footer className="wk-detail-foot">
        <span className="wk-detail-seal-label">
          WANG HAO · ME.REDHEARTSECRETMAN.TOP
        </span>
        <span className="wk-detail-foot-folio">
          {section.no} · {section.title}
        </span>
      </footer>
    </article>
  )
})

interface DetailPane {
  uid: number
  entry: ActiveEntry
  phase: 'enter' | 'active' | 'exit'
  dir: -1 | 0 | 1
}

// Warm Archival Cotton-Paper Editorial Monograph Sheet
// Keeps backdrop & cotton-paper frame solidly mounted across page turns (zero flicker),
// runs a compositor-driven multi-pane cross-slide (zero WAAPI strobe flash, zero blank
// frames, independent scroll positions), and supports rubber-band horizontal swipe gestures.
function WorkDetail({
  entry,
  direction,
  index,
  total,
  lang,
  data,
  onClose,
  onStep,
  hasPrev,
  hasNext,
}: {
  entry: ActiveEntry
  direction: -1 | 0 | 1
  index: number
  total: number
  lang: Lang
  data: WorksLang
  onClose: () => void
  onStep: (delta: -1 | 1) => void
  hasPrev: boolean
  hasNext: boolean
}) {
  const { item, section } = entry
  const slugKey = item.slug || item.name

  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const boundsRef = useRef({ hasPrev, hasNext })
  boundsRef.current = { hasPrev, hasNext }
  const stepRef = useRef(onStep)
  stepRef.current = onStep

  const paneUidRef = useRef(1)
  const lastSlugRef = useRef(slugKey)
  const pullNodesRef = useRef(new Map<number, HTMLDivElement>())
  const activeUidRef = useRef(1)
  const touchDragRef = useRef<{
    x: number
    y: number
    locked: 'x' | 'y' | null
    pullUid: number
  } | null>(null)

  const [panes, setPanes] = useState<DetailPane[]>(() => [
    { uid: 1, entry, phase: 'active', dir: 0 },
  ])

  const removePane = useCallback((uid: number) => {
    pullNodesRef.current.delete(uid)
    setPanes((prev) => prev.filter((p) => p.uid !== uid))
  }, [])

  // Sync incoming entry changes into the compositor multi-pane stack
  useEffect(() => {
    if (slugKey === lastSlugRef.current) {
      // Language switched on the same work: update active pane in place (no horizontal slide)
      setPanes((prev) =>
        prev.map((p) => (p.phase !== 'exit' ? { ...p, entry } : p))
      )
      return
    }
    lastSlugRef.current = slugKey
    const stepDir: -1 | 1 = direction === 0 ? 1 : direction
    const nextUid = ++paneUidRef.current
    activeUidRef.current = nextUid
    setPanes((prev) => {
      const exiting = prev
        .filter((p) => p.phase !== 'exit')
        .map((p) => ({ ...p, phase: 'exit' as const, dir: stepDir }))
      const alreadyExiting = prev.filter((p) => p.phase === 'exit')
      const nextList: DetailPane[] = [
        ...alreadyExiting,
        ...exiting,
        {
          uid: nextUid,
          entry,
          phase: direction === 0 ? 'active' : 'enter',
          dir: direction,
        },
      ]
      // Cap total concurrent DOM panes during extreme key-mashing
      if (nextList.length > 3) {
        const dropped = nextList.slice(0, nextList.length - 3)
        dropped.forEach((d) => pullNodesRef.current.delete(d.uid))
        return nextList.slice(-3)
      }
      return nextList
    })
  }, [slugKey, entry, direction])

  // Promote newly mounted entering panes via double-rAF so Chrome paints the initial
  // translate3d(±44px, 0, 0) / opacity: 0 frame before kicking off the CSS transition.
  useEffect(() => {
    const hasEntering = panes.some((p) => p.phase === 'enter')
    if (!hasEntering) return
    let raf1 = 0
    let raf2 = 0
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setPanes((prev) =>
          prev.some((p) => p.phase === 'enter')
            ? prev.map((p) => (p.phase === 'enter' ? { ...p, phase: 'active' } : p))
            : prev
        )
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [panes])

  // Safety fallback cleanup for exiting panes (reduced-motion or backgrounded tabs)
  useEffect(() => {
    const exitingUids = panes.filter((p) => p.phase === 'exit').map((p) => p.uid)
    if (exitingUids.length === 0) return
    const timer = window.setTimeout(() => {
      exitingUids.forEach((uid) => pullNodesRef.current.delete(uid))
      setPanes((prev) => prev.filter((p) => !exitingUids.includes(p.uid)))
    }, 280)
    return () => window.clearTimeout(timer)
  }, [panes])

  // Focus management: move focus into dialog on open, restore to trigger on close
  useEffect(() => {
    closeBtnRef.current?.focus({ preventScroll: true })
  }, [])

  // Horizontal trackpad swipe while the monograph is open.
  // Listener stays on window (capture) so gestures over the topbar, plate artwork,
  // or sheet margin are never dropped by hit-testing.
  useEffect(() => {
    const STEP_DISTANCE = 48 // px of accumulated horizontal intent per page turn
    const FLICK_PX = 34 // single strong event commits immediately
    const IDLE_GAP = 180 // ms of wheel silence that resets gesture state
    const REVERSE_PX = 8 // opposite-direction intent that breaks momentum latch

    let accum = 0
    let latched = false
    let latchedAt = 0
    let latchDir = 0
    let lastTime = 0
    let previousSpeed = 0
    let rising = false
    let slowed = false
    let settleTimer: number | null = null
    let pullUid = activeUidRef.current

    const setPull = (uid: number, px: number) => {
      const el = pullNodesRef.current.get(uid)
      if (!el) return
      el.style.transition = 'none'
      el.style.transform = `translate3d(${px.toFixed(2)}px, 0, 0)`
    }
    const settlePull = (uid: number, spring: boolean) => {
      const el = pullNodesRef.current.get(uid)
      if (!el) return
      el.style.transition = spring
        ? 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none'
      el.style.transform = 'translate3d(0, 0, 0)'
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // pinch-zoom, not a swipe
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1
      const dx = e.deltaX * unit
      const dy = e.deltaY * unit
      const absX = Math.abs(dx)
      const absY = Math.abs(dy)
      // Horizontal only: vertical scrolling with sideways drift must never page-turn.
      if (absX < 0.8 || absX < absY * 0.9) return

      // Allow horizontal scrolling inside wide <pre> code blocks if they can scroll
      const pre = (e.target as HTMLElement | null)?.closest?.('pre')
      if (pre && pre.scrollWidth > pre.clientWidth + 2) {
        const atLeft = pre.scrollLeft <= 0 && dx < 0
        const atRight = pre.scrollLeft + pre.clientWidth >= pre.scrollWidth - 1 && dx > 0
        if (!atLeft && !atRight) return
      }

      if (e.cancelable) e.preventDefault()
      const now = e.timeStamp
      const dir = Math.sign(dx)
      const gap = now - lastTime
      lastTime = now

      if (gap > IDLE_GAP) {
        latched = false
        accum = 0
      }

      if (latched) {
        const reversed = dir !== latchDir && absX > REVERSE_PX
        const accelerating = absX >= previousSpeed + 2
        if (absX < 8) slowed = true
        const renewed =
          now - latchedAt > 200 &&
          slowed &&
          rising &&
          accelerating &&
          absX >= 18 &&
          absX >= previousSpeed * 1.35 + 3
        rising = accelerating
        previousSpeed = absX
        if (!reversed && !renewed) return
        latched = false
      }

      // Suppress microscopic coasting ticks when idle
      if (absX < 1.5 && accum === 0) return

      if (accum !== 0 && Math.sign(accum) !== dir) accum = 0
      if (accum === 0) pullUid = activeUidRef.current
      accum += dx

      const canGo = accum > 0 ? boundsRef.current.hasNext : boundsRef.current.hasPrev
      const limit = canGo ? 22 : 10
      // Pull WITH fingers: fingers left (dx > 0, Next) pulls content left (pullPx < 0)
      const pullPx = -Math.sign(accum) * limit * Math.tanh(Math.abs(accum) / (limit * 2.2))
      setPull(pullUid, pullPx)
      if (settleTimer) window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(() => settlePull(pullUid, true), 130)

      if (Math.abs(accum) >= STEP_DISTANCE || (absX >= FLICK_PX && Math.abs(accum) >= absX)) {
        const stepDir: -1 | 1 = accum > 0 ? 1 : -1
        if (canGo) {
          // Leave the outgoing pane's .wk-detail-pull right at pullPx so exit glides
          // continuously with zero snap-back!
          accum = 0
          latched = true
          latchedAt = now
          latchDir = stepDir
          previousSpeed = absX
          rising = false
          slowed = false
          if (settleTimer) window.clearTimeout(settleTimer)
          stepRef.current(stepDir)
        } else {
          // At first/last boundary: keep clamped rubber-band and spring back cleanly
          accum = Math.sign(accum) * (STEP_DISTANCE * 0.85)
        }
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    return () => {
      if (settleTimer) window.clearTimeout(settleTimer)
      window.removeEventListener('wheel', onWheel, { capture: true } as EventListenerOptions)
    }
  }, [])

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return
    touchDragRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      locked: null,
      pullUid: activeUidRef.current,
    }
  }

  const onTouchMove = (e: React.TouchEvent) => {
    const drag = touchDragRef.current
    if (!drag || e.touches.length !== 1) return
    const dx = e.touches[0].clientX - drag.x
    const dy = e.touches[0].clientY - drag.y
    if (!drag.locked) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        drag.locked = 'x'
      } else if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.25) {
        drag.locked = 'y'
      } else {
        return
      }
    }
    if (drag.locked !== 'x') return
    const canGo = dx < 0 ? boundsRef.current.hasNext : boundsRef.current.hasPrev
    const limit = canGo ? 22 : 10
    const pullPx = Math.sign(dx) * limit * Math.tanh(Math.abs(dx) / (limit * 2.2))
    const el = pullNodesRef.current.get(drag.pullUid)
    if (el) {
      el.style.transition = 'none'
      el.style.transform = `translate3d(${pullPx.toFixed(2)}px, 0, 0)`
    }
  }

  const finishTouch = (e: React.TouchEvent, cancelled: boolean) => {
    const drag = touchDragRef.current
    touchDragRef.current = null
    if (!drag || drag.locked !== 'x') return
    const dx = !cancelled && e.changedTouches.length === 1
      ? e.changedTouches[0].clientX - drag.x
      : 0
    const stepDir: -1 | 1 = dx < 0 ? 1 : -1
    const canGo = stepDir > 0 ? boundsRef.current.hasNext : boundsRef.current.hasPrev
    if (!cancelled && Math.abs(dx) > 52 && canGo) {
      // Leave pull transform intact so exiting pane continues sliding smoothly
      onStep(stepDir)
      return
    }
    const el = pullNodesRef.current.get(drag.pullUid)
    if (el) {
      el.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)'
      el.style.transform = 'translate3d(0, 0, 0)'
    }
  }

  const pageNum = String(index + 1).padStart(2, '0')
  const pageTotal = String(total).padStart(2, '0')

  return (
    <motion.div
      className="wk-detail-layer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: EASE }}
    >
      <div className="wk-detail-backdrop" onClick={onClose} />
      <motion.div
        className="wk-detail paper-sheet"
        lang={lang}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wk-detail-title"
        initial={{ scale: 0.98, y: 14 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.985, y: 10 }}
        transition={{ duration: 0.3, ease: EASE }}
      >
        <div className="wk-detail-topbar">
          <div className="wk-detail-folio">
            <span className="wk-detail-chop" aria-hidden="true">
              <TigerCrest size={16} />
            </span>
            <span className="wk-detail-folio-num">{section.no}</span>
            <span className="wk-detail-folio-sep" aria-hidden="true" />
            <span className="wk-detail-folio-cat">{section.title}</span>
          </div>

          <div className="wk-detail-controls">
            <span className="wk-step-count" aria-live="polite">
              {pageNum} / {pageTotal}
            </span>
            <button
              type="button"
              className="wk-step-btn"
              onClick={() => onStep(-1)}
              disabled={!hasPrev}
              aria-label={lang === 'zh' ? '上一项作品' : 'Previous work'}
            >
              <ChevronIcon dir="left" width={15} height={15} />
            </button>
            <button
              type="button"
              className="wk-step-btn"
              onClick={() => onStep(1)}
              disabled={!hasNext}
              aria-label={lang === 'zh' ? '下一项作品' : 'Next work'}
            >
              <ChevronIcon dir="right" width={15} height={15} />
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              className="wk-detail-close"
              onClick={onClose}
              aria-label={data.closeLabel}
            >
              <CloseIcon width={16} height={16} />
            </button>
          </div>
          <div className="wk-detail-progress" aria-hidden="true">
            <span style={{ width: `${(index / Math.max(1, total - 1)) * 100}%` }} />
          </div>
        </div>

        <div
          className="wk-detail-viewport"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={(e) => finishTouch(e, false)}
          onTouchCancel={(e) => finishTouch(e, true)}
        >
          {panes.map((pane) => {
            const isActive = pane.phase !== 'exit'
            return (
              <div
                key={pane.uid}
                className="wk-detail-pane"
                data-phase={pane.phase}
                aria-hidden={!isActive}
                style={{ '--pane-dir': pane.dir || 1 } as React.CSSProperties}
                onTransitionEnd={(e) => {
                  if (
                    e.target === e.currentTarget &&
                    e.propertyName === 'opacity' &&
                    pane.phase === 'exit'
                  ) {
                    removePane(pane.uid)
                  }
                }}
              >
                <div
                  className="wk-detail-pull"
                  ref={(el) => {
                    if (el) {
                      pullNodesRef.current.set(pane.uid, el)
                    } else {
                      pullNodesRef.current.delete(pane.uid)
                    }
                  }}
                >
                  <WorkDetailArticle
                    entry={pane.entry}
                    lang={lang}
                    data={data}
                    isActive={isActive}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Works({
  lang,
  innerRef,
}: {
  lang: Lang
  innerRef: Ref<HTMLElement>
}) {
  const data = WORKS[lang]
  const sections = data.sections
  const setActiveWorkSlug = useStore((s) => s.setActiveWorkSlug)

  const flatEntries = useMemo<ActiveEntry[]>(() => {
    const out: ActiveEntry[] = []
    for (const section of sections) {
      for (const item of section.items || []) {
        out.push({ item, section })
      }
    }
    return out
  }, [sections])

  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [stepDir, setStepDir] = useState<-1 | 0 | 1>(0)
  const activeIndex = activeSlug
    ? flatEntries.findIndex((e) => (e.item.slug || e.item.name) === activeSlug)
    : -1
  const activeEntry = activeIndex >= 0 ? flatEntries[activeIndex] : null

  const triggerBtnRef = useRef<HTMLButtonElement | null>(null)

  const openEntry = (entry: ActiveEntry, dir: -1 | 0 | 1 = 0) => {
    if (!activeSlug && typeof document !== 'undefined') {
      triggerBtnRef.current = document.activeElement as HTMLButtonElement | null
    }
    const key = entry.item.slug || entry.item.name
    setStepDir(dir)
    setActiveSlug(key)
    setActiveWorkSlug(key)
  }

  const closeEntry = () => {
    setStepDir(0)
    setActiveSlug(null)
    setActiveWorkSlug(null)
    const btn = triggerBtnRef.current
    if (btn && btn.isConnected) {
      requestAnimationFrame(() => btn.focus({ preventScroll: true }))
    }
  }

  const stepEntry = (delta: -1 | 1) => {
    if (activeIndex < 0) return
    const next = flatEntries[activeIndex + delta]
    if (!next) return
    openEntry(next, delta)
  }

  const galleryRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const metricsRef = useRef({ range: 0, firstStop: 0, lastStop: 0 })
  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ['start start', 'end end'],
  })

  const [scrollRange, setScrollRange] = useState(0)
  const [activeCardIdx, setActiveCardIdx] = useState(0)

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    let stops: number[] = []
    let range = 0
    const select = (progress: number) => {
      const offset = progress * range
      const nearest = stops.reduce((best, stop, index) =>
        Math.abs(stop - offset) < Math.abs(stops[best] - offset) ? index : best, 0)
      setActiveCardIdx(nearest)
    }
    const measure = () => {
      stops = collectionStops(el)
      range = Math.max(0, el.scrollWidth - el.clientWidth)
      metricsRef.current = {
        range,
        firstStop: stops[0] ?? 0,
        lastStop: stops[stops.length - 1] ?? range,
      }
      setScrollRange(range)
      select(scrollYProgress.get())
    }
    measure()
    const unsubscribe = scrollYProgress.on('change', select)
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      unsubscribe()
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [sections.length, lang, scrollYProgress])

  const rawX = useTransform(scrollYProgress, [0, 1], [0, -scrollRange])
  const reduceMotion = useReducedMotion()
  // Gentle critically-damped spring on horizontal track so tab jumps and wheel scrolls
  // glide like the homepage's kinetic film-ring without overshooting.
  const smoothX = useSpring(rawX, { stiffness: 170, damping: 30, mass: 0.45 })
  const x = reduceMotion ? rawX : smoothX

  // Mirror-symmetric darkroom veil & Works HUD:
  // - Entry (0 -> firstStop): fades 0 -> 1 as portrait glides off LEFT and Card 01 enters from RIGHT
  // - Exit (lastStop -> range): fades 1 -> 0 as Card 04 glides off LEFT and 14-badge portrait enters from RIGHT
  const veilOpacity = useTransform(scrollYProgress, (p) => {
    const { range, firstStop, lastStop } = metricsRef.current
    if (range <= 0) return 0
    const offset = p * range
    const enterLen = Math.max(1, firstStop)
    const exitLen = Math.max(1, range - lastStop)
    const enter = Math.min(1, Math.max(0, (offset - enterLen * 0.14) / (enterLen * 0.66)))
    const exit = 1 - Math.min(1, Math.max(0, (offset - lastStop - exitLen * 0.08) / (exitLen * 0.66)))
    return enter * exit
  })
  const hudOpacity = useTransform(scrollYProgress, (p) => {
    const { range, firstStop, lastStop } = metricsRef.current
    if (range <= 0) return 1
    const offset = p * range
    const enterLen = Math.max(1, firstStop)
    const exitLen = Math.max(1, range - lastStop)
    const enter = Math.min(1, Math.max(0, (offset - enterLen * 0.48) / (enterLen * 0.42)))
    const exit = 1 - Math.min(1, Math.max(0, (offset - lastStop) / (exitLen * 0.45)))
    return enter * exit
  })
  const hudPointerEvents = useTransform(hudOpacity, (v) => (v > 0.25 ? 'auto' : 'none'))


  const modalOpen = activeEntry !== null
  const modalHandlersRef = useRef({ closeEntry, stepEntry })
  modalHandlersRef.current = { closeEntry, stepEntry }

  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        modalHandlersRef.current.closeEntry()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        modalHandlersRef.current.stepEntry(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        modalHandlersRef.current.stepEntry(1)
      } else if (e.key === 'Tab') {
        // Accessible focus trap within the dialog sheet
        const sheet = document.querySelector<HTMLElement>('.wk-detail.paper-sheet')
        if (!sheet) return
        const focusables = Array.from(
          sheet.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null)
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    const prevPadRight = document.body.style.paddingRight
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbarW > 0) {
      const curPad = parseFloat(getComputedStyle(document.body).paddingRight || '0') || 0
      document.body.style.paddingRight = `${curPad + scrollbarW}px`
    }
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      document.body.style.paddingRight = prevPadRight
    }
  }, [modalOpen])

  // Bridge horizontal trackpad / wheel gestures cleanly to the horizontal Works Gallery
  useEffect(() => {
    const el = galleryRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (modalOpen) return
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15 && Math.abs(e.deltaX) > 2) {
        const rect = el.getBoundingClientRect()
        if (rect.top <= 4 && rect.bottom >= window.innerHeight - 4) {
          e.preventDefault()
          window.scrollBy({ top: e.deltaX, behavior: 'auto' })
        }
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [modalOpen])

  return (
    <section id="works" className="works" lang={lang} ref={innerRef} aria-labelledby="works-heading">
      <div
        className="wk-gallery"
        ref={galleryRef}
        style={{ height: `calc(100vh + ${scrollRange}px)` }}
      >
        <div className="wk-gallery-sticky">
          <motion.div
            className="wk-gallery-veil"
            style={{ opacity: veilOpacity }}
            aria-hidden="true"
          />
          <div className="wk-gallery-stage">
          <motion.div
            className="wk-gallery-bar"
            style={{ opacity: hudOpacity }}
          >
            <h2 id="works-heading" className="wk-gallery-title">
              {data.title}
            </h2>

            <motion.div
              className="wk-tabs"
              style={{ pointerEvents: hudPointerEvents }}
              role="tablist"
              aria-label={lang === 'zh' ? '作品分类跳转' : 'Work collections'}
            >
              {sections.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCardIdx === idx}
                  tabIndex={activeCardIdx === idx ? 0 : -1}
                  className={`wk-tab${activeCardIdx === idx ? ' is-active' : ''}`}
                  onClick={() => glideToWorks(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault()
                      glideToWorks(Math.min(sections.length - 1, idx + 1))
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault()
                      glideToWorks(Math.max(0, idx - 1))
                    }
                  }}
                >
                  <span className="wk-tab-no">{s.no}</span>
                  <span className="wk-tab-title">{s.title}</span>
                </button>
              ))}
            </motion.div>
          </motion.div>

          {/* Mobile / tablet compact collection switcher: direct one-tap jump to Optical Papers */}
          <div className="wk-mobile-tabs" role="tablist" aria-label={lang === 'zh' ? '作品板块切换' : 'Work collections'}>
            {sections.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={activeCardIdx === idx}
                className={`wk-mtab${activeCardIdx === idx ? ' is-active' : ''}`}
                onClick={() => glideToWorks(idx)}
              >
                <span className="wk-mtab-no">{s.no}</span>
                <span>{s.title}</span>
              </button>
            ))}
          </div>

          <motion.div className="wk-track" ref={trackRef} style={{ x }}>
            {sections.map((s, idx) => (
              <SectionCard
                key={s.id}
                section={s}
                data={data}
                onOpen={openEntry}
                isCurrent={idx === activeCardIdx}
              />
            ))}
            <div className="wk-track-end" aria-hidden="true" />
          </motion.div>

          <motion.div
            className="wk-bottom-bar"
            style={{ opacity: hudOpacity }}
          >
            <motion.nav
              className="wk-pager"
              style={{ pointerEvents: hudPointerEvents }}
              aria-label={lang === 'zh' ? '作品板块切换' : 'Work collections'}
            >
              <button
                type="button"
                className="wk-arrow-btn"
                onClick={() => glideToWorks(Math.max(0, activeCardIdx - 1))}
                disabled={activeCardIdx <= 0}
                aria-label={lang === 'zh' ? '上一板块' : 'Previous collection'}
              >
                <ChevronIcon dir="left" width={15} height={15} />
              </button>

              <div className="wk-dots" role="tablist" aria-label={lang === 'zh' ? '作品板块' : 'Work collections'}>
                {sections.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCardIdx === idx}
                    aria-label={`${s.no} ${s.title}`}
                    tabIndex={activeCardIdx === idx ? 0 : -1}
                    className={`wk-dot-btn${activeCardIdx === idx ? ' is-active' : ''}`}
                    onClick={() => glideToWorks(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') {
                        e.preventDefault()
                        glideToWorks(Math.min(sections.length - 1, idx + 1))
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault()
                        glideToWorks(Math.max(0, idx - 1))
                      }
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                className="wk-arrow-btn"
                onClick={() => glideToWorks(Math.min(sections.length - 1, activeCardIdx + 1))}
                disabled={activeCardIdx >= sections.length - 1}
                aria-label={lang === 'zh' ? '下一板块' : 'Next collection'}
              >
                <ChevronIcon dir="right" width={15} height={15} />
              </button>
            </motion.nav>
          </motion.div>
          </div>
        </div>
      </div>

      {/* Curtain-call Finale: on desktop, Card 04 glides 100% off-screen LEFT along .wk-track
          while the 14-badge portrait glides in from RIGHT to dead-center, then the feathered
          contact ledger + footer settles seamlessly beneath the portrait. */}
      <div className="wk-finale">
        <div className="wk-finale-stage" aria-hidden="true" />
        <div className="site-colophon">
        <div className="colophon-ledger" aria-label={lang === 'zh' ? '快捷联络方式' : 'Contact channels'}>
          <div className="ledger-item" data-contact-channel="resume">
            <span className="contact-label">{lang === 'zh' ? '主页' : 'Landing'}</span>
            <a href={HOME_URL} target="_blank" rel="noopener noreferrer">
              redheartsecretman.top
            </a>
          </div>
          <div className="ledger-item" data-contact-channel="github">
            <span className="contact-label">{lang === 'zh' ? '开源代码' : 'GitHub'}</span>
            <a href={GH} target="_blank" rel="noopener noreferrer">
              @RedHeartSecretMan
            </a>
          </div>
          <div className="ledger-item" data-contact-channel="scholar">
            <span className="contact-label">{lang === 'zh' ? '学术论文' : 'Publications'}</span>
            <a href={SCHOLAR} target="_blank" rel="noopener noreferrer">
              Google Scholar
            </a>
          </div>
          <div className="ledger-item" data-contact-channel="location">
            <span className="contact-label">{lang === 'zh' ? '常驻城市' : 'Based in'}</span>
            <a
              href="https://zh.wikipedia.org/wiki/%E4%B8%8A%E6%B5%B7"
              target="_blank"
              rel="noopener noreferrer"
            >
              {lang === 'zh' ? '中国 · 上海' : 'Shanghai, China'}
            </a>
          </div>
        </div>

        <footer id="site-footer" className="site-footer">
          <div className="footer-seal">
            <GlobeSealIcon className="globe-seal" width={54} height={30} />
            <span className="seal-caption">
              {lang === 'zh' ? '模型系统 · 可验证 AI' : 'MODEL SYSTEMS · VERIFIABLE AI'}
            </span>
          </div>

          <div className="footer-center">
            <div className="footer-brand">
              <TigerCrest className="brand-logo brand-logo-mono" size={20} />
              <span className="footer-brand-name">WANG HAO</span>
            </div>
            <span className="footer-meta">
              © 2026 WANG HAO · REDHEARTSECRETMAN.TOP ·{' '}
              <a className="footer-license" href={`./licenses.html?lang=${lang}`}>
                {lang === 'zh' ? '许可' : 'Licences'}
              </a>
            </span>
          </div>

          <div className="footer-return">
            <LaurelIcon className="laurel" width={16} height={30} />
            <button type="button" className="footer-top-btn" onClick={glideToHero}>
              {lang === 'zh' ? '回到顶部' : 'Back to top'}
            </button>
            <LaurelIcon className="laurel laurel-right" width={16} height={30} />
          </div>
        </footer>
        </div>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeEntry && (
              <WorkDetail
                key="work-detail-modal"
                entry={activeEntry}
                direction={stepDir}
                index={activeIndex}
                total={flatEntries.length}
                lang={lang}
                data={data}
                onClose={closeEntry}
                onStep={stepEntry}
                hasPrev={activeIndex > 0}
                hasNext={activeIndex < flatEntries.length - 1}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  )
}
