const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

export interface WeatherInfo {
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
}

export async function fetchWeatherForDestination(destination: string): Promise<WeatherInfo | null> {
  if (!OPENWEATHER_API_KEY) {
    console.error('OpenWeather API Key is missing.');
    return null;
  }

  try {
    // 1. Fetch Current Weather
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(destination)}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    const currentRes = await fetch(currentUrl, { next: { revalidate: 1800 } }); // Cache for 30 minutes
    
    if (!currentRes.ok) {
      throw new Error(`Current weather response not OK: ${currentRes.statusText}`);
    }
    const currentData = await currentRes.json();

    // 2. Fetch 5-Day Forecast
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(destination)}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    const forecastRes = await fetch(forecastUrl, { next: { revalidate: 3600 } }); // Cache for 1 hour
    
    let forecastList: WeatherInfo['forecast'] = [];
    
    if (forecastRes.ok) {
      const forecastData = await forecastRes.json();
      
      // Filter list to get one forecast per day (OpenWeather 5-day returns 3-hour intervals)
      // We take the forecast closest to 12:00 PM each day
      const dailyForecasts: { [key: string]: any } = {};
      
      (forecastData.list || []).forEach((item: any) => {
        const dateStr = item.dt_txt.split(' ')[0]; // YYYY-MM-DD
        const timeStr = item.dt_txt.split(' ')[1]; // HH:MM:SS
        
        // If we don't have a forecast for this day yet, or if it's closer to noon (12:00:00), select it
        if (!dailyForecasts[dateStr] || timeStr === '12:00:00') {
          dailyForecasts[dateStr] = item;
        }
      });

      forecastList = Object.keys(dailyForecasts).map((date) => {
        const item = dailyForecasts[date];
        return {
          date,
          temp: Math.round(item.main.temp),
          description: item.weather[0]?.description || '',
          main: item.weather[0]?.main || 'Clear',
          icon: item.weather[0]?.icon || '01d',
        };
      }).slice(0, 5); // Keep top 5 days
    }

    return {
      current: {
        temp: Math.round(currentData.main.temp),
        feelsLike: Math.round(currentData.main.feels_like),
        humidity: currentData.main.humidity,
        windSpeed: currentData.wind?.speed || 0,
        description: currentData.weather[0]?.description || '',
        main: currentData.weather[0]?.main || 'Clear',
        icon: currentData.weather[0]?.icon || '01d',
      },
      forecast: forecastList,
    };
  } catch (error) {
    console.error(`Error fetching weather for destination "${destination}":`, error);
    return null;
  }
}
