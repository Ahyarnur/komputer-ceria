import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { MISSION_ORDER, freshMissions } from './data'
import { setSoundEnabled, sfx } from './sfx'
import type { CardData, Celebrate, GameState, MissionId, Screen } from './types'

const STORAGE_KEY = 'komputer-ceria-v1'

function freshState(): GameState {
  return {
    team: null,
    players: ['Anak 1', 'Anak 2', 'Anak 3', 'Anak 4', 'Anak 5'],
    activePlayer: 0,
    turns: [0, 0, 0, 0, 0],
    missions: freshMissions(),
    card: { text: '', color: 'orange', bold: false, from: '' },
    sound: true,
  }
}

function loadState(): GameState {
  if (typeof localStorage === 'undefined') return freshState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return freshState()
    const parsed = JSON.parse(raw) as Partial<GameState>
    const base = freshState()
    const players = parsed.players?.length ? parsed.players : base.players
    const turns = players.map((_, i) => parsed.turns?.[i] ?? 0)
    return {
      ...base,
      ...parsed,
      players,
      turns,
      activePlayer: Math.min(parsed.activePlayer ?? 0, players.length - 1),
      missions: { ...base.missions, ...(parsed.missions ?? {}) },
      card: { ...base.card, ...(parsed.card ?? {}) },
    }
  } catch {
    return freshState()
  }
}

type Ctx = {
  state: GameState
  screen: Screen
  go: (screen: Screen) => void
  totalStars: number
  allDone: boolean
  celebrate: Celebrate | null
  clearCelebrate: () => void
  startTeam: (team: string, players: string[]) => void
  setActive: (index: number) => void
  toggleSound: () => void
  completeMission: (id: MissionId, stars: number) => void
  resetMission: (id: MissionId) => void
  resetProgress: () => void
  updateCard: (patch: Partial<CardData>) => void
}

const GameContext = createContext<Ctx | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(loadState)
  const [screen, setScreen] = useState<Screen>(() => (loadState().team ? 'home' : 'team'))
  const [celebrate, setCelebrate] = useState<Celebrate | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* private mode or full storage: the game still works without saving */
    }
  }, [state])

  useEffect(() => {
    setSoundEnabled(state.sound)
  }, [state.sound])

  const go = useCallback((next: Screen) => {
    setCelebrate(null)
    setScreen(next)
    window.scrollTo({ top: 0 })
  }, [])

  const totalStars = useMemo(
    () => MISSION_ORDER.reduce((sum, id) => sum + state.missions[id].stars, 0),
    [state.missions],
  )

  const allDone = useMemo(
    () => MISSION_ORDER.every((id) => state.missions[id].done),
    [state.missions],
  )

  const startTeam = useCallback(
    (team: string, players: string[]) => {
      const clean = players.map((name) => name.trim()).filter(Boolean)
      const roster = clean.length ? clean : ['Anak 1']
      setState((prev) => ({
        ...prev,
        team,
        players: roster,
        turns: roster.map(() => 0),
        activePlayer: 0,
        missions: freshMissions(),
        card: { ...prev.card, from: '' },
      }))
      setCelebrate(null)
      setScreen('home')
      sfx.click()
    },
    [],
  )

  const setActive = useCallback((index: number) => {
    setState((prev) => ({
      ...prev,
      activePlayer: Math.max(0, Math.min(index, prev.players.length - 1)),
    }))
    sfx.click()
  }, [])

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, sound: !prev.sound }))
  }, [])

  const completeMission = useCallback(
    (id: MissionId, stars: number) => {
      const nextIndex = (state.activePlayer + 1) % state.players.length
      const nextMissions = {
        ...state.missions,
        [id]: {
          done: true,
          stars: Math.max(state.missions[id].stars, stars),
        },
      }
      const allDoneNow = MISSION_ORDER.every((m) => nextMissions[m].done)
      setState((prev) => {
        const turns = prev.turns.map((n, i) =>
          i === prev.activePlayer ? n + 1 : n,
        )
        return {
          ...prev,
          missions: nextMissions,
          turns,
          activePlayer: nextIndex,
        }
      })
      setCelebrate({
        mission: id,
        stars: nextMissions[id].stars,
        nextPlayer: state.players[nextIndex] ?? null,
        allDone: allDoneNow,
      })
      sfx.win()
    },
    [state],
  )

  const resetMission = useCallback((id: MissionId) => {
    setState((prev) => ({
      ...prev,
      missions: {
        ...prev.missions,
        [id]: { done: false, stars: 0 },
      },
    }))
    setCelebrate(null)
  }, [])

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      missions: freshMissions(),
      turns: prev.players.map(() => 0),
      activePlayer: 0,
      card: { text: '', color: 'orange', bold: false, from: '' },
    }))
    setCelebrate(null)
    setScreen('home')
    sfx.click()
  }, [])

  const updateCard = useCallback((patch: Partial<CardData>) => {
    setState((prev) => ({ ...prev, card: { ...prev.card, ...patch } }))
  }, [])

  const clearCelebrate = useCallback(() => setCelebrate(null), [])

  const value: Ctx = {
    state,
    screen,
    go,
    totalStars,
    allDone,
    celebrate,
    clearCelebrate,
    startTeam,
    setActive,
    toggleSound,
    completeMission,
    resetMission,
    resetProgress,
    updateCard,
  }

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame(): Ctx {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used inside GameProvider')
  return ctx
}
