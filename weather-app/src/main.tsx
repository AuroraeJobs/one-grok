import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Avoid theme flash: apply saved theme before first paint
try {
  const t = localStorage.getItem('weather-app-theme')
  if (t === 'cosmic' || t === 'glass') {
    document.documentElement.setAttribute('data-theme', t)
  }
} catch {
  // ignore
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
