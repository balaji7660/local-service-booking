import React, { useState } from 'react';
import { Zap, Clock, MapPin, ChevronRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { instantApi } from '../services/api';

export const InstantServiceBanner = ({ onSelectCategory, categories = [] }) => {
  const [selectedCat, setSelectedCat] = useState(categories[0]?.id || 1);
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleFetchEta = async (catId) => {
    setSelectedCat(catId);
    setLoading(true);
    try {
      const res = await instantApi.getMatchEta(catId, 17.4401, 78.3489);
      setMatchData(res.data);
      setShowModal(true);
    } catch (err) {
      console.error('Failed to get match ETA', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      {/* Zepto/Blinkit Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #db2777 100%)',
        borderRadius: '16px',
        padding: '18px 20px',
        color: '#ffffff',
        boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.4)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{
              background: '#facc15',
              color: '#000000',
              fontWeight: 900,
              fontSize: '11px',
              padding: '3px 8px',
              borderRadius: '20px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <Zap size={13} fill="#000000" /> HYPERLOCAL DISPATCH
            </span>
            <span style={{ fontSize: '12px', opacity: 0.9, fontWeight: 600 }}>
              ● Gachibowli Zone
            </span>
          </div>

          <h2 style={{ fontSize: '20px', fontWeight: 800, margin: '4px 0 6px 0', lineHeight: 1.2 }}>
            ⚡ Need Service Now?
          </h2>
          <p style={{ fontSize: '13px', opacity: 0.9, marginBottom: '14px', maxWidth: '420px' }}>
            Fastest provider assigned automatically. Average arrival in <strong>10–18 minutes</strong>.
          </p>

          {/* Instant Category Buttons */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', scrollbarWidth: 'none' }}>
            {categories.slice(0, 5).map(cat => (
              <button
                key={cat.id}
                onClick={() => handleFetchEta(cat.id)}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#ffffff',
                  padding: '8px 14px',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '12px',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'transform 0.2s'
                }}
              >
                <span>⚡ {cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Instant Dispatch Modal */}
      {showModal && matchData && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)',
          zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '20px', maxWidth: '460px', width: '100%',
            padding: '24px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fef08a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Zap size={20} color="#ca8a04" fill="#ca8a04" />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 800 }}>Fastest Provider Match</h3>
                  <p style={{ fontSize: '12px', color: '#64748b' }}>Zone: {matchData.zoneName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '18px', fontWeight: 700, cursor: 'pointer', color: '#94a3b8' }}
              >
                ✕
              </button>
            </div>

            <div style={{
              background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '12px',
              padding: '14px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div>
                <span style={{ fontSize: '11px', color: '#166534', fontWeight: 700, textTransform: 'uppercase' }}>ESTIMATED ARRIVAL</span>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#15803d' }}>{matchData.etaDisplay}</div>
              </div>
              <Clock size={28} color="#16a34a" />
            </div>

            <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#475569', marginBottom: '10px' }}>
              Eligible Nearby Technicians ({matchData.candidates?.length})
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
              {matchData.candidates?.map((cand, idx) => (
                <div key={cand.providerId} style={{
                  padding: '10px 12px', borderRadius: '10px', border: idx === 0 ? '2px solid #6366f1' : '1px solid #e2e8f0',
                  background: idx === 0 ? '#f5f3ff' : '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 800 }}>{cand.businessName} {idx === 0 && '⭐ Recommended'}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>📍 {cand.distanceKm} km away • Rating: {cand.rating}★</div>
                  </div>
                  <span style={{
                    fontSize: '12px', fontWeight: 800,
                    color: idx === 0 ? '#4338ca' : '#475569',
                    background: idx === 0 ? '#e0e7ff' : '#f1f5f9',
                    padding: '4px 8px', borderRadius: '6px'
                  }}>
                    {cand.statusLabel}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setShowModal(false);
                if (onSelectCategory) onSelectCategory(selectedCat);
              }}
              style={{
                width: '100%', padding: '14px', borderRadius: '12px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                color: '#ffffff', border: 'none', fontWeight: 800, fontSize: '14px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              <span>DISPATCH FASTEST PROVIDER NOW</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
