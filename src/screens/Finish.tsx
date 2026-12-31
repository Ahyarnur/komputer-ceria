import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { MISSION_ORDER, MISSIONS } from '../data'
import { Confetti } from '../components/Confetti'
import { Mascot } from '../components/Mascot'
import { useGame } from '../state'

export function Finish() {
  const { state, totalStars, go, resetProgress } = useGame()
  const starRef = useRef<HTMLParagraphElement>(null)

  // GSAP: bintang beranimasi "menghitung" dari 0 ke total, lalu memantik.
  useEffect(() => {
    const el = starRef.current
    if (!el) return
    const counter = { value: 0 }
    const tween = gsap.to(counter, {
      value: totalStars,
      duration: 1.2,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = `★ ${Math.round(counter.value)}/15`
      },
      onComplete: () => {
        gsap.fromTo(
          el,
          { scale: 1 },
          { scale: 1.12, duration: 0.18, yoyo: true, repeat: 3, ease: 'sine.inOut' },
        )
      },
    })
    return () => {
      tween.kill()
    }
  }, [totalStars])

  return (
    <section className="mx-auto w-full max-w-4xl px-4 pb-12 pt-8 text-center md:px-8">
      <Confetti key="finish" burstKey={2} />
      <div className="mb-2 flex justify-center">
        <Mascot size={150} variant="cheer" />
      </div>
      <p className="mb-2 font-pixel text-sm font-bold text-accent-2">
        SEMUA MISI SELESAI
      </p>
      <h1 className="pixel-title mb-3 text-4xl md:text-6xl">Hebat, Tim {state.team}!</h1>
      <p className="mx-auto mb-8 max-w-lg text-lg text-muted">
        Kalian sudah menuntaskan semua misi. Simpan kartu ucapan sebagai kenang-kenangan.
      </p>

      <p
        ref={starRef}
        className="mb-8 font-body text-5xl font-black text-accent-2 md:text-7xl"
      >
        ★ {totalStars}/15
      </p>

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
