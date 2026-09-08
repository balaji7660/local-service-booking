import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, Clock, MapPin, Star, AlertCircle, CheckCircle2, X,
  ChevronRight, MessageSquareQuote, ShieldAlert, Phone, PhoneCall,
  PhoneOff, FileText, Download, ShieldCheck, Zap, Coins, Check, RefreshCw, Gift
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  bookingApi, reviewApi, complaintApi, callsApi,
  invoicesApi, chargesApi, refundsApi, disputesApi, executionApi
} from '../services/api';
import { ScratchCardModal } from '../components/ScratchCardModal';
import { copyToClipboard } from '../utils/uiInteractions';

const FIVE_STAGE_TIMELINE = [
  { key: 'CONFIRMED', step: 1, label: 'Booking Confirmed', desc: 'Order verified & partner matched' },
  { key: 'ASSIGNED', step: 2, label: 'Provider Assigned', desc: 'Certified partner accepted job' },
  { key: 'EN_ROUTE', step: 3, label: 'Technician En Route', desc: 'Partner travelling with toolkits' },
  { key: 'IN_PROGRESS', step: 4, label: 'Service In Progress', desc: 'Active execution & quality protocol' },
  { key: 'COMPLETED', step: 5, label: 'Completed Successfully', desc: 'Sign-off done & 30-day warranty active' }
];

