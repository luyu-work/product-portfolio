import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import { snapDistances } from './lib/snapDistances'
import { I18nProvider } from './i18n/I18nProvider'
import { App } from './App'

history.scrollRestoration = 'manual'
window.scrollTo(0, 0)
snapDistances()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
)
