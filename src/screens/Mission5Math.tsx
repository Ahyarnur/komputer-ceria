import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MissionShell } from '../components/MissionShell'
import { useGame } from '../state'
import { sfx } from '../sfx'

type Op = '+' | '-' | '×'
type Question = { a: number; b: number; op: Op; answer: number; options: number[] }

// Simbol yang lebih tebal & jelas untuk anak kelas 3.
const OP_GLYPH: Record<Op, string> = {
  '+': '+',
  '-': '−',
  '×': '✕',
}
const OP_LABEL: Record<Op, string> = {
  '+': 'ditambah',
  '-': 'dikurangi',
  '×': 'dikali',
}

const rand = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function makeQuestion(op: Op): Question {
  let a: number
  let b: number
  let answer: number
  if (op === '+') {
    a = rand(12, 58)
    b = rand(8, 39)
    answer = a + b
  } else if (op === '-') {
    a = rand(25, 95)
    b = rand(4, a - 4)
    answer = a - b
  } else {
    a = rand(2, 9)
    b = rand(2, 9)
    answer = a * b
  }
  const distractors = new Set<number>()
  const candidates = shuffle([
    answer + 1,
    answer - 1,
    answer + 2,
    answer - 2,
    answer + 10,
    answer - 10,
    answer + (op === '×' ? a : 5),
  ])
  for (const c of candidates) {
    if (c >= 0 && c !== answer) distractors.add(c)
    if (distractors.size === 3) break
  }
  return { a, b, op, answer, options: shuffle([answer, ...distractors]) }
}

function makeQuestions(): Question[] {
  const ops = shuffle<Op>(['+', '-', '×'])
  return Array.from({ length: 10 }, (_, i) => makeQuestion(ops[i % ops.length]))
}

export function Mission5Math() {
  const { completeMission } = useGame()
  const questions = useMemo(makeQuestions, [])
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const firstTry = useRef(true)
  const locked = useRef(false)

  const q = questions[idx]

  const choose = (value: number) => {
    if (locked.current || done) return
    if (value === q.answer) {
      locked.current = true
      setPicked(value)
      const gained = firstTry.current ? 1 : 0
      const newScore = score + gained
      if (gained) setScore(newScore)
      sfx.correct()
      window.setTimeout(() => {
        locked.current = false
        firstTry.current = true
        setPicked(null)
        setWrong([])
        if (idx === questions.length - 1) {
          setDone(true)
          const stars = newScore >= 8 ? 3 : newScore >= 5 ? 2 : 1
          completeMission('math', stars)
        } else {
          setIdx((i) => i + 1)
        }
      }, 850)
    } else {
      sfx.wrong()
      firstTry.current = false
      if (!wrong.includes(value)) setWrong((prev) => [...prev, value])
    }
  }

  const stars = score >= 8 ? 3 : score >= 5 ? 2 : 1

  return (
    <MissionShell
      id="math"
      step={done ? 'SELESAI' : `SOAL ${idx + 1}/${questions.length}`}
    >
      <div className="mb-4 flex items-center justify-between gap-3 bg-accent px-4 py-3 text-accent-ink">
        <h2 className="font-body text-xl font-black md:text-2xl">
          Pilih jawaban yang benar
        </h2>
        <span className="font-pixel text-lg font-bold">BENAR: {score}</span>
      </div>

      {done ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="well flex flex-col items-center gap-4 p-8 text-center"
        >
          <p className="font-pixel text-lg text-accent-2">DUEL SELESAI</p>
          <p className="font-pixel text-4xl font-bold text-accent-2 md:text-5xl">
            {score}/10
          </p>
          <p className="text-lg font-bold">
            Benar {score} dari {questions.length} soal.
          </p>
          <p className="font-pixel text-2xl text-accent">
            {'★'.repeat(stars)}
            {'☆'.repeat(3 - stars)}
          </p>
        </motion.div>
      ) : (
        <>
          <div className="well flex flex-col items-center gap-8 px-4 py-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center justify-center gap-4 md:gap-6"
                role="img"
                aria-label={`${q.a} ${OP_LABEL[q.op]} ${q.b}`}>
                <span className="font-pixel text-5xl font-bold text-ink md:text-7xl">
                  {q.a}
                </span>
                <motion.span
                  className="grid h-16 w-16 place-items-center rounded-xl border-4 border-ink bg-accent font-pixel text-4xl font-bold text-accent-ink shadow-[4px_4px_0_var(--color-accent-2)] md:h-24 md:w-24 md:rounded-2xl md:text-6xl"
                  animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.08, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden="true"
                >
                  {OP_GLYPH[q.op]}
                </motion.span>
                <span className="font-pixel text-5xl font-bold text-ink md:text-7xl">
                  {q.b}
                </span>
              </motion.div>
            </AnimatePresence>
            <p className="font-pixel text-3xl font-bold text-muted md:text-4xl">= ?</p>

            <div className="grid w-full max-w-2xl grid-cols-2 gap-4 md:grid-cols-4">
              {q.options.map((opt) => {
                const isPicked = picked === opt
                const isWrong = wrong.includes(opt)
                return (
                  <motion.button
                    key={opt}
                    type="button"
                    disabled={isWrong || picked !== null}
                    whileTap={{ scale: 0.95 }}
                    animate={
                      isWrong
                        ? { x: [0, -8, 8, -6, 6, 0] }
                        : isPicked
                          ? { scale: 1.08, y: -4 }
                          : { x: 0 }
                    }
                    transition={{ duration: 0.3 }}
                    onClick={() => choose(opt)}
                    className={`h-24 border-2 font-pixel text-2xl font-bold shadow-[6px_6px_0_var(--color-rule)] transition-colors md:text-3xl ${
                      isPicked
                        ? 'border-ink bg-accent-2 text-accent-ink shadow-[6px_6px_0_var(--color-accent)]'
                        : isWrong
                          ? 'cursor-not-allowed border-error bg-error/10 text-error opacity-60 line-through'
                          : 'bg-paper-3 text-ink hover:border-ink hover:bg-paper-2'
                    }`}
                  >
                    {opt}
                  </motion.button>
                )
              })}
            </div>

            <div className="flex w-full max-w-2xl gap-2" aria-hidden="true">
              {questions.map((_, i) => (
                <span
                  key={i}
                  className={`h-3 flex-1 border-2 ${
                    i < idx
                      ? 'border-ink bg-accent'
                      : i === idx
                        ? 'border-ink bg-accent/40'
                        : 'border-rule bg-paper-2'
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="mt-4 text-sm text-muted">
            Jawaban yang salah akan dicoret. Coba pilih jawaban lain sampai benar.
          </p>
        </>
      )}
    </MissionShell>
  )
}
