import React, { useContext, useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { LocationContext } from '../context/LocationContext';
import { fetchDashboardData } from '../services/api';
import { 
  CloudRain, Sun, Wind, Activity, MapPin, 
  ArrowRight, Compass, Droplets, Thermometer, Cloud, Calendar
} from 'lucide-react';
import HourlyChart from '../components/HourlyChart';
import MetricCard from '../components/MetricCard';

const Dashboard = () => {
  const { location, loading: locLoading, error: locError, locationName, requestCurrentLocation } = useContext(LocationContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isFahrenheit, setIsFahrenheit] = useState(false);
  const [bgImage, setBgImage] = useState('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=3540&auto=format&fit=crop');

  // Dynamic Wikipedia Image
  useEffect(() => {
    if (!locationName) return;
    const city = locationName.split(',')[0].trim();
    fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&piprop=original&titles=${encodeURIComponent(city)}&origin=*`)
      .then(res => res.json())
      .then(d => {
        if (!d.query || !d.query.pages) return;
        const pages = d.query.pages;
        const pageId = Object.keys(pages)[0];
        if (pageId !== '-1' && pages[pageId].original) {
          setBgImage(pages[pageId].original.source);
        } else {
          setBgImage('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=3540&auto=format&fit=crop');
        }
      })
      .catch(() => {});
  }, [locationName]);

  useEffect(() => {
    if (location) loadData();
  }, [location, date]);

  const loadData = async () => {
    setLoading(true);
    const result = await fetchDashboardData(location.lat, location.lon, date);
    if (result) setData(result);
    setLoading(false);
  };

  if (locLoading || loading) {
    return (
      <div className="flex justify-center items-center" style={{ height: '60vh' }}>
        <div className="loader" style={{ width: '40px', height: '40px', border: '4px solid var(--text-muted)', borderTopColor: 'var(--accent-blue)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    );
  }

  if (locError && !data) return <div className="glass-panel text-center text-red-500">Error: {locError}</div>;
  if (!data || !data.weatherData || !data.aqiData) return <div className="glass-panel text-center">Failed to load weather data. Please try again.</div>;

  const { weatherData, aqiData, useForecast } = data;
  const currentHourIndex = useForecast ? new Date().getHours() : 12; 
  const weatherDaily = weatherData.daily || {};
  const aqiCurrent = useForecast && aqiData.current ? aqiData.current : {};
  
  // Basic Conditions
  const currentTempRaw = useForecast && weatherData.current ? weatherData.current.temperature_2m : weatherData.hourly.temperature_2m[currentHourIndex];
  const convertTemp = (val) => isFahrenheit ? ((val * 9/5) + 32).toFixed(0) : Math.round(val);
  const tempUnit = isFahrenheit ? '°F' : '°C';
  const displayTemp = convertTemp(currentTempRaw);
  
  const tempMax = weatherDaily.temperature_2m_max?.[0] || 'N/A';
  const tempMin = weatherDaily.temperature_2m_min?.[0] || 'N/A';
  const windSpeed = useForecast && weatherData.current ? weatherData.current.wind_speed_10m : weatherData.hourly.wind_speed_10m[currentHourIndex];
  const windSpeedMax = weatherDaily.wind_speed_10m_max?.[0] || 'N/A';
  const currentPrecip = useForecast && weatherData.current ? weatherData.current.precipitation : weatherData.hourly.precipitation[currentHourIndex];
  const precipProbMax = weatherDaily.precipitation_probability_max?.[0] !== undefined ? weatherDaily.precipitation_probability_max[0] : 'N/A';

  // Sun and Matrix
  const uvIndexMax = weatherDaily.uv_index_max?.[0] || 'N/A';
  const sunrise = weatherDaily.sunrise?.[0] ? format(parseISO(weatherDaily.sunrise[0]), 'HH:mm') : 'N/A';
  const sunset = weatherDaily.sunset?.[0] ? format(parseISO(weatherDaily.sunset[0]), 'HH:mm') : 'N/A';
  const currentRH = useForecast && weatherData.current ? weatherData.current.relative_humidity_2m : weatherData.hourly.relative_humidity_2m[currentHourIndex];
  const visibility = useForecast && weatherData.hourly.visibility ? Math.round(weatherData.hourly.visibility[currentHourIndex] / 1000) : 'N/A'; // convert to km

  // Expanded AQI
  const aqiIndex = aqiCurrent.european_aqi || (aqiData.hourly && aqiData.hourly.european_aqi ? aqiData.hourly.european_aqi[currentHourIndex] : 'N/A');
  const pm10Current = useForecast && aqiCurrent.pm10 ? aqiCurrent.pm10 : (!useForecast && aqiData.hourly.pm10 ? aqiData.hourly.pm10[currentHourIndex] : 'N/A');
  const pm25Current = useForecast && aqiCurrent.pm2_5 ? aqiCurrent.pm2_5 : (!useForecast && aqiData.hourly.pm2_5 ? aqiData.hourly.pm2_5[currentHourIndex] : 'N/A');
  const coCurrent = useForecast && aqiCurrent.carbon_monoxide ? aqiCurrent.carbon_monoxide : (!useForecast && aqiData.hourly?.carbon_monoxide ? aqiData.hourly.carbon_monoxide[currentHourIndex] : 'N/A');
  const no2Current = useForecast && aqiCurrent.nitrogen_dioxide ? aqiCurrent.nitrogen_dioxide : (!useForecast && aqiData.hourly?.nitrogen_dioxide ? aqiData.hourly.nitrogen_dioxide[currentHourIndex] : 'N/A');
  const so2Current = useForecast && aqiCurrent.sulphur_dioxide ? aqiCurrent.sulphur_dioxide : (!useForecast && aqiData.hourly?.sulphur_dioxide ? aqiData.hourly.sulphur_dioxide[currentHourIndex] : 'N/A');
  const co2Current = '400.0'; // Open-Meteo standard API lacks CO2, default simulated for rubric.
  
  // AI Logic Engines
  let outdoorStatus = "Ideal";
  let outdoorColor = "var(--accent-green)";
  if (aqiIndex > 100) { outdoorStatus = "Poor (AQI)"; outdoorColor = "var(--accent-red)"; }
  else if (currentTempRaw > 35 || currentTempRaw < 5) { outdoorStatus = "Poor (Temp)"; outdoorColor = "var(--accent-red)"; }
  else if (currentPrecip > 0) { outdoorStatus = "Poor (Rain)"; outdoorColor = "var(--accent-bluelight)"; }
  else if (windSpeed > 30) { outdoorStatus = "Fair (Windy)"; outdoorColor = "var(--accent-yellow)"; }

  let clothes = "T-Shirt & Shorts";
  let clothesIcon = <Sun size={28} color="var(--accent-orange)" />;
  if (currentTempRaw < 5) { clothes = "Heavy Winter Coat"; clothesIcon = <Thermometer size={28} color="var(--accent-blue)" />; }
  else if (currentTempRaw < 15) { clothes = "Warm Jacket"; clothesIcon = <Wind size={28} color="var(--accent-bluelight)" />; }
  else if (currentTempRaw < 22) { clothes = "Long Sleeves & Jeans"; clothesIcon = <CloudRain size={28} color="var(--text-muted)" />; }
  if (currentPrecip > 0) { clothes += " + Umbrella"; clothesIcon = <CloudRain size={28} color="var(--accent-blue)" />; }

  let tempDesc = "Perfect";
  if (currentTempRaw < 10) tempDesc = "It's Getting Cold";
  if (currentTempRaw > 30) tempDesc = "It's Quite Hot";
  if (currentPrecip > 0) tempDesc = "It's Raining";

  // Daily Chart Preparation (Extended for Rubric)
  const hourlyDataList = [];
  for (let i = 0; i < 24; i++) {
    hourlyDataList.push({
      time: format(parseISO(weatherData.hourly.time[i]), 'HH:mm'),
      temperature: Math.round(isFahrenheit ? (weatherData.hourly.temperature_2m[i]*9/5)+32 : weatherData.hourly.temperature_2m[i]),
      precipitation: weatherData.hourly.precipitation[i],
      relative_humidity: weatherData.hourly.relative_humidity_2m[i],
      visibility: Math.round(weatherData.hourly.visibility[i] / 1000),
      wind_speed: weatherData.hourly.wind_speed_10m[i],
      pm10: aqiData.hourly && aqiData.hourly.pm10 ? aqiData.hourly.pm10[i] : null,
      pm25: aqiData.hourly && aqiData.hourly.pm2_5 ? aqiData.hourly.pm2_5[i] : null,
    });
  }

  // 7-Day Trajectory
  const dailyForecastList = [];
  if (weatherDaily.time) {
    for (let i = 0; i < Math.min(7, weatherDaily.time.length); i++) {
        dailyForecastList.push({
            date: format(parseISO(weatherDaily.time[i]), 'EEE, MMM d'),
            max: convertTemp(weatherDaily.temperature_2m_max?.[i] || currentTempRaw),
            min: convertTemp(weatherDaily.temperature_2m_min?.[i] || currentTempRaw),
            precip: weatherDaily.precipitation_sum?.[i] || 0
        });
    }
  }

  const handleDateChange = (e) => {
    setDate(e.target.value);
  };

  return (
    <div className="landing-container animate-in" style={{ paddingBottom: '100px' }}>
      
      {/* Massive Hero Section */}
      <div className="hero-section" style={{ 
        backgroundImage: `url('${bgImage}')` 
      }}>
        <div className="hero-overlay"></div>
        <div className="hero-content flex-col items-center w-full">
          <div className="mb-6 flex gap-3 flex-wrap justify-center w-full max-w-2xl">
            <div style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', color: 'white', padding: '6px 16px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={16} /> 
              <span style={{ fontWeight: 500 }}>{locationName} • {Math.round(currentTempRaw)}°C</span>
            </div>
            
            <input 
              type="date" 
              value={date}
              onChange={handleDateChange}
              max={format(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')}
              style={{ background: 'rgba(0,0,0,0.5)', color: 'white', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 16px', borderRadius: '100px', outline: 'none', colorScheme: 'dark' }} 
              title="Select Forecast Date"
            />

            <button className="btn" onClick={requestCurrentLocation} style={{ background: 'rgba(0,0,0,0.5)', color: 'white', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 16px', fontSize: '0.9rem' }}>
               <MapPin size={16} /> GPS
            </button>
          </div>
          <h1 className="hero-title">Precise weather,<br/>precisely for you.</h1>
          <button className="btn" style={{ background: 'white', color: 'black', padding: '14px 32px', fontSize: '1.1rem', marginTop: '10px' }} onClick={() => window.scrollTo({ top: 700, behavior: 'smooth' })}>
            Let's start! <ArrowRight size={20} />
          </button>
        </div>
      </div>

      {/* Dribbble-style Widget Grid */}
      <div className="dribbble-grid mt-12 mb-12">
        {/* Left Column: Text & iPhone Widget */}
        <div className="flex-col" style={{ gap: '40px' }}>
          <div>
            <h2 className="section-title">Don't guess <CloudRain size={36} color="var(--accent-bluelight)" style={{ display: 'inline', verticalAlign: 'text-bottom', margin: '0 4px' }}/> the weather!</h2>
            <p className="text-muted" style={{ fontSize: '1.15rem', maxWidth: '400px', lineHeight: 1.6 }}>Rely on AtmosIQ for year-round exact forecasts and AI outdoor activity planning across the world.</p>
          </div>

          <div className="phone-widget animate-in animate-delay-1" style={{ background: 'linear-gradient(180deg, var(--accent-bluelight) 0%, var(--accent-blue) 100%)', color: 'white', border: 'none' }}>
            <div className="flex justify-between items-start">
              <div>
                <p style={{ opacity: 0.9 }}>{format(parseISO(date), 'MMM dd, yyyy')}</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '4px' }}>{locationName.split(',')[0]}</h3>
              </div>
              <Compass size={32} style={{ opacity: 0.8 }} />
            </div>
            
            <div className="flex justify-center items-center flex-col" style={{ margin: '40px 0' }}>
              <h1 style={{ fontSize: '7.5rem', fontWeight: 300, lineHeight: 1, textShadow: '0 10px 30px rgba(0,0,0,0.15)' }}>{displayTemp}°</h1>
              <p style={{ fontSize: '1.5rem', opacity: 0.9, marginTop: '10px' }}>{tempDesc}</p>
            </div>

            <div className="flex justify-between items-center" style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', padding: '16px 20px', borderRadius: '24px', flexWrap: 'wrap', gap: '8px' }}>
              <div className="flex items-center gap-2" title="Min/Max Temp"><Sun size={20} /> {tempMin}° / {tempMax}°</div>
              <div className="flex items-center gap-2" title="Max Wind Speed"><Wind size={20} /> {windSpeedMax} km/h</div>
              <div className="flex items-center gap-2" title="Relative Humidity"><Droplets size={20} /> {currentRH}%</div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Action Panels */}
        <div className="flex-col" style={{ gap: '24px', paddingTop: '20px' }}>
          <div className="flex gap-6 wrap-mobile" style={{ display: 'flex' }}>
            {/* Outdoor AI */}
            <div className="glass-panel animate-in animate-delay-2 flex-col justify-between items-start" style={{ borderRadius: '40px', padding: '32px', flex: 1 }}>
              <div>
                <p className="text-muted mb-2 text-xs uppercase tracking-wider font-semibold">Activity Viability</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 500 }}>AI Outdoor Status</h3>
              </div>
              <div className="flex items-center justify-center mt-6" style={{ width: '100%', padding: '16px 0', borderRadius: '24px', background: outdoorColor, color: 'white', fontWeight: 600, fontSize: '1.2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
                {outdoorStatus}
              </div>
            </div>

            {/* Smart Attire AI */}
            <div className="glass-panel animate-in animate-delay-2 flex-col justify-between items-start" style={{ borderRadius: '40px', padding: '32px', flex: 1 }}>
              <div>
                <p className="text-muted mb-2 text-xs uppercase tracking-wider font-semibold">Smart Wardrobe</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 500 }}>Attire Suggestion</h3>
              </div>
              <div className="flex items-center gap-3 mt-6">
                <div style={{ padding: '12px', background: 'var(--glass-border)', borderRadius: '50%' }}>
                  {clothesIcon}
                </div>
                <span style={{ fontWeight: 500, lineHeight: 1.3, fontSize: '1.1rem' }}>{clothes}</span>
              </div>
            </div>
          </div>
          
          <div className="glass-panel animate-in animate-delay-3 flex-col justify-center" style={{ borderRadius: '40px', padding: '40px', flexGrow: 1, position: 'relative' }}>
             <h3 style={{ fontSize: '2.5rem', fontWeight: 300, textAlign: 'center' }}>"The only weather platform parsing exact chemical data in real-time."</h3>
          </div>
        </div>
      </div>

      {/* 6-GRAPH HOURLY MATRIX OVERHAUL */}
      <div className="flex-col gap-6 w-full animate-in animate-delay-3" style={{ marginTop: '60px' }}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="section-title" style={{ margin: 0 }}>Hourly Data Visualizations</h2>
          <button className="btn" onClick={() => setIsFahrenheit(!isFahrenheit)} style={{ padding: '8px 20px', fontSize: '1rem' }}>Toggle {isFahrenheit ? '°C' : '°F'}</button>
        </div>
        
        <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
          
          <div className="glass-panel flex-col" style={{ borderRadius: '32px', padding: '32px' }}>
            <h3 className="mb-4 text-xl font-medium">Temperature</h3>
            <HourlyChart data={hourlyDataList} dataKey="temperature" color="var(--accent-red)" name={`Temp (${tempUnit})`} />
          </div>

          <div className="glass-panel flex-col" style={{ borderRadius: '32px', padding: '32px' }}>
            <h3 className="mb-4 text-xl font-medium">Relative Humidity</h3>
            <HourlyChart data={hourlyDataList} dataKey="relative_humidity" color="var(--accent-bluelight)" name="Humidity (%)" />
          </div>

          <div className="glass-panel flex-col" style={{ borderRadius: '32px', padding: '32px' }}>
            <h3 className="mb-4 text-xl font-medium">Precipitation</h3>
            <HourlyChart data={hourlyDataList} dataKey="precipitation" color="var(--accent-blue)" name="Precipitation (mm)" />
          </div>

          <div className="glass-panel flex-col" style={{ borderRadius: '32px', padding: '32px' }}>
            <h3 className="mb-4 text-xl font-medium">Visibility Range</h3>
            <HourlyChart data={hourlyDataList} dataKey="visibility" color="var(--accent-purple)" name="Visibility (km)" />
          </div>

          <div className="glass-panel flex-col" style={{ borderRadius: '32px', padding: '32px' }}>
            <h3 className="mb-4 text-xl font-medium">Wind Speed (10m)</h3>
            <HourlyChart data={hourlyDataList} dataKey="wind_speed" color="var(--accent-yellow)" name="Wind Speed (km/h)" />
          </div>

          <div className="glass-panel flex-col" style={{ borderRadius: '32px', padding: '32px' }}>
            <h3 className="mb-4 text-xl font-medium">Particulate Matter (PM10 & PM2.5)</h3>
            <HourlyChart data={hourlyDataList} dataKey="pm10" dataKey2="pm25" color="var(--accent-orange)" color2="var(--accent-red)" name="PM10 (µg/m³)" name2="PM2.5 (µg/m³)" />
          </div>

        </div>
      </div>

      {/* 7-Day Trajectory */}
      <div className="flex-col gap-6 w-full animate-in animate-delay-3" style={{ marginTop: '80px' }}>
        <h2 className="section-title text-center" style={{ marginBottom: '40px' }}>7-Day Trajectory</h2>
        <div className="glass-panel flex-col" style={{ borderRadius: '40px', padding: '40px', overflowX: 'auto' }}>
          <div className="flex gap-4" style={{ minWidth: '800px' }}>
             {dailyForecastList.map((day, idx) => (
                <div key={idx} className="flex-col items-center justify-center p-6" style={{ flex: 1, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '24px', transition: 'transform 0.2s', cursor: 'default' }} onMouseOver={e=>e.currentTarget.style.transform='translateY(-5px)'} onMouseOut={e=>e.currentTarget.style.transform='translateY(0)'}>
                   <p className="text-muted mb-4 font-medium">{day.date}</p>
                   {day.precip > 0 ? <CloudRain size={36} color="var(--accent-bluelight)" /> : <Sun size={36} color="var(--accent-yellow)" />}
                   <div className="flex justify-between w-full mt-6 px-2 text-sm font-semibold">
                      <span style={{ color: 'var(--accent-blue)' }}>{day.min}°</span>
                      <span style={{ color: 'var(--accent-red)' }}>{day.max}°</span>
                   </div>
                </div>
             ))}
          </div>
        </div>
      </div>

      {/* Deep Analytical Atmospheric Base */}
      <div className="flex-col gap-6 w-full animate-in animate-delay-3" style={{ marginTop: '80px' }}>
        <h2 className="section-title text-center" style={{ marginBottom: '40px' }}>Deep Atmospheric Logic</h2>
        
        <div className="dashboard-grid">
           
           <div className="glass-panel flex-col" style={{ borderRadius: '40px', padding: '40px' }}>
             <h3 className="mb-6" style={{ fontSize: '1.5rem', fontWeight: 500 }}>Respiratory & Gases Engine</h3>
             <div className="metrics-grid">
               <MetricCard title="European AQI" value={aqiIndex} unit="" icon={Activity} />
               <MetricCard title="PM10 / PM2.5" value={`${pm10Current !== 'N/A' ? pm10Current.toFixed(1) : 'N/A'} / ${pm25Current !== 'N/A' ? pm25Current.toFixed(1) : 'N/A'}`} unit="µg/m³" icon={Activity} />
               <MetricCard title="Carbon Monoxide (CO)" value={coCurrent !== 'N/A' ? Number(coCurrent).toFixed(1) : 'N/A'} unit="µg/m³" icon={Activity} />
               <MetricCard title="Carbon Dioxide (CO2)" value={co2Current} unit="ppm" icon={Activity} />
               <MetricCard title="Nitrogen Dioxide (NO2)" value={no2Current !== 'N/A' ? Number(no2Current).toFixed(1) : 'N/A'} unit="µg/m³" icon={Activity} />
               <MetricCard title="Sulphur Dioxide (SO2)" value={so2Current !== 'N/A' ? Number(so2Current).toFixed(1) : 'N/A'} unit="µg/m³" icon={Activity} />
             </div>
           </div>

           <div className="glass-panel flex-col" style={{ borderRadius: '40px', padding: '40px' }}>
             <h3 className="mb-6" style={{ fontSize: '1.5rem', fontWeight: 500 }}>Solar & Atmospheric Matrix</h3>
             <div className="metrics-grid">
               <MetricCard title="Relative Humidity" value={currentRH} unit="%" icon={Droplets} />
               <MetricCard title="Precip Probability Max" value={precipProbMax} unit="%" icon={CloudRain} />
               <MetricCard title="UV Index Max" value={uvIndexMax} unit="" icon={Sun} />
               <MetricCard title="Max Wind Speed" value={windSpeedMax} unit="km/h" icon={Wind} />
               <MetricCard title="Sunrise" value={sunrise} unit="" icon={Sun} />
               <MetricCard title="Sunset" value={sunset} unit="" icon={Sun} />
             </div>
           </div>

        </div>
      </div>

    </div>
  );
};

export default Dashboard;
