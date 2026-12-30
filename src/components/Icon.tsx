import type { CSSProperties } from 'react'

type IconName = 'download' | 'arrow' | 'external' | 'github' | 'linkedin' | 'email' | 'copy' | 'check' | 'pin' | 'menu' | 'close' | 'plus' | 'pause' | 'play' | 'up' | 'code' | 'database' | 'shield'
const paths: Record<IconName, React.ReactNode> = {
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />,
  arrow: <><path d="M4 12h16M14 6l6 6-6 6" /></>,
  external: <><path d="M14 4h6v6M20 4 10 14" /><path d="M10 4H4v16h16v-6" /></>,
  github: <><path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1 .2-1.7-.5-2.5 3.3-.4 6.5-1.6 6.5-7A5.4 5.4 0 0 0 19.5 5c.2-1 .1-2-.4-3 0 0-1.2-.4-4.1 1.5a15 15 0 0 0-7 0C5.1 1.6 3.9 2 3.9 2c-.5 1-.6 2-.4 3A5.4 5.4 0 0 0 2 8.5c0 5.4 3.2 6.6 6.5 7C7.8 16.3 8 17 8 18v4" /></>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 10v7M7 7v.01M11 17v-7h3v1c2-2 4-1 4 2v4" /></>,
  email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>,
  copy: <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V3H3v13h5" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  pause: <path d="M8 5v14M16 5v14" />,
  play: <path d="m8 4 12 8-12 8Z" />,
  up: <path d="M12 20V4m-6 6 6-6 6 6" />,
  code: <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18" />,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" /></>,
  shield: <><path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Z" /><path d="m8 12 3 3 5-6" /></>,
}

export function Icon({ name, size = 18, style }: { name: IconName; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>{paths[name]}</svg>
}
