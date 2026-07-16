import { NextRequest, NextResponse } from 'next/server';
import { genAI, DEFAULT_GEMINI_MODEL } from '@/lib/gemini';
import { searchAndEnrichPlaces } from '@/lib/googlePlaces';
import { fetchWeatherForDestination } from '@/lib/openWeather';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { source, destination, duration, travellers, budget, season, interests } = body;

    if (!destination || !duration || !travellers || !budget) {
      return NextResponse.json(
        { error: 'Destination, duration, travellers, and budget are required.' },
        { status: 400 }
      );
    }

    // 1. Define instructions and prompt
    const systemInstruction = `You are an expert travel planner. You generate custom, unique travel itineraries in JSON format.
You must return only a JSON object matching this schema:
{
  "title": "String - Descriptive title for the trip",
  "destination": "String - The destination name",
  "source": "String - The source city",
  "budget": "String - Low, Moderate, or Luxury",
  "durationDays": Number - Number of days,
  "travellers": Number - Number of travellers,
  "packing": {
    "clothing": ["String"],
    "gear": ["String"],
    "toiletries": ["String"],
    "essentials": ["String"]
  },
  "itinerary": [
    {
      "day": Number,
      "title": "String - Day highlight",
      "activities": [
        {
          "time": "String - Time of day (e.g. 09:00 AM)",
          "name": "String - Activity name",
          "description": "String - Detailed activity details",
          "lat": Number - Real physical latitude of this activity,
          "lng": Number - Real physical longitude of this activity
        }
      ]
    }
  ],
  "tips": ["String - Travel tips"],
  "estimatedCost": {
    "transportation": Number - estimate in USD,
    "hotel": Number - estimate in USD,
    "food": Number - estimate in USD,
    "activities": Number - estimate in USD,
    "miscellaneous": Number - estimate in USD,
    "total": Number - sum of all costs
  }
}

Important Rules:
- The itinerary must be highly specific to the destination. For example, if destination is Jaipur, include Hawa Mahal, Amer Fort, etc. If Leh, include Pangong, Khardung La, Nubra Valley.
- Every activity MUST have actual real-world coordinates (latitude and longitude).
- Do not output markdown. Output only the raw JSON.
- Calculate realistic costs based on the duration, number of travellers, and budget level (Low, Moderate, Luxury).`;

    const prompt = `Generate a trip itinerary from ${source || 'home'} to ${destination} for ${duration} days, for ${travellers} travellers, with a ${budget} budget, during the ${season || 'current'} season. The travellers' interests are: ${interests ? interests.join(', ') : 'general sightseeing'}.`;

    // 2. Query Gemini with resilient fallback models to handle 503 load spikes
    let responseText = '';
    const modelsToTry = [DEFAULT_GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`Attempting itinerary generation with model: "${modelName}"...`);
        const modelClient = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            responseMimeType: 'application/json',
          },
          systemInstruction,
        });

        const result = await modelClient.generateContent(prompt);
        const text = result.response.text();
        if (text) {
          responseText = text;
          console.log(`✓ Successful generation using model: "${modelName}"`);
          break;
        }
      } catch (err: any) {
        console.warn(`✗ Model "${modelName}" failed:`, err.message || err);
        lastError = err;
      }
    }

    if (!responseText) {
      console.error('All model attempts failed for itinerary generation.');
      return NextResponse.json(
        { error: `Itinerary generation failed. API details: ${lastError?.message || 'Unknown downstream error'}` },
        { status: 502 }
      );
    }

    let geminiData: any = {};
    try {
      geminiData = JSON.parse(responseText);
    } catch (parseErr) {
      console.error('Failed to parse Gemini response JSON:', responseText);
      return NextResponse.json(
        { error: 'Failed to format the itinerary structure correctly. Please retry.' },
        { status: 500 }
      );
    }

    // 3. Query OpenWeather API for current & forecast weather
    const weatherData = await fetchWeatherForDestination(destination);

    // 4. Query Google Places API for hotels matching budget
    let hotelQuery = `hotels in ${destination}`;
    if (budget.toLowerCase() === 'low') {
      hotelQuery = `budget hostels and guesthouses in ${destination}`;
    } else if (budget.toLowerCase() === 'luxury') {
      hotelQuery = `luxury 5 star resorts hotels in ${destination}`;
    }
    const hotels = await searchAndEnrichPlaces(hotelQuery, 3);

    // 5. Query Google Places API for restaurants matching budget & interests
    let restaurantQuery = `best restaurants in ${destination}`;
    if (budget.toLowerCase() === 'low') {
      restaurantQuery = `cheap local street food in ${destination}`;
    } else if (budget.toLowerCase() === 'luxury') {
      restaurantQuery = `fine dining restaurants in ${destination}`;
    }
    const restaurants = await searchAndEnrichPlaces(restaurantQuery, 3);

    // 6. Combine all live data
    const enrichedTrip = {
      ...geminiData,
      weather: weatherData,
      hotels: hotels.map((h) => ({
        id: h.id,
        name: h.name,
        address: h.address,
        lat: h.lat,
        lng: h.lng,
        rating: h.rating || 4,
        priceLevel: h.priceLevel || (budget.toLowerCase() === 'low' ? 1 : budget.toLowerCase() === 'luxury' ? 4 : 2),
        photoUrl: h.photoUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=600&auto=format&fit=crop',
        phone: h.phone || 'N/A',
        website: h.website || '#',
        amenities: h.types ? h.types.slice(0, 4).map(t => t.replace(/_/g, ' ')) : ['WiFi', 'Parking', 'AC', 'Room Service'],
      })),
      restaurants: restaurants.map((r) => ({
        id: r.id,
        name: r.name,
        address: r.address,
        lat: r.lat,
        lng: r.lng,
        rating: r.rating || 4.2,
        priceLevel: r.priceLevel || (budget.toLowerCase() === 'low' ? 1 : budget.toLowerCase() === 'luxury' ? 4 : 2),
        photoUrl: r.photoUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop',
        phone: r.phone || 'N/A',
        website: r.website || '#',
        cuisine: r.types ? r.types.slice(0, 3).map(t => t.replace(/_/g, ' ')).join(', ') : 'Local Cuisine',
        openingHours: r.openingHours || ['Open daily'],
      })),
    };

    return NextResponse.json(enrichedTrip);
  } catch (error: any) {
    console.error('Error generating trip:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate trip' },
      { status: 500 }
    );
  }
}
