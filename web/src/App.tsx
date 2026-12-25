import { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, useScroll, useTransform, useSpring, type MotionValue } from 'framer-motion'
import * as THREE from 'three'
import Scene from './scene/Scene'
import Header from './ui/Header'
import ChapterRail from './ui/ChapterRail'
import NoiseOverlay from './ui/NoiseOverlay'
import Resume from './ui/Resume'
import Works from './ui/Works'
import LoadingScreen from './ui/LoadingScreen'
import { useStore, type Lang } from './store'
import { finaleExitProgress, glideToChapter, initHomepageScrollUx } from './utils/scrollGlide'

const HERO_COPY: Record<
  Lang,
  {
    titleLead: string
    titleAccent: string
    body: string
    explore: string
  }> = {
  en: {
    titleLead: 'WANG HAO',
    titleAccent: 'Résumé',
    body: 'I test how large language models run on AI accelerators and build tools to reproduce failures.',
    explore: 'Explore',
  },
  zh: {
    titleLead: '王昊',
    titleAccent: 'Résumé',
    body: '我在天数智芯做 AI 应用测试开发，验证大模型推理服务，也写工具让问题更容易复现。',
    explore: '浏览',
  },
}

function ReadingProgress({ scrollY }: { scrollY: MotionValue<number> }) {
  const scaleX = useSpring(scrollY, { stiffness: 220, damping: 34, mass: 0.25 })
  const max = typeof document !== 'undefined' ? Math.max(1, document.documentElement.scrollHeight - window.innerHeight) : 9000
  const pct = useTransform(scaleX, (v) => Math.min(1, Math.max(0, v / max)))
  return <motion.div className="reading-progress" style={{ scaleX: pct }} aria-hidden="true" />
}

function Hero({ lang, scrollY }: { lang: Lang; scrollY: MotionValue<number> }) {
  const copy = HERO_COPY[lang]
  // Drive hero blur & fade strictly from root scrollY so scrollY=0 is 100% sharp at every viewport height
  const blur = useTransform(scrollY, [0, 80, 360], ['blur(0px)', 'blur(0px)', 'blur(12px)'])
  const opacity = useTransform(scrollY, [0, 90, 340], [1, 1, 0])
  const titleY = useTransform(scrollY, [0, 420], [0, -64])
  const bodyY = useTransform(scrollY, [0, 420], [0, -34])

  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <motion.div className="about" lang={lang} style={{ filter: blur, opacity }}>
        <div className="about-intro">
          <motion.h1 id="hero-title" className="about-title" style={{ y: titleY }}>
            <span>{copy.titleLead}</span>
            <span className="about-title-sep" aria-hidden="true">
              /
            </span>
            <em>{copy.titleAccent}</em>
            <span className="about-title-dot" aria-hidden="true">
              .
            </span>
          </motion.h1>

          <motion.p className="about-body" style={{ y: bodyY }}>
            {copy.body}
          </motion.p>

          <motion.div className="hero-cta-row" style={{ y: bodyY }}>
            <button
              type="button"
              className="hero-btn-primary hero-btn-solo"
              onClick={() => glideToChapter(0)}
            >
              <span>{copy.explore}</span>
            </button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}

export default function App() {
  const lang = useStore((s) => s.lang)
  const { scrollY } = useScroll()
  const worksRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    document.body.dataset.language = lang
    document.title = 'RedHeartSecretMan Résumé'
  }, [lang])

  useEffect(() => {
    initHomepageScrollUx()
    try {
      const qLang = new URLSearchParams(window.location.search).get('lang')
      if (qLang === 'en' || qLang === 'zh') {
        useStore.getState().setLang(qLang)
      }
    } catch {
      // ignore invalid query strings
    }
    // Restore hash anchor scrolling (e.g. returning from licenses.html to index.html?lang=zh#site-footer)
    // once React has mounted the target DOM nodes:
    if (window.location.hash && window.location.hash.length > 1) {
      const targetId = decodeURIComponent(window.location.hash.slice(1))
      const scrollToHashTarget = () => {
        const el = document.getElementById(targetId)
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY
          window.scrollTo({ top: y, behavior: 'auto' })
        }
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(scrollToHashTarget)
      })
      const t1 = window.setTimeout(scrollToHashTarget, 320)
      const t2 = window.setTimeout(scrollToHashTarget, 1100)
      const cleanupHashTimers = () => {
        window.clearTimeout(t1)
        window.clearTimeout(t2)
      }
      window.addEventListener('pagehide', cleanupHashTimers, { once: true })
    }
    // Apply IPA vs bundled LXGW font-source preference shared with licenses.html & homepage
    const applyFontPref = () => {
      try {
        const ipa = localStorage.getItem('landing-font-source') === 'ipa'
        document.documentElement.dataset.fontSource = ipa ? 'ipa' : 'bundled'
      } catch {
        // ignore storage errors
      }
    }
    applyFontPref()
    window.addEventListener('focus', applyFontPref)
    return () => window.removeEventListener('focus', applyFontPref)
  }, [])

  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  })

  const fogBg = useTransform([worksProgress, scrollY], ([w, y]) => {
    const f = finaleExitProgress(y as number)
    const fade = 1 - Math.min(1, Math.max(0, (f - 0.02) / 0.34))
    return `rgba(7, 6, 9, ${(0.58 * (w as number) * fade).toFixed(3)})`
  })
  const scrimOpacity = useTransform(scrollY, (y) => {
    const base = Math.min(1, Math.max(0, y / 480)) * 0.72
    const f = finaleExitProgress(y)
    const fade = 1 - Math.min(1, Math.max(0, (f - 0.02) / 0.34))
    return base * fade
  })
  const heroGradientOpacity = useTransform(scrollY, [0, 260], [1, 0])
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const railOpacity = useTransform(scrollY, (y) => {
    const base = Math.min(1, Math.max(0, (y - vh * 0.45) / (vh * 0.6)))
    const f = finaleExitProgress(y)
    const fade = 1 - Math.min(1, Math.max(0, (f - 0.02) / 0.32))
    return base * fade
  })

  return (
    <>
      <a className="skip-link" href="#resume">
        {lang === 'zh' ? '跳转至正文' : 'Skip to content'}
      </a>
      <LoadingScreen />
      <Header />
      <ReadingProgress scrollY={scrollY} />
      <ChapterRail />

      {/* Fixed Obsidian Darkroom 3D Stage */}
      <div className="scene-bg">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          dpr={[1, 1.5]}
          camera={{ position: [0, 5, 19], fov: 39, near: 0.1, far: 500 }}
          gl={{
            antialias: false,
            stencil: false,
            depth: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
        >
          <color attach="background" args={['#070609']} />
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </div>

      {/* Hero lower feathered contrast scrim for legible serif copy */}
      <motion.div
        className="hero-gradient"
        style={{ opacity: heroGradientOpacity }}
        aria-hidden="true"
      />

      {/* Right-side darkening scrim fading in cleanly for the Résumé timeline */}
      <motion.div className="scrim" style={{ opacity: scrimOpacity }} aria-hidden="true" />

      {/* Works darkroom veil */}
      <motion.div className="stage-fog" style={{ background: fogBg }} aria-hidden="true" />

      {/* Frosted smoked-obsidian rail behind timeline */}
      <motion.div className="glass-rail" style={{ opacity: railOpacity }} aria-hidden="true" />

      <NoiseOverlay />

      <main className="content">
        <Hero lang={lang} scrollY={scrollY} />
        <Resume lang={lang} />
        <Works lang={lang} innerRef={worksRef} />
      </main>
    </>
  )
}
