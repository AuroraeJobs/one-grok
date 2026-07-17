import { useCallback, useEffect, useState } from 'react'
import { fetchWeather, reverseGeocode, searchLocations } from '../api/weather'
import type { Location, TempUnit, WeatherResponse, WindUnit } from '../types'

const STORAGE_KEY = 'weather-app-prefs'

interface Prefs {
  location: Location | null
  tempUnit: TempUnit
  windUnit: WindUnit
}

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Prefs
  } catch {
    // ignore
  }
  return { location: null, tempUnit: 'celsius', windUnit: 'kmh' }
}

function savePrefs(prefs: Prefs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
}

export function useWeather() {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs)
  const [weather, setWeather] = useState<WeatherResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<Location[]>([])
  const [searching, setSearching] = useState(false)

  const loadWeather = useCallback(
    async (location: Location, tempUnit: TempUnit, windUnit: WindUnit) => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchWeather(
          location.latitude,
          location.longitude,
          tempUnit,
          windUnit,
        )
        setWeather(data)
        const next = { location, tempUnit, windUnit }
        setPrefs(next)
        savePrefs(next)
      } catch (e) {
        setError(e instanceof Error ? e.message : '出现未知错误')
        setWeather(null)
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  const selectLocation = useCallback(
    (location: Location) => {
      setSuggestions([])
      void loadWeather(location, prefs.tempUnit, prefs.windUnit)
    },
    [loadWeather, prefs.tempUnit, prefs.windUnit],
  )

  const search = useCallback(async (query: string) => {
    if (query.trim().length < 1) {
      setSuggestions([])
      return
    }
    setSearching(true)
    try {
      const results = await searchLocations(query)
      setSuggestions(results)
    } catch {
      setSuggestions([])
    } finally {
      setSearching(false)
    }
  }, [])

  const useMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('当前浏览器不支持定位')
      return
    }
    setLoading(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const location = await reverseGeocode(
            pos.coords.latitude,
            pos.coords.longitude,
          )
          await loadWeather(location, prefs.tempUnit, prefs.windUnit)
        } catch (e) {
          setError(e instanceof Error ? e.message : '获取当前位置天气失败')
          setLoading(false)
        }
      },
      () => {
        setError('无法获取位置权限，请手动搜索城市')
        setLoading(false)
      },
      { enableHighAccuracy: false, timeout: 10000 },
    )
  }, [loadWeather, prefs.tempUnit, prefs.windUnit])

  const setTempUnit = useCallback(
    (tempUnit: TempUnit) => {
      if (!prefs.location) {
        setPrefs((p) => {
          const next = { ...p, tempUnit }
          savePrefs(next)
          return next
        })
        return
      }
      void loadWeather(prefs.location, tempUnit, prefs.windUnit)
    },
    [loadWeather, prefs.location, prefs.windUnit],
  )

  const setWindUnit = useCallback(
    (windUnit: WindUnit) => {
      if (!prefs.location) {
        setPrefs((p) => {
          const next = { ...p, windUnit }
          savePrefs(next)
          return next
        })
        return
      }
      void loadWeather(prefs.location, prefs.tempUnit, windUnit)
    },
    [loadWeather, prefs.location, prefs.tempUnit],
  )

  const refresh = useCallback(() => {
    if (prefs.location) {
      void loadWeather(prefs.location, prefs.tempUnit, prefs.windUnit)
    }
  }, [loadWeather, prefs])

  // Initial load
  useEffect(() => {
    if (prefs.location) {
      void loadWeather(prefs.location, prefs.tempUnit, prefs.windUnit)
    } else {
      useMyLocation()
    }
    // only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    location: prefs.location,
    weather,
    loading,
    error,
    suggestions,
    searching,
    tempUnit: prefs.tempUnit,
    windUnit: prefs.windUnit,
    search,
    selectLocation,
    useMyLocation,
    setTempUnit,
    setWindUnit,
    refresh,
    clearSuggestions: () => setSuggestions([]),
  }
}
