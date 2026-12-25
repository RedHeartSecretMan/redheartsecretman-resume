import { create } from 'zustand'

export type SectionId = 'hero' | 'resume' | 'works'
export type Lang = 'zh' | 'en'

// Global state synchronizing the fixed 3D studio stage with editorial UI wayfinding.
// Only discrete chapter/section transitions write to React state (zero per-frame re-renders).
interface StoreState {
  lang: Lang
  activeChapter: number // -1 = Hero, 0..4 = Résumé chapters (focus-1..5), 5 = Works
  activeSection: SectionId
  activeWorkSlug: string | null
  sceneReady: boolean
  setLang: (lang: Lang) => void
  toggleLang: () => void
  setActiveChapter: (chapter: number) => void
  setActiveWorkSlug: (slug: string | null) => void
  setSceneReady: (ready: boolean) => void
}

function getInitialLang(): Lang {
  if (typeof window === 'undefined') return 'zh'
  try {
    const saved = window.localStorage.getItem('landing-language')
    if (saved === 'en' || saved === 'zh') return saved
  } catch {
    // ignore storage errors
  }
  return 'zh'
}

export const useStore = create<StoreState>((set) => ({
  lang: getInitialLang(),
  activeChapter: -1,
  activeSection: 'hero',
  activeWorkSlug: null,
  sceneReady: false,
  setLang: (lang) => {
    try {
      window.localStorage.setItem('landing-language', lang)
    } catch {
      // ignore storage errors
    }
    set({ lang })
  },
  toggleLang: () =>
    set((s) => {
      const next: Lang = s.lang === 'zh' ? 'en' : 'zh'
      try {
        window.localStorage.setItem('landing-language', next)
      } catch {
        // ignore storage errors
      }
      return { lang: next }
    }),
  setActiveChapter: (chapter) =>
    set((s) => {
      if (s.activeChapter === chapter) return s
      const activeSection: SectionId =
        chapter < 0 ? 'hero' : chapter >= 5 ? 'works' : 'resume'
      return { activeChapter: chapter, activeSection }
    }),
  setActiveWorkSlug: (slug) => set({ activeWorkSlug: slug }),
  setSceneReady: (ready) => set({ sceneReady: ready }),
}))

declare global {
  interface Window {
    __store?: typeof useStore
  }
}
if (import.meta.env.DEV) window.__store = useStore
