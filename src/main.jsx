import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { applyAtmosphereToDocument, loadSavedAtmosphere } from './utils/themes'

const isAppPath =
  window.location.pathname === '/app' ||
  window.location.pathname.startsWith('/app/')

applyAtmosphereToDocument(isAppPath ? loadSavedAtmosphere() : 'kensho')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
