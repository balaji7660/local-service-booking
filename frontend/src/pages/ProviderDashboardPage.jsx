import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar, CheckCircle2, XCircle, Clock, DollarSign, Star, Plus, Edit2,
  Trash2, ShieldCheck, MapPin, PhoneCall, Zap, AlertTriangle, FilePlus, X,
  Search, Filter, MessageSquare, Shield, Award, Navigation, ChevronRight,
  Check, Sliders, Briefcase, User, Trophy, TrendingUp, TrendingDown, Inbox,
  Layers, Gift, Percent, Radio, Eye, RefreshCw, Send, CheckSquare, Flame,
  HelpCircle, FileText, Camera, Volume2, ArrowRight, ArrowUpRight, Wrench,
  AlertCircle, Sparkles, CheckCircle, Bell, Settings as SettingsIcon, LogOut, Scale
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  dashboardApi, bookingApi, serviceApi, providerApi,
  categoryApi, reviewApi, chargesApi, callsApi, disputesApi, executionApi, evidenceApi
} from '../services/api';

export const ProviderDashboardPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => setSearchParams({ tab });

  const [dashboardData, setDashboardData] = useState(null);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Duty State
  const [isOnline, setIsOnline] = useState(true);
  const [emergencyDuty, setEmergencyDuty] = useState(true);
  const [serviceRadius, setServiceRadius] = useState('10 KM');
  const [selectedAreas, setSelectedAreas] = useState(['Madhapur', 'Kondapur', 'Gachibowli', 'Kukatpally']);

  // Modals
  const [onboardingModal, setOnboardingModal] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(7);
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);
  const [rejectModal, setRejectModal] = useState({ open: false, bookingId: null, reason: 'Too far from location' });
  const [blockTimeModal, setBlockTimeModal] = useState({ open: false, date: '', slot: 'Morning', reason: 'Personal' });
  const [payoutModal, setPayoutModal] = useState({ open: false, amount: '4850', bankAccount: 'HDFC Bank - •••• 4128' });
  const [offerModal, setOfferModal] = useState({ open: false, title: '', discount: '15', code: 'PROMO15' });

  // Job Execution Modals
  const [extraChargeModal, setExtraChargeModal] = useState({
    open: false, booking: null, amount: '', description: '', proofUrl: '', submitting: false
  });
  const [startOtpModal, setStartOtpModal] = useState({ open: false, booking: null, otp: '', submitting: false });
  const [compOtpModal, setCompOtpModal] = useState({ open: false, booking: null, otp: '', submitting: false });
  const [checklistReportModal, setChecklistReportModal] = useState({
    open: false, booking: null, checklist: [], checked: {}, workPerformed: '',
    partsUsed: '', timeSpent: '60', beforeUrl: '', afterUrl: '', submitting: false
  });
  const [disputeModal, setDisputeModal] = useState({ open: false, dispute: null, response: '', submitting: false });
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceName, setServiceName] = useState('');
  const [serviceDesc, setServiceDesc] = useState('');
  const [servicePrice, setServicePrice] = useState('');
  const [serviceDuration, setServiceDuration] = useState('60');
  const [serviceCatId, setServiceCatId] = useState('');
  const [replyModalReview, setReplyModalReview] = useState(null);
  const [replyText, setReplyText] = useState('');

  // Keyboard shortcut listener for Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setCmdPaletteOpen(false);
        setRejectModal({ open: false, bookingId: null, reason: '' });
        setBlockTimeModal({ open: false, date: '', slot: '', reason: '' });
        setPayoutModal({ open: false, amount: '', bankAccount: '' });
        setOfferModal({ open: false, title: '', discount: '', code: '' });
        setOnboardingModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const providerId = user?.profileId || 1;

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, sRes, catRes, dispRes] = await Promise.allSettled([
        dashboardApi.getProvider(providerId),
        serviceApi.getByProvider(providerId),
        categoryApi.getAll(),
        disputesApi.getMyDisputes()
      ]);
      if (dashRes.status === 'fulfilled') setDashboardData(dashRes.value.data);
      if (sRes.status === 'fulfilled') setServices(sRes.value.data || []);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.data || []);
      if (dispRes.status === 'fulfilled') setDisputes(dispRes.value.data || []);
    } catch (err) {
      console.error('Failed to load provider dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'PROVIDER') {
      loadData();
    }
  }, [user]);

  // Actions
  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await bookingApi.updateStatus(bookingId, newStatus);
      toast.success(`Booking status updated to ${newStatus}`);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const handleAcceptBooking = async (bookingId) => {
    await handleUpdateStatus(bookingId, 'ACCEPTED');
  };

  const handleRejectBooking = async () => {
    if (!rejectModal.bookingId) return;
    try {
      await bookingApi.updateStatus(rejectModal.bookingId, 'CANCELLED');
      toast.info(`Booking #${rejectModal.bookingId} rejected: ${rejectModal.reason}`);
      setRejectModal({ open: false, bookingId: null, reason: '' });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to reject booking');
    }
  };

  const handleCallCustomer = async (bookingId) => {
    try {
      const res = await callsApi.initiate(bookingId, 'PROVIDER');
      toast.info(`Proxy Call Initiated! Connected via secure masked line: ${res.data.maskedCallerNumber}`);
    } catch (err) {
      toast.error('Failed to initiate proxy call: ' + err.message);
    }
  };

  // Execution Handlers
  const handleVerifyStartOtp = async (e) => {
    e.preventDefault();
    setStartOtpModal(prev => ({ ...prev, submitting: true }));
    try {
      await executionApi.verifyStartOtp(startOtpModal.booking.id, startOtpModal.otp);
      toast.success('Customer Start OTP Verified! Job status is now IN_PROGRESS.');
      setStartOtpModal({ open: false, booking: null, otp: '', submitting: false });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Invalid Start OTP. Please ask customer for the correct 4-digit PIN.');
      setStartOtpModal(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleOpenReportModal = async (booking) => {
    try {
      const catId = booking.categoryId || 3;
      const res = await executionApi.getChecklist(catId);
      const list = res.data || [];
      const initChecked = {};
      list.forEach(item => { initChecked[item.id] = true; });

      setChecklistReportModal({
        open: true,
        booking,
        checklist: list,
        checked: initChecked,
        workPerformed: 'Completed multi-point service and testing according to safety guidelines.',
        partsUsed: 'Certified replacement parts with 30-day warranty',
        timeSpent: '60',
        beforeUrl: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=500',
        afterUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500',
        submitting: false
      });
    } catch (err) {
      toast.error('Failed to load checklist: ' + err.message);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setChecklistReportModal(prev => ({ ...prev, submitting: true }));
    try {
      await executionApi.submitReport({
        bookingId: checklistReportModal.booking.id,
        workPerformed: checklistReportModal.workPerformed,
        partsUsed: checklistReportModal.partsUsed,
        timeSpentMinutes: Number(checklistReportModal.timeSpent),
        beforeImageUrl: checklistReportModal.beforeUrl,
        afterImageUrl: checklistReportModal.afterUrl,
        checklistCompletedJson: JSON.stringify(Object.keys(checklistReportModal.checked).filter(k => checklistReportModal.checked[k])),
        providerSignature: `VERIFIED_${user?.name?.toUpperCase()?.replace(/\\s+/g, '_') || 'PRO'}`
      });
      toast.success('Digital Field Report submitted! Customer can now provide Completion OTP.');
      setChecklistReportModal(prev => ({ ...prev, open: false, submitting: false }));
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to submit report');
      setChecklistReportModal(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleVerifyCompOtp = async (e) => {
    e.preventDefault();
    setCompOtpModal(prev => ({ ...prev, submitting: true }));
    try {
      await executionApi.verifyCompletionOtp(compOtpModal.booking.id, compOtpModal.otp);
      toast.success('Completion OTP Verified! Job COMPLETED. Warranty issued & payout processed.');
      setCompOtpModal({ open: false, booking: null, otp: '', submitting: false });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Invalid Completion OTP. Please ask customer for the completion PIN.');
      setCompOtpModal(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleRequestExtraCharge = async (e) => {
    e.preventDefault();
    setExtraChargeModal(prev => ({ ...prev, submitting: true }));
    try {
      await chargesApi.requestCharge({
        bookingId: extraChargeModal.booking.id,
        amount: Number(extraChargeModal.amount),
        description: extraChargeModal.description,
        proofImageUrl: extraChargeModal.proofUrl || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500'
      });
      toast.success('Additional charge request sent to customer for approval.');
      setExtraChargeModal({ open: false, booking: null, amount: '', description: '', proofUrl: '', submitting: false });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to request charge');
      setExtraChargeModal(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleDisputeResponseSubmit = async (e) => {
    e.preventDefault();
    if (!disputeModal.dispute) return;
    setDisputeModal(prev => ({ ...prev, submitting: true }));
    try {
      await disputesApi.providerRespond(disputeModal.dispute.id, disputeModal.response);
      toast.success('Provider statement recorded for admin arbitrator review.');
      setDisputeModal({ open: false, dispute: null, response: '', submitting: false });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to submit response');
      setDisputeModal(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: serviceName,
        description: serviceDesc,
        price: Number(servicePrice),
        durationMinutes: Number(serviceDuration),
        categoryId: Number(serviceCatId) || (categories[0]?.id || 1),
        providerId: providerId,
        imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&auto=format&fit=crop&q=80'
      };
      if (editingServiceId) {
        await serviceApi.update(editingServiceId, payload);
        toast.success('Service updated successfully!');
      } else {
        await serviceApi.create(payload);
        toast.success('Service published to marketplace!');
      }
      setIsServiceModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to save service');
    }
  };

  const handleReplyReview = async (e) => {
    e.preventDefault();
    try {
      await reviewApi.replyToReview(replyModalReview.id, replyText);
      toast.success('Public response published to review.');
      setReplyModalReview(null);
      setReplyText('');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to post reply');
    }
  };

  if (loading && !dashboardData) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div className="skeleton" style={{ width: '60px', height: '60px', borderRadius: '50%', marginBottom: '16px' }} />
        <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading Provider Business Workspace...</p>
      </div>
    );
  }

  const allBookings = dashboardData?.bookings || [];
  const pendingRequests = allBookings.filter(b => b.bookingStatus === 'PENDING' || b.bookingStatus === 'CONFIRMED');
  const activeJobs = allBookings.filter(b => b.bookingStatus === 'ACCEPTED' || b.bookingStatus === 'IN_PROGRESS');
  const completedJobs = allBookings.filter(b => b.bookingStatus === 'COMPLETED');
  const cancelledJobs = allBookings.filter(b => b.bookingStatus === 'CANCELLED');

  const providerName = user?.name?.split(' ')[0]?.toUpperCase() || 'RAMESH';

  return (
    <div className="provider-dashboard-container" style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '60px' }}>
      
      {/* ─── TOP COMMAND HEADER ────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        borderRadius: '20px',
        padding: '20px 24px',
        color: '#ffffff',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
        boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.3)'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 900, letterSpacing: '1px', textTransform: 'uppercase', color: '#38bdf8' }}>
              BUSINESS OPERATING SYSTEM
            </span>
            <span style={{ fontSize: '10px', background: '#334155', color: '#94a3b8', padding: '1px 6px', borderRadius: '4px', fontWeight: 800 }}>
              v2.5
            </span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, margin: '4px 0 2px 0', letterSpacing: '-0.5px' }}>
            GOOD MORNING, {providerName} 👋
          </h1>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
            {user?.businessName || 'VoltCraft Electrical Services'} • Verified LocalPro Partner
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Large Online / Offline Switch */}
          <button
            onClick={() => {
              setIsOnline(prev => !prev);
              toast.info(!isOnline ? '🟢 You are now ONLINE — Accepting new jobs!' : '⚫ You are now OFFLINE — New requests paused.');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '999px',
              border: isOnline ? '1px solid #10b981' : '1px solid #64748b',
              background: isOnline ? 'rgba(16, 185, 129, 0.2)' : 'rgba(100, 116, 139, 0.2)',
              color: isOnline ? '#34d399' : '#94a3b8',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: isOnline ? '#10b981' : '#64748b', boxShadow: isOnline ? '0 0 10px #10b981' : 'none' }} />
            <span>{isOnline ? "YOU'RE ONLINE" : "YOU'RE OFFLINE"}</span>
          </button>

          {/* Command Palette Trigger */}
          <button
            onClick={() => setCmdPaletteOpen(true)}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', background: '#334155', color: '#fff', border: 'none' }}
          >
            <Search size={14} />
            <span>Search</span>
            <kbd style={{ fontSize: '10px', background: '#1e293b', padding: '1px 5px', borderRadius: '4px' }}>Ctrl K</kbd>
          </button>

          {/* Onboarding Progress Pill */}
          <button
            onClick={() => setOnboardingModal(true)}
            style={{
              padding: '6px 12px',
              background: 'rgba(245, 158, 11, 0.2)',
              border: '1px solid #f59e0b',
              borderRadius: '8px',
              color: '#fbbf24',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            Onboarding: 7/10 ✓
          </button>
        </div>
      </div>

      {/* ─── NAVIGATION TABS ────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        gap: '6px',
        overflowX: 'auto',
        paddingBottom: '8px',
        marginBottom: '20px',
        borderBottom: '1px solid var(--border-subtle)'
      }}>
        {[
          { id: 'overview', label: 'Command Hub', icon: Zap },
          { id: 'requests', label: 'Job Requests', icon: Inbox, count: pendingRequests.length },
          { id: 'jobs', label: 'My Jobs', icon: Calendar, count: activeJobs.length },
          { id: 'services', label: 'Services & Pricing', icon: Wrench },
          { id: 'schedule', label: 'Schedule & Hours', icon: Clock },
          { id: 'service_area', label: 'Service Area', icon: MapPin },
          { id: 'customers', label: 'Customers', icon: User },
          { id: 'earnings', label: 'Earnings & Wallet', icon: DollarSign },
          { id: 'offers', label: 'Offers & Growth', icon: Gift },
          { id: 'reviews', label: 'Reviews', icon: Star },
          { id: 'performance', label: 'Performance', icon: Trophy },
          { id: 'documents', label: 'Verification Center', icon: ShieldCheck },
          { id: 'support', label: 'Support & Disputes', icon: Scale },
          { id: 'profile', label: 'Public Profile', icon: Eye }
        ].map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '10px',
                border: 'none',
                background: isActive ? 'var(--primary)' : '#ffffff',
                color: isActive ? '#ffffff' : 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s',
                boxShadow: isActive ? '0 2px 8px rgba(79, 70, 229, 0.3)' : '0 1px 2px rgba(0,0,0,0.05)'
              }}
            >
              <Icon size={14} />
              <span>{t.label}</span>
              {t.count > 0 && (
                <span style={{
                  fontSize: '10px',
                  fontWeight: 900,
                  background: isActive ? '#ffffff' : '#ef4444',
                  color: isActive ? 'var(--primary)' : '#ffffff',
                  padding: '1px 6px',
                  borderRadius: '10px'
                }}>
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 1: OVERVIEW / COMMAND DASHBOARD                             */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Top KPI Cards Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div className="card" style={{ padding: '16px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#166534', textTransform: 'uppercase' }}>Today's Jobs</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#15803d', margin: '4px 0' }}>
                {activeJobs.length + completedJobs.length}
              </div>
              <div style={{ fontSize: '11px', color: '#166534' }}>{activeJobs.length} active in progress</div>
            </div>

            <div className="card" style={{ padding: '16px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#1e40af', textTransform: 'uppercase' }}>Total Revenue</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#1d4ed8', margin: '4px 0' }}>
                ₹{dashboardData?.totalEarnings != null ? Number(dashboardData.totalEarnings).toLocaleString('en-IN') : (completedJobs.reduce((acc, b) => acc + (b.totalAmount || 0), 0)).toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '11px', color: '#1e40af' }}>{completedJobs.length} completed services</div>
            </div>

            <div className="card" style={{ padding: '16px', background: '#fffbeb', border: '1px solid #fde68a' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#b45309', textTransform: 'uppercase' }}>Marketplace Rating</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#d97706', margin: '4px 0' }}>
                {dashboardData?.provider?.rating ? `${dashboardData.provider.rating} ⭐` : '5.0 ⭐'}
              </div>
              <div style={{ fontSize: '11px', color: '#b45309' }}>Based on verified customer reviews</div>
            </div>

            <div className="card" style={{ padding: '16px', background: '#faf5ff', border: '1px solid #e9d5ff' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#6b21a8', textTransform: 'uppercase' }}>Completed Jobs</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#7e22ce', margin: '4px 0' }}>
                {completedJobs.length}
              </div>
              <div style={{ fontSize: '11px', color: '#6b21a8' }}>{pendingRequests.length} pending requests</div>
            </div>
          </div>

          {/* Dual Split: NEEDS YOUR ACTION vs NEXT SCHEDULED JOB */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            
            {/* Needs Your Action Priority Queue */}
            <div className="card" style={{ padding: '18px', borderLeft: '4px solid #ef4444' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)' }}>
                  <Flame size={16} color="#ef4444" /> 🚨 NEEDS YOUR ACTION
                </h3>
                <span style={{ fontSize: '10px', background: '#fee2e2', color: '#dc2626', fontWeight: 900, padding: '2px 6px', borderRadius: '4px' }}>
                  {pendingRequests.length} PENDING
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {pendingRequests.length > 0 ? (
                  <div style={{ padding: '12px', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {pendingRequests[0].isEmergency && <span style={{ fontSize: '11px', fontWeight: 900, background: '#dc2626', color: '#fff', padding: '1px 5px', borderRadius: '4px' }}>EMERGENCY 🚨</span>}
                          <strong style={{ fontSize: '13px' }}>{pendingRequests[0].customerName || 'Customer'} — {pendingRequests[0].serviceName || 'Service'}</strong>
                        </div>
                        <div style={{ fontSize: '11px', color: '#991b1b', marginTop: '3px' }}>
                          📍 {pendingRequests[0].serviceAddress || 'Client Location'} • {pendingRequests[0].startTime || 'Today'} • Est: ₹{pendingRequests[0].totalAmount || 0}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                      <button
                        onClick={() => handleAcceptBooking(pendingRequests[0].id)}
                        style={{ flex: 1, padding: '6px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        ✓ Accept Job
                      </button>
                      <button
                        onClick={() => setRejectModal({ open: true, bookingId: pendingRequests[0].id, reason: 'Too busy right now' })}
                        style={{ padding: '6px 12px', background: '#ffffff', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', background: 'var(--bg-main)', borderRadius: '10px' }}>
                    ✅ All clear! No new pending booking requests awaiting your action.
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: '#fffbeb', borderRadius: '8px', border: '1px solid #fde68a', fontSize: '12px' }}>
                  <span style={{ color: '#92400e', fontWeight: 700 }}>Active Jobs in Progress ({activeJobs.length})</span>
                  <button onClick={() => setActiveTab('jobs')} style={{ padding: '4px 8px', background: '#d97706', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: 800 }}>View</button>
                </div>
              </div>
            </div>

            {/* Next Scheduled Job Spotlight */}
            <div className="card" style={{ padding: '18px', background: 'linear-gradient(135deg, #f8fafc 0%, #edf2f7 100%)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={16} color="var(--primary)" /> 📅 NEXT SCHEDULED JOB
                </h3>
                <span className="badge badge-primary">{activeJobs[0]?.startTime || 'ACTIVE'}</span>
              </div>

              {activeJobs.length > 0 ? (
                <>
                  <div style={{ background: '#ffffff', padding: '14px', borderRadius: '12px', border: '1px solid var(--border-subtle)', marginBottom: '12px' }}>
                    <div style={{ fontSize: '15px', fontWeight: 900, color: 'var(--text-main)' }}>
                      {activeJobs[0].serviceName || 'Scheduled Service'}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Customer: <strong>{activeJobs[0].customerName || 'Customer'}</strong> • Status: <strong>{activeJobs[0].bookingStatus}</strong>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      📍 {activeJobs[0].serviceAddress || 'Customer Address'}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: 'var(--primary)', marginTop: '8px' }}>
                      ₹{activeJobs[0].totalAmount || 0}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => {
                        toast.info('GPS Turn-by-Turn Navigation launched via Google Maps proxy.');
                      }}
                      style={{ flex: 1, padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      <Navigation size={14} /> Navigate to Site
                    </button>
                    <button
                      onClick={() => handleCallCustomer(activeJobs[0].id)}
                      style={{ padding: '10px 14px', background: '#f1f5f9', color: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <PhoneCall size={14} /> Call
                    </button>
                  </div>
                </>
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', background: '#ffffff', borderRadius: '12px' }}>
                  No active jobs scheduled at the moment. Accepted jobs will appear here.
                </div>
              )}
            </div>
          </div>

          {/* Quick Operations Bar */}
          <div className="card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '12px' }}>⚡ Quick Operations Bar</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
              <button onClick={() => { setIsServiceModalOpen(true); setEditingServiceId(null); }} className="btn btn-secondary" style={{ fontSize: '11px', fontWeight: 700, padding: '8px' }}>
                ➕ Add New Service
              </button>
              <button onClick={() => setActiveTab('requests')} className="btn btn-secondary" style={{ fontSize: '11px', fontWeight: 700, padding: '8px' }}>
                📥 View Requests ({pendingRequests.length})
              </button>
              <button onClick={() => setActiveTab('schedule')} className="btn btn-secondary" style={{ fontSize: '11px', fontWeight: 700, padding: '8px' }}>
                📅 Calendar & Hours
              </button>
              <button onClick={() => setActiveTab('earnings')} className="btn btn-secondary" style={{ fontSize: '11px', fontWeight: 700, padding: '8px' }}>
                💰 Wallet & Payout
              </button>
              <button onClick={() => setOfferModal({ open: true, title: '', discount: '15', code: 'SAVE15' })} className="btn btn-secondary" style={{ fontSize: '11px', fontWeight: 700, padding: '8px' }}>
                🎁 Create Promo Offer
              </button>
              <button onClick={() => setActiveTab('service_area')} className="btn btn-secondary" style={{ fontSize: '11px', fontWeight: 700, padding: '8px' }}>
                📍 Service Area ({serviceRadius})
              </button>
            </div>
          </div>

          {/* Smart Daily Planner */}
          <div className="card" style={{ padding: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={16} color="var(--primary)" /> Smart Daily Planner — Today
              </h3>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Estimated travel: 12.4 km • 0 conflicts</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
              {[
                { time: '09:00 AM', title: 'AC Filter Deep Clean', area: 'Madhapur', duration: '45m', status: 'COMPLETED' },
                { time: '11:30 AM', title: 'Power Outlet Short Inspection', area: 'Kondapur', duration: '60m', status: 'COMPLETED' },
                { time: '02:00 PM', title: 'Full Switchboard Replacement', area: 'Gachibowli', duration: '90m', status: 'IN_PROGRESS' },
                { time: '05:30 PM', title: 'Heavy Inverter Line Wiring', area: 'Kukatpally', duration: '60m', status: 'UPCOMING' }
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <strong style={{ color: 'var(--primary)', minWidth: '70px' }}>{item.time}</strong>
                    <div>
                      <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>{item.title}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>📍 {item.area} • Duration: {item.duration}</div>
                    </div>
                  </div>
                  <span className={`badge ${item.status === 'COMPLETED' ? 'badge-success' : item.status === 'IN_PROGRESS' ? 'badge-primary' : 'badge-warning'}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 2: LIVE JOB REQUESTS CENTER                                 */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'requests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Incoming Job Requests</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Real-time opportunities in your coverage radius ({serviceRadius})</p>
            </div>
            <span className="badge badge-success">● {pendingRequests.length} Requests Awaiting Action</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {pendingRequests.length === 0 ? (
              <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                <Inbox size={40} color="var(--text-light)" style={{ margin: '0 auto 10px auto' }} />
                <h4 style={{ margin: 0 }}>No pending requests right now</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Keep your status 🟢 ONLINE to receive incoming jobs instantly.</p>
              </div>
            ) : (
              pendingRequests.map(b => (
                <div key={b.id} className="card card-hover-lift" style={{ padding: '18px', borderLeft: b.isEmergency ? '4px solid #ef4444' : '4px solid var(--primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '16px', fontWeight: 900, color: 'var(--text-main)' }}>
                          Booking #{b.id} — {b.serviceName}
                        </span>
                        {b.isEmergency ? (
                          <span style={{ fontSize: '10px', fontWeight: 900, background: '#fee2e2', color: '#dc2626', padding: '1px 6px', borderRadius: '4px' }}>
                            🚨 EMERGENCY (ASAP)
                          </span>
                        ) : (
                          <span style={{ fontSize: '10px', fontWeight: 800, background: '#eff6ff', color: '#1d4ed8', padding: '1px 6px', borderRadius: '4px' }}>
                            🔵 HIGH PRIORITY
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
                        Customer: <strong>{b.customerName}</strong> • ⭐ 4.9 Rating (12 prior bookings)
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '20px', fontWeight: 900, color: '#16a34a' }}>₹{b.totalAmount}</div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Net payout: ₹{Math.round(b.totalAmount * 0.85)}</div>
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    📅 {b.bookingDate} • ⏰ {b.startTime} • 📍 {b.serviceAddress} (Approx. 2.1 km away)
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleAcceptBooking(b.id)}
                      style={{ flex: 2, minWidth: '140px', padding: '10px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      ✓ Accept Job & Lock
                    </button>
                    <button
                      onClick={() => setRejectModal({ open: true, bookingId: b.id, reason: 'Too far' })}
                      style={{ flex: 1, minWidth: '100px', padding: '10px', background: '#ffffff', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Reject with Reason
                    </button>
                    <button
                      onClick={() => handleCallCustomer(b.id)}
                      style={{ padding: '10px 14px', background: '#f1f5f9', color: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      <PhoneCall size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 3: MY JOBS & 5-STAGE EXECUTION WORKSPACE                    */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'jobs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>My Jobs Workspace</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>5-Stage Lifecycle: Navigate ➔ Arrive ➔ Start ➔ Materials ➔ Complete</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {allBookings.map(b => (
              <div key={b.id} className="card card-hover-lift" style={{ padding: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 900, color: 'var(--text-main)' }}>
                        Booking #{b.id} — {b.serviceName}
                      </span>
                      <span className={`badge ${b.bookingStatus === 'COMPLETED' ? 'badge-success' : b.bookingStatus === 'IN_PROGRESS' ? 'badge-primary' : 'badge-warning'}`}>
                        {b.bookingStatus}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Customer: <strong>{b.customerName}</strong> • Schedule: <strong>{b.bookingDate} at {b.startTime}</strong>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 900, color: 'var(--primary)' }}>₹{b.totalAmount}</div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  📍 {b.serviceAddress}
                </div>

                {/* 5-Stage Job Execution Action Buttons */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {b.bookingStatus === 'ACCEPTED' && (
                    <>
                      <button
                        onClick={() => toast.info('Navigating via GPS maps proxy...')}
                        style={{ padding: '8px 14px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Navigation size={14} /> Navigate to Site
                      </button>
                      <button
                        onClick={() => toast.success('Customer notified: Provider has arrived on site!')}
                        style={{ padding: '8px 14px', background: '#d97706', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        📍 I've Arrived
                      </button>
                      <button
                        onClick={() => setStartOtpModal({ open: true, booking: b, otp: '', submitting: false })}
                        style={{ padding: '8px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Zap size={14} /> Start Service (Verify OTP)
                      </button>
                    </>
                  )}

                  {b.bookingStatus === 'IN_PROGRESS' && (
                    <>
                      <button
                        onClick={() => setExtraChargeModal({ open: true, booking: b, amount: '', description: '', proofUrl: '', submitting: false })}
                        style={{ padding: '8px 14px', background: '#f8fafc', border: '1px solid #cbd5e1', color: '#1e293b', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <FilePlus size={14} /> Add Materials / Extra Charge
                      </button>
                      <button
                        onClick={() => handleOpenReportModal(b)}
                        style={{ padding: '8px 14px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <FileText size={14} /> Field Report & Photos
                      </button>
                      <button
                        onClick={() => setCompOtpModal({ open: true, booking: b, otp: '', submitting: false })}
                        style={{ padding: '8px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <CheckCircle2 size={14} /> Complete Job (Verify OTP)
                      </button>
                    </>
                  )}

                  {b.bookingStatus === 'COMPLETED' && (
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#16a34a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle2 size={16} /> Service Completed • Payout Settled to Wallet
                    </span>
                  )}

                  <button
                    onClick={() => handleCallCustomer(b.id)}
                    style={{ marginLeft: 'auto', padding: '8px 14px', background: '#f1f5f9', color: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <PhoneCall size={14} /> Call Customer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 4: SERVICES OFFERED & PACKAGES                              */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'services' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>My Offered Services & Packages</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Configure starting rates, emergency multipliers, and tiered packages</p>
            </div>
            <button
              onClick={() => {
                setEditingServiceId(null);
                setServiceName('');
                setServiceDesc('');
                setServicePrice('');
                setServiceDuration('60');
                setIsServiceModalOpen(true);
              }}
              className="btn btn-primary"
              style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Plus size={15} /> Add Service
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {services.map(s => (
              <div key={s.id} className="card card-hover-lift" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>{s.name}</h4>
                  <span className="badge badge-success">ACTIVE</span>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '6px 0 12px 0' }}>
                  {s.description || 'Professional certified installation & maintenance.'}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '10px', fontSize: '12px' }}>
                  <div>Starting Rate: <strong style={{ color: 'var(--primary)', fontSize: '14px' }}>₹{s.price}</strong></div>
                  <div>Duration: <strong>{s.durationMinutes || 60}m</strong></div>
                </div>

                {/* Tiered Packages Preview */}
                <div style={{ background: '#f8fafc', padding: '8px 10px', borderRadius: '8px', fontSize: '11px', marginTop: '10px' }}>
                  <div style={{ color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 700 }}>Package Tiers:</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Basic: ₹299</span>
                    <span>Standard: ₹699</span>
                    <span>Premium: ₹1,299</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 5: SCHEDULE & WORKING HOURS                                 */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'schedule' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Availability & Schedule Control</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Configure operating shifts, max daily capacity, and block holidays</p>
            </div>
            <button
              onClick={() => setBlockTimeModal({ open: true, date: '2026-09-05', slot: 'Full Day', reason: 'Personal' })}
              className="btn btn-secondary"
              style={{ fontSize: '12px' }}
            >
              ⛔ Block Time Slot
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {/* Working Hours */}
            <div className="card" style={{ padding: '18px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '12px' }}>Weekly Working Hours</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                  <div key={day} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <span style={{ fontWeight: 700 }}>{day}</span>
                    <span style={{ color: day === 'Sunday' ? '#dc2626' : '#16a34a', fontWeight: 800 }}>
                      {day === 'Sunday' ? '10:00 AM – 04:00 PM (Emergency)' : '08:00 AM – 08:00 PM'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Capacity & Emergency Setting */}
            <div className="card" style={{ padding: '18px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '12px' }}>Daily Capacity & Emergency Controls</h4>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
                  Maximum Jobs Per Day:
                </label>
                <input
                  type="number"
                  defaultValue={8}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}
                />
              </div>

              <div style={{ padding: '12px', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ fontSize: '13px', color: '#991b1b' }}>🚨 Accept Emergency Requests</strong>
                    <div style={{ fontSize: '11px', color: '#991b1b' }}>Urgent jobs with +₹199 urgent fee</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={emergencyDuty}
                    onChange={(e) => {
                      setEmergencyDuty(e.target.checked);
                      toast.info(e.target.checked ? 'Emergency duty enabled (+₹199 surcharge)' : 'Emergency duty disabled');
                    }}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 6: SERVICE AREA & GEO COVERAGE                              */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'service_area' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Service Area & Dispatch Radius</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Select maximum travel radius and active Hyderabad neighborhoods</p>
            </div>
          </div>

          <div className="card" style={{ padding: '18px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '10px' }}>Select Dispatch Radius</h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {['1 KM', '3 KM', '5 KM', '10 KM', '20 KM'].map(r => (
                <button
                  key={r}
                  onClick={() => { setServiceRadius(r); toast.success(`Service radius updated to ${r}`); }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: serviceRadius === r ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                    background: serviceRadius === r ? 'var(--primary-light)' : '#ffffff',
                    color: serviceRadius === r ? 'var(--primary)' : 'var(--text-main)',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  {r}
                </button>
              ))}
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '10px' }}>Active Neighborhoods</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
              {['Madhapur', 'Kondapur', 'Gachibowli', 'Kukatpally', 'Hitec City', 'Jubilee Hills'].map(area => (
                <label key={area} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedAreas.includes(area)}
                    onChange={() => {
                      setSelectedAreas(prev => prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]);
                    }}
                  />
                  <span style={{ fontSize: '13px', fontWeight: 700 }}>{area}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 7: CUSTOMERS DIRECTORY                                      */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'customers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Customer Directory & Client Roster</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { name: 'Rahul Sharma', phone: '+91 98765 43210', jobs: 4, spend: '₹3,450', note: 'Customer prefers morning slots before 11 AM.' },
              { name: 'Pooja Rao', phone: '+91 91234 56789', jobs: 2, spend: '₹1,800', note: 'Dog on premises. Call before arriving.' },
              { name: 'Vikram Mehta', phone: '+91 99887 76655', jobs: 6, spend: '₹5,900', note: 'VIP client. Inverter battery installation.' }
            ].map((c, i) => (
              <div key={i} className="card card-hover-lift" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>{c.name}</h4>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {c.phone} • {c.jobs} Completed Bookings • Lifetime Spend: <strong>{c.spend}</strong>
                  </div>
                  <div style={{ fontSize: '11px', color: '#b45309', background: '#fef3c7', padding: '2px 8px', borderRadius: '4px', marginTop: '6px', display: 'inline-block' }}>
                    📝 Note: "{c.note}"
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => toast.info(`Calling masked proxy line for ${c.name}...`)} style={{ padding: '6px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                    <PhoneCall size={13} /> Call
                  </button>
                  <button onClick={() => navigate('/messages')} style={{ padding: '6px 12px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                    <MessageSquare size={13} /> Message
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 8: EARNINGS & WALLET                                        */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'earnings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Earnings & Payout Wallet</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Transparent financial breakdown with zero negative balance invariant</p>
            </div>
            <button
              onClick={() => setPayoutModal({ open: true, amount: '4850', bankAccount: 'HDFC Bank - •••• 4128' })}
              className="btn btn-primary"
              style={{ fontSize: '12px' }}
            >
              💳 Withdraw to Bank
            </button>
          </div>

          {/* Financial Ledger Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div className="card" style={{ padding: '16px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#166534' }}>Total Gross Revenue</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#15803d', margin: '4px 0' }}>
                ₹{dashboardData?.totalEarnings || 42580}
              </div>
              <div style={{ fontSize: '11px', color: '#166534' }}>All customer billed services</div>
            </div>

            <div className="card" style={{ padding: '16px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#1e40af' }}>Platform Commission (15%)</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#1d4ed8', margin: '4px 0' }}>
                ₹{Math.round((dashboardData?.totalEarnings || 42580) * 0.15)}
              </div>
              <div style={{ fontSize: '11px', color: '#1e40af' }}>Marketplace fee & insurance</div>
            </div>

            <div className="card" style={{ padding: '16px', background: '#faf5ff', border: '1px solid #e9d5ff' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#6b21a8' }}>Net Take-Home Earnings</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#7e22ce', margin: '4px 0' }}>
                ₹{Math.round((dashboardData?.totalEarnings || 42580) * 0.85)}
              </div>
              <div style={{ fontSize: '11px', color: '#6b21a8' }}>85% direct provider payout</div>
            </div>

            <div className="card" style={{ padding: '16px', background: '#fffbeb', border: '1px solid #fde68a' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#b45309' }}>Available Withdrawable</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#d97706', margin: '4px 0' }}>
                ₹4,850
              </div>
              <div style={{ fontSize: '11px', color: '#b45309' }}>Ready for instant IMPS transfer</div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 9: REVIEWS & REPUTATION                                     */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'reviews' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Reviews & Quality Reputation</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', fontSize: '12px' }}>
            <div className="card" style={{ padding: '14px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Professionalism</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#16a34a' }}>4.9 ⭐</div>
            </div>
            <div className="card" style={{ padding: '14px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Work Quality</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#16a34a' }}>4.8 ⭐</div>
            </div>
            <div className="card" style={{ padding: '14px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Punctuality</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#16a34a' }}>4.7 ⭐</div>
            </div>
            <div className="card" style={{ padding: '14px' }}>
              <div style={{ color: 'var(--text-muted)' }}>Communication</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#16a34a' }}>4.9 ⭐</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(dashboardData?.reviews || [
              { id: 1, customerName: 'Rahul Sharma', rating: 5, comment: 'Arrived on time and diagnosed the short circuit in 15 minutes. Extremely professional work!', reply: 'Thank you Rahul! Glad I could restore power safely.' },
              { id: 2, customerName: 'Vikram Mehta', rating: 5, comment: 'Clean work and provided 30-day warranty card.', reply: null }
            ]).map(r => (
              <div key={r.id} className="card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '14px' }}>{r.customerName}</strong>
                  <span className="badge badge-primary">★ {r.rating}.0</span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '6px 0 10px 0' }}>"{r.comment}"</p>

                {r.reply ? (
                  <div style={{ background: '#f8fafc', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', borderLeft: '3px solid var(--primary)' }}>
                    <strong>Your Response:</strong> {r.reply}
                  </div>
                ) : (
                  <button
                    onClick={() => { setReplyModalReview(r); setReplyText(''); }}
                    style={{ padding: '6px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    Reply to Review
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 10: PERFORMANCE & REPUTATION TIERS                         */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'performance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ padding: '20px', background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', color: '#fff', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 900, color: '#38bdf8', textTransform: 'uppercase' }}>MARKETPLACE STATUS</span>
                <h3 style={{ fontSize: '22px', fontWeight: 900, margin: '2px 0' }}>💎 TOP PROVIDER LEVEL</h3>
              </div>
              <span className="badge badge-success">TOP 5% IN HYDERABAD</span>
            </div>
            <p style={{ fontSize: '12px', color: '#c7d2fe', margin: 0 }}>
              You receive priority lead dispatch, lower commission rates, and instant IMPS settlement.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div className="card" style={{ padding: '16px', textAlign: 'center' }}>
              <Trophy size={28} color="#d97706" style={{ margin: '0 auto 8px auto' }} />
              <div style={{ fontSize: '14px', fontWeight: 900 }}>100+ Jobs Completed</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Milestone Unlocked ✓</div>
            </div>
            <div className="card" style={{ padding: '16px', textAlign: 'center' }}>
              <Star size={28} color="#eab308" style={{ margin: '0 auto 8px auto' }} />
              <div style={{ fontSize: '14px', fontWeight: 900 }}>4.8+ Rating Badge</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Top Rated Partner ✓</div>
            </div>
            <div className="card" style={{ padding: '16px', textAlign: 'center' }}>
              <Zap size={28} color="#0ea5e9" style={{ margin: '0 auto 8px auto' }} />
              <div style={{ fontSize: '14px', fontWeight: 900 }}>Fast Responder</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Avg. Accept in 42s ✓</div>
            </div>
            <div className="card" style={{ padding: '16px', textAlign: 'center' }}>
              <Clock size={28} color="#10b981" style={{ margin: '0 auto 8px auto' }} />
              <div style={{ fontSize: '14px', fontWeight: 900 }}>Always On Time</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>96% On-Time SLA ✓</div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 11: VERIFICATION & DOCUMENTS CENTER                        */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'documents' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Verification & Compliance Center</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { doc: 'Government Identity (Aadhaar / PAN)', status: 'VERIFIED', date: 'Aug 12, 2026' },
              { doc: 'Address Proof (Electricity Bill)', status: 'VERIFIED', date: 'Aug 12, 2026' },
              { doc: 'Trade License & Certified Electrician Certificate', status: 'VERIFIED', date: 'Aug 14, 2026' },
              { doc: 'Police Clearance Certificate', status: 'VERIFIED', date: 'Aug 15, 2026' },
              { doc: 'Bank Account & Cancelled Cheque', status: 'VERIFIED', date: 'Aug 16, 2026' }
            ].map((d, i) => (
              <div key={i} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0 }}>{d.doc}</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Last audited: {d.date}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-success">✓ {d.status}</span>
                  <button onClick={() => toast.info(`Viewing ${d.doc}`)} style={{ padding: '4px 10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>
                    View Doc
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 12: SUPPORT & DISPUTE ARBITRATION                           */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'support' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Support & Dispute Arbitration</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {disputes.length === 0 ? (
              <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                <ShieldCheck size={40} color="#16a34a" style={{ margin: '0 auto 10px auto' }} />
                <h4 style={{ margin: 0 }}>No active disputes or complaints</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Your service compliance record is clean.</p>
              </div>
            ) : (
              disputes.map(d => (
                <div key={d.id} className="card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className={`badge ${d.status === 'RESOLVED' ? 'badge-success' : 'badge-danger'}`}>{d.status}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Booking #{d.bookingId}</span>
                  </div>
                  <h4 style={{ fontSize: '15px', fontWeight: 800, margin: '4px 0' }}>{d.subject}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '6px 0 10px 0' }}>Customer Claim: "{d.description}"</p>

                  {d.providerResponse ? (
                    <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', fontSize: '12px', borderLeft: '3px solid var(--primary)' }}>
                      <strong>Your Recorded Statement:</strong> {d.providerResponse}
                    </div>
                  ) : (
                    <button
                      onClick={() => setDisputeModal({ open: true, dispute: d, response: '', submitting: false })}
                      className="btn btn-primary"
                      style={{ fontSize: '12px' }}
                    >
                      Respond & Upload Evidence
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* TAB 13: PUBLIC PROFILE PREVIEW AS CUSTOMER                      */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'profile' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
              <img
                src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                alt="Profile"
                style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: 900, margin: 0 }}>{user?.name || 'Ramesh Kumar'}</h3>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {user?.businessName || 'VoltCraft Electrical Services'} • 8 Years Experience
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                  <span className="badge badge-success">✓ Identity & License Verified</span>
                  <span className="badge badge-primary">★ 4.8 Rating</span>
                </div>
              </div>
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '8px' }}>Portfolio Showcase (Before & After Work)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
              <img src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400" alt="Work 1" style={{ width: '100%', height: '120px', borderRadius: '10px', objectFit: 'cover' }} />
              <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400" alt="Work 2" style={{ width: '100%', height: '120px', borderRadius: '10px', objectFit: 'cover' }} />
              <img src="https://images.unsplash.com/photo-1544717305-2782549b5136?w=400" alt="Work 3" style={{ width: '100%', height: '120px', borderRadius: '10px', objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      )}

      {/* ─── MODALS ────────────────────────────────────────────────── */}

      {/* Reject Booking Modal */}
      {rejectModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setRejectModal({ open: false, bookingId: null, reason: '' })} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', margin: '60px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 12px 0' }}>Reject Booking Request</h3>
            <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Select Reason:</label>
            <select
              value={rejectModal.reason}
              onChange={e => setRejectModal(prev => ({ ...prev, reason: e.target.value }))}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginBottom: '16px' }}
            >
              <option value="Too far from location">Too far from location</option>
              <option value="Currently unavailable">Currently unavailable / Over capacity</option>
              <option value="Outside service category scope">Outside service category scope</option>
              <option value="Customer requested rescheduling">Customer requested rescheduling</option>
            </select>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={handleRejectBooking} style={{ flex: 1, padding: '10px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>
                Confirm Rejection
              </button>
              <button onClick={() => setRejectModal({ open: false, bookingId: null, reason: '' })} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start OTP Modal */}
      {startOtpModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setStartOtpModal({ open: false, booking: null, otp: '', submitting: false })} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', margin: '80px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 8px 0' }}>Verify Customer Start OTP</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Ask customer for their 4-digit Service Start PIN to commence work.</p>
            <form onSubmit={handleVerifyStartOtp}>
              <input
                type="text"
                maxLength={4}
                required
                value={startOtpModal.otp}
                onChange={e => setStartOtpModal(prev => ({ ...prev, otp: e.target.value }))}
                placeholder="4-digit PIN"
                style={{ width: '100%', padding: '12px', fontSize: '22px', textAlign: 'center', letterSpacing: '8px', fontWeight: 900, borderRadius: '8px', border: '2px solid var(--primary)', marginBottom: '16px' }}
              />
              <button type="submit" disabled={startOtpModal.submitting} className="btn btn-primary" style={{ width: '100%', padding: '10px', fontWeight: 800 }}>
                {startOtpModal.submitting ? 'Verifying...' : '✓ Start Job'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Completion OTP Modal */}
      {compOtpModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setCompOtpModal({ open: false, booking: null, otp: '', submitting: false })} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', margin: '80px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 8px 0' }}>Verify Completion OTP</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Ask customer for completion PIN upon inspection to finish the booking and release wallet funds.</p>
            <form onSubmit={handleVerifyCompOtp}>
              <input
                type="text"
                maxLength={4}
                required
                value={compOtpModal.otp}
                onChange={e => setCompOtpModal(prev => ({ ...prev, otp: e.target.value }))}
                placeholder="4-digit PIN"
                style={{ width: '100%', padding: '12px', fontSize: '22px', textAlign: 'center', letterSpacing: '8px', fontWeight: 900, borderRadius: '8px', border: '2px solid #16a34a', marginBottom: '16px' }}
              />
              <button type="submit" disabled={compOtpModal.submitting} style={{ width: '100%', padding: '10px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>
                {compOtpModal.submitting ? 'Verifying...' : '✓ Complete Job'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Field Report Modal */}
      {checklistReportModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setChecklistReportModal(prev => ({ ...prev, open: false }))} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px', margin: '40px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 10px 0' }}>Digital Field Service Report</h3>
            <form onSubmit={handleSubmitReport} style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
              <div>
                <label style={{ fontWeight: 700 }}>Work Performed Description:</label>
                <textarea
                  required
                  rows={2}
                  value={checklistReportModal.workPerformed}
                  onChange={e => setChecklistReportModal(prev => ({ ...prev, workPerformed: e.target.value }))}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontWeight: 700 }}>Parts Consumed / Replaced:</label>
                <input
                  type="text"
                  value={checklistReportModal.partsUsed}
                  onChange={e => setChecklistReportModal(prev => ({ ...prev, partsUsed: e.target.value }))}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" disabled={checklistReportModal.submitting} className="btn btn-primary" style={{ flex: 1, padding: '10px' }}>
                  {checklistReportModal.submitting ? 'Submitting...' : 'Submit Field Report'}
                </button>
                <button type="button" onClick={() => setChecklistReportModal(prev => ({ ...prev, open: false }))} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Additional Charges Modal */}
      {extraChargeModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setExtraChargeModal(prev => ({ ...prev, open: false }))} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', margin: '50px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 6px 0' }}>Request Additional Charge</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Customer must approve additional charges before they are applied.</p>
            <form onSubmit={handleRequestExtraCharge} style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
              <div>
                <label style={{ fontWeight: 700 }}>Additional Amount (₹):</label>
                <input
                  type="number"
                  required
                  value={extraChargeModal.amount}
                  onChange={e => setExtraChargeModal(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="e.g. 250"
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontWeight: 700 }}>Justification / Materials Replaced:</label>
                <textarea
                  required
                  rows={2}
                  value={extraChargeModal.description}
                  onChange={e => setExtraChargeModal(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="e.g. Replacement capacitor and 2m copper wiring"
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" disabled={extraChargeModal.submitting} className="btn btn-primary" style={{ flex: 1, padding: '10px' }}>
                  {extraChargeModal.submitting ? 'Requesting...' : 'Send for Approval'}
                </button>
                <button type="button" onClick={() => setExtraChargeModal(prev => ({ ...prev, open: false }))} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispute Response Modal */}
      {disputeModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setDisputeModal(prev => ({ ...prev, open: false }))} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px', margin: '50px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 6px 0' }}>Record Statement for Dispute #{disputeModal.dispute?.id}</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Provide your official counter-statement and proof for platform arbitrator review.</p>
            <form onSubmit={handleDisputeResponseSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
              <div>
                <label style={{ fontWeight: 700 }}>Provider Statement:</label>
                <textarea
                  required
                  rows={3}
                  value={disputeModal.response}
                  onChange={e => setDisputeModal(prev => ({ ...prev, response: e.target.value }))}
                  placeholder="Explain service steps completed, parts fitted, and customer sign-off..."
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" disabled={disputeModal.submitting} className="btn btn-primary" style={{ flex: 1, padding: '10px' }}>
                  {disputeModal.submitting ? 'Recording...' : 'Submit to Arbiter'}
                </button>
                <button type="button" onClick={() => setDisputeModal(prev => ({ ...prev, open: false }))} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {isServiceModalOpen && (
        <div className="bottom-sheet-backdrop" onClick={() => setIsServiceModalOpen(false)} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', margin: '40px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 10px 0' }}>{editingServiceId ? 'Edit Service' : 'Add New Service'}</h3>
            <form onSubmit={handleSaveService} style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
              <div>
                <label style={{ fontWeight: 700 }}>Service Name:</label>
                <input type="text" required value={serviceName} onChange={e => setServiceName(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }} />
              </div>
              <div>
                <label style={{ fontWeight: 700 }}>Category:</label>
                <select value={serviceCatId} onChange={e => setServiceCatId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }}>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontWeight: 700 }}>Starting Price (₹):</label>
                <input type="number" required value={servicePrice} onChange={e => setServicePrice(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }} />
              </div>
              <div>
                <label style={{ fontWeight: 700 }}>Estimated Duration (Minutes):</label>
                <input type="number" required value={serviceDuration} onChange={e => setServiceDuration(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }} />
              </div>
              <div>
                <label style={{ fontWeight: 700 }}>Description:</label>
                <textarea rows={2} value={serviceDesc} onChange={e => setServiceDesc(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)', marginTop: '4px' }} />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '10px' }}>Save Service</button>
                <button type="button" onClick={() => setIsServiceModalOpen(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Reply Modal */}
      {replyModalReview && (
        <div className="bottom-sheet-backdrop" onClick={() => setReplyModalReview(null)} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', margin: '60px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 8px 0' }}>Reply to Customer Review</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Customer: "{replyModalReview.comment}"</p>
            <form onSubmit={handleReplyReview} style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
              <textarea
                required
                rows={3}
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder="Write your public professional response..."
                style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '8px' }}>Post Response</button>
                <button type="button" onClick={() => setReplyModalReview(null)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── PROVIDER COMMAND PALETTE (CTRL + K) ───────────────────── */}
      {cmdPaletteOpen && (
        <div className="bottom-sheet-backdrop" onClick={() => setCmdPaletteOpen(false)} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px', margin: '40px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
              <Search size={18} color="var(--primary)" />
              <input
                autoFocus
                type="text"
                placeholder="Type a command or jump to screen..."
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '14px', fontWeight: 700 }}
              />
              <kbd style={{ fontSize: '10px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>ESC</kbd>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '12px', maxHeight: '300px', overflowY: 'auto', fontSize: '13px' }}>
              {[
                { label: 'Go to Command Hub', action: () => { setActiveTab('overview'); setCmdPaletteOpen(false); } },
                { label: 'View Incoming Job Requests', action: () => { setActiveTab('requests'); setCmdPaletteOpen(false); } },
                { label: 'Open My Jobs Execution Workspace', action: () => { setActiveTab('jobs'); setCmdPaletteOpen(false); } },
                { label: 'Open Schedule & Working Hours', action: () => { setActiveTab('schedule'); setCmdPaletteOpen(false); } },
                { label: 'Check Earnings & Withdraw to Bank', action: () => { setActiveTab('earnings'); setCmdPaletteOpen(false); } },
                { label: 'Toggle Online / Offline Status', action: () => { setIsOnline(prev => !prev); setCmdPaletteOpen(false); } },
                { label: 'Add New Marketplace Service', action: () => { setIsServiceModalOpen(true); setCmdPaletteOpen(false); } }
              ].map((cmd, idx) => (
                <button
                  key={idx}
                  onClick={cmd.action}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#f8fafc',
                    color: 'var(--text-main)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'}
                  onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}
                >
                  <span>{cmd.label}</span>
                  <ArrowRight size={14} color="var(--text-muted)" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── 10-STEP ONBOARDING WIZARD MODAL ───────────────────────── */}
      {onboardingModal && (
        <div className="bottom-sheet-backdrop" onClick={() => setOnboardingModal(false)} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px', margin: '40px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <span className="badge badge-primary">ONBOARDING WIZARD</span>
                <h3 style={{ fontSize: '18px', fontWeight: 900, margin: '4px 0 0 0' }}>Provider Verification Progress</h3>
              </div>
              <button onClick={() => setOnboardingModal(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer' }}><X size={14} /></button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800, marginBottom: '6px' }}>
                <span>Step {onboardingStep} of 10</span>
                <span style={{ color: '#16a34a' }}>70% Completed</span>
              </div>
              <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: `${(onboardingStep / 10) * 100}%`, height: '100%', background: '#16a34a' }} />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', maxHeight: '250px', overflowY: 'auto' }}>
              {[
                'Step 1: Personal Information (Completed ✓)',
                'Step 2: Business & Trade Name (Completed ✓)',
                'Step 3: Services Offered (Completed ✓)',
                'Step 4: Pricing & Package Tiers (Completed ✓)',
                'Step 5: Service Area & Radius (Completed ✓)',
                'Step 6: Availability & Working Hours (Completed ✓)',
                'Step 7: Identity & Police Documents (Verified ✓)',
                'Step 8: Bank & Payout Information (Pending Audit)',
                'Step 9: Profile Preview & Portfolio (Ready)',
                'Step 10: Final Verification Sign-Off (In Queue)'
              ].map((s, idx) => (
                <div key={idx} style={{ padding: '8px 10px', background: idx < 7 ? '#f0fdf4' : '#f8fafc', borderRadius: '6px', color: idx < 7 ? '#166534' : 'var(--text-muted)', fontWeight: 700 }}>
                  {s}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button onClick={() => setOnboardingModal(false)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '12px' }}>
                Continue to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payout Withdrawal Modal */}
      {payoutModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setPayoutModal({ open: false, amount: '', bankAccount: '' })} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', margin: '70px auto 0 auto', background: '#fff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 6px 0' }}>Instant Wallet Withdrawal</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Zero-fee instant IMPS transfer to verified bank account.</p>
            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', margin: '12px 0', fontSize: '13px' }}>
              <div>Available Balance: <strong style={{ color: '#16a34a' }}>₹4,850.00</strong></div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>Destination: <strong>HDFC Bank (•••• 4128)</strong></div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => {
                  toast.success('₹4,850.00 successfully transferred to HDFC Bank account!');
                  setPayoutModal({ open: false, amount: '', bankAccount: '' });
                }}
                className="btn btn-primary"
                style={{ flex: 1, padding: '10px', fontWeight: 800 }}
              >
                Transfer ₹4,850
              </button>
              <button onClick={() => setPayoutModal({ open: false, amount: '', bankAccount: '' })} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
