import type { CurrentWeather as Current, TempUnit, WindUnit } from '../types'
import { formatTime, formatWind, windDirection } from '../utils/weatherCodes'

interface DetailCardsProps {
  current: Current
  tempUnit: TempUnit
  windUnit: WindUnit
  sunrise?: string
  sunset?: string
  uvMax?: number
  precipChance?: number
  high?: number
  low?: number
}

export function DetailCards({
  current,
  windUnit,
  sunrise,
  sunset,
  uvMax,
  precipChance,
}: DetailCardsProps) {
  const uv = uvMax != null ? Math.round(uvMax) : null
  const uvLabel =
    uv == null ? '—' : uv <= 2 ? '低' : uv <= 5 ? '中等' : uv <= 7 ? '高' : '很高'
  const uvPct = uv == null ? 0 : Math.min(100, (uv / 11) * 100)
  const precip = precipChance ?? 0

  return (
    <div className="detail-cards">
      <article className="detail-card">
        <h3 className="detail-title">紫外线</h3>
        <p className="detail-big">{uv ?? '—'}</p>
        <p className="detail-sub">{uvLabel}</p>
        <div className="meter-track uv-track">
          <div className="meter-thumb" style={{ left: `${uvPct}%` }} />
        </div>
        <div className="meter-labels">
          <span>低</span>
          <span>中</span>
          <span>高</span>
          <span>极高</span>
        </div>
      </article>

      <article className="detail-card">
        <h3 className="detail-title">降水概率</h3>
        <p className="detail-big">
          {precip}
          <span className="detail-unit">%</span>
        </p>
        <p className="detail-sub">未来数小时</p>
        <div className="meter-track precip-track">
          <div className="meter-fill" style={{ width: `${precip}%` }} />
        </div>
        <div className="meter-labels">
          <span>无</span>
          <span>可能</span>
          <span>较大</span>
        </div>
      </article>

      <article className="detail-card">
        <h3 className="detail-title">风力</h3>
        <p className="detail-big detail-big-sm">
          {Math.round(current.wind_speed_10m)}
          <span className="detail-unit">
            {windUnit === 'kmh' ? '公里/时' : '英里/时'}
          </span>
        </p>
        <p className="detail-sub">
          {windDirection(current.wind_direction_10m)}风 ·{' '}
          {formatWind(current.wind_speed_10m, windUnit)}
        </p>
        <div className="stat-mini-row">
          <span>湿度 {current.relative_humidity_2m}%</span>
          <span>云量 {current.cloud_cover}%</span>
        </div>
      </article>

      <article className="detail-card sunset-card">
        <h3 className="detail-title">日落</h3>
        <p className="detail-big detail-big-sm">
          {sunset ? formatTime(sunset) : '—'}
        </p>
        <p className="detail-sub">今晚</p>
        <div className="sun-arc" aria-hidden>
          <svg viewBox="0 0 200 80" className="sun-arc-svg">
            <path
              d="M20 70 Q100 0 180 70"
              fill="none"
              stroke="rgba(255,200,80,0.35)"
              strokeWidth="2"
            />
            <circle cx="150" cy="32" r="8" fill="#fbbf24" className="sun-dot" />
            <line
              x1="20"
              y1="70"
              x2="180"
              y2="70"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="1"
            />
          </svg>
          <div className="sun-arc-labels">
            <span>日出 {sunrise ? formatTime(sunrise) : '—'}</span>
            <span>日落 {sunset ? formatTime(sunset) : '—'}</span>
          </div>
        </div>
      </article>
    </div>
  )
}
