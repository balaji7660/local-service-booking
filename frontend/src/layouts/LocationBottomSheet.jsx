import React, { useState } from 'react';
import { X, MapPin, Navigation, Check } from 'lucide-react';
import { useLocation } from '../context/LocationContext';

export const LocationBottomSheet = () => {
  const {
    currentCity,
    selectCity,
    citiesList,
    customAddress,
    setCustomAddress,
    useCurrentGPSLocation,
    isLocationModalOpen,
    setIsLocationModalOpen
  } = useLocation();

  const [searchInput, setSearchInput] = useState('');

  if (!isLocationModalOpen) return null;

  const filteredCities = citiesList.filter(c =>
    c.name.toLowerCase().includes(searchInput.toLowerCase()) ||
    c.state.toLowerCase().includes(searchInput.toLowerCase())
  );

  return (
    <div className="bottom-sheet-backdrop" onClick={() => setIsLocationModalOpen(false)}>
      <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>
              Choose Service Location
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Providers and live distances will update accordingly
            </p>
          </div>
          <button
            onClick={() => setIsLocationModalOpen(false)}
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: 'var(--radius-full)',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* GPS Location Button */}
        <button
          onClick={() => {
            useCurrentGPSLocation();
            setIsLocationModalOpen(false);
          }}
          className="btn btn-secondary btn-block"
          style={{
            marginBottom: '16px',
            borderColor: 'var(--primary)',
            color: 'var(--primary)',
            background: 'var(--primary-light)',
            justifyContent: 'flex-start'
          }}
        >
          <Navigation size={18} />
          <span>Use My Current Device GPS Location</span>
        </button>

        {/* Search City */}
        <div className="form-group">
          <input
            type="text"
            className="form-control"
            placeholder="Search city or area..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        {/* Popular Cities List */}
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>
            Available Metros & Cities
          </div>
          {filteredCities.map((city) => {
            const isSelected = currentCity.name === city.name;
            return (
              <div
                key={city.name}
                onClick={() => {
                  selectCity(city.name);
                  setIsLocationModalOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: isSelected ? 'var(--primary-light)' : '#ffffff',
                  border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <MapPin size={18} color={isSelected ? 'var(--primary)' : 'var(--text-muted)'} />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                      {city.name}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {city.state}
                    </div>
                  </div>
                </div>
                {isSelected && <Check size={18} color="var(--primary)" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
