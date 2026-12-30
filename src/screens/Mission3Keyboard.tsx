import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MissionShell } from '../components/MissionShell'
import { useGame } from '../state'
import { sfx } from '../sfx'

type KeySpec = { label: string; id: string; wide?: boolean }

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

const TARGETS = [
  { id: 'k', label: 'huruf K' },
  { id: 'm', label: 'huruf M' },
  { id: ' ', label: 'tombol Spasi' },
  { id: 'Enter', label: 'tombol Enter' },
  { id: 'Backspace', label: 'tombol Backspace' },
]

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

  const target = TARGETS[idx]
  const targetName = state.players[state.activePlayer] ?? 'Teman'
  const [name, setName] = useState('')
  const nameMatches =
    name.trim().length > 0 &&
    name.trim().toLowerCase() === targetName.trim().toLowerCase()

  useEffect(() => {
    if (phase !== 'keys') return
    const onKey = (e: KeyboardEvent) => {
      if (locked.current) return
      const key = normKey(e.key)
      if (key === normKey(target.id)) {
        e.preventDefault()
        locked.current = true
        setHit(target.id)
        sfx.correct()
        window.setTimeout(() => {
          setHit(null)
          locked.current = false
          if (idx === TARGETS.length - 1) {
            setPhase('name')
          } else {
            setIdx((i) => i + 1)
          }
        }, 650)
      } else {
        if ([' ', 'Backspace', 'Enter', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)) {
          e.preventDefault()
        }
        setMiss(key)
        sfx.wrong()
        window.setTimeout(() => setMiss(null), 450)
      }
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
      step={phase === 'keys' ? `TOMBOL ${idx + 1}/${TARGETS.length}` : 'KETIK NAMAMU'}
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
                Tekan {target.label} di keyboard sungguhan!
              </motion.h2>
            </AnimatePresence>
          </div>

          <div className="well flex flex-col items-center gap-3 overflow-x-auto p-4 md:p-6">
            {KB_ROWS.map((row, ri) => (
              <div key={ri} className="flex gap-1.5">
                {row.map((k) => {
                  const isHit = hit === k.id
                  const isTarget = target.id === k.id
                  const isMiss =
                    miss !== null && normKey(miss) === normKey(k.id)
                  return (
                    <motion.div
                      key={k.id}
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
                              : ''
                      }`}
                    >
                      {k.label}
                    </motion.div>
                  )
                })}
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">
            Tombol yang menyala di layar adalah tombol yang sama dengan yang ada di
            keyboard di depanmu. Tekan di keyboard sungguhan, bukan di layar.
          </p>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="well p-6 md:p-10"
        >
          <p className="mb-2 font-pixel text-lg text-accent-2">Tantangan terakhir</p>
          <h2 className="mb-4 text-2xl md:text-3xl">
            Ketik namamu: <span className="text-accent-2">{targetName}</span>
          </h2>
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
