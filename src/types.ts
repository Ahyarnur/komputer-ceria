export type MissionId = 'laptop' | 'mouse' | 'keyboard' | 'card' | 'math'

export type Screen = 'team' | 'home' | MissionId | 'finish'

export type CardColor = 'orange' | 'green' | 'blue' | 'purple'

export type MissionState = {
  done: boolean
  stars: number
}

export type CardData = {
  text: string
  color: CardColor
  bold: boolean
  from: string
}

export type GameState = {
  team: string | null
  players: string[]
  activePlayer: number
  turns: number[]
  missions: Record<MissionId, MissionState>
  card: CardData
  sound: boolean
}

export type Celebrate = {
  mission: MissionId
  stars: number
  nextPlayer: string | null
  allDone: boolean
}
