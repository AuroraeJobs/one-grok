import { useCallback, useEffect, useState } from 'react'
import type { ThemeId } from '../types'

const STORAGE_KEY = 'weather-app-theme'

function loadTheme(): ThemeId {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === 'cosmic' || raw === 'glass') return raw
  } catch {
    // ignore
  }
  return 'cosmic'
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(loadTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((t) => (t === 'cosmic' ? 'glass' : 'cosmic'))
  }, [])

  return { theme, setTheme, toggleTheme }
}
