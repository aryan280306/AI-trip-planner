'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Compass, Clock, MapPin, Phone, Globe, Navigation, CloudSun, Hotel, Utensils, CalendarDays, ClipboardList, DollarSign, Map as MapIcon, Layers, LogIn } from 'lucide-react';
import Map from '@/components/Map';
import HotelCard from '@/components/HotelCard';
import RestaurantCard from '@/components/RestaurantCard';
import WeatherWidget from '@/components/WeatherWidget';
import ItineraryTimeline from '@/components/ItineraryTimeline';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/utils/helpers';

interface SharedClientPageProps {
  id: string;
}

export default function SharedClientPage({ id }: SharedClientPageProps) {
  // Tabs: 'overview' | 'itinerary' | 'hotels' | 'restaurants' | 'weather'
  const [activeTab, setActiveTab] = useState<'overview' | 'itinerary' | 'hotels' | 'restaurants' | 'weather'>('overview');
  
  // Active coordinate target on Map
  const [activeLocation, setActiveLocation] = useState<{ lat: number; lng: number; name: string } | null>(null);
  
  // Mobile toggle between List and Map
  const [showMobileMap, setShowMobileMap] = useState(false);

  // Fetch public trip details
  const { data: trip, isLoading, error } = useQuery({
    queryKey: ['shared-trip', id],
    queryFn: async () => {
      const res = await fetch(`/api/trips/${id}`);
      if (!res.ok) {
        throw new Error('This shared trip could not be found.');
      }
      return res.json();
    },
  });

  const handleShowOnMap = (lat: number, lng: number, name: string) => {
    setActiveLocation({ lat, lng, name });
    setShowMobileMap(true);
  };

  if (isLoading) {
    return (
      <div className="flex bg-slate-50/50 min-h-screen">
        <div className="w-full md:w-1/2 p-8 space-y-6 overflow-y-auto">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
        <div className="hidden md:block md:w-1/2 bg-slate-100" />
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <Card className="max-w-md border-slate-100 p-8 text-center space-y-4">
          <CardContent className="p-0">
            <h2 className="text-lg font-bold text-slate-800">Trip unavailable</h2>
            <p className="text-xs text-slate-400">
              This trip is either private, has been deleted by the owner, or does not exist.
            </p>
            <Link href="/" className="inline-block mt-4">
              <Button size="sm">Go to Homepage</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = trip.trip_data;

  return (
    <div className="flex bg-slate-50/50 min-h-screen relative">
      {/* LEFT CONTENT PANEL */}
      <section
        className={`w-full md:w-1/2 p-6 md:p-8 overflow-y-auto max-h-screen flex flex-col justify-between ${
          showMobileMap ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="space-y-6">
          {/* Landing Link / Header Banner */}
          <header className="flex justify-between items-center pb-4 border-b border-slate-100">
            <Link href="/" className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-primary" />
              <span className="font-extrabold text-sm text-slate-800 tracking-tight">
                Voyage<span className="text-primary">AI</span>
              </span>
            </Link>
            
            <Link href="/login">
              <Button size="sm" variant="outline" className="h-8 px-3 text-xs gap-1.5 border-slate-200">
                <LogIn className="h-3.5 w-3.5" /> Plan Your Own
              </Button>
            </Link>
          </header>

          {/* Title Header */}
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight leading-tight">
              {trip.title}
            </h1>
            <p className="text-xs text-slate-400 font-semibold mt-1">
              Shared travel plan for {trip.destination} • {trip.duration_days} Days
            </p>
          </div>

          {/* Sub Navigation tabs */}
          <nav className="flex overflow-x-auto bg-slate-100 p-1 rounded-xl scrollbar-none border border-slate-100">
            {[
              { id: 'overview', label: 'Overview', icon: ClipboardList },
              { id: 'itinerary', label: 'Itinerary', icon: CalendarDays },
              { id: 'hotels', label: 'Hotels', icon: Hotel },
              { id: 'restaurants', label: 'Restaurants', icon: Utensils },
              { id: 'weather', label: 'Weather', icon: CloudSun },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg shrink-0 transition-all ${
                    isActive
                      ? 'bg-white text-slate-800 shadow-sm border border-slate-100/50'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {tab.label}
                </button>
              );
            })}
          </nav>

          {/* TAB CONTENTS */}
          <div className="space-y-6">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-fade">
                {/* Cost Breakdown */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase flex items-center gap-1">
                    <DollarSign className="h-4 w-4" /> Estimated Trip Costs
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Transportation', val: data.estimatedCost?.transportation },
                      { label: 'Accommodation', val: data.estimatedCost?.hotel },
                      { label: 'Food & Cafes', val: data.estimatedCost?.food },
                      { label: 'Activities', val: data.estimatedCost?.activities },
                      { label: 'Miscellaneous', val: data.estimatedCost?.miscellaneous },
                    ].map(
                      (cost, i) =>
                        cost.val !== undefined && (
                          <div
                            key={i}
                            className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm"
                          >
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                              {cost.label}
                            </p>
                            <p className="text-sm font-extrabold text-slate-800 mt-1">
                              {formatCurrency(cost.val)}
                            </p>
                          </div>
                        )
                    )}
                    <div className="bg-sky-50 border border-sky-100 p-4 rounded-xl shadow-sm col-span-2 sm:col-span-3">
                      <p className="text-[10px] font-bold text-primary uppercase tracking-wider">
                        TOTAL ESTIMATE ({trip.duration_days} Days)
                      </p>
                      <p className="text-xl font-black text-slate-800 mt-0.5">
                        {formatCurrency(data.estimatedCost?.total || 0)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Packing List */}
                {data.packing && (
                  <div className="space-y-3.5">
                    <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase">
                      Suggested Packing List
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {Object.keys(data.packing).map((category) => {
                        const items = data.packing[category] || [];
                        if (items.length === 0) return null;
                        return (
                          <div
                            key={category}
                            className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm"
                          >
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 capitalize">
                              {category}
                            </p>
                            <ul className="space-y-1.5">
                              {items.map((item: string, idx: number) => (
                                <li key={idx} className="text-xs font-medium text-slate-600 flex items-center gap-2">
                                  <div className="h-1 w-1 bg-primary rounded-full shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Travel Tips */}
                {data.tips && data.tips.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase">
                      Curated Travel Tips
                    </h3>
                    <div className="bg-slate-50 border border-slate-100/50 p-4 rounded-2xl space-y-2">
                      {data.tips.map((tip: string, idx: number) => (
                        <p key={idx} className="text-xs text-slate-600 font-medium leading-relaxed flex gap-2">
                          <span>💡</span>
                          <span>{tip}</span>
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ITINERARY TIMELINE TAB */}
            {activeTab === 'itinerary' && (
              <div className="animate-fade">
                <ItineraryTimeline itinerary={data.itinerary || []} onShowOnMap={handleShowOnMap} />
              </div>
            )}

            {/* HOTELS TAB */}
            {activeTab === 'hotels' && (
              <div className="space-y-4 animate-fade">
                {data.hotels && data.hotels.length > 0 ? (
                  data.hotels.map((hotel: any) => (
                    <HotelCard key={hotel.id} hotel={hotel} onShowOnMap={handleShowOnMap} />
                  ))
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400 bg-white border border-slate-100 rounded-2xl">
                    No hotels loaded.
                  </div>
                )}
              </div>
            )}

            {/* RESTAURANTS TAB */}
            {activeTab === 'restaurants' && (
              <div className="space-y-4 animate-fade">
                {data.restaurants && data.restaurants.length > 0 ? (
                  data.restaurants.map((restaurant: any) => (
                    <RestaurantCard
                      key={restaurant.id}
                      restaurant={restaurant}
                      onShowOnMap={handleShowOnMap}
                    />
                  ))
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400 bg-white border border-slate-100 rounded-2xl">
                    No cafes loaded.
                  </div>
                )}
              </div>
            )}

            {/* WEATHER TAB */}
            {activeTab === 'weather' && (
              <div className="animate-fade">
                <WeatherWidget weather={data.weather} />
              </div>
            )}
          </div>
        </div>

        {/* Footer Credit */}
        <div className="mt-12 pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase">
          <span>VoyageAI Shared Plan</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </section>

      {/* RIGHT PANEL MAP */}
      <section
        className={`w-full md:w-1/2 h-screen sticky top-0 bg-slate-100 ${
          showMobileMap ? 'block' : 'hidden md:block'
        }`}
      >
        <Map
          hotels={data.hotels || []}
          restaurants={data.restaurants || []}
          itinerary={data.itinerary || []}
          activeLocation={activeLocation}
        />
      </section>

      {/* MOBILE TOGGLE BUTTON */}
      <button
        onClick={() => setShowMobileMap(!showMobileMap)}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white rounded-full px-5 py-3 shadow-2xl flex items-center gap-2 text-xs font-bold md:hidden"
      >
        {showMobileMap ? (
          <>
            <Layers className="h-4 w-4" /> Show Details
          </>
        ) : (
          <>
            <MapIcon className="h-4 w-4" /> Show Map
          </>
        )}
      </button>
    </div>
  );
}
export const runtime = 'nodejs';
