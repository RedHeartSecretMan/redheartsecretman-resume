import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { TigerCrest } from './Artwork'

// Full-screen obsidian arrival screen matching redheartsecretman.top's envelope handoff
// (.theater-arrival: R=34 aperture ring, warm ivory ink, Tiger-'王' crest).
export default function LoadingScreen() {
  const { progress } = useProgress()
  const [reached, setReached] = useState(false)
  const [hiding, setHiding] = useState(false)
  const [removed, setRemoved] = useState(false)
  const peak = useRef(0)
  peak.current = Math.max(peak.current, Math.min(Math.max(progress, 0), 100))

  useEffect(() => {
    if (progress >= 100) setReached(true)
  }, [progress])

  // Safety fallback in case assets resolve from cache without emitting progress=100
  useEffect(() => {
    const guard = setTimeout(() => setReached(true), 4200)
    return () => clearTimeout(guard)
  }, [])

  useEffect(() => {
    if (!reached) return
    const t1 = setTimeout(() => setHiding(true), 280)
    const t2 = setTimeout(() => setRemoved(true), 920)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [reached])

  if (removed) return null

  const R = 34
  const C = 2 * Math.PI * R
  const pct = reached ? 100 : peak.current
  const offset = C * (1 - pct / 100)

  return (
    <div className={`loading-screen${hiding ? ' is-hidden' : ''}`} aria-hidden="true">
      <div className="loading-arrival">
        <div className="loading-ring">
          <svg viewBox="0 0 80 80">
            <circle className="lr-track" cx="40" cy="40" r={R} />
            <circle
              className="lr-arc"
              cx="40"
              cy="40"
              r={R}
              style={{ strokeDasharray: C, strokeDashoffset: offset }}
            />
          </svg>
          <span className="loading-crest">
            <TigerCrest size={26} />
          </span>
        </div>
        <span className="loading-title">Wang Hao</span>
        <span className="loading-domain">ME.REDHEARTSECRETMAN.TOP</span>
      </div>
    </div>
  )
}
