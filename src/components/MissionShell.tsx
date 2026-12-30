import type { ReactNode } from 'react'
import { MISSIONS } from '../data'
import { useGame } from '../state'
import type { MissionId } from '../types'

export function MissionShell({
  id,
  step,
  children,
}: {
  id: MissionId
  step?: string
  children: ReactNode
}) {
  const { go } = useGame()
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-10 pt-4 md:px-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => go('home')}
        >
          ← Peta
        </button>
        <h1 className="pixel-title text-2xl md:text-3xl">{MISSIONS[id].title}</h1>
        {step && (
          <span className="chip ml-auto font-pixel text-accent-2">{step}</span>
        )}
      </div>
      {children}
    </section>
  )
}
