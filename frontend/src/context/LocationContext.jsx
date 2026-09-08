import React, { createContext, useContext, useState } from 'react';

const LocationContext = createContext(null);

const CITIES = [
  { name: 'Hyderabad', state: 'Telangana', lat: 17.4401, lon: 78.3489, address: 'Gachibowli, Hyderabad' },
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lon: 77.5946, address: 'Koramangala, Bengaluru' },
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lon: 72.8777, address: 'Bandra West, Mumbai' },
  { name: 'Delhi NCR', state: 'Delhi', lat: 28.6139, lon: 77.2090, address: 'Connaught Place, New Delhi' },
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lon: 80.2707, address: 'Adyar, Chennai' }
];

export const LocationProvider = ({ children }) => {
  const [currentCity, setCurrentCity] = useState(CITIES[0]);
  const [customAddress, setCustomAddress] = useState('Skyline Towers, Flat 804, Gachibowli');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  const selectCity = (cityName) => {
    const found = CITIES.find((c) => c.name.toLowerCase() === cityName.toLowerCase());
    if (found) {
      setCurrentCity(found);
      setCustomAddress(`${found.name}, ${found.state}`);
    }
  };

  const useCurrentGPSLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentCity((prev) => ({
            ...prev,
            lat: position.coords.latitude,
            lon: position.coords.longitude
          }));
        },
        (error) => {
          console.log('GPS permission denied or unavailable, using fallback', error);
        }
      );
    }
  };

  return (
    <LocationContext.Provider
      value={{
        currentCity,
        customAddress,
        setCustomAddress,
        selectCity,
        useCurrentGPSLocation,
        citiesList: CITIES,
        isLocationModalOpen,
        setIsLocationModalOpen
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => useContext(LocationContext);
