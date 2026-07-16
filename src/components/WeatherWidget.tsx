import { Cloud, Sun, CloudRain, CloudSnow, Wind, Droplets } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

interface WeatherWidgetProps {
  weather: {
    current: {
      temp: number;
      feelsLike: number;
      humidity: number;
      windSpeed: number;
      description: string;
      main: string;
      icon: string;
    };
    forecast: Array<{
      date: string;
      temp: number;
      description: string;
      main: string;
      icon: string;
    }>;
  } | null;
}

export default function WeatherWidget({ weather }: WeatherWidgetProps) {
  if (!weather) {
    return (
      <div className="p-6 bg-white border border-slate-100 rounded-2xl text-slate-400 text-xs font-semibold text-center leading-relaxed">
        Weather information unavailable for this destination.
      </div>
    );
  }

  const { current, forecast } = weather;

  // Format dates for the forecast grid
  const getDayName = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Current Weather Card */}
      <Card className="border-slate-100 bg-white/70 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-sky-50 rounded-full blur-2xl opacity-60 pointer-events-none -mr-4 -mt-4" />
        
        <CardContent className="p-6">
          <div className="flex items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                CURRENT WEATHER
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-800 tracking-tight">
                  {current.temp}°
                </span>
                <span className="text-sm font-semibold text-slate-500">C</span>
              </div>
              <p className="text-xs text-slate-500 font-semibold capitalize">
                {current.description} • Feels like {current.feelsLike}°C
              </p>
            </div>

            {/* Weather icon image */}
            <div className="h-16 w-16 bg-sky-50 rounded-2xl flex items-center justify-center border border-sky-100/50">
              <img
                src={`https://openweathermap.org/img/wn/${current.icon}@2x.png`}
                alt={current.main}
                className="h-12 w-12 object-contain"
              />
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-slate-50/80">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Droplets className="h-4.5 w-4.5 text-sky-400 shrink-0" />
              <span>Humidity: <strong>{current.humidity}%</strong></span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Wind className="h-4.5 w-4.5 text-slate-400 shrink-0" />
              <span>Wind: <strong>{current.windSpeed} m/s</strong></span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5-Day Forecast Grid */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase mb-3.5">
          5-Day Forecast
        </h3>
        
        <div className="grid grid-cols-5 gap-3">
          {forecast.map((day, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-100 rounded-xl p-3 flex flex-col items-center text-center gap-1.5 shadow-sm hover:border-sky-100 transition-colors"
            >
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                {getDayName(day.date)}
              </span>
              
              <img
                src={`https://openweathermap.org/img/wn/${day.icon}.png`}
                alt={day.main}
                className="h-9 w-9 object-contain"
              />
              
              <span className="text-sm font-extrabold text-slate-800">
                {day.temp}°C
              </span>
              
              <span className="text-[9px] text-slate-400 font-semibold truncate w-full capitalize">
                {day.description.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
