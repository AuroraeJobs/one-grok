import type { HourlyWeather, TempUnit } from '../types'
import { formatHour, formatTemp, getWeatherInfo } from '../utils/weatherCodes'

interface HourlyForecastProps {
  hourly: HourlyWeather
  tempUnit: TempUnit
  /** glass theme: denser multi-row grid like the promo dashboard */
  variant?: 'scroll' | 'grid'
}

export function HourlyForecast({
  hourly,
  tempUnit,
  variant = 'scroll',
}: HourlyForecastProps) {
  const now = Date.now()
  const items: {
    time: string
    temp: number
    code: number
    precip: number
    isDay: boolean
  }[] = []

  for (let i = 0; i < hourly.time.length; i++) {
    const t = new Date(hourly.time[i]).getTime()
    if (t < now - 60 * 60 * 1000) continue
    items.push({
      time: hourly.time[i],
      temp: hourly.temperature_2m[i],
      code: hourly.weather_code[i],
      precip: hourly.precipitation_probability[i],
      isDay: hourly.is_day[i] === 1,
    })
    if (items.length >= (variant === 'grid' ? 24 : 24)) break
  }

  return (
    <section
      className={`panel hourly-panel hourly-panel--${variant}`}
      aria-label="逐小时预报"
    >
      <h2 className="panel-title">24 小时</h2>
      <div className={variant === 'grid' ? 'hourly-grid' : 'hourly-scroll'}>
        {items.map((item, idx) => {
          const info = getWeatherInfo(item.code, item.isDay)
          const label = idx === 0 ? '现在' : formatHour(item.time)
          return (
            <div key={item.time} className="hourly-item">
              <span className="hourly-time">{label}</span>
              <span className="hourly-icon" aria-hidden>
                {info.icon}
              </span>
              <span className="hourly-temp">
                {formatTemp(item.temp, tempUnit).replace(/[CF]/, '')}
              </span>
              {variant === 'scroll' && (
                <span className="hourly-precip" title="降水概率">
                  {item.precip > 0 ? `${item.precip}%` : '—'}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
