import React, { useState, useContext, useEffect } from 'react';
import { format, subDays, parseISO, differenceInDays } from 'date-fns';
import { LocationContext } from '../context/LocationContext';
import { fetchHistoricalData } from '../services/api';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Brush, Legend, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { Calendar, Search } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="font-bold mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color, margin: 0, fontSize: '0.875rem' }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Historical = () => {
  const { location, loading: locLoading, error: locError } = useContext(LocationContext);
  const maxAllowedDate = format(subDays(new Date(), 5), 'yyyy-MM-dd');
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 35), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(maxAllowedDate);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    if (location) {
      handleSearch();
    }
  }, [location]);

  const handleSearch = async () => {
    if (!location) return;
    
    // Validate range
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) {
      setErrorMsg("Start date cannot be after end date.");
      return;
    }
    if (differenceInDays(new Date(), start) > 730) {
      setErrorMsg("Maximum historical range is 2 years (730 days).");
      return;
    }
    
    setErrorMsg(null);
    setLoading(true);
    const result = await fetchHistoricalData(location.lat, location.lon, startDate, endDate);
    if (result) {
      formatChartData(result);
    } else {
      setErrorMsg("Failed to fetch historical data.");
    }
    setLoading(false);
  };

  const formatChartData = ({ weatherData, aqiData }) => {
    const daily = weatherData?.daily || {};
    const chartData = [];
    
    if (daily.time) {
      for (let i = 0; i < daily.time.length; i++) {
        // Sunrise/sunset in IST (handled via Asia/Kolkata timezone in API param)
        let sunriseDec = null;
        let sunsetDec = null;
        if (daily.sunrise[i]) {
          const sr = parseISO(daily.sunrise[i]);
          sunriseDec = Number((sr.getHours() + sr.getMinutes() / 60).toFixed(2));
        }
        if (daily.sunset[i]) {
          const ss = parseISO(daily.sunset[i]);
          sunsetDec = Number((ss.getHours() + ss.getMinutes() / 60).toFixed(2));
        }

        chartData.push({
          date: format(parseISO(daily.time[i]), 'MMM dd'),
          tempMean: daily.temperature_2m_mean[i],
          tempMax: daily.temperature_2m_max[i],
          tempMin: daily.temperature_2m_min[i],
          precipitation: daily.precipitation_sum[i],
          windMax: daily.wind_speed_10m_max[i],
          windDir: daily.wind_direction_10m_dominant[i],
          sunrise: sunriseDec,
          sunset: sunsetDec,
        });
      }
    }

    // Merge AQI data which might be hourly. We need to compute daily averages for the trend lines.
    if (aqiData?.hourly?.time) {
      const aqiDailyMap = {};
      
      for (let i = 0; i < aqiData.hourly.time.length; i++) {
        const dStr = aqiData.hourly.time[i].split('T')[0];
        if (!aqiDailyMap[dStr]) {
          aqiDailyMap[dStr] = { pm10Sum: 0, pm25Sum: 0, count: 0 };
        }
        aqiDailyMap[dStr].pm10Sum += aqiData.hourly.pm10[i] || 0;
        aqiDailyMap[dStr].pm25Sum += aqiData.hourly.pm2_5[i] || 0;
        aqiDailyMap[dStr].count += 1;
      }
      
      chartData.forEach(cd => {
        // We need original 'yyyy-MM-dd' to match. 
        // A hack is to parse back or regenerate the date string.
        // But let's build an array of dates directly.
      });
      // Better way: map by index mapping
      let aqiIndex = 0;
      for (let i = 0; i < chartData.length; i++) {
        let pm10Daily = 0;
        let pm25Daily = 0;
        for (let h = 0; h < 24; h++) {
          if (aqiData.hourly.pm10[aqiIndex] !== undefined) {
             pm10Daily += aqiData.hourly.pm10[aqiIndex];
             pm25Daily += aqiData.hourly.pm2_5[aqiIndex];
          }
          aqiIndex++;
        }
        chartData[i].pm10 = Number((pm10Daily / 24).toFixed(1));
        chartData[i].pm25 = Number((pm25Daily / 24).toFixed(1));
      }
    }

    setData(chartData);
  };

  const formatHours = (val) => {
    if (!val) return '';
    const h = Math.floor(val);
    const m = Math.round((val - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  if (locLoading) return <div className="loading-container glass-panel"><div className="spinner"></div><p>Acquiring Location...</p></div>;

  return (
    <div className="landing-container flex-col animate-in" style={{ paddingBottom: '100px' }}>
      <div className="glass-panel flex-col mb-12" style={{ borderRadius: '40px', padding: '50px' }}>
        <h1 className="hero-title flex items-center gap-4" style={{ fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', textAlign: 'left', margin: 0, paddingBottom: '10px' }}>
          <Calendar size={48} color="var(--accent-blue)" /> Historical Trends Analyzer
        </h1>
        <p className="text-muted" style={{ fontSize: '1.25rem', maxWidth: '600px' }}>Analyze up to 2 years of localized meteorological data with extreme precision.</p>
        
        <div className="control-panel mt-4">
          <label className="flex items-center gap-2 font-medium">
            Start:
            <input type="date" className="input-field" value={startDate} max={maxAllowedDate} onChange={e => setStartDate(e.target.value)} />
          </label>
          <label className="flex items-center gap-2 font-medium">
            End:
            <input type="date" className="input-field" value={endDate} max={maxAllowedDate} onChange={e => setEndDate(e.target.value)} />
          </label>
          <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>
            {loading ? 'Analyzing...' : <><Search size={18} /> Analyze Range</>}
          </button>
        </div>
        {errorMsg && <p className="badge badge-red mt-4" style={{ display: 'inline-block' }}>{errorMsg}</p>}
      </div>

      {data && (
        <div className="flex-col" style={{ gap: '32px' }}>
          {/* Temperature Chart */}
          <div className="glass-panel animate-in animate-delay-1" style={{ borderRadius: '40px', padding: '40px' }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 500, marginBottom: '24px' }}>Temperature Trends (°C)</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
                <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fill: 'var(--text-muted)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="tempMax" name="Max Temp" stroke="#ef4444" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="tempMean" name="Mean Temp" stroke="#eab308" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="tempMin" name="Min Temp" stroke="#38bdf8" dot={false} strokeWidth={2} />
                  <Brush dataKey="date" height={20} stroke="var(--chart-brush-stroke)" fill="var(--chart-brush-fill)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Precipitation Chart */}
          <div className="glass-panel animate-in animate-delay-2" style={{ borderRadius: '40px', padding: '40px' }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 500, marginBottom: '24px' }}>Precipitation Totals (mm)</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
                <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fill: 'var(--text-muted)' }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--chart-cursor)' }} />
                  <Bar dataKey="precipitation" name="Precipitation" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Brush dataKey="date" height={20} stroke="var(--chart-brush-stroke)" fill="var(--chart-brush-fill)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="dribbble-grid">
            {/* Sun Cycle Chart */}
            <div className="glass-panel animate-in animate-delay-3" style={{ borderRadius: '40px', padding: '40px' }}>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 500 }}>Sun Cycle (IST Timeline)</h3>
              <p className="text-muted mb-6" style={{ fontSize: '1rem' }}>Values mapped to 24-hour decimal clock</p>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
                  <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                    <YAxis 
                      tick={{ fill: 'var(--text-muted)' }} 
                      domain={[0, 24]} 
                      tickFormatter={(val) => `${val}:00`}
                    />
                    <Tooltip content={<CustomTooltip />} formatter={(val) => formatHours(val)} />
                    <Legend />
                    <Line type="stepAfter" dataKey="sunrise" name="Sunrise Time" stroke="#fcd34d" dot={false} strokeWidth={2} />
                    <Line type="stepAfter" dataKey="sunset" name="Sunset Time" stroke="#f97316" dot={false} strokeWidth={2} />
                    <Brush dataKey="date" height={15} stroke="rgba(255, 255, 255, 0.2)" fill="rgba(15, 23, 42, 0.8)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Air Quality (PM10/2.5) */}
            <div className="glass-panel animate-in animate-delay-3" style={{ borderRadius: '40px', padding: '40px' }}>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 500, marginBottom: '24px' }}>Air Quality Trends (Daily Avg)</h3>
              <div style={{ height: '275px' }}>
                <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
                  <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                    <YAxis tick={{ fill: 'var(--text-muted)' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line type="monotone" dataKey="pm10" name="PM10 (µg/m³)" stroke="#f97316" dot={false} strokeWidth={2} />
                    <Line type="monotone" dataKey="pm25" name="PM2.5 (µg/m³)" stroke="#ef4444" dot={false} strokeWidth={2} />
                    <Brush dataKey="date" height={15} stroke="rgba(255, 255, 255, 0.2)" fill="rgba(15, 23, 42, 0.8)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          
          {/* Wind Speed and Direction Plot */}
          <div className="glass-panel animate-in animate-delay-3" style={{ borderRadius: '40px', padding: '40px' }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 500, marginBottom: '24px' }}>Wind Analysis (Max Speed & Dominant Direction)</h3>
            <p className="text-xs text-muted mb-4">Wind speed mapped against its direction (0=N, 90=E, 180=S, 270=W)</p>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis 
                    dataKey="date" 
                    type="category" 
                    name="Date"
                    tick={{ fill: 'var(--text-muted)' }} 
                  />
                  <YAxis 
                    dataKey="windDir" 
                    type="number" 
                    name="Direction (°)" 
                    domain={[0, 360]} 
                    tickFormatter={(val) => {
                      if (val===0 || val===360) return 'N';
                      if (val===90) return 'E';
                      if (val===180) return 'S';
                      if (val===270) return 'W';
                      return val;
                    }}
                    tick={{ fill: 'var(--text-muted)' }} 
                  />
                  <ZAxis dataKey="windMax" type="number" range={[20, 400]} name="Max Speed (km/h)" />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                  <Scatter name="Wind Observations" data={data} fill="#3b82f6" fillOpacity={0.7} />
                  <Brush dataKey="date" height={20} stroke="rgba(255, 255, 255, 0.2)" fill="rgba(15, 23, 42, 0.8)" xAxisIndex={0} yAxisIndex={0} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Historical;
