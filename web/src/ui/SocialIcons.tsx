import type { SVGProps } from 'react'

// Consistent crisp SVG icons matching redheartsecretman.top's stroke discipline.

export function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <g transform="translate(0, -0.95)">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </g>
    </svg>
  )
}

export function ScholarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <g transform="translate(0, 1.9)">
        <path d="M12 3 2 8.5 12 14l10-5.5L12 3Z" />
        <path d="M6 10.8v5.4c0 1.8 2.7 3.3 6 3.3s6-1.5 6-3.3v-5.4" />
        <path d="M22 9v6" />
      </g>
    </svg>
  )
}

export function MailIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  )
}

export function HomePortalIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3.2" y="2.6" width="13.6" height="14.8" rx="1.8" />
      <rect x="5.4" y="4.8" width="9.2" height="6.4" rx="1" />
      <line x1="10.2" y1="13.8" x2="14.6" y2="13.8" />
      <circle cx="6.2" cy="14.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function ArrowUpRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4.5 11.5 11.5 4.5" />
      <path d="M5.5 4.5h6v6" />
    </svg>
  )
}

export function ChevronIcon({
  dir = 'right',
  ...props
}: SVGProps<SVGSVGElement> & { dir?: 'left' | 'right' | 'up' | 'down' }) {
  const rot = dir === 'left' ? 180 : dir === 'up' ? -90 : dir === 'down' ? 90 : 0
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: `rotate(${rot}deg)` }}
      aria-hidden="true"
      {...props}
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  )
}

export function GlobeSealIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 36" fill="none" aria-hidden="true" {...props}>
      <ellipse cx="32" cy="18" rx="28" ry="15" stroke="currentColor" strokeWidth="1.35" />
      <ellipse cx="32" cy="18" rx="18" ry="15" stroke="currentColor" strokeWidth="1.1" />
      <ellipse cx="32" cy="18" rx="8" ry="15" stroke="currentColor" strokeWidth="1.1" />
      <line x1="4" y1="18" x2="60" y2="18" stroke="currentColor" strokeWidth="1.1" />
      <path d="M9 10.5c14 3.5 32 3.5 46 0M9 25.5c14-3.5 32-3.5 46 0" stroke="currentColor" strokeWidth="1.05" />
    </svg>
  )
}

export function LaurelIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 22 40" fill="none" aria-hidden="true" {...props}>
      <path d="M18 36C7 29 5 15 15 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M13 31c-4-1-6-4-7-7M10 23c-4-2-5-5-5-8M11 14c-3-2-3-5-2-8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M4 4l10 10M14 4 4 14" />
    </svg>
  )
}
