import { Star, MapPin, Phone, Globe, Navigation, Wifi } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getPriceLevelString } from '@/utils/helpers';

interface HotelCardProps {
  hotel: {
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
    amenities: string[];
  };
  onShowOnMap: (lat: number, lng: number, name: string) => void;
}

export default function HotelCard({ hotel, onShowOnMap }: HotelCardProps) {
  // Generate visual rating stars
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
    <Card className="border-slate-100 bg-white hover:border-sky-100 hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col sm:flex-row">
      {/* Hotel image banner */}
      <div className="sm:w-44 h-36 sm:h-auto relative shrink-0 bg-slate-50">
        <img
          src={hotel.photoUrl}
          alt={hotel.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            // fallback image if Google Places image link fails
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=400&auto=format&fit=crop';
          }}
        />
        {hotel.priceLevel > 0 && (
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm border border-slate-100 text-slate-800 font-extrabold text-[9px] px-2 py-0.5 rounded-full shadow-sm">
            {getPriceLevelString(hotel.priceLevel)}
          </div>
        )}
      </div>

      {/* Hotel content details */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex justify-between items-start gap-4">
            <h3 className="font-extrabold text-sm text-slate-800 leading-snug line-clamp-1">
              {hotel.name}
            </h3>
            {renderStars(hotel.rating)}
          </div>

          <div className="space-y-1.5 text-slate-500 text-[11px] font-medium leading-relaxed">
            <p className="flex items-start gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{hotel.address}</span>
            </p>
            {hotel.phone && hotel.phone !== 'N/A' && (
              <p className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{hotel.phone}</span>
              </p>
            )}
          </div>

          {/* Amenities tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {hotel.amenities.map((amenity, i) => (
              <span
                key={i}
                className="text-[9px] font-bold bg-slate-50 border border-slate-100 text-slate-500 px-2 py-0.5 rounded-md capitalize"
              >
                {amenity}
              </span>
            ))}
          </div>
        </div>

        {/* Action button row */}
        <div className="flex gap-2 mt-4 pt-3 border-t border-slate-50">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 h-8 rounded-lg text-xs gap-1"
            onClick={() => onShowOnMap(hotel.lat, hotel.lng, hotel.name)}
          >
            <Navigation className="h-3.5 w-3.5 text-primary" /> Locate
          </Button>

          {hotel.website && hotel.website !== '#' && (
            <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="flex-1">
              <Button size="sm" variant="ghost" className="w-full h-8 rounded-lg text-xs gap-1 border border-slate-100 bg-slate-50/50 hover:bg-slate-100">
                <Globe className="h-3.5 w-3.5 text-slate-500" /> Website
              </Button>
            </a>
          )}
        </div>
      </div>
    </Card>
  );
}
