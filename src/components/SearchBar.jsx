import React, { useState, useEffect, useContext, useRef } from 'react';
import { Search, MapPin } from 'lucide-react';
import { LocationContext } from '../context/LocationContext';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const { setLocation, setLocationName } = useContext(LocationContext);
  const wrapperRef = useRef(null);
  
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    
    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
        const data = await res.json();
        setResults(data.results || []);
      } catch(e) {
        console.error("Geocoding failed", e);
      }
      setIsSearching(false);
    }, 400); // 400ms debounce
    
    return () => clearTimeout(timeoutId);
  }, [query]);
  
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setResults([]);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);
  
  const handleSelect = (city) => {
    setLocation({ lat: city.latitude, lon: city.longitude });
    setLocationName(`${city.name}, ${city.admin1 ? city.admin1 + ', ' : ''}${city.countryCode}`);
    setQuery('');
    setResults([]);
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '280px', zIndex: 100 }}>
      <div 
        className="glass-panel" 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          padding: '8px 14px', 
          background: 'var(--glass-bg)',
          margin: 0,
          border: '1px solid var(--glass-border)'
        }}
      >
        <Search size={16} className="text-muted" style={{ marginRight: '8px' }} />
        <input 
          type="text" 
          placeholder="Search over 1M+ cities..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', width: '100%', fontSize: '0.95rem' }}
        />
        <style>
          {`
            @keyframes spin { 100% { transform: rotate(360deg); } }
            input::placeholder { color: var(--text-muted); opacity: 0.7; }
          `}
        </style>
        {isSearching && <div style={{ minWidth: '14px', height: '14px', border: '2px solid var(--text-muted)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>}
      </div>
      
      {results.length > 0 && (
        <div 
          className="glass-panel" 
          style={{ 
            position: 'absolute', 
            top: 'calc(100% + 8px)', 
            left: 0, 
            right: 0, 
            padding: 0, 
            overflow: 'hidden',
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-soft)'
          }}
        >
          {results.map((city, idx) => (
            <div 
              key={idx}
              onClick={() => handleSelect(city)}
              style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: idx < results.length - 1 ? '1px solid var(--glass-border)' : 'none', display: 'flex', alignItems: 'center', gap: '12px', transition: 'background 0.2s' }}
              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(120, 120, 120, 0.15)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <MapPin size={16} style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{city.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{city.admin1 ? `${city.admin1}, ` : ''}{city.country}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
