import { motion, useReducedMotion } from 'motion/react'
import mascotUrl from '../logo/mascot.png'

type Props = {
  /** Lebar/tinggi dalam px (default 220). */
  size?: number
  className?: string
}

/**
 * Maskot JKB dengan animasi "hidup": melayang naik-turun, goyang ringan,
 * dan squash-and-stretch, plus bayangan di bawah yang ikut bernapas.
 * Mematikan semua gerak bila pengguna memilih reduced motion.
 */
export function Mascot({ size = 220, className = '' }: Props) {
  const reduce = useReducedMotion()

  const float = reduce
    ? {}
    : {
        y: [0, -size * 0.07, 0],
        rotate: [0, 2.4, -2, 0],
        scaleX: [1, 1.03, 0.985, 1],
        scaleY: [1, 0.975, 1.02, 1],
      }

  const shadow = reduce
    ? {}
    : { scale: [1, 0.82, 1] }

  return (
    <div
      className={`relative ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Bayangan di lantai, menyusut saat maskot naik */}
      <motion.div
        className="absolute left-1/2 rounded-[50%] bg-shade/50 blur-[2px]"
        style={{
          bottom: -size * 0.02,
          width: size * 0.5,
          height: size * 0.07,
          x: '-50%',
        }}
        animate={shadow}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Tubuh maskot */}
      <motion.img
        src={mascotUrl}
        alt=""
        draggable={false}
        className="relative select-none"
        style={{ width: size, height: size, transformOrigin: '50% 90%' }}
        initial={{ scale: 0.6, opacity: 0, y: size * 0.2 }}
        animate={{ scale: 1, opacity: 1, y: float.y, rotate: float.rotate, scaleX: float.scaleX, scaleY: float.scaleY }}
        transition={{
          scale: { type: 'spring', stiffness: 220, damping: 18 },
          opacity: { duration: 0.5 },
          y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
          scaleX: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
          scaleY: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
        }}
      />
    </div>
  )
}
