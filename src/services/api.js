import axios from 'axios';
import { format, isFuture, isToday, addDays } from 'date-fns';

const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_API = 'https://archive-api.open-meteo.com/v1/archive';
const AQI_API = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const AQI_ARCHIVE_API = 'https://archive-api.open-meteo.com/v1/archive'; // Actually AQI might just use the same or we use the specific air-quality endpoint since open-meteo AQI endpoint handles past dates too.

// Using standard air-quality API handles past and future dates seamlessly
const safeFetch = async (url, params) => {
  try {
    const res = await axios.get(url, { params });
    return res.data;
  } catch (err) {
    console.error(`Error fetching from ${url}`, err);
    return null;
  }
};

export const fetchDashboardData = async (lat, lon, dateStr) => {
  // dateStr is 'YYYY-MM-DD'
  const dateObj = new Date(dateStr);
  const useForecast = isToday(dateObj) || isFuture(dateObj);
  
  const weatherApiUrl = useForecast ? FORECAST_API : ARCHIVE_API;
  const endDateStr = useForecast ? format(addDays(dateObj, 6), 'yyyy-MM-dd') : dateStr;
  
  // Weather metrics
  const weatherParams = {
    latitude: lat,
    longitude: lon,
    start_date: dateStr,
    end_date: endDateStr,
    hourly: 'temperature_2m,relative_humidity_2m,precipitation,visibility,wind_speed_10m',
    daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,uv_index_max',
    timezone: 'auto'
  };

  // Archive API uses precipitation_sum instead of probability max, and might not have uv_index_max
  if (!useForecast) {
    weatherParams.daily = 'temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,wind_speed_10m_max';
  } else {
    weatherParams.current = 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m';
  }

  // Air quality metrics
  const aqiParams = {
    latitude: lat,
    longitude: lon,
    start_date: dateStr,
    end_date: dateStr, // Limit AQI fetch to singular day to prevent 400 error
    hourly: 'pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide',
    timezone: 'auto'
  };

  if (useForecast) {
    aqiParams.current = 'european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide';
  }

  const [weatherData, aqiData] = await Promise.all([
    safeFetch(weatherApiUrl, weatherParams),
    safeFetch(AQI_API, aqiParams)
  ]);

  return { weatherData, aqiData, useForecast };
};

export const fetchHistoricalData = async (lat, lon, startDate, endDate) => {
  const weatherParams = {
    latitude: lat,
    longitude: lon,
    start_date: startDate,
    end_date: endDate,
    daily: 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,sunrise,sunset,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant',
    timezone: 'Asia/Kolkata' // IST requested for sunrise/sunset
  };

  const aqiParams = {
    latitude: lat,
    longitude: lon,
    start_date: startDate,
    end_date: endDate,
    hourly: 'pm10,pm2_5',
    timezone: 'Asia/Kolkata'
  };

  const [weatherData, aqiData] = await Promise.all([
    safeFetch(ARCHIVE_API, weatherParams),
    safeFetch(AQI_API, aqiParams)
  ]);

  if (!weatherData) return null;

  return { weatherData, aqiData };
};
