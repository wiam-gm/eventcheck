import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Sun,
  Wind,
} from 'lucide-react';
import { getEventWeatherForecast } from '../../api/weatherApi';
import { formatDate, isWithinNextSevenDays } from '../../utils/formatters';
import { Skeleton } from '../ui/Skeleton';

const ICONS = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  snow: CloudSnow,
  fog: CloudFog,
};

export function WeatherWidget({ isOutdoor, latitude, longitude, eventDate, locationLabel }) {
  const [state, setState] = useState({ loading: false, data: null, error: null });

  const eligible = isOutdoor && isWithinNextSevenDays(eventDate);

  useEffect(() => {
    if (!eligible) return;
    let active = true;
    setState({ loading: true, data: null, error: null });

    getEventWeatherForecast({ latitude, longitude, eventDate })
      .then((data) => {
        if (active) setState({ loading: false, data, error: null });
      })
      .catch(() => {
        if (active) {
          setState({
            loading: false,
            data: null,
            error: 'Live weather forecast is temporarily unavailable.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [eligible, latitude, longitude, eventDate]);

  if (!isOutdoor) return null;

  if (!eligible) {
    return (
      <div className="rounded-2xl border border-border-warm bg-surface-warm p-4 text-xs text-navy-soft">
        <div className="flex items-center gap-2 font-display font-bold text-navy">
          <CloudSun className="h-4 w-4 text-pink" />
          Outdoor Event Forecast
        </div>
        <p className="mt-1">
          Live Open-Meteo forecasts appear automatically when the event is within the next 7 days.
        </p>
      </div>
    );
  }

  if (state.loading) {
    return (
      <div className="space-y-2.5 rounded-2xl border border-border-warm bg-surface p-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <div className="rounded-2xl border border-warning/25 bg-warning-bg/70 p-4 text-xs text-warning">
        <p className="font-display font-bold">Weather forecast unavailable</p>
        <p className="mt-0.5 opacity-90">
          {state.error ||
            'Could not reach Open-Meteo right now. Plan accordingly for outdoor seating.'}
        </p>
      </div>
    );
  }

  const WeatherIcon = ICONS[state.data.icon] || CloudSun;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-2xl border border-navy/10 bg-navy p-5 text-cream-light shadow-[var(--shadow-navy)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-pink uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-pink" />
          Live Forecast · Open-Meteo
        </span>
        <span className="text-[11px] text-cream-light/70">{formatDate(state.data.date)}</span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink/20 text-pink">
            <WeatherIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="font-display text-2xl leading-none font-extrabold">
              {state.data.tempMax}°{' '}
              <span className="text-base font-medium text-cream-light/60">
                / {state.data.tempMin}°C
              </span>
            </p>
            <p className="mt-1 text-xs font-medium text-cream-light/85">{state.data.condition}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3.5 text-xs">
        <div className="flex items-center gap-1.5 text-cream-light/80">
          <Droplets className="h-3.5 w-3.5 text-pink" />
          <span>Rain chance: {state.data.precipitationProbability}%</span>
        </div>
        <div className="flex items-center gap-1.5 text-cream-light/80">
          <Wind className="h-3.5 w-3.5 text-pink" />
          <span>Wind: {state.data.windSpeedMax} km/h</span>
        </div>
      </div>
      {locationLabel && (
        <p className="mt-2 truncate text-[10px] text-cream-light/55">{locationLabel}</p>
      )}
    </motion.div>
  );
}