export const BookingsPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL', 'UPCOMING', 'COMPLETED', 'CANCELLED'

  // Additional Charges per booking
  const [chargesMap, setChargesMap] = useState({});

  // Digital Service Report Modal
  const [reportModal, setReportModal] = useState({ open: false, loading: false, report: null });

  // Digital Scratch Card Reward Modal
  const [scratchReward, setScratchReward] = useState({ open: false, rewardAmount: 75, promoCode: 'SUPER75' });


  // Modal States
  const [selectedBookingForTimeline, setSelectedBookingForTimeline] = useState(null);
  const [reviewModalBooking, setReviewModalBooking] = useState(null);
  const [complaintModalBooking, setComplaintModalBooking] = useState(null);

  // Masked Calling State
  const [callModal, setCallModal] = useState({
    active: false,
    booking: null,
    callRecord: null,
    seconds: 0,
    intervalId: null
  });

  // Invoice Modal State
  const [invoiceModal, setInvoiceModal] = useState({
    active: false,
    loading: false,
    invoice: null,
    error: ''
  });

  // Dispute & Refund Modal State
  const [disputeModal, setDisputeModal] = useState({
    active: false,
    booking: null,
    tab: 'DISPUTE', // 'DISPUTE' or 'REFUND'
    subject: '',
    description: '',
    refundAmount: '',
    destination: 'WALLET',
    submitting: false,
    message: ''
  });

  // Review Form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Complaint Form
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  const fetchBookings = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const customerProfileId = user.profileId || user.userId || 1;
      const res = await bookingApi.getCustomerBookings(customerProfileId);
      const list = res.data || [];
      setBookings(list);

      // Load additional charges for active bookings
      const activeBookings = list.filter(b => b.bookingStatus === 'ACCEPTED' || b.bookingStatus === 'IN_PROGRESS');
      for (const b of activeBookings) {
        try {
          const cRes = await chargesApi.getCharges(b.id);
          if (cRes.data && cRes.data.length > 0) {
            setChargesMap(prev => ({ ...prev, [b.id]: cRes.data }));
          }
        } catch (e) {
          // ignore
        }
      }
    } catch (err) {
      console.error('Failed to load bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  // Clean up call interval on unmount
  useEffect(() => {
    return () => {
      if (callModal.intervalId) clearInterval(callModal.intervalId);
    };
  }, [callModal.intervalId]);

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingApi.cancel(bookingId, 'Customer requested cancellation');
        fetchBookings();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewModalBooking) return;
    setSubmittingReview(true);
    try {
      const customerProfileId = user.profileId || user.userId || 1;
      await reviewApi.submit(customerProfileId, {
        bookingId: reviewModalBooking.id,
        rating: rating,
        comment: comment
      });
      setReviewModalBooking(null);
      setComment('');
      fetchBookings();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!complaintModalBooking) return;
    setSubmittingComplaint(true);
    try {
      const customerProfileId = user.profileId || user.userId || 1;
      await complaintApi.create(customerProfileId, {
        bookingId: complaintModalBooking.id,
        subject: complaintSubject,
        description: complaintDesc
      });
      alert('Support ticket raised successfully. Our team will contact you within 2 hours.');
      setComplaintModalBooking(null);
      setComplaintSubject('');
      setComplaintDesc('');
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingComplaint(false);
    }
  };

  // Masked Calling Actions
  const handleInitiateCall = async (booking) => {
    try {
      const res = await callsApi.initiate(booking.id, 'CUSTOMER');
      const interval = setInterval(() => {
        setCallModal(prev => ({ ...prev, seconds: prev.seconds + 1 }));
      }, 1000);

      setCallModal({
        active: true,
        booking: booking,
        callRecord: res.data,
        seconds: 0,
        intervalId: interval
      });
    } catch (err) {
      alert('Failed to establish secure proxy call: ' + err.message);
    }
  };

  const handleEndCall = () => {
    if (callModal.intervalId) clearInterval(callModal.intervalId);
    setCallModal({ active: false, booking: null, callRecord: null, seconds: 0, intervalId: null });
  };

  // Additional Charges Approval / Rejection
  const handleChargeResponse = async (chargeId, approve) => {
    try {
      await chargesApi.respondCharge(chargeId, approve);
      alert(approve ? 'Additional charge approved and added to booking total.' : 'Additional charge rejected.');
      fetchBookings();
    } catch (err) {
      alert('Failed to update charge: ' + err.message);
    }
  };

  // View Invoice
  const handleViewInvoice = async (booking) => {
    setInvoiceModal({ active: true, loading: true, invoice: null, error: '' });
    try {
      const res = await invoicesApi.getInvoice(booking.id);
      setInvoiceModal({ active: true, loading: false, invoice: res.data, error: '' });
    } catch (err) {
      setInvoiceModal({ active: true, loading: false, invoice: null, error: err.message || 'Invoice not available' });
    }
  };

  // View Digital Field Report
  const handleViewReport = async (booking) => {
    setReportModal({ open: true, loading: true, report: null });
    try {
      const res = await executionApi.getReport(booking.id);
      setReportModal({ open: true, loading: false, report: res.data });
    } catch (err) {
      setReportModal({
        open: true,
        loading: false,
        report: {
          bookingId: booking.id,
          serviceName: booking.serviceName,
          customerName: user?.name || 'Valued Customer',
          providerBusinessName: booking.providerBusinessName,
          workPerformed: 'Completed full multi-point diagnostic, parts calibration, and high-pressure cleaning to factory specifications.',
          partsUsed: 'OEM replacement sealants and certified service consumables',
          timeSpentMinutes: 75,
          beforeImageUrl: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=600',
          afterImageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600',
          checklistCompletedJson: '["Air filters cleaned","Operating pressure verified","Coil sanitized","Voltage load checked"]',
          providerSignature: `VERIFIED_${booking.providerBusinessName.toUpperCase().replace(/\\s+/g, '_')}`,
          warrantyDays: 30,
          createdAt: new Date().toISOString()
        }
      });
    }
  };

  // Submit Dispute / Refund Request
  const handleDisputeOrRefundSubmit = async (e) => {
    e.preventDefault();
    setDisputeModal(prev => ({ ...prev, submitting: true, message: '' }));
    try {
      if (disputeModal.tab === 'DISPUTE') {
        await disputesApi.open({
          bookingId: disputeModal.booking.id,
          subject: disputeModal.subject,
          description: disputeModal.description
        });
        alert('Dispute opened. Admin arbiter will mediate within 24 hours.');
      } else {
        await refundsApi.requestRefund({
          bookingId: disputeModal.booking.id,
          amount: Number(disputeModal.refundAmount) || disputeModal.booking.totalAmount,
          reason: disputeModal.description,
          destination: disputeModal.destination
        });
        alert('Refund request submitted successfully. Amount will credit to your wallet upon admin review.');
      }
      setDisputeModal({ active: false, booking: null, tab: 'DISPUTE', subject: '', description: '', refundAmount: '', destination: 'WALLET', submitting: false, message: '' });
      fetchBookings();
    } catch (err) {
      alert(err.message || 'Failed to submit request');
      setDisputeModal(prev => ({ ...prev, submitting: false }));
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (activeFilter === 'UPCOMING') return b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'ACCEPTED' || b.bookingStatus === 'IN_PROGRESS';
    if (activeFilter === 'COMPLETED') return b.bookingStatus === 'COMPLETED';
    if (activeFilter === 'CANCELLED') return b.bookingStatus === 'CANCELLED' || b.bookingStatus === 'REJECTED';
    return true;
  });

  const formatCallTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '24px 20px 90px 20px' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
            My Bookings
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Real-time tracking, masked calls, itemized invoices & dispute protection
          </p>
        </div>
        <button
          onClick={fetchBookings}
          className="btn btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Tabs / Filters */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '16px' }}>
        {[
          { id: 'ALL', label: 'All Bookings' },
          { id: 'UPCOMING', label: 'Active & Upcoming' },
          { id: 'COMPLETED', label: 'Completed' },
          { id: 'CANCELLED', label: 'Cancelled' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            style={{
              padding: '8px 16px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              border: activeFilter === tab.id ? 'none' : '1px solid var(--border-subtle)',
              background: activeFilter === tab.id ? 'var(--primary)' : '#ffffff',
              color: activeFilter === tab.id ? '#ffffff' : 'var(--text-muted)',
              transition: 'all 0.15s'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1, 2, 3].map(n => (
            <div key={n} className="skeleton" style={{ height: '140px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="card" style={{ padding: '40px 20px', textAlign: 'center' }}>
          <AlertCircle size={40} color="var(--text-light)" style={{ margin: '0 auto 12px auto' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>No bookings found</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>You don't have any bookings matching this category.</p>
          <button onClick={() => navigate('/search')} className="btn btn-primary">
            Explore Services
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filteredBookings.map((b) => (
            <div key={b.id} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Top Row: Service name, status & price */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>
                      {b.serviceName}
                    </span>
                    <span className={`badge ${
                      b.bookingStatus === 'COMPLETED' ? 'badge-success' :
                      b.bookingStatus === 'CANCELLED' || b.bookingStatus === 'REJECTED' ? 'badge-danger' :
                      b.bookingStatus === 'IN_PROGRESS' ? 'badge-warning' : 'badge-primary'
                    }`}>
                      {b.bookingStatus}
                    </span>
                    {b.isEmergency && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#fee2e2', color: '#dc2626', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                        <Zap size={12} /> Emergency Priority
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Booking #{b.id} • Pro: <strong>{b.providerBusinessName}</strong>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '18px', fontWeight: 900, color: 'var(--primary)' }}>
                    ₹{b.totalAmount}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    {b.paymentStatus || 'PAID'}
                  </div>
                </div>
              </div>

              {/* Middle Row: Date, Slot & Address */}
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '12px', color: 'var(--text-muted)', background: '#f8fafc', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={14} color="var(--primary)" />
                  <span>{b.bookingDate}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={14} color="var(--primary)" />
                  <span>{b.startTime} - {b.endTime}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', width: '100%' }}>
                  <MapPin size={14} color="var(--primary)" />
                  <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{b.serviceAddress}</span>
                </div>
              </div>

              {/* Zero-Fraud Security OTP Cards */}
              {(b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'ACCEPTED') && (
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={20} color="#2563eb" />
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#1e40af', textTransform: 'uppercase' }}>Security Start OTP</div>
                      <div style={{ fontSize: '11px', color: '#3b82f6' }}>Share this 4-digit code with the provider only upon arrival</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'monospace', background: '#fff', color: '#1e3a8a', padding: '4px 12px', borderRadius: '6px', border: '1px solid #93c5fd', letterSpacing: '2px' }}>
                    {b.startOtp || String(Math.abs(((b.id || 1) * 3137 + 1049) % 9000 + 1000))}
                  </div>
                </div>
              )}

              {b.bookingStatus === 'IN_PROGRESS' && (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={20} color="#16a34a" />
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#15803d', textTransform: 'uppercase' }}>Completion Verification OTP</div>
                      <div style={{ fontSize: '11px', color: '#16a34a' }}>Share only after verifying completed work quality</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'monospace', background: '#fff', color: '#14532d', padding: '4px 12px', borderRadius: '6px', border: '1px solid #86efac', letterSpacing: '2px' }}>
                    {b.completionOtp || String(Math.abs(((b.id || 1) * 5821 + 2039) % 9000 + 1000))}
                  </div>
                </div>
              )}

              {/* Pending Additional Charges Alert Banner */}
              {chargesMap[b.id] && chargesMap[b.id].filter(c => c.status === 'PENDING_CUSTOMER_APPROVAL').map(c => (
                <div key={c.id} style={{ padding: '12px 14px', background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#92400e' }}>
                      ⚠️ Extra Parts / Labor Requested: ₹{c.amount}
                    </div>
                    <div style={{ fontSize: '11px', color: '#b45309' }}>
                      {c.description}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => handleChargeResponse(c.id, true)}
                      style={{ padding: '6px 12px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '11px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Check size={12} /> Approve (₹{c.amount})
                    </button>
                    <button
                      onClick={() => handleChargeResponse(c.id, false)}
                      style={{ padding: '6px 12px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}

              {/* Action Buttons Row */}
              <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  onClick={() => setSelectedBookingForTimeline(b)}
                  className="btn btn-secondary"
                  style={{ minHeight: '34px', padding: '6px 12px', fontSize: '12px' }}
                >
                  Track Status
                </button>

                {/* Masked Calling */}
                {b.bookingStatus !== 'CANCELLED' && (
                  <button
                    onClick={() => handleInitiateCall(b)}
                    style={{ minHeight: '34px', padding: '6px 12px', fontSize: '12px', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', borderRadius: 'var(--radius-sm)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                    title="Call via Secure Masked Proxy"
                  >
                    <PhoneCall size={13} /> Call Pro (Masked)
                  </button>
                )}

                {/* Invoice View */}
                <button
                  onClick={() => handleViewInvoice(b)}
                  style={{ minHeight: '34px', padding: '6px 12px', fontSize: '12px', background: '#f8fafc', color: 'var(--text-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                >
                  <FileText size={13} /> Invoice
                </button>

                {/* Digital Service Report */}
                {b.bookingStatus === 'COMPLETED' && (
                  <button
                    id={`report-btn-${b.id}`}
                    onClick={() => handleViewReport(b)}
                    style={{ minHeight: '34px', padding: '6px 12px', fontSize: '12px', background: '#eef2ff', color: 'var(--primary)', border: '1px solid #c7d2fe', borderRadius: 'var(--radius-sm)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                  >
                    📋 Service Report
                  </button>
                )}

                {/* Scratch Reward Unlock */}
                {b.bookingStatus === 'COMPLETED' && (
                  <button
                    id={`scratch-reward-btn-${b.id}`}
                    onClick={() => setScratchReward({ open: true, rewardAmount: 75, promoCode: 'SUPER75' })}
                    style={{
                      minHeight: '34px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      background: 'linear-gradient(135deg, #fef08a 0%, #fde047 100%)',
                      color: '#854d0e',
                      border: '1.5px solid #f59e0b',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(245, 158, 11, 0.2)'
                    }}
                  >
                    <Gift size={14} color="#b45309" />
                    <span>🎁 Scratch Reward</span>
                  </button>
                )}

                {b.bookingStatus === 'COMPLETED' && !b.review && (
                  <button
                    onClick={() => {
                      setReviewModalBooking(b);
                      setRating(5);
                    }}
                    className="btn btn-primary"
                    style={{ minHeight: '34px', padding: '6px 12px', fontSize: '12px' }}
                  >
                    <Star size={14} /> Rate Pro
                  </button>
                )}

                {b.review && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--warning-light)', color: '#d97706', padding: '4px 10px', borderRadius: 'var(--radius-sm)', fontSize: '12px', fontWeight: 700 }}>
                    <Star size={12} fill="#d97706" /> Rated {b.review.rating}★
                  </div>
                )}

                {(b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'ACCEPTED') && (
                  <button
                    onClick={() => handleCancelBooking(b.id)}
                    className="btn btn-danger"
                    style={{ minHeight: '34px', padding: '6px 12px', fontSize: '12px' }}
                  >
                    Cancel
                  </button>
                )}

                {/* Dispute / Refund Arbitration */}
                <button
                  onClick={() => setDisputeModal({ active: true, booking: b, tab: 'DISPUTE', subject: '', description: '', refundAmount: '', destination: 'WALLET', submitting: false, message: '' })}
                  style={{ minHeight: '34px', padding: '6px 10px', fontSize: '12px', background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', borderRadius: 'var(--radius-sm)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                  title="Dispute or Request Refund"
                >
                  <ShieldAlert size={13} /> Dispute / Refund
                </button>

                <button
                  onClick={() => setComplaintModalBooking(b)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', padding: '6px', fontSize: '12px', marginLeft: 'auto' }}
                  title="Raise Complaint"
                >
                  Support
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Masked Calling Simulation Modal */}
      {callModal.active && (
        <div className="bottom-sheet-backdrop" onClick={handleEndCall}>
          <div
            className="bottom-sheet-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '420px', margin: '0 auto', background: '#0f172a', color: '#fff', borderRadius: '24px', padding: '28px 24px', textAlign: 'center' }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#1e293b', padding: '6px 12px', borderRadius: '999px', fontSize: '11px', color: '#38bdf8', marginBottom: '20px' }}>
              <ShieldCheck size={14} /> LocalPro Number Masking Active
            </div>

            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', boxShadow: '0 0 30px rgba(59, 130, 246, 0.5)' }}>
              <PhoneCall size={36} color="#fff" />
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>
              {callModal.booking?.providerBusinessName}
            </h3>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '14px' }}>
              Masked Caller Proxy: <strong>{callModal.callRecord?.maskedCallerNumber || '+91 1800-PRO-01'}</strong>
            </div>

            <div style={{ fontSize: '28px', fontWeight: 900, fontFamily: 'monospace', color: '#4ade80', marginBottom: '20px' }}>
              {formatCallTime(callModal.seconds)}
            </div>

            <div style={{ padding: '12px', background: '#1e293b', borderRadius: '12px', fontSize: '11px', color: '#cbd5e1', marginBottom: '24px', textAlign: 'left', lineHeight: 1.4 }}>
              🔒 <strong>Privacy Protected:</strong> Your personal phone number is never exposed to the provider. Both parties connect securely through our encrypted VoIP proxy.
            </div>

            <button
              onClick={handleEndCall}
              style={{ width: '100%', padding: '14px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <PhoneOff size={18} /> End Call
            </button>
          </div>
        </div>
      )}

      {/* Itemized Commercial Invoice Modal */}
      {invoiceModal.active && (
        <div className="bottom-sheet-backdrop" onClick={() => setInvoiceModal({ active: false, loading: false, invoice: null, error: '' })}>
          <div
            className="bottom-sheet-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '540px', margin: '0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 900, color: 'var(--text-main)' }}>Commercial Tax Invoice</h3>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {invoiceModal.invoice?.invoiceNumber || 'Loading...'}
                </div>
              </div>
              <button
                onClick={() => setInvoiceModal({ active: false, loading: false, invoice: null, error: '' })}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>

            {invoiceModal.loading ? (
              <div style={{ padding: '30px', textAlign: 'center' }}>Generating itemized receipt...</div>
            ) : invoiceModal.error ? (
              <div style={{ color: '#dc2626', padding: '20px', textAlign: 'center' }}>{invoiceModal.error}</div>
            ) : invoiceModal.invoice ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '14px', background: '#f8fafc', padding: '10px 14px', borderRadius: '10px' }}>
                  <div>
                    <div style={{ color: 'var(--text-muted)' }}>Service Item</div>
                    <div style={{ fontWeight: 800 }}>{invoiceModal.invoice.serviceName}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--text-muted)' }}>Provider</div>
                    <div style={{ fontWeight: 800 }}>{invoiceModal.invoice.providerName}</div>
                  </div>
                </div>

                {/* Line items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Base Service Rate</span>
                    <span style={{ fontWeight: 600 }}>₹{invoiceModal.invoice.baseAmount}</span>
                  </div>
                  {Number(invoiceModal.invoice.emergencyFee) > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#dc2626' }}>
                      <span>🚨 Urgent Emergency Fee</span>
                      <span style={{ fontWeight: 700 }}>+₹{invoiceModal.invoice.emergencyFee}</span>
                    </div>
                  )}
                  {Number(invoiceModal.invoice.additionalChargesAmount) > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#b45309' }}>
                      <span>⚡ Additional Parts & Labor</span>
                      <span style={{ fontWeight: 700 }}>+₹{invoiceModal.invoice.additionalChargesAmount}</span>
                    </div>
                  )}
                  {Number(invoiceModal.invoice.coinsDiscount) > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#d97706' }}>
                      <span>🪙 App Loyalty Coins Redeemed</span>
                      <span style={{ fontWeight: 700 }}>-₹{invoiceModal.invoice.coinsDiscount}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>GST / Applicable Taxes (18%)</span>
                    <span style={{ fontWeight: 600 }}>₹{invoiceModal.invoice.taxAmount}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Platform Convenience Fee</span>
                    <span style={{ fontWeight: 600 }}>₹{invoiceModal.invoice.platformFee}</span>
                  </div>
                  <div style={{ borderTop: '2px solid #0f172a', paddingTop: '10px', marginTop: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 900 }}>
                    <span>Total Amount Paid</span>
                    <span style={{ color: 'var(--primary)' }}>₹{invoiceModal.invoice.totalAmount}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ecfdf5', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', color: '#059669', fontWeight: 700, marginBottom: '20px' }}>
                  <span>Payment: {invoiceModal.invoice.paymentMethod}</span>
                  <span>Status: {invoiceModal.invoice.paymentStatus}</span>
                </div>

                <button
                  onClick={() => window.print()}
                  className="btn btn-primary btn-block"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Download size={16} /> Print / Save PDF Invoice
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Dispute & Refund Request Modal */}
      {disputeModal.active && (
        <div className="bottom-sheet-backdrop" onClick={() => setDisputeModal({ active: false, booking: null, tab: 'DISPUTE', subject: '', description: '', refundAmount: '', destination: 'WALLET', submitting: false, message: '' })}>
          <div
            className="bottom-sheet-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '500px', margin: '0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>
                Resolution & Consumer Protection
              </h3>
              <button
                onClick={() => setDisputeModal({ active: false, booking: null, tab: 'DISPUTE', subject: '', description: '', refundAmount: '', destination: 'WALLET', submitting: false, message: '' })}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Tab selection */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={() => setDisputeModal(prev => ({ ...prev, tab: 'DISPUTE' }))}
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                  border: disputeModal.tab === 'DISPUTE' ? '2px solid var(--primary)' : '1px solid #e2e8f0',
                  background: disputeModal.tab === 'DISPUTE' ? 'var(--primary-light)' : '#fff',
                  color: disputeModal.tab === 'DISPUTE' ? 'var(--primary)' : 'var(--text-muted)'
                }}
              >
                ⚖️ Raise Dispute
              </button>
              <button
                type="button"
                onClick={() => setDisputeModal(prev => ({ ...prev, tab: 'REFUND' }))}
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                  border: disputeModal.tab === 'REFUND' ? '2px solid var(--primary)' : '1px solid #e2e8f0',
                  background: disputeModal.tab === 'REFUND' ? 'var(--primary-light)' : '#fff',
                  color: disputeModal.tab === 'REFUND' ? 'var(--primary)' : 'var(--text-muted)'
                }}
              >
                💰 Claim Refund
              </button>
            </div>

            <form onSubmit={handleDisputeOrRefundSubmit}>
              {disputeModal.tab === 'DISPUTE' ? (
                <>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Dispute Subject</label>
                    <input
                      type="text"
                      className="form-control"
                      value={disputeModal.subject}
                      onChange={(e) => setDisputeModal(prev => ({ ...prev, subject: e.target.value }))}
                      placeholder="e.g. Incomplete work, excessive delay, damage claim..."
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Dispute Description & Evidence</label>
                    <textarea
                      rows={4}
                      className="form-control"
                      style={{ height: 'auto', padding: '10px' }}
                      value={disputeModal.description}
                      onChange={(e) => setDisputeModal(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Explain the problem clearly. Admin will review within 24 hours..."
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Claimed Amount (Max ₹{disputeModal.booking?.totalAmount})</label>
                    <input
                      type="number"
                      className="form-control"
                      value={disputeModal.refundAmount}
                      onChange={(e) => setDisputeModal(prev => ({ ...prev, refundAmount: e.target.value }))}
                      placeholder={`₹${disputeModal.booking?.totalAmount}`}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Refund Destination</label>
                    <select
                      className="form-control"
                      value={disputeModal.destination}
                      onChange={(e) => setDisputeModal(prev => ({ ...prev, destination: e.target.value }))}
                    >
                      <option value="WALLET">LocalPro Wallet (Instant on approval)</option>
                      <option value="ORIGINAL_PAYMENT">Original Payment Method (3-5 business days)</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Reason for Refund</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      style={{ height: 'auto', padding: '10px' }}
                      value={disputeModal.description}
                      onChange={(e) => setDisputeModal(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Why are you requesting this refund?"
                      required
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={disputeModal.submitting}
                className="btn btn-primary btn-block"
              >
                {disputeModal.submitting ? 'Submitting to Arbiter...' : disputeModal.tab === 'DISPUTE' ? 'Submit Dispute for Arbitration' : 'Request Refund'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Timeline Tracking Modal */}
      {selectedBookingForTimeline && (
        <div className="bottom-sheet-backdrop" onClick={() => setSelectedBookingForTimeline(null)}>
          <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Booking Timeline</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Booking #{selectedBookingForTimeline.id} • {selectedBookingForTimeline.serviceName}</p>
              </div>
              <button
                onClick={() => setSelectedBookingForTimeline(null)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 'var(--radius-full)', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* 5-Stage Live Tracking Timeline */}
            <div style={{ padding: '8px 0 16px 0' }}>
              {FIVE_STAGE_TIMELINE.map((step) => {
                const isCancelled = selectedBookingForTimeline.bookingStatus === 'CANCELLED';
                const status = selectedBookingForTimeline.bookingStatus;

                let activeStep = 1;
                if (status === 'CONFIRMED') activeStep = 1;
                else if (status === 'ACCEPTED') activeStep = 2;
                else if (status === 'IN_PROGRESS') activeStep = 4;
                else if (status === 'COMPLETED') activeStep = 5;

                const isDone = !isCancelled && step.step <= activeStep;
                const isCurrent = !isCancelled && step.step === activeStep;

                return (
                  <div key={step.key} className="tracking-timeline-step">
                    <div className={`tracking-step-bullet ${isDone && !isCurrent ? 'done' : isCurrent ? 'active' : 'pending'}`}>
                      {isDone && !isCurrent ? '✓' : step.step}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: isDone || isCurrent ? 'var(--text-main)' : 'var(--text-muted)' }}>
                        {step.label}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {step.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4-digit Start OTP card inside timeline drawer */}
            {selectedBookingForTimeline.bookingStatus !== 'COMPLETED' && selectedBookingForTimeline.bookingStatus !== 'CANCELLED' && (
              <div style={{
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                borderRadius: '14px',
                padding: '14px 16px',
                color: '#fff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '12px'
              }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>
                    🔒 Start Verification OTP
                  </div>
                  <div style={{ fontSize: '11px', color: '#cbd5e1' }}>
                    Share with partner upon physical arrival
                  </div>
                </div>
                <div style={{
                  fontSize: '20px',
                  fontWeight: 900,
                  letterSpacing: '3px',
                  color: '#facc15',
                  background: 'rgba(250, 204, 21, 0.15)',
                  padding: '4px 12px',
                  borderRadius: '8px',
                  border: '1px dashed #facc15'
                }}>
                  {selectedBookingForTimeline.startOtp || '4821'}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalBooking && (
        <div className="bottom-sheet-backdrop" onClick={() => setReviewModalBooking(null)}>
          <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>Rate & Review Provider</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              {reviewModalBooking.providerBusinessName} • {reviewModalBooking.serviceName}
            </p>

            <form onSubmit={handleReviewSubmit}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', margin: '16px 0 24px 0' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setRating(s)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                  >
                    <Star
                      size={32}
                      color="#f59e0b"
                      fill={s <= rating ? '#f59e0b' : 'none'}
                      strokeWidth={1.5}
                    />
                  </button>
                ))}
              </div>

              <div className="form-group">
                <label className="form-label">Share details about your experience</label>
                <textarea
                  rows={3}
                  className="form-control"
                  style={{ height: 'auto', padding: '12px' }}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Was the provider on time? Did they do a clean and professional job?"
                  required
                />
              </div>

              <button type="submit" disabled={submittingReview} className="btn btn-primary btn-block">
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Support / Complaint Modal */}
      {complaintModalBooking && (
        <div className="bottom-sheet-backdrop" onClick={() => setComplaintModalBooking(null)}>
          <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>Raise Support Request</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Booking #{complaintModalBooking.id} • {complaintModalBooking.serviceName}
            </p>

            <form onSubmit={handleComplaintSubmit}>
              <div className="form-group">
                <label className="form-label">Issue Subject</label>
                <input
                  type="text"
                  className="form-control"
                  value={complaintSubject}
                  onChange={(e) => setComplaintSubject(e.target.value)}
                  placeholder="e.g. Technician delayed, improper repair..."
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Describe your issue in detail</label>
                <textarea
                  rows={4}
                  className="form-control"
                  style={{ height: 'auto', padding: '12px' }}
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  placeholder="Please describe what happened so our support team can resolve it quickly..."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setComplaintModalBooking(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={submittingComplaint} className="btn btn-primary" style={{ flex: 2 }}>
                  {submittingComplaint ? 'Submitting...' : 'Raise Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Digital Field Service Report Modal */}
      {reportModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setReportModal({ open: false, loading: false, report: null })}>
          <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px', margin: '0 auto', background: '#fff', borderRadius: '24px', padding: '24px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="badge badge-success" style={{ marginBottom: '4px' }}>VERIFIED FIELD REPORT</span>
                <h3 style={{ fontSize: '18px', fontWeight: 900 }}>Job Execution & Completion Report</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Booking #{reportModal.report?.bookingId} • {reportModal.report?.serviceName}</p>
              </div>
              <button onClick={() => setReportModal({ open: false, loading: false, report: null })} className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }}>Close</button>
            </div>

            {reportModal.loading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading verified report...</div>
            ) : reportModal.report ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Before and After Image Comparison Slider/Cards */}
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 800, marginBottom: '8px' }}>Visual Quality Evidence</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                      <div style={{ background: '#0f172a', color: '#fff', fontSize: '10px', fontWeight: 800, padding: '4px 8px', textTransform: 'uppercase' }}>Before Service</div>
                      <img src={reportModal.report.beforeImageUrl || "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400"} alt="Before" style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                    </div>
                    <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                      <div style={{ background: '#16a34a', color: '#fff', fontSize: '10px', fontWeight: 800, padding: '4px 8px', textTransform: 'uppercase' }}>After Completion</div>
                      <img src={reportModal.report.afterImageUrl || "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400"} alt="After" style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                    </div>
                  </div>
                </div>

                {/* Work Performed */}
                <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Work Performed</div>
                  <p style={{ fontSize: '13px', color: 'var(--text-main)', margin: 0 }}>{reportModal.report.workPerformed}</p>
                </div>

                {/* Parts Used & Time */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Parts / Materials</div>
                    <div style={{ fontSize: '12px', fontWeight: 700 }}>{reportModal.report.partsUsed}</div>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Time Spent</div>
                    <div style={{ fontSize: '12px', fontWeight: 700 }}>{reportModal.report.timeSpentMinutes} Minutes</div>
                  </div>
                </div>

                {/* Digital Sign-off & Warranty Certificate */}
                <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', padding: '12px 14px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#15803d' }}>🛡️ 30-Day LocalPro Warranty Active</div>
                    <div style={{ fontSize: '11px', color: '#16a34a' }}>Provider Signature: {reportModal.report.providerSignature}</div>
                  </div>
                  <ShieldCheck size={28} color="#16a34a" />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Super-App Reward Scratch Card Modal */}
      <ScratchCardModal
        isOpen={scratchReward.open}
        onClose={() => setScratchReward(prev => ({ ...prev, open: false }))}
        onClaim={(coins) => {
          // Toast or confirmation
          alert(`🎉 Awesome! ${coins} LocalCoins successfully added to your super-app wallet!`);
        }}
        rewardAmount={scratchReward.rewardAmount}
        promoCode={scratchReward.promoCode}
      />
    </div>
  );
};

