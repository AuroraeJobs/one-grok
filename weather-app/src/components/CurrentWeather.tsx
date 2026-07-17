import type { CurrentWeather as Current, Location, TempUnit, WindUnit } from '../types'
import {
  formatTemp,
  formatTime,
  formatWind,
  getWeatherInfo,
  windDirection,
} from '../utils/weatherCodes'

interface CurrentWeatherProps {
  current: Current
  location: Location
  tempUnit: TempUnit
  windUnit: WindUnit
  sunrise?: string
  sunset?: string
  uvMax?: number
  ambient?: string
  high?: number
  low?: number
  compactStats?: boolean
}

export function CurrentWeatherCard({
  current,
  location,
  tempUnit,
  windUnit,
  sunrise,
  sunset,
  uvMax,
  ambient,
  high,
  low,
  compactStats = false,
}: CurrentWeatherProps) {
  const info = getWeatherInfo(current.weather_code, current.is_day === 1)
  const place = [location.admin1, location.country].filter(Boolean).join(' · ')

  return (
    <section
      className={`current-card${compactStats ? ' current-card--hero' : ''}`}
      aria-label="当前天气"
      style={{ ['--weather-glow' as string]: ambient ?? 'rgba(255,255,255,0.06)' }}
    >
      <div className="current-top">
        <div>
          <p className="location-kicker">此刻</p>
          <h1 className="location-name">{location.name}</h1>
          {place && <p className="location-meta">{place}</p>}
          <p className="updated">更新于 {formatTime(current.time)}</p>
        </div>
        <div className="current-icon" aria-hidden>
          {info.icon}
        </div>
      </div>

      <div className="current-temp-row">
        <span className="current-temp">{Math.round(current.temperature_2m)}°</span>
        <div className="current-desc">
          <p className="condition">{info.label}</p>
          <p className="feels-like">
            体感 {formatTemp(current.apparent_temperature, tempUnit)}
            {high != null && low != null && (
              <span className="hl-range">
                {' '}
                · 高 {Math.round(high)}° / 低 {Math.round(low)}°
              </span>
            )}
          </p>
        </div>
      </div>

      {!compactStats && (
        <div className="stats-grid">
          <Stat label="湿度" value={`${current.relative_humidity_2m}%`} />
          <Stat
            label="风力"
            value={`${formatWind(current.wind_speed_10m, windUnit)} ${windDirection(current.wind_direction_10m)}`}
          />
          <Stat label="气压" value={`${Math.round(current.pressure_msl)} 百帕`} />
          <Stat label="云量" value={`${current.cloud_cover}%`} />
          <Stat label="降水" value={`${current.precipitation} 毫米`} />
          <Stat label="紫外线" value={uvMax != null ? String(Math.round(uvMax)) : '—'} />
          {sunrise && <Stat label="日出" value={formatTime(sunrise)} />}
          {sunset && <Stat label="日落" value={formatTime(sunset)} />}
        </div>
      )}
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
    </div>
  )
}
