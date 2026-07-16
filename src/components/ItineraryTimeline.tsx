import { Navigation, Clock, CalendarRange } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Activity {
  time: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
}

interface DayPlan {
  day: number;
  title: string;
  activities: Activity[];
}

interface ItineraryTimelineProps {
  itinerary: DayPlan[];
  onShowOnMap: (lat: number, lng: number, name: string) => void;
}

export default function ItineraryTimeline({ itinerary, onShowOnMap }: ItineraryTimelineProps) {
  if (!itinerary || itinerary.length === 0) {
    return (
      <div className="p-8 text-center text-xs text-slate-400 bg-white border border-slate-100 rounded-2xl">
        No itinerary available.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {itinerary.map((day) => (
        <div key={day.day} className="space-y-4">
          {/* Day Title bar */}
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <div className="h-7 w-7 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-primary font-bold text-xs shrink-0">
              {day.day}
            </div>
            <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
              Day {day.day}: {day.title}
            </h3>
          </div>

          {/* Activities list with Timeline Track */}
          <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
            {(day.activities || []).map((act, i) => (
              <div key={i} className="relative group">
                {/* Timeline Dot */}
                <div className="absolute -left-[20px] top-1.5 h-[10px] w-[10px] rounded-full border-2 border-primary bg-white transition-all group-hover:scale-125" />

                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:border-sky-100 hover:shadow-md transition-all duration-300">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3">
                    <div className="space-y-1.5 flex-1">
                      {/* Time indicator */}
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        <Clock className="h-3 w-3" /> {act.time}
                      </span>
                      <h4 className="font-bold text-sm text-slate-800 leading-snug">
                        {act.name}
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">
                        {act.description}
                      </p>
                    </div>

                    {/* Show on Map CTA */}
                    {act.lat && act.lng && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 rounded-lg text-xs gap-1 border border-slate-100 bg-slate-50/50 hover:bg-sky-50 hover:text-primary transition-all shrink-0 self-start sm:self-auto"
                        onClick={() => onShowOnMap(act.lat, act.lng, act.name)}
                      >
                        <Navigation className="h-3.5 w-3.5" /> Locate
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
