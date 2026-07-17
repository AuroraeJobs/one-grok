export interface WeatherInfo {
  label: string
  icon: string
  /** Soft top glow for dark cinematic UI */
  ambient: string
}

const CODES: Record<number, WeatherInfo> = {
  0: { label: '晴', icon: '☀️', ambient: 'rgba(255, 230, 180, 0.18)' },
  1: { label: '大部晴朗', icon: '🌤️', ambient: 'rgba(255, 235, 200, 0.14)' },
  2: { label: '多云', icon: '⛅', ambient: 'rgba(200, 220, 255, 0.12)' },
  3: { label: '阴', icon: '☁️', ambient: 'rgba(180, 190, 210, 0.1)' },
  45: { label: '有雾', icon: '🌫️', ambient: 'rgba(190, 200, 210, 0.12)' },
  48: { label: '雾凇', icon: '🌫️', ambient: 'rgba(190, 200, 210, 0.12)' },
  51: { label: '小毛毛雨', icon: '🌦️', ambient: 'rgba(140, 180, 255, 0.12)' },
  53: { label: '毛毛雨', icon: '🌦️', ambient: 'rgba(140, 180, 255, 0.12)' },
  55: { label: '强毛毛雨', icon: '🌧️', ambient: 'rgba(120, 160, 255, 0.14)' },
  56: { label: '冻毛毛雨', icon: '🌧️', ambient: 'rgba(160, 200, 255, 0.12)' },
  57: { label: '强冻毛毛雨', icon: '🌧️', ambient: 'rgba(160, 200, 255, 0.12)' },
  61: { label: '小雨', icon: '🌧️', ambient: 'rgba(100, 150, 255, 0.14)' },
  63: { label: '中雨', icon: '🌧️', ambient: 'rgba(100, 150, 255, 0.16)' },
  65: { label: '大雨', icon: '🌧️', ambient: 'rgba(80, 130, 255, 0.18)' },
  66: { label: '冻雨', icon: '🌨️', ambient: 'rgba(150, 190, 255, 0.14)' },
  67: { label: '强冻雨', icon: '🌨️', ambient: 'rgba(150, 190, 255, 0.14)' },
  71: { label: '小雪', icon: '🌨️', ambient: 'rgba(220, 235, 255, 0.16)' },
  73: { label: '中雪', icon: '❄️', ambient: 'rgba(220, 235, 255, 0.18)' },
  75: { label: '大雪', icon: '❄️', ambient: 'rgba(210, 230, 255, 0.2)' },
  77: { label: '雪粒', icon: '🌨️', ambient: 'rgba(220, 235, 255, 0.16)' },
  80: { label: '小阵雨', icon: '🌦️', ambient: 'rgba(120, 170, 255, 0.14)' },
  81: { label: '阵雨', icon: '🌧️', ambient: 'rgba(100, 150, 255, 0.16)' },
  82: { label: '强阵雨', icon: '⛈️', ambient: 'rgba(90, 120, 255, 0.18)' },
  85: { label: '小阵雪', icon: '🌨️', ambient: 'rgba(210, 230, 255, 0.16)' },
  86: { label: '强阵雪', icon: '❄️', ambient: 'rgba(210, 230, 255, 0.18)' },
  95: { label: '雷暴', icon: '⛈️', ambient: 'rgba(140, 120, 255, 0.18)' },
  96: { label: '雷暴伴冰雹', icon: '⛈️', ambient: 'rgba(150, 120, 255, 0.2)' },
  99: { label: '强雷暴伴冰雹', icon: '⛈️', ambient: 'rgba(150, 110, 255, 0.22)' },
}

const NIGHT_AMBIENT = 'rgba(120, 150, 255, 0.12)'

export function getWeatherInfo(code: number, isDay = true): WeatherInfo {
  const base = CODES[code] ?? {
    label: '未知',
    icon: '🌡️',
    ambient: 'rgba(255, 255, 255, 0.08)',
  }

  if (!isDay && (code === 0 || code === 1 || code === 2)) {
    return {
      ...base,
      icon: code === 2 ? '☁️' : '🌙',
      ambient: NIGHT_AMBIENT,
    }
  }

  return base
}

export function formatTemp(value: number, unit: 'celsius' | 'fahrenheit'): string {
  return `${Math.round(value)}°${unit === 'celsius' ? 'C' : 'F'}`
}

export function formatWind(value: number, unit: 'kmh' | 'mph'): string {
  return `${Math.round(value)} ${unit === 'kmh' ? '公里/时' : '英里/时'}`
}

export function windDirection(deg: number): string {
  const dirs = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
  return dirs[Math.round(deg / 45) % 8]
}

export function formatHour(iso: string): string {
  return new Date(iso).toLocaleTimeString('zh-CN', {
    hour: 'numeric',
    hour12: false,
  })
}

export function formatDay(iso: string): string {
  const d = new Date(iso + 'T12:00:00')
  const today = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(today.getDate() + 1)

  if (d.toDateString() === today.toDateString()) return '今天'
  if (d.toDateString() === tomorrow.toDateString()) return '明天'
  return d.toLocaleDateString('zh-CN', { weekday: 'short' })
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}
