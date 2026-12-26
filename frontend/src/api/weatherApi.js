import axios from 'axios';
import { ENV } from '../utils/constants';
import { isWithinNextSevenDays } from '../utils/formatters';

const CACHE_TTL_MS = 15 * 60 * 1000;
const forecastCache = new Map();

const WMO_CODES = {
  0: { label: 'Clear sky', icon: 'sun' },
  1: { label: 'Mainly clear', icon: 'sun' },
  2: { label: 'Partly cloudy', icon: 'cloud-sun' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Foggy', icon: 'fog' },
  48: { label: 'Depositing rime fog', icon: 'fog' },
  51: { label: 'Light drizzle', icon: 'rain' },
  53: { label: 'Moderate drizzle', icon: 'rain' },
  55: { label: 'Dense drizzle', icon: 'rain' },
  61: { label: 'Light rain', icon: 'rain' },
  63: { label: 'Moderate rain', icon: 'rain' },
  65: { label: 'Heavy rain', icon: 'rain' },
  71: { label: 'Light snow', icon: 'snow' },
  73: { label: 'Snow showers', icon: 'snow' },
  80: { label: 'Rain showers', icon: 'rain' },
  81: { label: 'Heavy showers', icon: 'rain' },
  82: { label: 'Violent showers', icon: 'storm' },
  95: { label: 'Thunderstorm', icon: 'storm' },
  96: { label: 'Thunderstorm & hail', icon: 'storm' },
  99: { label: 'Severe thunderstorm', icon: 'storm' },
};

function getDateKey(dateString) {
  const date = new Date(dateString);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeatherMeta(code) {
  return WMO_CODES[code] || { label: 'Variable conditions', icon: 'cloud-sun' };
}

/**
 * Fetches forecast from free Open-Meteo API (no API key required).
 * Includes timeout (6s) and in-memory 15-minute cache per coordinates/date.
 */
export async function getEventWeatherForecast({ latitude, longitude, eventDate }) {
  if (!isWithinNextSevenDays(eventDate)) {
    return null;
  }
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  const targetDate = getDateKey(eventDate);
  const cacheKey = `${lat.toFixed(3)},${lon.toFixed(3)},${targetDate}`;
  const cached = forecastCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const { data } = await axios.get(ENV.OPEN_METEO_URL, {
    timeout: 6000,
    params: {
      latitude: lat,
      longitude: lon,
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',
      timezone: 'auto',
      forecast_days: 7,
    },
  });

  const times = data?.daily?.time || [];
  let idx = times.indexOf(targetDate);
  if (idx === -1) idx = 0;

  const code = data?.daily?.weather_code?.[idx];
  const meta = getWeatherMeta(code);

  const result = {
    date: times[idx] || targetDate,
    tempMax: Math.round(data?.daily?.temperature_2m_max?.[idx] ?? 0),
    tempMin: Math.round(data?.daily?.temperature_2m_min?.[idx] ?? 0),
    precipitationProbability: data?.daily?.precipitation_probability_max?.[idx] ?? 0,
    windSpeedMax: Math.round(data?.daily?.wind_speed_10m_max?.[idx] ?? 0),
    weatherCode: code,
    condition: meta.label,
    icon: meta.icon,
    timezone: data?.timezone || 'UTC',
    source: 'Open-Meteo',
  };

  forecastCache.set(cacheKey, { data: result, fetchedAt: Date.now() });
  return result;
}
