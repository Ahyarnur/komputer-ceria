import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MissionShell } from '../components/MissionShell'
import { useGame } from '../state'
import { sfx } from '../sfx'
import { Mascot } from '../components/Mascot'

type KeySpec = { label: string; id: string; wide?: boolean }
type Target = { id: string; label: string }

const KB_ROWS: KeySpec[][] = [
  [...'QWERTYUIOP'].map((l) => ({ label: l, id: l.toLowerCase() })),
  [...'ASDFGHJKL'].map((l) => ({ label: l, id: l.toLowerCase() })),
  [...'ZXCVBNM'].map((l) => ({ label: l, id: l.toLowerCase() })),
  [
    { label: 'Backspace', id: 'Backspace', wide: true },
    { label: 'Spasi', id: ' ', wide: true },
    { label: 'Enter', id: 'Enter', wide: true },
  ],
]

// Kolam target: semua huruf + tombol khusus, supaya tiap main selalu berbeda.
const LETTER_TARGETS: Target[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  .split('')
  .map((l) => ({ id: l.toLowerCase(), label: `huruf ${l}` }))

const SPECIAL_TARGETS: Target[] = [
  { id: ' ', label: 'tombol Spasi' },
  { id: 'Enter', label: 'tombol Enter' },
  { id: 'Backspace', label: 'tombol Backspace' },
]

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Ambil 5 target acak: 1-3 tombol khusus, sisanya huruf.
function pickTargets(): Target[] {
  const nSpecial = 1 + Math.floor(Math.random() * SPECIAL_TARGETS.length)
  const specials = shuffle(SPECIAL_TARGETS).slice(0, nSpecial)
  const letters = shuffle(LETTER_TARGETS).slice(0, 5 - nSpecial)
  return shuffle([...specials, ...letters])
}

function normKey(key: string): string {
  if (key === ' ') return ' '
  return key.length === 1 ? key.toLowerCase() : key
}

export function Mission3Keyboard() {
  const { state, completeMission } = useGame()
  const [phase, setPhase] = useState<'keys' | 'name'>('keys')
  const [idx, setIdx] = useState(0)
  const [hit, setHit] = useState<string | null>(null)
  const [miss, setMiss] = useState<string | null>(null)
  const locked = useRef(false)

  // Target diacak sekali saat misi dibuka, supaya bervariasi.
  const targets = useMemo(() => pickTargets(), [])

  const target = targets[idx]
  const targetName = state.players[state.activePlayer] ?? 'Teman'
  const [name, setName] = useState('')
  const nameMatches =
    name.trim().length > 0 &&
    name.trim().toLowerCase() === targetName.trim().toLowerCase()

  const advance = () => {
    if (idx === targets.length - 1) {
      setPhase('name')
    } else {
      setIdx((i) => i + 1)
    }
  }

  // Dipakai oleh keyboard fisik maupun ketukan pada tombol di layar.
  const pressKey = (id: string) => {
    if (locked.current || phase !== 'keys') return
    if (id === normKey(target.id)) {
      locked.current = true
      setHit(target.id)
      sfx.correct()
      window.setTimeout(() => {
        setHit(null)
        locked.current = false
        advance()
      }, 650)
    } else {
      setMiss(id)
      sfx.wrong()
      window.setTimeout(() => setMiss(null), 450)
    }
  }

  useEffect(() => {
    if (phase !== 'keys') return
    const onKey = (e: KeyboardEvent) => {
      if ([' ', 'Backspace', 'Enter', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)) {
        e.preventDefault()
      }
      pressKey(normKey(e.key))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, idx, target.id])

  const finishName = () => {
    if (!nameMatches) return
    sfx.correct()
    completeMission('keyboard', 3)
  }

  return (
    <MissionShell
      id="keyboard"
      step={phase === 'keys' ? `TOMBOL ${idx + 1}/${targets.length}` : 'KETIK NAMAMU'}
    >
      {phase === 'keys' ? (
        <>
          <div className="mb-5 bg-accent px-4 py-3 text-accent-ink">
            <AnimatePresence mode="wait">
              <motion.h2
                key={target.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="font-body text-xl font-black md:text-2xl"
              >
                Temukan {target.label}!
              </motion.h2>
            </AnimatePresence>
          </div>

          <div className="well flex flex-col items-center gap-3 overflow-x-auto p-4 md:p-6">
            {KB_ROWS.map((row, ri) => (
              <div key={ri} className="flex gap-1 sm:gap-1.5">
                {row.map((k) => {
                  const isHit = hit === k.id
                  const isTarget = target.id === k.id
                  const isMiss =
                    miss !== null && normKey(miss) === normKey(k.id)
                  return (
                    <motion.button
                      key={k.id}
                      type="button"
                      aria-label={k.label}
                      onClick={() => pressKey(k.id)}
                      whileTap={{ scale: 0.9 }}
                      animate={
                        isHit
                          ? { y: -8, scale: 1.06 }
                          : isMiss
                            ? { x: [0, -5, 5, 0] }
                            : { y: 0, scale: 1 }
                      }
                      transition={{ duration: 0.22 }}
                      className={`key ${k.wide ? 'key--wide' : ''} ${
                        isHit
                          ? 'border-ink bg-accent text-accent-ink shadow-[4px_4px_0_var(--color-accent-2)]'
                          : isMiss
                            ? 'border-error bg-error/25 text-error'
                            : isTarget
                              ? 'border-accent-2 text-accent-2'
                              : 'cursor-pointer hover:border-ink'
                      }`}
                    >
                      {k.label}
                    </motion.button>
                  )
                })}
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">
            Tombol yang menyala di layar adalah yang harus kamu temukan.
            Tekan tombolnya di keyboard, atau ketuk tombol di layar ini.
          </p>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="well p-6 md:p-10"
        >
          <div className="mb-4 flex items-center gap-4">
            <Mascot size={80} variant="cheer" />
            <div>
              <p className="font-pixel text-lg text-accent-2">Tantangan terakhir</p>
              <h2 className="text-2xl md:text-3xl">
                Ketik namamu: <span className="text-accent-2">{targetName}</span>
              </h2>
            </div>
          </div>
          <label className="mb-2 block text-sm font-bold text-muted" htmlFor="nama">
            Tulis di kotak ini, lalu tekan Enter
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="nama"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') finishName()
              }}
              maxLength={20}
              autoComplete="off"
              spellCheck={false}
              placeholder="ketik namamu"
              className="well h-16 w-full max-w-md px-4 font-pixel text-2xl font-bold text-ink placeholder:text-muted/50 focus:border-ink focus:outline-none"
            />
            <button
              type="button"
              className="btn"
              disabled={!nameMatches}
              onClick={finishName}
            >
              Selesai!
            </button>
          </div>
          <p className="mt-3 min-h-6 text-sm font-bold">
            {name.trim().length === 0 && (
              <span className="text-muted">
                Cocokkan dengan nama di atas. Huruf besar atau kecil sama saja.
              </span>
            )}
            {name.trim().length > 0 && !nameMatches && (
              <span className="text-error">Belum sama, cek lagi hurufnya.</span>
            )}
            {nameMatches && (
              <span className="text-accent-2">Tepat! Tekan Enter untuk selesai.</span>
            )}
          </p>
        </motion.div>
      )}
    </MissionShell>
  )
}
