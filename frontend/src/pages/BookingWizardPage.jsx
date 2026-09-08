import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin, CreditCard, CheckCircle2, ShieldCheck, AlertCircle, Tag, X, Coins, Wallet, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { serviceApi, providerApi, bookingApi, walletApi, coinsApi } from '../services/api';
import { copyToClipboard } from '../utils/uiInteractions';

const STEPS = ['Service', 'Date', 'Time', 'Address', 'Payment', 'Confirmed'];

export const BookingWizardPage = () => {
  const { providerId, serviceId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const { currentCity, customAddress, setCustomAddress } = useLocation();

  const [currentStep, setCurrentStep] = useState(1);
  const [service, setService] = useState(null);
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Commercial Platform State
  const [isEmergency, setIsEmergency] = useState(false);
  const [assignmentType, setAssignmentType] = useState('MANUAL'); // MANUAL or AUTO_ASSIGN
  const [wallet, setWallet] = useState(null);
  const [coinWallet, setCoinWallet] = useState(null);
  const [useCoins, setUseCoins] = useState(false);

  // Form State
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [address, setAddress] = useState(customAddress || 'Flat 402, Skyline Towers, Gachibowli');
  const [customerNotes, setCustomerNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const VALID_COUPONS = {
    'FIRST150': { discount: 150, label: 'FIRST150 — ₹150 off your first booking!' },
    'CLEAN20':  { discount: 0, percent: 20, label: 'CLEAN20 — 20% off Cleaning services' },
    'AC100':    { discount: 100, label: 'AC100 — ₹100 off AC Repair' },
  };

  const TAXES = 36;
  const CONV_FEE = 20;
  const EMERGENCY_FEE = isEmergency ? 199 : 0;

  const basePrice    = service?.price || 0;
  const discountAmt  = appliedCoupon?.percent
    ? Math.round(basePrice * appliedCoupon.percent / 100)
    : (appliedCoupon?.discount || 0);

  // Max coins allowed is 20% of base price
  const maxCoinsAllowed = Math.floor(basePrice * 0.20);
  const availableCoins = coinWallet?.availableCoins || 0;
  const coinsDiscount = useCoins ? Math.min(availableCoins, maxCoinsAllowed) : 0;

  const totalPayable = Math.max(0, basePrice - discountAmt + EMERGENCY_FEE + TAXES + CONV_FEE - coinsDiscount);

  // Generate 7 consecutive days for Date cards
  const datesList = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate();
    const monthName = d.toLocaleDateString('en-US', { month: 'short' });
    return { dateStr, dayName, dayNum, monthName };
  });

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      try {
        const [sRes, pRes] = await Promise.all([
          serviceApi.getById(serviceId),
          providerApi.getById(providerId, currentCity.lat, currentCity.lon)
        ]);
        setService(sRes.data);
        setProvider(pRes.data);

        // Load wallet and coins if logged in
        if (user) {
          try {
            const [wRes, cRes] = await Promise.allSettled([
              walletApi.getMyWallet(),
              coinsApi.getMyCoins()
            ]);
            if (wRes.status === 'fulfilled') setWallet(wRes.value.data);
            if (cRes.status === 'fulfilled') setCoinWallet(cRes.value.data);
          } catch (e) {
            // non-fatal
          }
        }
      } catch (err) {
        setErrorMsg('Failed to load service details');
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [providerId, serviceId, currentCity, user]);

  // Fetch available slots on date or service change
  useEffect(() => {
    if (providerId && serviceId && selectedDate) {
      providerApi.getAvailableSlots(providerId, selectedDate, serviceId)
        .then((res) => {
          setAvailableSlots(res.data || []);
          if (res.data && res.data.length > 0) {
            setSelectedSlot(res.data[0]);
          } else {
            setSelectedSlot('');
          }
        })
        .catch(() => {
          setAvailableSlots([]);
        });
    }
  }, [providerId, serviceId, selectedDate]);

  const handleBookingSubmit = async () => {
    if (!user) {
      navigate(`/login?redirect=/book/${providerId}/service/${serviceId}`);
      return;
    }

    if (!selectedSlot && !isEmergency) {
      setErrorMsg('Please select an available time slot');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const customerProfileId = user.profileId || user.userId || 1;
      const payload = {
        serviceId: Number(serviceId),
        providerId: Number(providerId),
        bookingDate: selectedDate,
        startTime: selectedSlot ? (selectedSlot.length >= 5 ? selectedSlot.substring(0, 5) : selectedSlot) : '10:00',
        serviceAddress: address,
        customerNotes: customerNotes,
        paymentMethod: paymentMethod,
        couponCode: appliedCoupon ? couponCode : undefined,
        isEmergency: isEmergency,
        coinsToUse: coinsDiscount,
        assignmentType: assignmentType,
      };

      const res = await bookingApi.create(customerProfileId, payload);
      setConfirmedBooking(res.data);
      setCurrentStep(6);

      // Trigger Confetti Animation
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to complete booking');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '24px 16px' }}>
        <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '24px 20px 90px 20px' }}>
      {/* Top Header Card */}
      <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px', background: '#ffffff', borderRadius: '16px', border: '1px solid var(--border-subtle)', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
        {currentStep > 1 && currentStep < 6 && (
          <button
            onClick={() => setCurrentStep(prev => prev - 1)}
            style={{ background: '#f1f5f9', border: 'none', borderRadius: 'var(--radius-full)', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <ArrowLeft size={18} />
          </button>
        )}
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>
            {currentStep === 6 ? 'Booking Confirmed' : `Step ${currentStep} of 5: ${STEPS[currentStep - 1]}`}
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {service?.name} · {provider?.businessName}
          </p>
        </div>
      </div>

      {/* Progress Dots Indicator */}
      {currentStep < 6 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '16px 20px', background: '#ffffff', borderRadius: '16px', border: '1px solid var(--border-subtle)', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
          {STEPS.slice(0, 5).map((step, idx) => (
            <React.Fragment key={step}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-full)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '13px',
                    fontWeight: 700,
                    background: currentStep > idx + 1 ? 'var(--success)' : currentStep === idx + 1 ? 'var(--primary)' : '#e2e8f0',
                    color: currentStep >= idx + 1 ? '#ffffff' : 'var(--text-light)',
                    transition: 'all 0.2s'
                  }}
                >
                  {currentStep > idx + 1 ? '✓' : idx + 1}
                </div>
                <span style={{ fontSize: '13px', fontWeight: 700, color: currentStep === idx + 1 ? 'var(--primary)' : 'var(--text-muted)' }}>
                  {step}
                </span>
              </div>
              {idx < 4 && (
                <div style={{ flex: 1, height: '3px', background: currentStep > idx + 1 ? 'var(--success)' : '#e2e8f0', borderRadius: '2px' }} />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {errorMsg && (
        <div style={{ marginBottom: '16px', padding: '14px 18px', background: 'var(--danger-light)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Step Contents */}
      <div>
        {/* Step 1: Service Summary */}
        {currentStep === 1 && (
          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '6px' }}>{service?.name}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>{service?.description}</p>

            <div style={{ background: '#f8fafc', padding: '14px', borderRadius: 'var(--radius-md)', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Provider</span>
                <span style={{ fontWeight: 700 }}>{provider?.businessName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Service Duration</span>
                <span style={{ fontWeight: 700 }}>{service?.durationMinutes} Minutes</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Service Fee</span>
                <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '16px' }}>₹{service?.price}</span>
              </div>
            </div>

            {/* Emergency Service Mode Banner */}
            <div
              onClick={() => setIsEmergency(!isEmergency)}
              style={{
                padding: '14px 16px',
                borderRadius: '12px',
                border: isEmergency ? '2px solid #ef4444' : '1.5px solid #fed7aa',
                background: isEmergency ? '#fef2f2' : '#fff7ed',
                cursor: 'pointer',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all .2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: isEmergency ? '#dc2626' : '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                  <Zap size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: isEmergency ? '#dc2626' : '#c2410c' }}>
                    {isEmergency ? '🚨 Emergency Priority Booking Active' : '⚡ Need Urgent Emergency Service?'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#78350f' }}>
                    {isEmergency ? 'Immediate dispatch within 30 mins (+₹199 urgent surcharge)' : 'Click to prioritize instant dispatch with nearby available technicians (+₹199)'}
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isEmergency}
                onChange={() => setIsEmergency(!isEmergency)}
                style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#dc2626' }}
              />
            </div>

            {/* Provider Assignment Mode */}
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>PROVIDER ASSIGNMENT ENGINE</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setAssignmentType('MANUAL')}
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    border: assignmentType === 'MANUAL' ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                    background: assignmentType === 'MANUAL' ? 'var(--primary-light)' : '#fff',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)' }}>Direct Selection</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Book {provider?.businessName}</div>
                </button>
                <button
                  type="button"
                  onClick={() => setAssignmentType('AUTO_ASSIGN')}
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    border: assignmentType === 'AUTO_ASSIGN' ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                    background: assignmentType === 'AUTO_ASSIGN' ? 'var(--primary-light)' : '#fff',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)' }}>🤖 Auto-Assign Pro</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Match best rated pro</div>
                </button>
              </div>
            </div>

            <button onClick={() => setCurrentStep(2)} className="btn btn-primary btn-block">
              Proceed to Select Date
            </button>
          </div>
        )}

        {/* Step 2: Date Selection */}
        {currentStep === 2 && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>Choose Date</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px', marginBottom: '24px' }}>
              {datesList.map((d) => {
                const isSelected = selectedDate === d.dateStr;
                return (
                  <div
                    key={d.dateStr}
                    onClick={() => setSelectedDate(d.dateStr)}
                    style={{
                      padding: '14px 10px',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'var(--primary-light)' : '#ffffff',
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                      textAlign: 'center',
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-sm)',
                      transition: 'all 0.15s'
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 600, color: isSelected ? 'var(--primary)' : 'var(--text-muted)' }}>
                      {d.dayName}
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: isSelected ? 'var(--primary)' : 'var(--text-main)', margin: '4px 0' }}>
                      {d.dayNum}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-light)' }}>
                      {d.monthName}
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={() => setCurrentStep(3)} className="btn btn-primary btn-block">
              Proceed to Time Slots
            </button>
          </div>
        )}

        {/* Step 3: Time Slot Selection */}
        {currentStep === 3 && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>Select Available Time Slot</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              For {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </p>

            {availableSlots.length === 0 ? (
              <div style={{ background: '#ffffff', padding: '32px 16px', textAlign: 'center', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <p style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: '8px' }}>No slots available for this date</p>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>The provider might be closed or fully booked.</p>
                <button onClick={() => setCurrentStep(2)} className="btn btn-secondary">
                  Choose Another Date
                </button>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '10px', marginBottom: '24px' }}>
                  {availableSlots.map((slot) => {
                    const isSelected = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        style={{
                          padding: '12px 8px',
                          borderRadius: 'var(--radius-md)',
                          background: isSelected ? 'var(--primary)' : '#ffffff',
                          color: isSelected ? '#ffffff' : 'var(--text-main)',
                          border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border-subtle)',
                          fontWeight: 700,
                          fontSize: '13px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                          boxShadow: 'var(--shadow-sm)'
                        }}
                      >
                        <Clock size={13} />
                        <span>{slot}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentStep(4)}
                  disabled={!selectedSlot}
                  className="btn btn-primary btn-block"
                >
                  Proceed to Address
                </button>
              </>
            )}
          </div>
        )}

        {/* Step 4: Address Details */}
        {currentStep === 4 && (
          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '16px' }}>Service Address</h3>

            <div className="form-group">
              <label className="form-label">Service Location / Address</label>
              <textarea
                rows={3}
                className="form-control"
                style={{ height: 'auto', padding: '12px' }}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Flat No., Building Name, Street, Landmark..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Special Instructions for Provider (Optional)</label>
              <input
                type="text"
                className="form-control"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="e.g., Gate code 1234, call before arriving..."
              />
            </div>

            <button
              onClick={() => setCurrentStep(5)}
              disabled={!address.trim()}
              className="btn btn-primary btn-block"
            >
              Proceed to Payment
            </button>
          </div>
        )}

        {/* Step 5: Payment — Checkout UI */}
        {currentStep === 5 && (
          <div style={{ paddingBottom: '16px' }}>

            {/* Service Summary Header */}
            <div className="card" style={{ padding: '16px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg,#1e3a5f,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>⚡</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '2px' }}>{service?.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{provider?.businessName}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total price</div>
                <div style={{ fontSize: '17px', fontWeight: 900, color: 'var(--text-main)' }}>₹{basePrice}</div>
              </div>
            </div>

            {/* Coupon Code */}
            <div className="card" style={{ padding: '16px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Tag size={14} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); }}
                    placeholder="Enter Coupon Code"
                    style={{ width: '100%', padding: '10px 12px 10px 34px', borderRadius: '9px', border: `1.5px solid ${couponError ? '#ef4444' : appliedCoupon ? '#10b981' : '#e2e8f0'}`, fontSize: '13px', outline: 'none', boxSizing: 'border-box', background: '#f8fafc' }}
                  />
                </div>
                {appliedCoupon ? (
                  <button onClick={() => { setAppliedCoupon(null); setCouponCode(''); toast.info('Coupon removed'); }} style={{ padding: '0 14px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '9px', fontWeight: 700, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <X size={13} /> Remove
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      const code = couponCode.trim().toUpperCase();
                      const c = VALID_COUPONS[code];
                      if (c) {
                        setAppliedCoupon(c);
                        setCouponError('');
                        toast.success(`Coupon ${code} applied successfully! 🎉`);
                      } else {
                        setCouponError('Invalid coupon code');
                        toast.error('Invalid coupon code. Try FIRST150 or CLEAN20');
                      }
                    }}
                    style={{ padding: '0 18px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '9px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
                  >Apply</button>
                )}
              </div>
              {couponError && <div style={{ fontSize: '11px', color: '#ef4444', fontWeight: 600 }}>{couponError}</div>}
              {appliedCoupon && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#10b981', fontWeight: 700, background: '#f0fdf4', padding: '7px 10px', borderRadius: '8px' }}>
                  <CheckCircle2 size={13} /> {appliedCoupon.label}
                </div>
              )}
              {/* suggested coupons */}
              {!appliedCoupon && (
                <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                  {Object.keys(VALID_COUPONS).map(k => (
                    <button key={k} onClick={() => {
                      setCouponCode(k);
                      const c = VALID_COUPONS[k];
                      setAppliedCoupon(c);
                      setCouponError('');
                      toast.success(`Coupon ${k} applied! Saved discount`);
                    }}
                      style={{ padding: '4px 10px', borderRadius: '999px', border: '1.5px dashed #6366f1', background: '#f5f3ff', fontSize: '11px', fontWeight: 700, color: '#6366f1', cursor: 'pointer' }}>
                      {k}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* App Coins Redemption Widget */}
            {coinWallet && availableCoins > 0 && (
              <div className="card" style={{ padding: '14px 16px', marginBottom: '14px', background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', border: '1.5px solid #fde68a' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f59e0b', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Coins size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#92400e' }}>
                        Redeem App Loyalty Coins
                      </div>
                      <div style={{ fontSize: '11px', color: '#b45309' }}>
                        Available: {availableCoins} coins • Max redeemable: {maxCoinsAllowed} coins (₹{maxCoinsAllowed})
                      </div>
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 800, color: '#92400e' }}>
                    <input
                      type="checkbox"
                      checked={useCoins}
                      onChange={(e) => setUseCoins(e.target.checked)}
                      style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#d97706' }}
                    />
                    Apply ₹{Math.min(availableCoins, maxCoinsAllowed)} Off
                  </label>
                </div>
              </div>
            )}

            {/* Price Breakdown */}
            <div className="card" style={{ padding: '16px', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>Price Breakdown</h3>
              {[
                { label: 'Service Base', val: `₹${basePrice}`, color: 'var(--text-main)' },
                ...(isEmergency ? [{ label: '🚨 Emergency Urgent Surcharge', val: `+₹${EMERGENCY_FEE}`, color: '#dc2626' }] : []),
                ...(appliedCoupon ? [{ label: 'Coupon Discount', val: `-₹${discountAmt}`, color: '#10b981' }] : []),
                ...(useCoins && coinsDiscount > 0 ? [{ label: '🪙 App Coins Redeemed', val: `-₹${coinsDiscount}`, color: '#d97706' }] : []),
                { label: 'Taxes', val: `₹${TAXES}`, color: 'var(--text-muted)' },
                { label: 'Convenience Fee', val: `₹${CONV_FEE}`, color: 'var(--text-muted)' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{r.label}</span>
                  <span style={{ fontWeight: 600, color: r.color }}>{r.val}</span>
                </div>
              ))}
              <div style={{ borderTop: '1.5px solid var(--border-subtle)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', fontSize: '17px', fontWeight: 900 }}>
                <span>Total Payable</span>
                <span style={{ color: 'var(--primary)' }}>₹{totalPayable}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="card" style={{ padding: '16px', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>Choose Payment Method</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                {[
                  { id: 'WALLET', label: 'Wallet', icon: '👛', sub: `₹${wallet?.totalBalance != null ? wallet.totalBalance : 0} Avail` },
                  { id: 'UPI', label: 'UPI',  icon: '🔵', sub: 'GPay, PhonePe' },
                  { id: 'CARD', label: 'Card', icon: '💳', sub: 'Credit/Debit' },
                  { id: 'CASH_ON_SERVICE', label: 'Cash', icon: '💵', sub: 'Pay on arrival' },
                ].map(pm => (
                  <button key={pm.id} onClick={() => setPaymentMethod(pm.id)} style={{
                    padding: '12px 6px', borderRadius: '12px', cursor: 'pointer',
                    border: paymentMethod === pm.id ? '2px solid var(--primary)' : '1.5px solid #e2e8f0',
                    background: paymentMethod === pm.id ? 'var(--primary-light)' : '#fff',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                    transition: 'all .15s'
                  }}>
                    <span style={{ fontSize: '22px' }}>{pm.icon}</span>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)' }}>{pm.label}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', textAlign: 'center' }}>{pm.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleBookingSubmit}
              disabled={submitting}
              className="btn btn-primary btn-block"
              style={{ fontSize: '16px', fontWeight: 800, padding: '16px' }}
            >
              {submitting ? 'Confirming Booking...' : `Pay ₹${totalPayable} — Confirm Booking`}
            </button>
          </div>
        )}

        {/* Step 6: Confirmation Screen */}
        {currentStep === 6 && confirmedBooking && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ width: '70px', height: '70px', borderRadius: 'var(--radius-full)', background: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
              <CheckCircle2 size={40} />
            </div>

            <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
              Booking Confirmed!
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Booking #{confirmedBooking.id} • Assigned to {confirmedBooking.providerBusinessName}
            </p>

            <div className="card" style={{ padding: '20px', textAlign: 'left', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Service</span>
                <span style={{ fontSize: '13px', fontWeight: 700 }}>{confirmedBooking.serviceName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Date & Time</span>
                <span style={{ fontSize: '13px', fontWeight: 700 }}>{confirmedBooking.bookingDate} at {confirmedBooking.startTime}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Address</span>
                <span style={{ fontSize: '13px', fontWeight: 600, textAlign: 'right', maxWidth: '60%' }}>{confirmedBooking.serviceAddress}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: 800 }}>
                <span>Amount Paid</span>
                <span style={{ color: 'var(--primary)' }}>₹{confirmedBooking.totalAmount}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button onClick={() => navigate('/bookings')} className="btn btn-primary btn-block">
                View My Bookings & Timeline
              </button>
              <button onClick={() => navigate('/home')} className="btn btn-secondary btn-block">
                Back to Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
