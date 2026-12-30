import { motion } from 'motion/react'
import { MISSION_ORDER, MISSIONS } from '../data'
import { useGame } from '../state'
import { sfx } from '../sfx'
import type { MissionId } from '../types'

const MISSION_IDS = new Set<string>(MISSION_ORDER)

export function TeacherPanel({ onClose }: { onClose: () => void }) {
  const { state, screen, go, completeMission, resetMission, resetProgress, setActive } =
    useGame()
  const currentMission = MISSION_IDS.has(screen) ? (screen as MissionId) : null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-shade/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Mode guru"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="well max-h-[88vh] w-full max-w-xl overflow-auto p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-2xl">Mode guru</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm ml-auto"
            onClick={onClose}
          >
            Tutup
          </button>
        </div>

        <p className="mb-4 text-sm text-muted">
          Pendamping bisa melompati misi, mengulang, dan memindahkan giliran.
        </p>

        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-sm"
            disabled={!currentMission}
            onClick={() => {
              if (!currentMission) return
              resetMission(currentMission)
              completeMission(currentMission, 0)
              onClose()
              go('home')
            }}
          >
            Lewati misi ini
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!currentMission}
            onClick={() => {
              if (!currentMission) return
              sfx.click()
              resetMission(currentMission)
              go('home')
            }}
          >
            Ulangi misi ini
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              resetProgress()
              onClose()
            }}
          >
            Reset semua progres
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              go('team')
              onClose()
            }}
          >
            Ganti tim dan nama pemain
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen()
              else void document.documentElement.requestFullscreen()
            }}
          >
            Layar penuh
          </button>
        </div>

        <h3 className="mb-2 font-body text-base font-black">
          Giliran sekarang (klik nama untuk pindah)
        </h3>
        <div className="mb-5 flex flex-wrap gap-2">
          {state.players.map((name, i) => (
            <button
              key={`${name}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              className={`chip cursor-pointer ${
                i === state.activePlayer
                  ? 'border-ink bg-accent text-accent-ink'
                  : 'hover:border-ink'
              }`}
            >
              {name}: {state.turns[i]} giliran
            </button>
          ))}
        </div>

        <h3 className="mb-2 font-body text-base font-black">Status misi</h3>
        <ul className="grid gap-1 text-sm">
          {MISSION_ORDER.map((id) => (
            <li key={id} className="flex items-center justify-between gap-2 border-b border-rule pb-1">
              <span>{MISSIONS[id].title}</span>
              <span className={state.missions[id].done ? 'text-accent-2' : 'text-muted'}>
                {state.missions[id].done
                  ? `selesai, ${state.missions[id].stars} bintang`
                  : 'belum'}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  )
}
