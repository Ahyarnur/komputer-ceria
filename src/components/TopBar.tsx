import { useGame } from '../state'

export function TopBar({ onOpenTeacher }: { onOpenTeacher: () => void }) {
  const { state, go, totalStars, toggleSound } = useGame()
  const active = state.players[state.activePlayer] ?? 'Anak 1'

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b-2 border-rule bg-paper-2 px-4 py-2 md:gap-3 md:px-6">
      <button
        type="button"
        onClick={() => go('home')}
        className="pixel-title cursor-pointer text-base md:text-xl"
      >
        Komputer Ceria
      </button>
      <div className="flex-1" />
      <span className="chip" title="Anak yang sedang memegang mouse atau keyboard">
        Giliran: <strong className="text-accent-2">{active}</strong>
      </span>
      <span className="font-body text-sm font-black text-accent-2 md:text-base">
        ★ {totalStars}/15
      </span>
      <span className="bg-accent px-2 py-0.5 font-pixel text-xs font-bold text-accent-ink md:text-sm">
        Tim {state.team ?? '-'}
      </span>
      <button
        type="button"
        onClick={toggleSound}
        className="chip cursor-pointer hover:border-ink"
        aria-pressed={state.sound}
      >
        Suara {state.sound ? 'nyala' : 'mati'}
      </button>
      <button
        type="button"
        className="chip cursor-pointer hover:border-ink"
        onClick={onOpenTeacher}
      >
        Mode guru
      </button>
    </header>
  )
}
