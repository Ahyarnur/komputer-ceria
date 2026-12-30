import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const COLORS = [
  'var(--color-accent)',
  'var(--color-accent-2)',
  'var(--color-crt-c)',
  'var(--color-crt-g)',
  'var(--color-crt-b)',
  'var(--color-crt-r)',
]

/** Pixel confetti: 40 squares fall once, pure transform/opacity. */
export function Confetti({ burstKey }: { burstKey: number }) {
  const reduce = useReducedMotion()
  const pieces = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: `${burstKey}-${i}`,
        left: Math.random() * 100,
        delay: Math.random() * 0.35,
        duration: 1.4 + Math.random() * 1.1,
        drift: (Math.random() - 0.5) * 160,
        rotate: (Math.random() - 0.5) * 720,
        size: 8 + Math.floor(Math.random() * 10),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      })),
    [burstKey],
  )

  if (reduce) return null

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: '-12vh', rotate: 0, opacity: 1 }}
          animate={{ x: p.drift, y: '112vh', rotate: p.rotate, opacity: [1, 1, 0.9, 0] }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
          style={{
            position: 'absolute',
            left: `${p.left}%`,
            top: 0,
            width: p.size,
            height: p.size,
            background: p.color,
          }}
        />
      ))}
    </div>
  )
}
