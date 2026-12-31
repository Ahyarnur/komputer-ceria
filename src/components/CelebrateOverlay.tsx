import { motion } from 'motion/react'
import { MISSIONS } from '../data'
import { useGame } from '../state'
import { Confetti } from './Confetti'
import { Mascot } from './Mascot'

export function CelebrateOverlay() {
  const { celebrate, clearCelebrate, go } = useGame()
  if (!celebrate) return null
  const m = MISSIONS[celebrate.mission]

  return (
    <>
      <Confetti key={`${celebrate.mission}-${celebrate.stars}`} burstKey={celebrate.mission.length + celebrate.stars} />
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-shade/85 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Misi selesai"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="well w-full max-w-lg border-ink p-6 text-center"
        >
          <div className="mb-2 flex justify-center">
            <Mascot size={110} variant="cheer" />
          </div>
          <p className="font-pixel text-sm font-bold text-accent-2">MISI SELESAI</p>
          <h2 className="pixel-title mt-2 text-3xl md:text-4xl">{m.title}</h2>
          <p className="mt-3 font-pixel text-3xl font-bold text-accent">
            {'★'.repeat(celebrate.stars)}
            {'☆'.repeat(Math.max(0, 3 - celebrate.stars))}
          </p>
          {celebrate.nextPlayer && (
            <p className="mt-4 text-lg">
              Giliran berikutnya:{' '}
              <strong className="text-accent-2">{celebrate.nextPlayer}</strong>
            </p>
          )}
          {celebrate.allDone && (
            <p className="mt-2 font-bold text-accent-2">Semua misi sudah selesai!</p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="btn"
              onClick={() => go(celebrate.allDone ? 'finish' : 'home')}
            >
              {celebrate.allDone ? 'Lihat hasil' : 'Kembali ke peta'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearCelebrate}
            >
              Tetap di misi ini
            </button>
          </div>
        </motion.div>
      </div>
    </>
  )
}
