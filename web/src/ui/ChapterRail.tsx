import { useEffect } from 'react'
import { useStore } from '../store'
import { glideToChapter, glideToHero, glideToWorks } from '../utils/scrollGlide'

interface Waypoint {
  chapter: number // -1 hero, 0..4 resume, 5 works
  code: string
  zh: string
  en: string
  shortcut: string
}

const WAYPOINTS: Waypoint[] = [
  { chapter: -1, code: '00', zh: '概览', en: 'Overview', shortcut: '0' },
  { chapter: 0, code: '01', zh: '天数智芯', en: 'Iluvatar', shortcut: '1' },
  { chapter: 1, code: '02', zh: '智慧交通', en: 'Traffic AI', shortcut: '2' },
  { chapter: 2, code: '03', zh: '光子芯片', en: 'Photonics', shortcut: '3' },
  { chapter: 3, code: '04', zh: '教育背景', en: 'Education', shortcut: '4' },
  { chapter: 4, code: '05', zh: '独立开源', en: 'Open Source', shortcut: '5' },
  { chapter: 5, code: 'WK', zh: '作品', en: 'Works', shortcut: '6' },
]

function jumpTo(chapter: number) {
  if (chapter < 0) glideToHero()
  else if (chapter >= 5) glideToWorks()
  else glideToChapter(chapter)
}

export default function ChapterRail() {
  const lang = useStore((s) => s.lang)
  const activeChapter = useStore((s) => s.activeChapter)
  const activeWorkSlug = useStore((s) => s.activeWorkSlug)
  const toggleLang = useStore((s) => s.toggleLang)

  // Global keyboard navigation across chapters (0-6, W, [, ], L) when no modal/input is active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeWorkSlug) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === '0') {
        e.preventDefault()
        jumpTo(-1)
      } else if (e.key >= '1' && e.key <= '5') {
        e.preventDefault()
        jumpTo(Number(e.key) - 1)
      } else if (e.key === '6' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        jumpTo(5)
      } else if (e.key === '[') {
        e.preventDefault()
        const cur = useStore.getState().activeChapter
        jumpTo(Math.max(-1, cur - 1))
      } else if (e.key === ']') {
        e.preventDefault()
        const cur = useStore.getState().activeChapter
        jumpTo(Math.min(5, cur + 1))
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault()
        toggleLang()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeWorkSlug, toggleLang])

  return (
    <nav
      className={`chapter-rail${activeChapter >= 5 ? ' is-in-works' : ''}`}
      aria-label={lang === 'zh' ? '章节导航' : 'Chapter navigation'}
    >
      <div className="chapter-rail-track" aria-hidden="true" />
      <ul className="chapter-rail-list">
        {WAYPOINTS.map((wp) => {
          const isActive = activeChapter === wp.chapter
          const label = lang === 'zh' ? wp.zh : wp.en
          return (
            <li key={wp.code}>
              <button
                type="button"
                className={`chapter-btn${isActive ? ' is-active' : ''}`}
                onClick={() => jumpTo(wp.chapter)}
                aria-current={isActive ? 'location' : undefined}
                aria-label={`${label} (${wp.shortcut})`}
              >
                <span className="chapter-label">{label}</span>
                <span className="chapter-code">{wp.code}</span>
                <span className="chapter-pip" aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
