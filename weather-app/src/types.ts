export interface GeocodingResult {
  id: number
  name: string
  latitude: number
  longitude: number
  elevation?: number
  country_code?: string
  timezone?: string
  country?: string
  admin1?: string
}

export interface CurrentWeather {
  time: string
  temperature_2m: number
  relative_humidity_2m: number
  apparent_temperature: number
  is_day: number
  precipitation: number
  weather_code: number
  wind_speed_10m: number
  wind_direction_10m: number
  pressure_msl: number
  cloud_cover: number
  uv_index?: number
}

export interface HourlyWeather {
  time: string[]
  temperature_2m: number[]
  weather_code: number[]
  precipitation_probability: number[]
  is_day: number[]
}

export interface DailyWeather {
  time: string[]
  weather_code: number[]
  temperature_2m_max: number[]
  temperature_2m_min: number[]
  precipitation_probability_max: number[]
  sunrise: string[]
  sunset: string[]
  uv_index_max: number[]
}

export interface WeatherResponse {
  latitude: number
  longitude: number
  timezone: string
  current: CurrentWeather
  hourly: HourlyWeather
  daily: DailyWeather
}

export interface Location {
  name: string
  country: string
  admin1?: string
  latitude: number
  longitude: number
  timezone?: string
}

export type TempUnit = 'celsius' | 'fahrenheit'
export type WindUnit = 'kmh' | 'mph'

/** cosmic = 深空极简；glass = 参考 xai_video 的玻璃仪表盘 */
export type ThemeId = 'cosmic' | 'glass'
