import { useEffect, useState } from 'react';
import { ArrowLeft, CloudSun, Droplets, MapPin, RefreshCw, Wind } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { WEATHER_CITIES } from '../data/seedData';

interface Props {
  t: TranslationDict;
  onBack: () => void;
}

interface LiveWeather {
  temp: number;
  humidity: number;
  wind: number;
  live: boolean;
}

export function WeatherScreen({ t, onBack }: Props) {
  const [cityIndex, setCityIndex] = useState(0);
  const city = WEATHER_CITIES[cityIndex];
  const [weather, setWeather] = useState<LiveWeather>({
    temp: city.fallbackTemp,
    humidity: city.humidity,
    wind: city.wind,
    live: false,
  });
  const [loading, setLoading] = useState(false);

  const loadWeather = async (index: number) => {
    const c = WEATHER_CITIES[index];
    setWeather({ temp: c.fallbackTemp, humidity: c.humidity, wind: c.wind, live: false });
    setLoading(true);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      if (data?.current) {
        setWeather({
          temp: Math.round(data.current.temperature_2m),
          humidity: Math.round(data.current.relative_humidity_2m),
          wind: Math.round(data.current.wind_speed_10m),
          live: true,
        });
      }
    } catch {
      // Keep reference forecast offline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWeather(cityIndex);
  }, [cityIndex]);

  return (
    <div className="screen-enter mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnWeather}</h1>
          <p className="text-sm text-slate-300">Consulta o clima em cidades do mundo todo.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {WEATHER_CITIES.map((c, idx) => (
          <button
            key={c.name}
            type="button"
            onClick={() => setCityIndex(idx)}
            className={`h-9 rounded-xl px-3.5 text-sm font-medium transition-colors ${idx === cityIndex ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-200 hover:bg-[#16203d]'}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#0f162b] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-violet-300">
              <MapPin className="h-4 w-4" /> {city.name}, {city.country}
            </div>
            <div className="mt-3 flex items-center gap-4">
              <CloudSun className="h-14 w-14 text-amber-300" aria-hidden="true" />
              <div className="font-mono text-6xl font-bold text-white tabular-nums">{weather.temp}°C</div>
            </div>
            <p className="mt-2 text-base text-slate-200">{city.condition}</p>
            <p className="mt-1 text-xs text-slate-400">
              {weather.live ? 'Atualizado em tempo real' : `Previsão de referência (${t.offlineLabel})`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadWeather(cityIndex)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-3.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Atualizar
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-300"><Droplets className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-slate-400">Humidade</div>
              <div className="font-mono text-lg font-bold text-white tabular-nums">{weather.humidity}%</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/20 text-violet-300"><Wind className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-slate-400">Vento</div>
              <div className="font-mono text-lg font-bold text-white tabular-nums">{weather.wind} km/h</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
