import type { DailyWeather, TempUnit } from '../types'
import { formatDay, getWeatherInfo } from '../utils/weatherCodes'

interface DailyForecastProps {
  daily: DailyWeather
  tempUnit: TempUnit
  /** glass: rainbow temperature bars like the promo UI */
  variant?: 'mono' | 'rainbow'
}

export function DailyForecast({
  daily,
  tempUnit,
  variant = 'mono',
}: DailyForecastProps) {
  const unit = tempUnit === 'celsius' ? 'C' : 'F'
  const temps = [...daily.temperature_2m_min, ...daily.temperature_2m_max]
  const minAll = Math.min(...temps)
  const maxAll = Math.max(...temps)
  const range = maxAll - minAll || 1

  return (
    <section className={`panel daily-panel daily-panel--${variant}`} aria-label="七日预报">
      <h2 className="panel-title">七日预报</h2>
      <ul className="daily-list">
        {daily.time.map((day, i) => {
          const info = getWeatherInfo(daily.weather_code[i], true)
          const lo = daily.temperature_2m_min[i]
          const hi = daily.temperature_2m_max[i]
          const left = ((lo - minAll) / range) * 100
          const width = ((hi - lo) / range) * 100

          return (
            <li key={day} className="daily-row">
              <span className="daily-day">{formatDay(day)}</span>
              <span className="daily-icon" title={info.label} aria-label={info.label}>
                {info.icon}
              </span>
              <span className="daily-precip">
                {daily.precipitation_probability_max[i] > 0
                  ? `${daily.precipitation_probability_max[i]}%`
                  : ''}
              </span>
              <span className="daily-lo">{Math.round(lo)}°</span>
              <div className="temp-bar-track" aria-hidden>
                <div
                  className={`temp-bar-fill${variant === 'rainbow' ? ' temp-bar-fill--rainbow' : ''}`}
                  style={{ marginLeft: `${left}%`, width: `${Math.max(width, 8)}%` }}
                />
              </div>
              <span className="daily-hi">
                {Math.round(hi)}°{unit}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
