import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { TrazoMagicoApp } from './components/TrazoMagicoApp.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TrazoMagicoApp />
  </StrictMode>,
)
