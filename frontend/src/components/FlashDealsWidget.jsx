import React, { useState, useEffect } from 'react';
import { Flame, Clock, Sparkles, ShoppingBag } from 'lucide-react';
import { instantApi } from '../services/api';

export const FlashDealsWidget = ({ onClaimOffer }) => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await instantApi.getFlashOffers();
        setOffers(res.data || []);
      } catch (err) {
        console.error('Failed to load flash offers', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  if (loading || offers.length === 0) return null;

  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ background: '#fef2f2', padding: '6px', borderRadius: '8px' }}>
            <Flame size={18} color="#dc2626" fill="#dc2626" />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              ⚡ Flash Deals & Limited Slots
            </h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>
              Real-time countdown • Server-validated slot locks
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
        {offers.map(offer => {
          const slotPercent = Math.round((offer.availableSlots / offer.totalSlots) * 100);
          return (
            <div key={offer.id} style={{
              background: '#ffffff', border: '1.5px solid #fecdd3', borderRadius: '14px', padding: '16px',
              boxShadow: '0 4px 12px -2px rgba(225, 29, 72, 0.08)', position: 'relative', overflow: 'hidden'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <span style={{ fontSize: '10px', fontWeight: 800, background: '#ffe4e6', color: '#e11d48', padding: '2px 8px', borderRadius: '12px', textTransform: 'uppercase' }}>
                    {offer.cityZone || 'Gachibowli'}
                  </span>
                  <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#1e293b', margin: '4px 0 2px 0' }}>
                    {offer.title}
                  </h4>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>{offer.subtitle}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '18px', fontWeight: 900, color: '#e11d48' }}>₹{offer.offerPrice}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>₹{offer.originalPrice}</div>
                </div>
              </div>

              {/* Slots progress bar */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>
                  <span style={{ color: '#e11d48' }}>🔥 Only {offer.availableSlots} of {offer.totalSlots} slots left!</span>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <Clock size={11} /> 03h 45m left
                  </span>
                </div>
                <div style={{ height: '6px', width: '100%', background: '#ffe4e6', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${slotPercent}%`, background: 'linear-gradient(90deg, #f43f5e, #e11d48)', borderRadius: '3px' }} />
                </div>
              </div>

              <button
                onClick={() => onClaimOffer && onClaimOffer(offer)}
                style={{
                  width: '100%', padding: '10px', borderRadius: '10px', background: '#e11d48', color: '#ffffff',
                  border: 'none', fontWeight: 800, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                }}
              >
                <ShoppingBag size={14} />
                <span>CLAIM FLASH DEAL NOW</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
