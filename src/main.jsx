import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { applyAtmosphereToDocument, loadSavedAtmosphere } from './utils/themes'

applyAtmosphereToDocument(loadSavedAtmosphere())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
