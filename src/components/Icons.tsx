import type { MissionId } from '../types'

export type PartName = 'layar' | 'keyboard' | 'touchpad' | 'mouse'

const PATHS: Record<PartName, React.ReactNode> = {
  layar: (
    <>
      <rect x="5" y="8" width="38" height="26" rx="2" />
      <path d="M16 40h16M24 34v6" />
    </>
  ),
  keyboard: (
    <>
      <rect x="4" y="12" width="40" height="24" rx="3" />
      <path d="M8 18h32M8 24h32M8 30h20M16 12v-4h16v4" />
    </>
  ),
  mouse: (
    <>
      <rect x="16" y="6" width="16" height="26" rx="8" />
      <path d="M24 14v6M20 17h8" />
    </>
  ),
  touchpad: (
    <>
      <rect x="10" y="14" width="28" height="20" rx="3" />
      <circle cx="24" cy="24" r="4" />
    </>
  ),
}

export function PartIcon({ name, size = 72 }: { name: PartName; size?: number }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}

const MISSION_ICON: Record<MissionId, PartName> = {
  laptop: 'layar',
  mouse: 'mouse',
  keyboard: 'keyboard',
  card: 'layar',
  math: 'touchpad',
}

export function MissionIcon({ id, size = 64 }: { id: MissionId; size?: number }) {
  if (id === 'card') {
    return (
      <svg
        viewBox="0 0 48 48"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        aria-hidden="true"
      >
        <rect x="8" y="6" width="32" height="36" rx="3" />
        <path d="M14 16h20M14 24h12M14 30h8" />
      </svg>
    )
  }
  if (id === 'math') {
    return (
      <svg
        viewBox="0 0 48 48"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        aria-hidden="true"
      >
        <rect x="8" y="6" width="32" height="36" rx="3" />
        <path d="M14 16h20M18 26h12M18 32h12M24 26v12" />
      </svg>
    )
  }
  return <PartIcon name={MISSION_ICON[id]} size={size} />
}
