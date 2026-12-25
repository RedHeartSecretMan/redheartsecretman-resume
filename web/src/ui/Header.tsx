import { useStore } from '../store'
import { TigerCrest } from './Artwork'
import { glideToChapter, glideToHero, glideToWorks } from '../utils/scrollGlide'

const NAV_COPY = {
  zh: {
    overview: '概览',
    resume: '履历',
    works: '作品',
    homeSite: '主页',
    homeAria: '前往王昊主页 (redheartsecretman.top)',
    langSwitch: 'EN',
    langAria: 'Switch to English',
    brandAria: '返回顶部',
    navAria: '简历主导航',
  },
  en: {
    overview: 'Overview',
    resume: 'Résumé',
    works: 'Works',
    homeSite: 'Landing',
    homeAria: 'Visit landing (redheartsecretman.top)',
    langSwitch: '中文',
    langAria: '切换为中文',
    brandAria: 'Back to top',
    navAria: 'Primary navigation',
  },
}

export default function Header() {
  const lang = useStore((s) => s.lang)
  const toggleLang = useStore((s) => s.toggleLang)
  const activeSection = useStore((s) => s.activeSection)
  const t = NAV_COPY[lang]

  return (
    <header className={`site-header${activeSection !== 'hero' ? ' is-scrolled' : ''}`}>
      <button
        type="button"
        className="brand"
        onClick={glideToHero}
        aria-label={t.brandAria}
      >
        <TigerCrest className="brand-logo" size={23} />
        <span className="brand-name">WANG HAO</span>
      </button>

      <nav className="main-nav" aria-label={t.navAria}>
        <button
          type="button"
          className={`nav-link${activeSection === 'hero' ? ' is-active' : ''}`}
          aria-current={activeSection === 'hero' ? 'page' : undefined}
          onClick={glideToHero}
        >
          {t.overview}
        </button>
        <button
          type="button"
          className={`nav-link${activeSection === 'resume' ? ' is-active' : ''}`}
          aria-current={activeSection === 'resume' ? 'page' : undefined}
          onClick={() => glideToChapter(0)}
        >
          {t.resume}
        </button>
        <button
          type="button"
          className={`nav-link${activeSection === 'works' ? ' is-active' : ''}`}
          aria-current={activeSection === 'works' ? 'page' : undefined}
          onClick={() => glideToWorks()}
        >
          {t.works}
        </button>
      </nav>

      <div className="header-actions">
        <button
          type="button"
          className="lang-toggle"
          onClick={toggleLang}
          aria-label={t.langAria}
        >
          {t.langSwitch}
        </button>
        <a
          className="home-cta"
          href="https://redheartsecretman.top/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.homeAria}
        >
          {t.homeSite}
        </a>
      </div>
    </header>
  )
}
