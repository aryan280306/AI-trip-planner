'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface Location {
  name: string;
  lat: number;
  lng: number;
  type: 'hotel' | 'restaurant' | 'activity';
  day?: number;
  rating?: number;
}

interface MapProps {
  hotels: any[];
  restaurants: any[];
  itinerary: any[];
  activeLocation: { lat: number; lng: number; name: string } | null;
}

export default function Map({ hotels, restaurants, itinerary, activeLocation }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [scriptError, setScriptError] = useState(false);
  const googleMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  // Load Google Maps Script
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ((window as any).google && (window as any).google.maps) {
      setMapLoaded(true);
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.error('Google Maps API key is missing');
      setScriptError(true);
      return;
    }

    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      existingScript.addEventListener('load', () => setMapLoaded(true));
      existingScript.addEventListener('error', () => setScriptError(true));
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    
    script.addEventListener('load', () => setMapLoaded(true));
    script.addEventListener('error', () => setScriptError(true));
    
    document.head.appendChild(script);
  }, []);

  // Initialize and Update Map
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !(window as any).google) return;

    const maps = (window as any).google.maps;

    // 1. Compile all coordinates
    const locations: Location[] = [];

    // Add hotels
    hotels.forEach((h) => {
      if (h.lat && h.lng) {
        locations.push({
          name: h.name,
          lat: Number(h.lat),
          lng: Number(h.lng),
          type: 'hotel',
          rating: h.rating,
        });
      }
    });

    // Add restaurants
    restaurants.forEach((r) => {
      if (r.lat && r.lng) {
        locations.push({
          name: r.name,
          lat: Number(r.lat),
          lng: Number(r.lng),
          type: 'restaurant',
          rating: r.rating,
        });
      }
    });

    // Add activities chronologically
    const activityPathCoords: { lat: number; lng: number }[] = [];
    itinerary.forEach((day: any) => {
      (day.activities || []).forEach((act: any) => {
        if (act.lat && act.lng) {
          locations.push({
            name: act.name,
            lat: Number(act.lat),
            lng: Number(act.lng),
            type: 'activity',
            day: day.day,
          });
          activityPathCoords.push({ lat: Number(act.lat), lng: Number(act.lng) });
        }
      });
    });

    // 2. Init Map if not exists
    if (!googleMapRef.current) {
      googleMapRef.current = new maps.Map(mapRef.current, {
        zoom: 12,
        center: locations[0] ? { lat: locations[0].lat, lng: locations[0].lng } : { lat: 0, lng: 0 },
        mapTypeControl: false,
        fullscreenControl: false,
        streetViewControl: false,
        styles: [
          {
            featureType: 'administrative',
            elementType: 'geometry',
            stylers: [{ visibility: 'on' }],
          },
          {
            featureType: 'poi',
            stylers: [{ visibility: 'off' }], // Clean map, hides general landmarks
          },
          {
            featureType: 'road',
            elementType: 'geometry',
            stylers: [{ lightness: 20 }],
          },
          {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#e0f2fe' }], // Light blue water
          },
        ],
      });
    }

    const mapInstance = googleMapRef.current;

    // 3. Clear existing markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // 4. Draw Markers
    const bounds = new maps.LatLngBounds();
    const infoWindow = new maps.InfoWindow();

    locations.forEach((loc) => {
      const position = { lat: loc.lat, lng: loc.lng };
      bounds.extend(position);

      // Customize markers depending on type
      let markerColor = '0284c7'; // default blue
      let label = '';
      
      if (loc.type === 'hotel') {
        markerColor = '0ea5e9'; // soft light blue
        label = 'H';
      } else if (loc.type === 'restaurant') {
        markerColor = 'ef4444'; // warm red
        label = 'R';
      } else if (loc.type === 'activity') {
        markerColor = '10b981'; // emerald green
        label = loc.day ? String(loc.day) : 'A';
      }

      const marker = new maps.Marker({
        position,
        map: mapInstance,
        title: loc.name,
        label: {
          text: label,
          color: 'white',
          fontSize: '10px',
          fontWeight: 'bold',
        },
        icon: {
          path: maps.SymbolPath.BACKWARD_CLOSED_ARROW,
          fillColor: `#${markerColor}`,
          fillOpacity: 0.9,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 6,
        },
      });

      marker.addListener('click', () => {
        infoWindow.setContent(`
          <div style="padding: 8px; font-family: sans-serif; font-size: 12px; color: #1e293b;">
            <p style="font-weight: bold; margin: 0 0 4px 0;">${loc.name}</p>
            <p style="margin: 0; color: #64748b; font-size: 10px;">
              ${loc.type.charAt(0).toUpperCase() + loc.type.slice(1)} 
              ${loc.rating ? `• ★ ${loc.rating}` : ''}
              ${loc.day ? `• Day ${loc.day}` : ''}
            </p>
          </div>
        `);
        infoWindow.open(mapInstance, marker);
      });

      markersRef.current.push(marker);
    });

    // 5. Fit bounds if locations present
    if (locations.length > 0) {
      mapInstance.fitBounds(bounds);
      
      // Prevent zooming too far in on single marker bounds
      const listener = maps.event.addListener(mapInstance, 'bounds_changed', () => {
        if (mapInstance.getZoom() > 15) {
          mapInstance.setZoom(14);
        }
        maps.event.removeListener(listener);
      });
    }

    // 6. Draw Polyline Route for activities
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
    }

    if (activityPathCoords.length > 1) {
      polylineRef.current = new maps.Polyline({
        path: activityPathCoords,
        geodesic: true,
        strokeColor: '#0284c7', // Sky Blue Route
        strokeOpacity: 0.65,
        strokeWeight: 3.5,
      });
      polylineRef.current.setMap(mapInstance);
    }
  }, [mapLoaded, hotels, restaurants, itinerary]);

  // Handle active re-centering on tab clicked
  useEffect(() => {
    if (!googleMapRef.current || !activeLocation || !(window as any).google) return;
    
    const maps = (window as any).google.maps;
    const center = { lat: activeLocation.lat, lng: activeLocation.lng };
    
    googleMapRef.current.panTo(center);
    googleMapRef.current.setZoom(15);
    
    const activeInfoWindow = new maps.InfoWindow({
      content: `
        <div style="padding: 6px; font-family: sans-serif; font-size: 11px; color: #0284c7; font-weight: bold;">
          📍 ${activeLocation.name}
        </div>
      `,
    });
    
    // Find matching marker to anchor
    const marker = markersRef.current.find(
      (m) =>
        Math.abs(m.getPosition().lat() - activeLocation.lat) < 0.0001 &&
        Math.abs(m.getPosition().lng() - activeLocation.lng) < 0.0001
    );

    if (marker) {
      activeInfoWindow.open(googleMapRef.current, marker);
    }
  }, [activeLocation]);

  if (scriptError) {
    return (
      <div className="h-full w-full bg-slate-100 flex items-center justify-center text-slate-400 p-8 text-center text-xs font-semibold">
        Failed to load map canvas. Ensure process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is active.
      </div>
    );
  }

  return (
    <div className="h-full w-full relative">
      {!mapLoaded && (
        <div className="absolute inset-0 bg-slate-50 flex items-center justify-center text-slate-400 text-xs font-semibold gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" /> Loading maps canvas...
        </div>
      )}
      <div ref={mapRef} className="h-full w-full" />
    </div>
  );
}
export const runtime = 'nodejs';
