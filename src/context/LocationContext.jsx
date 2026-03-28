import React, { createContext, useState, useEffect } from 'react';

export const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState("Your Local GPS");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const requestCurrentLocation = () => {
    setLoading(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
          setLocationName("Your Local GPS");
          setLoading(false);
          setError(null);
        },
        (err) => {
          console.warn("Geolocation access denied or failed", err);
          setLocation({ lat: 40.7128, lon: -74.0060 });
          setLocationName("New York City, US (Default)");
          setError("Failed to get location. Using New York.");
          setLoading(false);
        },
        { timeout: 10000 }
      );
    } else {
      setLocation({ lat: 40.7128, lon: -74.0060 });
      setLocationName("New York City, US (Default)");
      setError("Geolocation not supported by this browser.");
      setLoading(false);
    }
  };

  useEffect(() => {
    requestCurrentLocation();
  }, []);

  return (
    <LocationContext.Provider value={{ location, setLocation, locationName, setLocationName, requestCurrentLocation, loading, error }}>
      {children}
    </LocationContext.Provider>
  );
};
