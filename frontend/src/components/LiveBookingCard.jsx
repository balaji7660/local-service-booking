import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, PhoneCall, ChevronRight, CheckCircle2 } from 'lucide-react';

export const LiveBookingCard = ({ booking }) => {
  const navigate = useNavigate();
  if (!booking || booking.bookingStatus === 'COMPLETED' || booking.bookingStatus === 'CANCELLED') return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      borderRadius: '16px',
      padding: '16px 18px',
      color: '#ffffff',
      marginBottom: '20px',
      boxShadow: '0 10px 20px -5px rgba(15, 23, 42, 0.3)',
      position: 'relative'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
          <span style={{ fontSize: '11px', fontWeight: 800, color: '#6ee7b7', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            ACTIVE SERVICE LIVE TRACKER
          </span>
        </div>
        <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '12px', color: '#94a3b8' }}>
          #{booking.id}
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px 0', color: '#f8fafc' }}>
            {booking.serviceName || 'On-Demand Service'}
          </h3>
          <p style={{ fontSize: '12px', color: '#cbd5e1', margin: 0 }}>
            Provider: <strong>{booking.providerName || 'Assigned Professional'}</strong>
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{
            display: 'inline-block', padding: '4px 10px', borderRadius: '8px',
            background: booking.bookingStatus === 'IN_PROGRESS' ? '#059669' : '#4f46e5',
            fontSize: '11px', fontWeight: 800
          }}>
            {booking.bookingStatus === 'IN_PROGRESS' ? '⚡ SERVICE IN PROGRESS' : '🚚 ARRIVING IN 12 MIN'}
          </span>
        </div>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.05)', borderRadius: '10px', padding: '10px 12px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px'
      }}>
        <div style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <MapPin size={14} color="#38bdf8" />
          <span style={{ color: '#e2e8f0', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '240px' }}>
            {booking.serviceAddress || 'Gachibowli Tech Corridor'}
          </span>
        </div>
        <div style={{ fontSize: '12px', fontWeight: 700, color: '#38bdf8' }}>
          OTP: <strong style={{ color: '#facc15' }}>{booking.startOtp || '1234'}</strong>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={() => navigate('/bookings')}
          style={{
            flex: 1, padding: '10px', borderRadius: '10px', background: '#38bdf8', color: '#0f172a',
            border: 'none', fontWeight: 800, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
          }}
        >
          <span>VIEW FULL LIVE DOSSIER & EVIDENCE</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
