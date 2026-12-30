import { motion } from 'motion/react'
import { MISSION_ORDER, MISSIONS } from '../data'
import { Confetti } from '../components/Confetti'
import { Mascot } from '../components/Mascot'
import { useGame } from '../state'

export function Finish() {
  const { state, totalStars, go, resetProgress } = useGame()

  return (
    <section className="mx-auto w-full max-w-4xl px-4 pb-12 pt-8 text-center md:px-8">
      <Confetti key="finish" burstKey={2} />
      <div className="mb-2 flex justify-center">
        <Mascot size={150} />
      </div>
      <p className="mb-2 font-pixel text-sm font-bold text-accent-2">
        SEMUA MISI SELESAI
      </p>
      <h1 className="pixel-title mb-3 text-4xl md:text-6xl">Hebat, Tim {state.team}!</h1>
      <p className="mx-auto mb-8 max-w-lg text-lg text-muted">
        Kalian sudah menuntaskan semua misi. Simpan kartu ucapan sebagai kenang-kenangan.
      </p>

      <motion.p
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        className="mb-8 font-pixel text-5xl font-bold text-accent-2 md:text-7xl"
      >
        ★ {totalStars}/15
      </motion.p>

      <ul className="mx-auto mb-8 grid max-w-xl gap-2 text-left">
        {MISSION_ORDER.map((id) => (
          <li
            key={id}
            className="flex items-center justify-between gap-3 border-b border-rule pb-2"
          >
            <span className="font-bold">{MISSIONS[id].title}</span>
            <span className="font-pixel text-accent-2">
              {'★'.repeat(state.missions[id].stars)}
              {'☆'.repeat(Math.max(0, MISSIONS[id].stars - state.missions[id].stars))}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="btn" onClick={() => go('card')}>
          Cetak kartu ucapan
        </button>
        <button type="button" className="btn btn-secondary" onClick={resetProgress}>
          Main lagi dari awal
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => go('team')}>
          Ganti tim
        </button>
      </div>
    </section>
  )
}
