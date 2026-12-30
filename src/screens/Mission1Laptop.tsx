import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MissionShell } from '../components/MissionShell'
import { PartIcon, type PartName } from '../components/Icons'
import { useGame } from '../state'
import { sfx } from '../sfx'

type Question = { q: string; answer: PartName; all: PartName[] }

const ALL_PARTS: PartName[] = ['layar', 'keyboard', 'touchpad', 'mouse']
const LABEL: Record<PartName, string> = {
  layar: 'Layar',
  keyboard: 'Keyboard',
  touchpad: 'Touchpad',
  mouse: 'Mouse',
}

const QUESTIONS: Question[] = [
  { q: 'Mana yang dipakai untuk mengetik?', answer: 'keyboard', all: ALL_PARTS },
  { q: 'Mana yang dipakai untuk menunjuk dan mengklik?', answer: 'mouse', all: ALL_PARTS },
  { q: 'Mana yang menampilkan gambar dan tulisan?', answer: 'layar', all: ALL_PARTS },
  { q: 'Mana yang digeser dengan jari untuk menggerakkan penunjuk?', answer: 'touchpad', all: ALL_PARTS },
  { q: 'Mana yang punya tombol Spasi dan Enter?', answer: 'keyboard', all: ALL_PARTS },
]

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function Mission1Laptop() {
  const { completeMission } = useGame()
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<PartName | null>(null)
  const [wrong, setWrong] = useState<PartName | null>(null)
  const locked = useRef(false)

  const question = QUESTIONS[idx]
  const options = useMemo(
    () => QUESTIONS.map((q) => shuffle(q.all)),
    [],
  )[idx]

  const select = (part: PartName) => {
    if (locked.current) return
    if (part === question.answer) {
      locked.current = true
      setPicked(part)
      sfx.correct()
      window.setTimeout(() => {
        locked.current = false
        setPicked(null)
        if (idx === QUESTIONS.length - 1) {
          completeMission('laptop', 3)
        } else {
          setIdx((i) => i + 1)
        }
      }, 950)
    } else {
      setWrong(part)
      sfx.wrong()
      window.setTimeout(() => setWrong(null), 550)
    }
  }

  return (
    <MissionShell id="laptop" step={`SOAL ${idx + 1}/${QUESTIONS.length}`}>
      <div className="mb-4 flex items-center justify-between gap-3 bg-accent px-4 py-3 text-accent-ink">
        <AnimatePresence mode="wait">
          <motion.h2
            key={question.q}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="font-body text-xl font-black md:text-2xl"
          >
            {question.q}
          </motion.h2>
        </AnimatePresence>
      </div>

      <motion.div
        key={idx}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 gap-4 md:grid-cols-4"
      >
        {options.map((part) => {
          const isCorrect = picked === part
          const isWrong = wrong === part
          return (
            <motion.button
              key={part}
              type="button"
              onClick={() => select(part)}
              whileTap={{ scale: 0.96 }}
              animate={
                isWrong
                  ? { x: [0, -10, 10, -7, 7, 0] }
                  : isCorrect
                    ? { y: -8, scale: 1.04 }
                    : { x: 0 }
              }
              transition={{ duration: 0.35 }}
              disabled={picked !== null}
              className={`flex min-h-44 flex-col items-center justify-center gap-4 rounded border-2 px-3 py-6 text-lg font-bold transition-colors md:text-xl ${
                isCorrect
                  ? 'border-accent-2 bg-accent-2/15 text-accent-2'
                  : isWrong
                    ? 'border-error bg-error/10 text-error'
                    : 'well hover:border-ink'
              }`}
            >
              <PartIcon name={part} size={84} />
              {LABEL[part]}
            </motion.button>
          )
        })}
      </motion.div>

      <div className="mt-5 min-h-12">
        <AnimatePresence>
          {picked && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="inline-block border-2 border-ink bg-success px-4 py-2 text-lg font-bold text-accent-ink"
            >
              Benar! {LABEL[picked]} memang {question.q.replace('Mana yang ', '').replace('?', '')}. +1 bintang
            </motion.p>
          )}
          {wrong && !picked && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="inline-block border-2 border-error px-4 py-2 font-bold text-error"
            >
              Belum tepat. Coba pilih yang lain.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex gap-2" aria-hidden="true">
        {QUESTIONS.map((_, i) => (
          <span
            key={i}
            className={`h-3 flex-1 max-w-24 border-2 ${
              i < idx
                ? 'border-ink bg-accent'
                : i === idx
                  ? 'border-ink bg-accent/40'
                  : 'border-rule bg-paper-3'
            }`}
          />
        ))}
      </div>
    </MissionShell>
  )
}
