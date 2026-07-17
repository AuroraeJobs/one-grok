import type { GeocodingResult, Location, TempUnit, WeatherResponse, WindUnit } from '../types'

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast'

export async function searchLocations(query: string): Promise<Location[]> {
  if (!query.trim()) return []

  const params = new URLSearchParams({
    name: query.trim(),
    count: '6',
    language: 'zh',
    format: 'json',
  })

  const res = await fetch(`${GEOCODING_URL}?${params}`)
  if (!res.ok) throw new Error('搜索城市失败')

  const data = (await res.json()) as { results?: GeocodingResult[] }
  if (!data.results?.length) return []

  return data.results.map((r) => ({
    name: r.name,
    country: r.country ?? r.country_code ?? '',
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
  }))
}

export async function reverseGeocode(lat: number, lon: number): Promise<Location> {
  // Open-Meteo has no reverse geocode; use BigDataCloud free reverse or fall back
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=zh`,
    )
    if (res.ok) {
      const data = await res.json()
      return {
        name: data.city || data.locality || data.principalSubdivision || '当前位置',
        country: data.countryName || '',
        admin1: data.principalSubdivision,
        latitude: lat,
        longitude: lon,
      }
    }
  } catch {
    // fall through
  }

  return {
    name: '当前位置',
    country: '',
    latitude: lat,
    longitude: lon,
  }
}

export async function fetchWeather(
  lat: number,
  lon: number,
  tempUnit: TempUnit = 'celsius',
  windUnit: WindUnit = 'kmh',
): Promise<WeatherResponse> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'pressure_msl',
      'cloud_cover',
    ].join(','),
    hourly: [
      'temperature_2m',
      'weather_code',
      'precipitation_probability',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_probability_max',
      'sunrise',
      'sunset',
      'uv_index_max',
    ].join(','),
    temperature_unit: tempUnit,
    wind_speed_unit: windUnit,
    timezone: 'auto',
    forecast_days: '7',
  })

  const res = await fetch(`${WEATHER_URL}?${params}`)
  if (!res.ok) throw new Error('获取天气数据失败')

  return res.json() as Promise<WeatherResponse>
}
