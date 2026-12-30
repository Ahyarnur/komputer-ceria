import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { GameProvider, useGame } from './state'
import type { Screen } from './types'
import { TopBar } from './components/TopBar'
import { TeacherPanel } from './components/TeacherPanel'
import { CelebrateOverlay } from './components/CelebrateOverlay'
import { GreetingCard } from './components/GreetingCard'
import { TeamPicker } from './screens/TeamPicker'
import { Home } from './screens/Home'
import { Mission1Laptop } from './screens/Mission1Laptop'
import { Mission2Mouse } from './screens/Mission2Mouse'
import { Mission3Keyboard } from './screens/Mission3Keyboard'
import { Mission4Card } from './screens/Mission4Card'
import { Mission5Math } from './screens/Mission5Math'
import { Finish } from './screens/Finish'

function renderScreen(screen: Screen): ReactNode {
  switch (screen) {
    case 'team':
      return <TeamPicker />
    case 'home':
      return <Home />
    case 'laptop':
      return <Mission1Laptop />
    case 'mouse':
      return <Mission2Mouse />
    case 'keyboard':
      return <Mission3Keyboard />
    case 'card':
      return <Mission4Card />
    case 'math':
      return <Mission5Math />
    case 'finish':
      return <Finish />
  }
}

function AppInner() {
  const { screen, state } = useGame()
  const [teacher, setTeacher] = useState(false)

  return (
    <>
      <div className="app-root crt min-h-screen bg-paper">
        {screen !== 'team' && <TopBar onOpenTeacher={() => setTeacher(true)} />}
        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderScreen(screen)}
            </motion.div>
          </AnimatePresence>
        </main>
        {teacher && <TeacherPanel onClose={() => setTeacher(false)} />}
        <CelebrateOverlay />
      </div>

      <div className="print-sheet" aria-hidden="true">
        <p className="cut-line">Kartu ucapan Tim {state.team}. Potong mengikuti garis kartu.</p>
        <GreetingCard
          card={{
            ...state.card,
            from: state.card.from.trim() || state.players[state.activePlayer] || 'aku',
          }}
          team={state.team}
        />
      </div>
    </>
  )
}

export default function App() {
  return (
    <GameProvider>
      <AppInner />
    </GameProvider>
  )
}
