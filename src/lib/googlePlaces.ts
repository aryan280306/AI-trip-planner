const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

export interface PlaceResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  priceLevel?: number;
  photoUrl?: string;
  phone?: string;
  website?: string;
  openingHours?: string[];
  types?: string[];
}

/**
 * Utility to construct Google Places Photo URL
 */
export const getPlacePhotoUrl = (photoReference: string | undefined, maxWidth: number = 400): string => {
  if (!photoReference) return '/placeholder-travel.jpg'; // We will create a local fallback if needed, but we'll use actual images where possible
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photoreference=${photoReference}&key=${GOOGLE_MAPS_API_KEY}`;
};

/**
 * Searches Google Places using Text Search
 */
export async function searchPlaces(query: string, type?: string): Promise<PlaceResult[]> {
  if (!GOOGLE_MAPS_API_KEY) {
    console.error('Google Maps API key is missing.');
    return [];
  }

  try {
    const url = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json');
    url.searchParams.append('query', query);
    if (type) {
      url.searchParams.append('type', type);
    }
    url.searchParams.append('key', GOOGLE_MAPS_API_KEY);

    const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
    if (!res.ok) {
      throw new Error(`Places Search failed with HTTP status ${res.status}`);
    }

    const data = await res.json();
    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      throw new Error(`Google Places API returned status: ${data.status} ${data.error_message || ''}`);
    }

    const results = data.results || [];
    
    // Map items
    return results.map((item: any) => {
      const photoRef = item.photos && item.photos[0] ? item.photos[0].photo_reference : undefined;
      return {
        id: item.place_id,
        name: item.name,
        address: item.formatted_address || '',
        lat: item.geometry?.location?.lat || 0,
        lng: item.geometry?.location?.lng || 0,
        rating: item.rating,
        priceLevel: item.price_level,
        photoUrl: photoRef ? getPlacePhotoUrl(photoRef) : undefined,
        types: item.types,
      };
    });
  } catch (error) {
    console.error(`Error searching places with query "${query}":`, error);
    return [];
  }
}

/**
 * Gets details for a place (e.g. website, phone, opening hours)
 */
export async function getPlaceDetails(placeId: string): Promise<Partial<PlaceResult>> {
  if (!GOOGLE_MAPS_API_KEY) {
    return {};
  }

  try {
    const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
    url.searchParams.append('place_id', placeId);
    url.searchParams.append('fields', 'formatted_phone_number,website,opening_hours');
    url.searchParams.append('key', GOOGLE_MAPS_API_KEY);

    const res = await fetch(url.toString(), { next: { revalidate: 86400 } });
    if (!res.ok) {
      throw new Error(`Places Details failed with HTTP status ${res.status}`);
    }

    const data = await res.json();
    if (data.status !== 'OK') {
      throw new Error(`Google Places Details returned status: ${data.status}`);
    }

    const result = data.result || {};
    return {
      phone: result.formatted_phone_number,
      website: result.website,
      openingHours: result.opening_hours?.weekday_text || undefined,
    };
  } catch (error) {
    console.error(`Error getting place details for placeId "${placeId}":`, error);
    return {};
  }
}

/**
 * Helper to fetch a list of places and enrich them with details (concurrently)
 */
export async function searchAndEnrichPlaces(query: string, limit: number = 3, type?: string): Promise<PlaceResult[]> {
  const basicResults = await searchPlaces(query, type);
  const selected = basicResults.slice(0, limit);
  
  const enriched = await Promise.all(
    selected.map(async (place) => {
      const details = await getPlaceDetails(place.id);
      return {
        ...place,
        ...details,
      };
    })
  );

  return enriched;
}
