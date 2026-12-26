import time
from datetime import UTC, datetime

import httpx

from app.core.config import settings

_CACHE_TTL_SECONDS = 900  # 15 minutes
_weather_cache: dict[str, tuple[float, dict]] = {}

WMO_CODES: dict[int, tuple[str, str]] = {
    0: ("Clear sky", "sun"),
    1: ("Mainly clear", "sun"),
    2: ("Partly cloudy", "cloud-sun"),
    3: ("Overcast", "cloud"),
    45: ("Foggy", "fog"),
    48: ("Depositing rime fog", "fog"),
    51: ("Light drizzle", "rain"),
    53: ("Moderate drizzle", "rain"),
    55: ("Dense drizzle", "rain"),
    61: ("Light rain", "rain"),
    63: ("Moderate rain", "rain"),
    65: ("Heavy rain", "rain"),
    71: ("Light snow", "snow"),
    73: ("Snow showers", "snow"),
    80: ("Rain showers", "rain"),
    81: ("Heavy showers", "rain"),
    82: ("Violent showers", "storm"),
    95: ("Thunderstorm", "storm"),
    96: ("Thunderstorm & hail", "storm"),
    99: ("Severe thunderstorm", "storm"),
}


def is_within_next_7_days(event_date: datetime) -> bool:
    now = datetime.now(UTC)
    target = event_date if event_date.tzinfo else event_date.replace(tzinfo=UTC)
    diff_days = (target.date() - now.date()).days
    return 0 <= diff_days <= 7


async def fetch_event_weather(
    latitude: float, longitude: float, event_date: datetime
) -> dict | None:
    if not is_within_next_7_days(event_date):
        return None

    target_date = event_date.strftime("%Y-%m-%d")
    cache_key = f"{latitude:.3f},{longitude:.3f},{target_date}"
    cached = _weather_cache.get(cache_key)
    if cached and (time.monotonic() - cached[0]) < _CACHE_TTL_SECONDS:
        return cached[1]

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "daily": (
            "weather_code,temperature_2m_max,temperature_2m_min,"
            "precipitation_probability_max,wind_speed_10m_max"
        ),
        "timezone": "auto",
        "forecast_days": 7,
    }

    async with httpx.AsyncClient(timeout=settings.OPEN_METEO_TIMEOUT_SECONDS) as client:
        response = await client.get(settings.OPEN_METEO_URL, params=params)
        response.raise_for_status()
        data = response.json()

    daily = data.get("daily", {})
    times = daily.get("time", [])
    idx = times.index(target_date) if target_date in times else 0

    code = (daily.get("weather_code") or [None])[idx]
    label, icon = WMO_CODES.get(code, ("Variable conditions", "cloud-sun"))

    result = {
        "date": times[idx] if times else target_date,
        "tempMax": round((daily.get("temperature_2m_max") or [0])[idx] or 0),
        "tempMin": round((daily.get("temperature_2m_min") or [0])[idx] or 0),
        "precipitationProbability": (daily.get("precipitation_probability_max") or [0])[idx] or 0,
        "windSpeedMax": round((daily.get("wind_speed_10m_max") or [0])[idx] or 0),
        "weatherCode": code,
        "condition": label,
        "icon": icon,
        "timezone": data.get("timezone", "UTC"),
        "source": "Open-Meteo",
    }

    _weather_cache[cache_key] = (time.monotonic(), result)
    return result
