import { useState } from 'react'
import { motion } from 'motion/react'
import { TEAMS, PLAYER_SLOTS } from '../data'
import { useGame } from '../state'
import { sfx } from '../sfx'
import { Mascot } from '../components/Mascot'

// Ikon tong sampah yang jelas untuk menghapus.
function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  )
}

export function TeamPicker() {
  const { state, startTeam } = useGame()
  const [team, setTeam] = useState<string | null>(state.team)
  const [players, setPlayers] = useState<string[]>(() => {
    const base = state.team ? state.players : []
    return Array.from({ length: PLAYER_SLOTS }, (_, i) => base[i] ?? '')
  })

  // Tim tambahan yang dibuat pendamping di layar ini
  const [extraTeams, setExtraTeams] = useState<string[]>([])
  const [newTeam, setNewTeam] = useState('')

  // Tim yang dihapus (disebabkan kesalahan) pada sesi ini
  const [removedTeams, setRemovedTeams] = useState<string[]>([])

  // Anak baru yang akan ditambahkan lewat input + tombol +
  const [newPlayer, setNewPlayer] = useState('')

  const allTeams = [...TEAMS, ...extraTeams].filter((t) => !removedTeams.includes(t))

  const setName = (i: number, value: string) => {
    setPlayers((prev) => prev.map((p, idx) => (idx === i ? value : p)))
  }

  const addTeam = () => {
    const name = newTeam.trim()
    if (!name || allTeams.includes(name)) return
    setExtraTeams((prev) => [...prev, name])
    setNewTeam('')
    sfx.click()
  }

  const deleteTeam = (name: string) => {
    if (extraTeams.includes(name)) {
      // Tim buatan sendiri: hapus dari daftar tambahan
      setExtraTeams((prev) => prev.filter((t) => t !== name))
    } else {
      // Tim bawaan: sembunyikan pada sesi ini
      setRemovedTeams((prev) => [...prev, name])
    }
    if (team === name) setTeam(null)
    sfx.wrong()
  }

  const addPlayer = () => {
    const name = newPlayer.trim()
    if (!name) return
    setPlayers((prev) => [...prev, name])
    setNewPlayer('')
    sfx.click()
  }

  const deletePlayer = (i: number) => {
    setPlayers((prev) => prev.filter((_, idx) => idx !== i))
    sfx.wrong()
  }

  const teamInputHasValue = newTeam.trim().length > 0
  const playerInputHasValue = newPlayer.trim().length > 0

  return (
    <section className="mx-auto w-full max-w-4xl px-4 pb-12 pt-10 md:px-8">
      <div className="mb-6 flex flex-col items-center gap-3 md:flex-row md:justify-center md:gap-5">
        <Mascot size={110} />
        <div className="text-center">
          <p className="mb-1 font-pixel text-xs text-accent-2 md:text-sm">Media belajar komputer</p>
          <h1 className="pixel-title text-3xl md:text-5xl">Komputer Ceria</h1>
        </div>
        <div className="hidden w-[110px] md:block" aria-hidden="true" />
      </div>

      <p className="mx-auto mb-8 max-w-xl text-center text-lg text-muted">
        Pilih nama tim, tulis nama anak di laptop ini, lalu mulai petualangan.
      </p>

      <h2 className="mb-3 font-body text-xl font-black">1. Pilih nama tim</h2>
      <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {allTeams.map((name) => {
          const on = team === name
          return (
            <div key={name} className="relative">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setTeam(name)}
                aria-pressed={on}
                className={`well h-full w-full cursor-pointer px-3 py-4 text-center font-black transition-colors ${
                  on
                    ? 'border-ink bg-accent text-accent-ink'
                    : 'hover:border-ink'
                }`}
              >
                {name}
              </motion.button>
              <button
                type="button"
                aria-label={`Hapus tim ${name}`}
                title={`Hapus tim ${name}`}
                onClick={() => deleteTeam(name)}
                className="absolute -right-2 -top-2 z-10 grid h-7 w-7 place-items-center rounded-full border-2 border-error bg-paper text-error transition-colors hover:bg-error hover:text-paper"
              >
                <TrashIcon />
              </button>
            </div>
          )
        })}
      </div>
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <input
          value={newTeam}
          onChange={(e) => setNewTeam(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTeam()}
          maxLength={24}
          placeholder="Nama tim baru (opsional)"
          aria-label="Nama tim baru"
          className="well h-12 w-full px-3 font-bold text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none sm:max-w-[180px]"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Tambah tim"
            onClick={addTeam}
            disabled={!teamInputHasValue}
            className="btn btn-secondary h-12 w-12 shrink-0 text-2xl"
          >
            +
          </button>
          <span className="text-sm font-bold text-muted">
            Tulis nama baru, lalu tekan tombol +
          </span>
        </div>
      </div>

      <h2 className="mb-1 font-body text-xl font-black">
        2. Nama anak di laptop ini
      </h2>
      <p className="mb-3 text-sm text-muted">
        Tulis nama tiap anak. Setiap anak akan bergiliran memegang mouse dan keyboard.
      </p>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {players.map((value, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-sm font-bold text-muted">
              Anak {i + 1}
            </span>
            <input
              value={value}
              onChange={(e) => setName(i, e.target.value)}
              maxLength={16}
              placeholder="nama panggilan"
              aria-label={`Nama anak ${i + 1}`}
              className="well h-11 w-full min-w-0 px-3 font-bold text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
            />
            <button
              type="button"
              aria-label={`Hapus Anak ${i + 1}`}
              title="Hapus anak ini"
              onClick={() => deletePlayer(i)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-error text-error transition-colors hover:bg-error hover:text-paper"
            >
              <TrashIcon />
            </button>
          </div>
        ))}
      </div>
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <input
          value={newPlayer}
          onChange={(e) => setNewPlayer(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
          maxLength={16}
          placeholder="Nama anak baru (opsional)"
          aria-label="Nama anak baru"
          className="well h-12 w-full px-3 font-bold text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none sm:max-w-[180px]"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Tambah anak"
            onClick={addPlayer}
            disabled={!playerInputHasValue}
            className="btn btn-secondary h-12 w-12 shrink-0 text-2xl"
          >
            +
          </button>
          <span className="text-sm font-bold text-muted">
            Tulis nama baru, lalu tekan tombol +
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          className="btn text-xl"
          disabled={!team}
          onClick={() => startTeam(team ?? '', players)}
        >
          Mulai!
        </button>
        {!team && (
          <p className="text-sm text-muted">Pilih nama tim dulu ya.</p>
        )}
      </div>
    </section>
  )
}
