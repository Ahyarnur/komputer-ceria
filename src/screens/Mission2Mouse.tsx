import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { MissionShell } from '../components/MissionShell'
import { useGame } from '../state'
import { sfx } from '../sfx'

const BALLOON_COLORS = [
  'var(--color-accent)',
  'var(--color-accent-2)',
  'var(--color-crt-c)',
  'var(--color-crt-r)',
]

const BALLOON_COUNT = 10

const BALLOONS = Array.from({ length: BALLOON_COUNT }, (_, i) => ({
  id: i,
  left: 4 + ((i * 37 + 7) % 82),
  top: 6 + ((i * 53 + 11) % 64),
  color: BALLOON_COLORS[i % BALLOON_COLORS.length],
}))

// Lebih banyak buah untuk latihan drag: 4 -> 8.
const FRUITS = [
  { id: 0, left: 8, top: 16, color: 'var(--color-crt-r)' },
  { id: 1, left: 26, top: 44, color: 'var(--color-accent)' },
  { id: 2, left: 44, top: 12, color: 'var(--color-accent-2)' },
  { id: 3, left: 14, top: 66, color: 'var(--color-crt-b)' },
  { id: 4, left: 60, top: 30, color: 'var(--color-crt-c)' },
  { id: 5, left: 70, top: 60, color: 'var(--color-crt-r)' },
  { id: 6, left: 34, top: 78, color: 'var(--color-accent-2)' },
  { id: 7, left: 52, top: 52, color: 'var(--color-accent)' },
]

function Balloon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 80 110" width="74" height="102" aria-hidden="true">
      <path d="M40 82 Q38 96 30 106" stroke="var(--color-muted)" strokeWidth="3" fill="none" />
      <ellipse cx="40" cy="42" rx="30" ry="36" fill={color} stroke="var(--color-ink)" strokeWidth="3" />
      <path d="M40 78 l-7 8 h14 z" fill={color} stroke="var(--color-ink)" strokeWidth="3" />
      <path d="M28 26 q5 -10 14 -12" stroke="var(--color-ink)" strokeWidth="4" fill="none" opacity="0.5" />
    </svg>
  )
}

