import '@fontsource/bungee/400.css'
import '@fontsource/chivo/400.css'
import '@fontsource/chivo/700.css'
import '@fontsource/chivo/900.css'
import '@fontsource/silkscreen/400.css'
import '@fontsource/silkscreen/700.css'
import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
