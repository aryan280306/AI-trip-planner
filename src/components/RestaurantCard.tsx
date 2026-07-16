import { useState } from 'react';
import { Star, MapPin, Phone, Globe, Navigation, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getPriceLevelString } from '@/utils/helpers';

interface RestaurantCardProps {
  restaurant: {
    id: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    rating: number;
    priceLevel: number;
    photoUrl: string;
    phone: string;
    website: string;
    cuisine: string;
    openingHours: string[];
  };
  onShowOnMap: (lat: number, lng: number, name: string) => void;
}

export default function RestaurantCard({ restaurant, onShowOnMap }: RestaurantCardProps) {
  const [showHours, setShowHours] = useState(false);

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    return (
      <div className="flex items-center gap-0.5 text-amber-400">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-3 w-3 ${
              i < fullStars ? 'fill-current' : 'text-slate-200'
            }`}
          />
        ))}
        <span className="text-[10px] font-bold text-slate-500 ml-1 mt-0.5">{rating}</span>
      </div>
    );
  };

  return (
    <Card className="border-slate-100 bg-white hover:border-sky-100 hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col">
      <div className="flex flex-col sm:flex-row">
        {/* Restaurant image banner */}
        <div className="sm:w-44 h-36 sm:h-auto relative shrink-0 bg-slate-50">
          <img
            src={restaurant.photoUrl}
            alt={restaurant.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=400&auto=format&fit=crop';
            }}
          />
          {restaurant.priceLevel > 0 && (
            <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm border border-slate-100 text-slate-800 font-extrabold text-[9px] px-2 py-0.5 rounded-full shadow-sm">
              {getPriceLevelString(restaurant.priceLevel)}
            </div>
          )}
        </div>

        {/* Details Content */}
        <div className="flex-1 p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex justify-between items-start gap-4">
              <div>
                <h3 className="font-extrabold text-sm text-slate-800 leading-snug line-clamp-1">
                  {restaurant.name}
                </h3>
                <span className="text-[9px] font-extrabold text-primary uppercase tracking-wider block mt-0.5">
                  {restaurant.cuisine}
                </span>
              </div>
              {renderStars(restaurant.rating)}
            </div>

            <div className="space-y-1.5 text-slate-500 text-[11px] font-medium leading-relaxed">
              <p className="flex items-start gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                <span className="line-clamp-1">{restaurant.address}</span>
              </p>
              {restaurant.phone && restaurant.phone !== 'N/A' && (
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{restaurant.phone}</span>
                </p>
              )}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex gap-2 mt-4 pt-3 border-t border-slate-50">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 h-8 rounded-lg text-xs gap-1"
              onClick={() => onShowOnMap(restaurant.lat, restaurant.lng, restaurant.name)}
            >
              <Navigation className="h-3.5 w-3.5 text-primary" /> Locate
            </Button>

            {restaurant.openingHours && restaurant.openingHours.length > 0 && (
              <Button
                size="sm"
                variant="ghost"
                className="flex-1 h-8 rounded-lg text-xs gap-1 border border-slate-100 bg-slate-50/50 hover:bg-slate-100"
                onClick={() => setShowHours(!showHours)}
              >
                <Clock className="h-3.5 w-3.5 text-slate-500" /> Hours
                {showHours ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Opening Hours */}
      {showHours && restaurant.openingHours && (
        <div className="px-5 pb-5 pt-2 border-t border-slate-50 bg-slate-50/20 text-[10px] font-medium text-slate-500 space-y-1">
          <p className="font-bold text-slate-400 uppercase tracking-wider mb-2">WEEKDAY OPENING HOURS</p>
          {restaurant.openingHours.map((hour, i) => (
            <p key={i} className="flex justify-between border-b border-slate-100/50 pb-0.5">
              {hour}
            </p>
          ))}
        </div>
      )}
    </Card>
  );
}
