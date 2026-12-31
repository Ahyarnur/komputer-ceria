import { motion } from 'motion/react'
import { MISSION_ORDER, MISSIONS } from '../data'
import { useGame } from '../state'
import { MissionIcon } from '../components/Icons'
import { Mascot } from '../components/Mascot'

export function Home() {
  const { state, go, allDone, totalStars } = useGame()

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <Mascot size={92} variant="wave" className="hidden sm:block" />
          <div>
            <h1 className="pixel-title text-3xl md:text-5xl">Pilih misi!</h1>
            <p className="mt-2 text-muted">
              Selesaikan semua misi untuk memenuhi peta bintang tim kalian.
            </p>
          </div>
        </div>
        <p className="font-body text-2xl font-black text-accent-2 md:text-3xl">
          ★ {totalStars}/15
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {MISSION_ORDER.map((id, i) => {
          const m = MISSIONS[id]
          const st = state.missions[id]
          return (
            <motion.button
              key={id}
              type="button"
              layout
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => go(id)}
              className={`mission-tile ${st.done ? 'mission-tile--done' : ''}`}
            >
              <span className="font-body text-2xl font-black text-accent">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-ink-2">
                <MissionIcon id={id} size={60} />
              </span>
              <span className="font-body text-xl font-black leading-tight">
                {m.title}
              </span>
              <span className="text-sm text-muted">{m.blurb}</span>
              <span
                className={`mt-auto pt-2 text-sm font-bold ${
                  st.done ? 'text-accent-2' : 'text-muted'
                }`}
              >
                {st.done
                  ? `Selesai ${'★'.repeat(st.stars)}${'☆'.repeat(m.stars - st.stars)}`
                  : 'Belum dikerjakan'}
              </span>
            </motion.button>
          )
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {allDone && (
          <button type="button" className="btn text-xl" onClick={() => go('finish')}>
            Semua misi selesai, lihat hasil!
          </button>
        )}
        <p className="text-sm text-muted">
          Tanpa login. Progres tersimpan di laptop ini. Tekan Mode guru di atas untuk
          melompati misi atau mengulang.
        </p>
      </div>
    </section>
  )
}