function Fruit({ color, size = 74 }: { color: string; size?: number }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
      <circle cx="40" cy="46" r="28" fill={color} stroke="var(--color-ink)" strokeWidth="3" />
      <path d="M40 20 q4 -12 16 -12" stroke="var(--color-accent-2)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M40 20 q-10 -6 -16 0" stroke="var(--color-accent-2)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function Mission2Mouse() {
  const { completeMission } = useGame()
  const [phase, setPhase] = useState<'pop' | 'drag'>('pop')
  const [popped, setPopped] = useState<number[]>([])
  const [placed, setPlaced] = useState<number[]>([])
  const fieldRef = useRef<HTMLDivElement>(null)
  const basketRef = useRef<HTMLDivElement>(null)
  const fruitRefs = useRef<(HTMLDivElement | null)[]>([])
  const balloonRefs = useRef<Record<number, HTMLButtonElement | null>>({})

  useEffect(() => {
    if (phase === 'pop' && popped.length === BALLOON_COUNT) {
      const t = window.setTimeout(() => setPhase('drag'), 700)
      return () => window.clearTimeout(t)
    }
  }, [phase, popped.length])

  useEffect(() => {
    if (phase === 'drag' && placed.length === FRUITS.length) {
      const t = window.setTimeout(() => completeMission('mouse', 3), 600)
      return () => window.clearTimeout(t)
    }
  }, [phase, placed.length, completeMission])

  // GSAP: setiap balon bergerak bebas (atas-bawah-kiri-kanan) supaya
  // anak perlu melacak dan mengarahkan penunjuk dengan lebih teliti.
  useEffect(() => {
    if (phase !== 'pop') return
    const ctx = gsap.context(() => {
      BALLOONS.forEach((b) => {
        const el = balloonRefs.current[b.id]
        if (!el) return
        gsap.to(el, {
          x: () => `random(-70, 70)`,
          y: () => `random(-50, 50)`,
          duration: () => gsap.utils.random(2.2, 4),
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          repeatRefresh: true,
        })
      })
    }, fieldRef)
    return () => ctx.revert()
  }, [phase])

  const popBalloon = (id: number) => {
    if (popped.includes(id)) return
    setPopped((prev) => [...prev, id])
    sfx.pop()
  }

  const onDragEnd = (id: number) => {
    const fruit = fruitRefs.current[id]
    const basket = basketRef.current
    if (!fruit || !basket) return
    const f = fruit.getBoundingClientRect()
    const b = basket.getBoundingClientRect()
    const overlap = !(
      f.right < b.left ||
      f.left > b.right ||
      f.bottom < b.top ||
      f.top > b.bottom
    )
    if (overlap) {
      setPlaced((prev) => (prev.includes(id) ? prev : [...prev, id]))
      sfx.correct()
    }
  }

  const placedFruits = useMemo(
    () => FRUITS.filter((f) => placed.includes(f.id)),
    [placed],
  )

  return (
    <MissionShell
      id="mouse"
      step={
        phase === 'pop'
          ? `BALON ${popped.length}/${BALLOON_COUNT}`
          : `BUAH ${placed.length}/${FRUITS.length}`
      }
    >
      <div className="mb-4 bg-accent px-4 py-3 text-accent-ink">
        <AnimatePresence mode="wait">
          <motion.h2
            key={phase}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="font-body text-xl font-black md:text-2xl"
          >
            {phase === 'pop'
              ? 'Klik setiap balon yang bergerak!'
              : 'Geser semua buah ke dalam keranjang'}
          </motion.h2>
        </AnimatePresence>
      </div>

      <div
        ref={fieldRef}
        className="well relative h-[430px] overflow-hidden md:h-[480px]"
      >
        {phase === 'pop' && (
          <AnimatePresence>
            {BALLOONS.map((b) => {
              const isPopped = popped.includes(b.id)
              if (isPopped) return null
              return (
                <motion.button
                  key={b.id}
                  ref={(el) => {
                    balloonRefs.current[b.id] = el
                  }}
                  type="button"
                  aria-label="Balon"
                  onClick={() => popBalloon(b.id)}
                  className="absolute cursor-pointer"
                  style={{ left: `${b.left}%`, top: `${b.top}%` }}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Balloon color={b.color} />
                </motion.button>
              )
            })}
          </AnimatePresence>
        )}

        {phase === 'drag' && (
          <>
            {FRUITS.map((fruit) => {
              if (placed.includes(fruit.id)) return null
              return (
                <motion.div
                  key={fruit.id}
                  ref={(el) => {
                    fruitRefs.current[fruit.id] = el
                  }}
                  className="absolute cursor-grab touch-none active:cursor-grabbing"
                  style={{
                    left: `${fruit.left}%`,
                    top: `${fruit.top}%`,
                  }}
                  drag
                  dragSnapToOrigin
                  dragConstraints={fieldRef}
                  dragMomentum={false}
                  dragElastic={0.1}
                  whileDrag={{ scale: 1.12, zIndex: 20 }}
                  whileHover={{ scale: 1.05 }}
                  onDragEnd={() => onDragEnd(fruit.id)}
                  aria-label="Buah"
                >
                  <Fruit color={fruit.color} size={78} />
                </motion.div>
              )
            })}

            <div
              ref={basketRef}
              className="pointer-events-none absolute bottom-10 right-6 h-40 w-56 md:right-16 md:h-48 md:w-64"
            >
              <svg
                viewBox="0 0 260 190"
                className="h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M30 30 L230 30 L200 170 Q130 190 60 170 Z"
                  fill="var(--color-paper-3)"
                  stroke="var(--color-ink)"
                  strokeWidth="4"
                />
                <path
                  d="M30 70 Q130 100 230 70"
                  stroke="var(--color-ink)"
                  strokeWidth="4"
                  fill="none"
                />
              </svg>
              <div className="absolute inset-x-0 top-4 flex flex-wrap justify-center gap-1 px-8">
                {placedFruits.map((f) => (
                  <motion.div
                    key={f.id}
                    initial={{ scale: 0.4, y: -40, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  >
                    <Fruit color={f.color} size={44} />
                  </motion.div>
                ))}
              </div>
              <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 font-pixel text-sm font-bold text-muted">
                Keranjang
              </span>
            </div>
          </>
        )}

        <p className="pointer-events-none absolute bottom-3 left-4 max-w-md text-sm font-bold text-muted">
          {phase === 'pop'
            ? 'Balonnya bergerak! Arahkan penunjuk ke balon, lalu klik satu kali.'
            : 'Tahan klik pada buah, geser tanpa melepas, lepas di atas keranjang.'}
        </p>
      </div>
    </MissionShell>
  )
}
