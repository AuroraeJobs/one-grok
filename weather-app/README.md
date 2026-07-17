# Skycast — Weather App

A polished weather app built with React, TypeScript, and [Open-Meteo](https://open-meteo.com/) (free, no API key).

## Features

- **Current conditions** — temperature, feels like, humidity, wind, pressure, clouds, UV
- **24-hour forecast** — scrollable hourly strip with precip chance
- **7-day forecast** — highs/lows with temperature range bars
- **City search** — geocoding with live suggestions
- **My location** — browser geolocation (with reverse geocode)
- **Units** — °C/°F and km/h/mph
- **Adaptive background** — gradient changes with weather & day/night
- **Remembers last city** — localStorage preferences

## Quick start

```bash
cd weather-app
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Stack

- Vite + React 19 + TypeScript
- Open-Meteo Forecast & Geocoding APIs
- BigDataCloud free reverse geocoding (for “Use my location”)
