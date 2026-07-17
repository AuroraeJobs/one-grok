import { CurrentWeatherCard } from './components/CurrentWeather'
import { DailyForecast } from './components/DailyForecast'
import { DetailCards } from './components/DetailCards'
import { HourlyForecast } from './components/HourlyForecast'
import { RainBackdrop } from './components/RainBackdrop'
import { SearchBar } from './components/SearchBar'
import { Starfield } from './components/Starfield'
import { ThemeToggle } from './components/ThemeToggle'
import { UnitToggle } from './components/UnitToggle'
import { useTheme } from './hooks/useTheme'
import { useWeather } from './hooks/useWeather'
import { getWeatherInfo } from './utils/weatherCodes'
import './App.css'

function App() {
  const { theme, setTheme } = useTheme()
  const {
    location,
    weather,
    loading,
    error,
    suggestions,
    searching,
    tempUnit,
    windUnit,
    search,
    selectLocation,
    useMyLocation,
    setTempUnit,
    setWindUnit,
    refresh,
    clearSuggestions,
  } = useWeather()

  const isDay = weather?.current.is_day === 1
  const code = weather?.current.weather_code ?? 0
  const info = getWeatherInfo(code, isDay)
  const ambient = info.ambient
  const isGlass = theme === 'glass'

  const nextHoursPrecip = weather
    ? Math.round(
        weather.hourly.precipitation_probability
          .slice(0, 6)
          .reduce((a, b) => a + b, 0) /
          Math.min(6, weather.hourly.precipitation_probability.length || 1),
      )
    : 0

  return (
    <div className={`app app--${theme}`} data-theme={theme}>
      {isGlass ? <RainBackdrop /> : <Starfield />}
      {!isGlass && (
        <div
          className="app-ambient"
          style={{
            background: `radial-gradient(ellipse 70% 50% at 50% 0%, ${ambient}, transparent 70%)`,
          }}
          aria-hidden
        />
      )}

      <div className="shell">
        <header className="header">
          <div className="brand">
            <span className="brand-mark" aria-hidden />
            <span className="brand-name">Skycast</span>
          </div>
          <div className="header-controls">
            <ThemeToggle theme={theme} onChange={setTheme} />
            <UnitToggle
              tempUnit={tempUnit}
              windUnit={windUnit}
              onTempChange={setTempUnit}
              onWindChange={setWindUnit}
              onRefresh={refresh}
            />
          </div>
        </header>

        <SearchBar
          suggestions={suggestions}
          searching={searching}
          onSearch={search}
          onSelect={selectLocation}
          onUseMyLocation={useMyLocation}
          onClearSuggestions={clearSuggestions}
        />

        {error && (
          <div className="banner error" role="alert">
            {error}
            <button type="button" onClick={useMyLocation}>
              使用定位
            </button>
          </div>
        )}

        {loading && !weather && (
          <div className="loading-state" aria-live="polite">
            <div className="spinner" />
            <p>正在读取天空…</p>
          </div>
        )}

        {!loading && !weather && !error && (
          <div className="empty-state">
            <p className="empty-kicker">天气</p>
            <h2>去往何处？</h2>
            <p>搜索城市，或开启定位查看天气。</p>
          </div>
        )}

        {weather && location && (
          <main
            className={`content content--${theme} ${loading ? 'is-refreshing' : ''}`}
          >
            <CurrentWeatherCard
              current={weather.current}
              location={location}
              tempUnit={tempUnit}
              windUnit={windUnit}
              sunrise={weather.daily.sunrise[0]}
              sunset={weather.daily.sunset[0]}
              uvMax={weather.daily.uv_index_max[0]}
              ambient={ambient}
              high={weather.daily.temperature_2m_max[0]}
              low={weather.daily.temperature_2m_min[0]}
              compactStats={isGlass}
            />
            <HourlyForecast
              hourly={weather.hourly}
              tempUnit={tempUnit}
              variant={isGlass ? 'grid' : 'scroll'}
            />
            <DailyForecast
              daily={weather.daily}
              tempUnit={tempUnit}
              variant={isGlass ? 'rainbow' : 'mono'}
            />
            {isGlass && (
              <DetailCards
                current={weather.current}
                tempUnit={tempUnit}
                windUnit={windUnit}
                sunrise={weather.daily.sunrise[0]}
                sunset={weather.daily.sunset[0]}
                uvMax={weather.daily.uv_index_max[0]}
                precipChance={nextHoursPrecip}
                high={weather.daily.temperature_2m_max[0]}
                low={weather.daily.temperature_2m_min[0]}
              />
            )}
          </main>
        )}

        <footer className="footer">
          数据来源{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>
        </footer>
      </div>
    </div>
  )
}

export default App
