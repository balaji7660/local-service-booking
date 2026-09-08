import React, { useState, useEffect } from 'react';
import { ShieldCheck, Clock, Zap, CheckCircle2, DollarSign, Tag, Award } from 'lucide-react';
import { instantApi, bookingApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const FastCheckoutModal = ({ isOpen, onClose, service, provider, onBookingComplete }) => {
  const { user } = useAuth();
  const [couponCode, setCouponCode] = useState('');
  const [useCoins, setUseCoins] = useState(false);
  const [priceLock, setPriceLock] = useState(null);
  const [timeLeft, setTimeLeft] = useState(300);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI_DEMO');

  const customerId = user?.profileId || 1;

  useEffect(() => {
    if (isOpen && service) {
      fetchPriceLock();
    }
  }, [isOpen, service, couponCode, useCoins]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          fetchPriceLock(); // Re-lock price after 5 mins
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const fetchPriceLock = async () => {
    if (!service) return;
    try {
      const res = await instantApi.createPriceLock(service.id, customerId, couponCode, useCoins);
      setPriceLock(res.data);
      setTimeLeft(300);
    } catch (err) {
      console.error('Failed to create price lock', err);
    }
  };

  const handleConfirmBooking = async () => {
    setLoading(true);
    try {
      const payload = {
        customerId,
        providerId: provider ? provider.id : (service.providerId || 1),
        serviceId: service.id,
        bookingDate: new Date().toISOString().split('T')[0],
        startTime: '14:00',
        endTime: '15:00',
        serviceAddress: 'Skyline Towers, Flat 804, Gachibowli, Hyderabad',
        customerNotes: 'Instant Hyperlocal Service Request — Fast Dispatch',
        totalAmount: priceLock ? priceLock.finalPrice : service.price,
        paymentMethod
      };

      const res = await bookingApi.create(payload);
      alert('⚡ Instant Booking Confirmed! Provider dispatched. ETA: 12 min.');
      if (onBookingComplete) onBookingComplete(res.data);
      onClose();
    } catch (err) {
      alert(err?.response?.data?.message || err.message || 'Failed to complete checkout');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !service) return null;

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(6px)',
      zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }}>
      <div style={{
        background: '#ffffff', borderRadius: '20px', maxWidth: '480px', width: '100%',
        padding: '24px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', maxHeight: '90vh', overflowY: 'auto'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#4338ca', background: '#e0e7ff', padding: '2px 8px', borderRadius: '10px' }}>
              ⚡ 1-SCREEN FAST CHECKOUT
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '4px 0 0 0' }}>Confirm Hyperlocal Booking</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8' }}>✕</button>
        </div>

        {/* Price Lock Timer */}
        <div style={{
          background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: '12px', padding: '10px 14px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} color="#d97706" />
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#92400e' }}>
              Price locked for Gachibowli Zone:
            </span>
          </div>
          <span style={{ fontSize: '15px', fontWeight: 900, color: '#b45309', fontFamily: 'monospace' }}>
            ⏳ {timeStr}
          </span>
        </div>

        {/* Selected Service & Provider */}
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', marginBottom: '16px', background: '#f8fafc' }}>
          <div style={{ fontSize: '15px', fontWeight: 800, color: '#1e293b' }}>{service.name}</div>
          <div style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 8px 0' }}>
            Provider: <strong>{provider ? provider.businessName : 'Fastest Nearby Professional'}</strong>
          </div>
          <div style={{ fontSize: '12px', color: '#059669', fontWeight: 700 }}>
            ⚡ ETA Arrival: 10–14 min (Hyperlocal Service Hub)
          </div>
        </div>

        {/* Coupons & Coins */}
        <div style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Promo Code (e.g. INSTANT50)"
              value={couponCode}
              onChange={e => setCouponCode(e.target.value)}
              style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px' }}
            />
            <button
              onClick={fetchPriceLock}
              style={{ padding: '10px 16px', borderRadius: '10px', background: '#4f46e5', color: '#fff', border: 'none', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}
            >
              Apply
            </button>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, color: '#334155', background: '#f1f5f9', padding: '8px 12px', borderRadius: '10px' }}>
            <input
              type="checkbox"
              checked={useCoins}
              onChange={e => setUseCoins(e.target.checked)}
            />
            <span>Redeem 25 LocalCoins (Save ₹25.00)</span>
          </label>
        </div>

        {/* Payment Breakdown */}
        {priceLock && (
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', marginBottom: '16px', background: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '4px' }}>
              <span>Base Service Price:</span>
              <span>₹{priceLock.basePrice}</span>
            </div>
            {priceLock.surgeAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#d97706', marginBottom: '4px' }}>
                <span>Surge Fee (High Demand):</span>
                <span>+₹{priceLock.surgeAmount}</span>
              </div>
            )}
            {priceLock.couponDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#16a34a', marginBottom: '4px' }}>
                <span>Coupon Discount:</span>
                <span>-₹{priceLock.couponDiscount}</span>
              </div>
            )}
            {priceLock.coinDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#16a34a', marginBottom: '4px' }}>
                <span>Coins Discount:</span>
                <span>-₹{priceLock.coinDiscount}</span>
              </div>
            )}
            <hr style={{ border: 'none', borderTop: '1px dashed #e2e8f0', margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 900, color: '#0f172a' }}>
              <span>Total Payable Amount:</span>
              <span style={{ color: '#4f46e5' }}>₹{priceLock.finalPrice}</span>
            </div>
          </div>
        )}

        {/* Confirm Button */}
        <button
          onClick={handleConfirmBooking}
          disabled={loading}
          style={{
            width: '100%', padding: '14px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#ffffff', border: 'none', fontWeight: 900, fontSize: '15px',
            cursor: 'pointer', boxShadow: '0 8px 20px -4px rgba(16, 185, 129, 0.4)'
          }}
        >
          {loading ? 'DISPATCHING PROVIDER...' : '⚡ CONFIRM & DISPATCH PROVIDER'}
        </button>
      </div>
    </div>
  );
};
