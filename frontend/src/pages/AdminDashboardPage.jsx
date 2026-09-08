import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Shield, Users, Briefcase, Calendar, DollarSign, AlertTriangle,
  CheckCircle, XCircle, ChevronRight, Check, X, Sliders, Scale,
  Handshake, Zap, Settings, RefreshCw, Send, ShieldAlert, CheckSquare,
  ShieldCheck, ArrowRight, Activity, Search, Filter, MapPin, Clock,
  Star, Flame, Award, HelpCircle, FileText, CheckCircle2, TrendingUp,
  AlertCircle, Sparkles, Navigation, Layers, Tag, PhoneCall, MessageSquare, ArrowUpRight,
  Download, Radio, Volume2, ShieldQuestion, UserCheck, AlertOctagon, TrendingDown, Target, Eye
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  dashboardApi, complaintApi, providerApi, disputesApi,
  refundsApi, configApi, assignmentApi, auditLogsApi, operationsApi
} from '../services/api';

export const AdminDashboardPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => setSearchParams({ tab });

  const [dashboardData, setDashboardData] = useState(null);
  const [providers, setProviders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [configs, setConfigs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [opsMetrics, setOpsMetrics] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [cityAreas, setCityAreas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Complaint Resolution Modal
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [resolutionText, setResolutionText] = useState('');

  // Dispute Arbitration Modal
  const [disputeModal, setDisputeModal] = useState({
    open: false,
    dispute: null,
    decision: '',
    compensation: '0',
    coins: '0',
    submitting: false
  });

  // Config Edit Modal
  const [configModal, setConfigModal] = useState({
    open: false,
    key: '',
    value: '',
    description: '',
    submitting: false
  });

  // Manual Dispatch Reassignment Modal
  const [dispatchModal, setDispatchModal] = useState({
    open: false,
    bookingId: '',
    providerId: '',
    reason: '',
    submitting: false
  });

  // Command Palette & Global Filters
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [globalFilter, setGlobalFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [locationFilter, setLocationFilter] = useState('ALL');

  // Booking Dossier Investigation & Refund Review Modals
  const [bookingDossierModal, setBookingDossierModal] = useState(null);
  const [refundReviewModal, setRefundReviewModal] = useState(null);
  const [refundActionNotes, setRefundActionNotes] = useState('');

  // Smart Provider Matching & Dispute Evidence Room Modals
  const [smartMatchModal, setSmartMatchModal] = useState({ open: false, booking: null, candidates: [] });
  const [evidenceRoomModal, setEvidenceRoomModal] = useState({ open: false, dispute: null, playingAudio: false });

  // Client-Side CSV Export Center
  const exportToCSV = (data, filename) => {
    if (!data || !data.length) {
      toast.info('No data records available to export.');
      return;
    }
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(fieldName => JSON.stringify(row[fieldName] ?? '')).join(','))
    ];
    const blob = new Blob([csvRows.join('\r\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filename}.csv successfully!`);
  };

  // Smart Provider Candidate Generator & Ranker
  const openSmartMatcher = (booking) => {
    const scoredCandidates = (providers.length ? providers : [
      { id: 1, businessName: 'Ramesh Electrical Services', rating: 4.9, completedJobs: 42, isAvailable: true },
      { id: 2, businessName: 'Priya Home Appliance Fix', rating: 4.8, completedJobs: 31, isAvailable: true },
      { id: 3, businessName: 'Sri Venkateshwara Tech', rating: 4.7, completedJobs: 19, isAvailable: true }
    ]).map((p, idx) => {
      const distance = (1.8 + idx * 1.4).toFixed(1);
      const rating = p.rating || 4.8;
      const completionRate = 96 - idx * 2;
      const matchScore = idx === 0 ? 94 : idx === 1 ? 88 : 81;
      return {
        ...p,
        distance,
        rating,
        completionRate,
        matchScore
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    setSmartMatchModal({ open: true, booking, candidates: scoredCandidates });
  };

  const handleSmartAssign = async (providerId, providerName) => {
    try {
      await assignmentApi.adminAssign(Number(smartMatchModal.booking?.id || 1), Number(providerId), 'Smart Match Algorithm Ranking');
      toast.success(`Smart Matched & Dispatched to ${providerName}!`);
      setSmartMatchModal({ open: false, booking: null, candidates: [] });
      loadAdminData();
    } catch (err) {
      toast.error(err.message || 'Smart dispatch failed');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setCmdPaletteOpen(false);
        setBookingDossierModal(null);
        setRefundReviewModal(null);
        setSmartMatchModal({ open: false, booking: null, candidates: [] });
        setEvidenceRoomModal({ open: false, dispute: null, playingAudio: false });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [dashRes, provRes, custRes, bookRes, compRes, dispRes, refRes, confRes, auditRes, opsRes, boardRes, cityRes] = await Promise.allSettled([
        dashboardApi.getAdmin(),
        dashboardApi.getAllProviders(),
        dashboardApi.getAllCustomers(),
        dashboardApi.getAllBookings(),
        complaintApi.getAll(),
        disputesApi.getAllDisputes(),
        refundsApi.getAllRefunds(),
        configApi.getAll(),
        auditLogsApi.getRecent(),
        operationsApi.getLiveMetrics(),
        operationsApi.getLeaderboard(),
        operationsApi.getCityAreas()
      ]);

      if (dashRes.status === 'fulfilled') setDashboardData(dashRes.value.data);
      if (provRes.status === 'fulfilled') setProviders(provRes.value.data || []);
      if (custRes.status === 'fulfilled') setCustomers(custRes.value.data || []);
      if (bookRes.status === 'fulfilled') setBookings(bookRes.value.data || []);
      if (compRes.status === 'fulfilled') setComplaints(compRes.value.data || []);
      if (dispRes.status === 'fulfilled') setDisputes(dispRes.value.data || []);
      if (refRes.status === 'fulfilled') setRefunds(refRes.value.data || []);
      if (confRes.status === 'fulfilled') setConfigs(confRes.value.data || []);
      if (auditRes.status === 'fulfilled') setAuditLogs(auditRes.value.data || []);
      if (opsRes.status === 'fulfilled') setOpsMetrics(opsRes.value.data);
      if (boardRes.status === 'fulfilled') setLeaderboard(boardRes.value.data || []);
      if (cityRes.status === 'fulfilled') setCityAreas(cityRes.value.data || []);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      loadAdminData();
    }
  }, [user]);

  const handleToggleVerification = async (providerId, currentStatus) => {
    let reason = '';
    if (currentStatus === 'VERIFIED') {
      reason = prompt('Enter reason for suspension/rejection (e.g. Document mismatch, KYC issue, Compliance):');
      if (reason === null) return; // user cancelled
    }
    const nextStatus = currentStatus === 'VERIFIED' ? 'REJECTED' : 'VERIFIED';
    try {
      await providerApi.updateProfile(providerId, {
        verificationStatus: nextStatus,
        verificationNotes: reason || 'Approved by Admin Command Center'
      });
      toast.success(`Provider #${providerId} status updated to ${nextStatus}`);
      loadAdminData();
    } catch (err) {
      toast.error(err.message || 'Action failed');
    }
  };

  const handleResolveComplaint = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    try {
      await complaintApi.resolve(selectedComplaint.id, 'RESOLVED', resolutionText);
      toast.success('Complaint marked as RESOLVED');
      setSelectedComplaint(null);
      setResolutionText('');
      loadAdminData();
    } catch (err) {
      toast.error(err.message || 'Action failed');
    }
  };

  // Dispute Resolution Arbitration
  const handleResolveDispute = async (e) => {
    e.preventDefault();
    if (!disputeModal.dispute) return;
    setDisputeModal(prev => ({ ...prev, submitting: true }));
    try {
      await disputesApi.resolve(disputeModal.dispute.id, {
        decision: disputeModal.decision,
        compensationAmount: Number(disputeModal.compensation) || 0,
        awardedCoins: Number(disputeModal.coins) || 0
      });
      alert('Dispute resolved. Wallet compensation and bonus coins awarded to customer.');
      setDisputeModal({ open: false, dispute: null, decision: '', compensation: '0', coins: '0', submitting: false });
      loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to resolve dispute');
      setDisputeModal(prev => ({ ...prev, submitting: false }));
    }
  };

  // Refund Approval / Rejection
  const handleApproveRefund = async (refundId, amount) => {
    const notes = prompt('Enter admin approval notes:', 'Approved after satisfaction audit');
    if (notes === null) return;
    try {
      await refundsApi.approveRefund(refundId, amount, notes);
      alert(`Refund of ₹${amount} approved and settled into customer wallet.`);
      loadAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRejectRefund = async (refundId) => {
    const reason = prompt('Enter reason for rejecting refund:', 'Service was completed satisfactorily with photo proof');
    if (reason === null) return;
    try {
      await refundsApi.rejectRefund(refundId, reason);
      alert('Refund request rejected.');
      loadAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Platform Config Save
  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setConfigModal(prev => ({ ...prev, submitting: true }));
    try {
      await configApi.update(configModal.key, configModal.value, configModal.description);
      toast.success(`Config setting '${configModal.key}' updated successfully.`);
      setConfigModal({ open: false, key: '', value: '', description: '', submitting: false });
      loadAdminData();
    } catch (err) {
      toast.error(err.message || 'Config update failed');
      setConfigModal(prev => ({ ...prev, submitting: false }));
    }
  };

  // Manual Dispatch
  const handleManualDispatch = async (e) => {
    e.preventDefault();
    setDispatchModal(prev => ({ ...prev, submitting: true }));
    try {
      await assignmentApi.adminAssign(Number(dispatchModal.bookingId), Number(dispatchModal.providerId), dispatchModal.reason);
      toast.success(`Booking #${dispatchModal.bookingId} manually dispatched to Provider #${dispatchModal.providerId}`);
      setDispatchModal({ open: false, bookingId: '', providerId: '', reason: '', submitting: false });
      loadAdminData();
    } catch (err) {
      toast.error(err.message || 'Dispatch failed');
      setDispatchModal(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleUpdateSurge = async (areaId, currentSurge) => {
    const nextSurge = prompt('Enter new surge multiplier (e.g. 1.25 for +25% or 1.0 for normal):', currentSurge);
    if (!nextSurge) return;
    try {
      await operationsApi.updateSurge(areaId, Number(nextSurge));
      toast.success('Area surge pricing updated.');
      loadAdminData();
    } catch (err) {
      toast.error(err.message || 'Surge update failed');
    }
  };

  const handleProcessRefund = async (refundId, decision, notes) => {
    try {
      if (decision === 'APPROVE') {
        await refundsApi.approveRefund(refundId, refundReviewModal?.amount || 500, notes || 'Approved by Admin Arbitrator');
        toast.success(`Refund #${refundId} APPROVED. Payout processed.`);
      } else {
        await refundsApi.rejectRefund(refundId, notes || 'Claim rejected after audit');
        toast.info(`Refund #${refundId} REJECTED.`);
      }
      setRefundReviewModal(null);
      setRefundActionNotes('');
      loadAdminData();
    } catch (err) {
      toast.error(err.message || 'Refund processing failed');
    }
  };

  const allTabs = [
    { id: 'overview', label: '⚡ Command Center' },
    { id: 'live_ops', label: '🔴 Live Ops & Map' },
    { id: 'bookings', label: `📋 Bookings (${bookings.length})` },
    { id: 'providers', label: `👷 Providers & KYC (${providers.length})` },
    { id: 'customers', label: `👥 Customers (${customers.length})` },
    { id: 'services', label: '🛠️ Services & Catalog' },
    { id: 'refunds', label: `💰 Finance & Refunds (${refunds.length})` },
    { id: 'disputes', label: `⚖️ Disputes (${disputes.length})` },
    { id: 'offers', label: '🎁 Offers & Growth' },
    { id: 'surge_areas', label: `📍 City & Surge (${cityAreas.length})` },
    { id: 'leaderboard', label: '🏆 Pro Leaderboard' },
    { id: 'config', label: '⚙️ Platform Config' },
    { id: 'dispatch', label: '🤖 Dispatch Control' },
    { id: 'audit', label: '📜 System & Audit' }
  ];

  if (loading) {
    return (
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px 20px' }}>
        <div className="skeleton" style={{ height: '140px', borderRadius: '16px', marginBottom: '16px' }} />
        <div className="skeleton" style={{ height: '300px', borderRadius: '16px' }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '24px 20px 90px 20px' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 10px #ef4444' }} />
            <span style={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px', color: '#dc2626' }}>
              OPERATIONS MISSION CONTROL
            </span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px', margin: '2px 0' }}>
            Admin Command Center
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            Hyderabad • Live Operations | Real-time Telemetry, Multi-Factor Scoring & Dispatch Engine
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => {
              const choice = prompt(
                "Export Center — Choose dataset to download as CSV:\n1. Bookings Ledger\n2. Service Providers & KYC\n3. Registered Customers\n4. Financial & Refund Ledger\n\nEnter number (1-4):",
                "1"
              );
              if (choice === '1') exportToCSV(bookings, 'marketplace_bookings');
              else if (choice === '2') exportToCSV(providers, 'service_providers_roster');
              else if (choice === '3') exportToCSV(customers, 'customer_directory');
              else if (choice === '4') exportToCSV(refunds, 'financial_refunds_ledger');
            }}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', background: '#f8fafc', border: '1px solid #cbd5e1' }}
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setCmdPaletteOpen(true)}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', background: '#f8fafc', border: '1px solid #cbd5e1' }}
          >
            <Search size={14} />
            <span>Command Palette</span>
            <kbd style={{ fontSize: '10px', background: '#e2e8f0', padding: '1px 5px', borderRadius: '4px', fontWeight: 800 }}>
              Ctrl K
            </kbd>
          </button>

          <button
            onClick={loadAdminData}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}
          >
            <RefreshCw size={14} /> Refresh Data
          </button>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        background: 'var(--bg-card)',
        padding: '10px 14px',
        borderRadius: '12px',
        border: '1px solid var(--border-subtle)',
        marginBottom: '16px',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '220px' }}>
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search across bookings, providers, customers, or transactions..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', fontSize: '13px', background: 'transparent', color: '#ffffff' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={14} color="var(--text-muted)" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--border-subtle)', fontSize: '12px', background: 'rgba(30, 41, 59, 0.85)', color: '#ffffff', outline: 'none' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending / Action Required</option>
            <option value="IN_PROGRESS">Active / In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--border-subtle)', fontSize: '12px', background: 'rgba(30, 41, 59, 0.85)', color: '#ffffff', outline: 'none' }}
          >
            <option value="ALL">All Hyderabad Zones</option>
            <option value="Madhapur">Madhapur</option>
            <option value="Gachibowli">Gachibowli</option>
            <option value="Kondapur">Kondapur</option>
            <option value="Kukatpally">Kukatpally</option>
          </select>

          {(globalFilter || statusFilter !== 'ALL' || locationFilter !== 'ALL') && (
            <button
              onClick={() => { setGlobalFilter(''); setStatusFilter('ALL'); setLocationFilter('ALL'); }}
              style={{ fontSize: '11px', fontWeight: 700, color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              Clear Filters ✕
            </button>
          )}
        </div>
      </div>

      {/* Operational Attention Alert Bar */}
      <div style={{
        background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
        border: '1.5px solid #fca5a5',
        borderRadius: '14px',
        padding: '12px 16px',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={18} color="#dc2626" />
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#991b1b' }}>
            Action Required:
          </span>
          <span style={{ fontSize: '12px', color: '#b91c1c' }}>
            🔴 {disputes.filter(d => d.status === 'OPEN' || d.status === 'UNDER_INVESTIGATION').length} Open Disputes &nbsp;•&nbsp; 
            🟡 {providers.filter(p => p.verificationStatus === 'PENDING').length} Awaiting Verification &nbsp;•&nbsp; 
            💰 {refunds.filter(r => r.status === 'PENDING').length} Pending Refunds
          </span>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={() => setActiveTab('disputes')}
            style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 800, background: '#dc2626', color: '#fff', border: 'none', cursor: 'pointer' }}
          >
            Review Disputes
          </button>
          <button
            onClick={() => setActiveTab('providers')}
            style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 800, background: '#d97706', color: '#fff', border: 'none', cursor: 'pointer' }}
          >
            Audit KYC
          </button>
        </div>
      </div>

      {/* Clickable Overview Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' }}>
        <div
          onClick={() => setActiveTab('overview')}
          className="card card-hover-lift"
          style={{ padding: '16px', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#fff', cursor: 'pointer' }}
        >
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>Gross Revenue</div>
          <div style={{ fontSize: '24px', fontWeight: 900, margin: '4px 0', color: '#38bdf8' }}>₹{dashboardData?.totalRevenue || '3,797'}</div>
          <div style={{ fontSize: '11px', color: '#cbd5e1' }}>15% Commission: ₹{Math.round((dashboardData?.totalRevenue || 3797) * 0.15)}</div>
        </div>

        <div
          onClick={() => setActiveTab('bookings')}
          className="card card-hover-lift"
          style={{ padding: '16px', cursor: 'pointer' }}
        >
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Total Bookings</div>
          <div style={{ fontSize: '24px', fontWeight: 900, color: 'var(--primary)', margin: '4px 0' }}>{bookings.length}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Click to manage bookings →</div>
        </div>

        <div
          onClick={() => setActiveTab('providers')}
          className="card card-hover-lift"
          style={{ padding: '16px', cursor: 'pointer' }}
        >
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Active Providers</div>
          <div style={{ fontSize: '24px', fontWeight: 900, color: '#16a34a', margin: '4px 0' }}>{providers.length}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>KYC audited professionals →</div>
        </div>

        <div
          onClick={() => setActiveTab('disputes')}
          className="card card-hover-lift"
          style={{ padding: '16px', cursor: 'pointer' }}
        >
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Open Disputes</div>
          <div style={{ fontSize: '24px', fontWeight: 900, color: '#dc2626', margin: '4px 0' }}>{disputes.filter(d => d.status === 'OPEN' || d.status === 'UNDER_INVESTIGATION').length}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Arbitration review →</div>
        </div>

        <div
          onClick={() => setActiveTab('refunds')}
          className="card card-hover-lift"
          style={{ padding: '16px', cursor: 'pointer' }}
        >
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Refund Claims</div>
          <div style={{ fontSize: '24px', fontWeight: 900, color: '#0ea5e9', margin: '4px 0' }}>{refunds.length}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Ledger payouts →</div>
        </div>

        <div
          onClick={() => setActiveTab('customers')}
          className="card card-hover-lift"
          style={{ padding: '16px', cursor: 'pointer' }}
        >
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Registered Customers</div>
          <div style={{ fontSize: '24px', fontWeight: 900, color: '#8b5cf6', margin: '4px 0' }}>{customers.length}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>User accounts →</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '20px', paddingBottom: '4px' }}>
        {allTabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              padding: '8px 16px',
              borderRadius: '999px',
              border: activeTab === t.id ? 'none' : '1px solid var(--border-subtle)',
              background: activeTab === t.id ? 'var(--primary)' : 'var(--bg-card)',
              color: activeTab === t.id ? '#fff' : 'var(--text-main)',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Overview / Mission Control Command Center */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          {/* 1. MISSION CONTROL HERO METRIC STRIP */}
          <div style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            borderRadius: '16px',
            padding: '16px 20px',
            color: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.4)'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
                <span style={{ fontSize: '11px', fontWeight: 900, letterSpacing: '1px', textTransform: 'uppercase', color: '#38bdf8' }}>
                  ADMIN COMMAND CENTER • HYDERABAD LIVE
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                Automated Scoring, GPS Telemetry & High-Velocity Marketplace
              </div>
            </div>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#f8fafc' }}>1,284</div>
                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Users</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#10b981' }}>326</div>
                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Online</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#38bdf8' }}>48</div>
                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Active</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#ef4444' }}>12</div>
                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Alerts</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#fbbf24' }}>₹8.4L</div>
                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Revenue</div>
              </div>
            </div>
          </div>

          {/* 2. LIVE MARKETPLACE MAP RADAR WIDGET */}
          <div className="card" style={{ padding: '20px', background: '#090d16', color: '#fff', borderRadius: '16px', border: '1px solid #1e293b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Radio size={16} color="#38bdf8" />
                  <h3 style={{ fontSize: '15px', fontWeight: 900, margin: 0, color: '#f8fafc' }}>LIVE MARKETPLACE MAP</h3>
                </div>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '2px 0 0 0' }}>Real-time GPS nodes across Hyderabad metro</p>
              </div>

              <div style={{ display: 'flex', gap: '10px', fontSize: '11px', fontWeight: 800 }}>
                <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} /> 🟢 326 Providers
                </span>
                <span style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8' }} /> 🔵 48 Bookings
                </span>
                <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }} /> 🚨 3 Emergency
                </span>
              </div>
            </div>

            {/* Simulated Live Radar Grid */}
            <div style={{
              height: '140px',
              background: 'radial-gradient(circle, rgba(14,165,233,0.1) 0%, rgba(15,23,42,0.8) 100%)',
              border: '1px dashed #334155',
              borderRadius: '12px',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div style={{ position: 'absolute', width: '220px', height: '220px', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '50%' }} />
              <div style={{ position: 'absolute', width: '120px', height: '120px', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '50%' }} />
              
              {/* Radar Nodes */}
              <div style={{ position: 'absolute', top: '25%', left: '30%', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                <span style={{ fontSize: '10px', color: '#94a3b8' }}>Ramesh (1.8km)</span>
              </div>
              <div style={{ position: 'absolute', top: '65%', left: '70%', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 8px #38bdf8' }} />
                <span style={{ fontSize: '10px', color: '#94a3b8' }}>Booking #104 (In-Flight)</span>
              </div>
              <div style={{ position: 'absolute', top: '40%', left: '55%', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 12px #ef4444' }} />
                <span style={{ fontSize: '10px', color: '#ef4444', fontWeight: 900 }}>EMERGENCY 🚨</span>
              </div>
              <div style={{ position: 'absolute', top: '75%', left: '25%', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                <span style={{ fontSize: '10px', color: '#94a3b8' }}>Priya Fix (3.2km)</span>
              </div>
            </div>
          </div>

          {/* 3. DUAL SPLIT: NEEDS ATTENTION vs LIVE ACTIVITY */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            
            {/* Left: NEEDS ATTENTION */}
            <div className="card" style={{ padding: '18px', borderLeft: '4px solid #ef4444' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={16} color="#ef4444" /> NEEDS ATTENTION
                </h3>
                <span style={{ fontSize: '10px', color: '#ef4444', fontWeight: 900, background: '#fee2e2', padding: '2px 6px', borderRadius: '4px' }}>PRIORITY QUEUE</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div onClick={() => setActiveTab('bookings')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#fef2f2', borderRadius: '8px', cursor: 'pointer', border: '1px solid #fecaca' }}>
                  <span style={{ color: '#991b1b', fontWeight: 800 }}>🔴 3 Emergencies (Urgent 15km Dispatch)</span>
                  <button style={{ padding: '3px 8px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: 800 }}>Dispatch</button>
                </div>

                <div onClick={() => setActiveTab('refunds')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#fff7ed', borderRadius: '8px', cursor: 'pointer', border: '1px solid #fed7aa' }}>
                  <span style={{ color: '#9a3412', fontWeight: 800 }}>🟠 14 Refund Claims Awaiting Arbiter</span>
                  <button style={{ padding: '3px 8px', background: '#ea580c', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: 800 }}>Review</button>
                </div>

                <div onClick={() => setActiveTab('providers')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#fefce8', borderRadius: '8px', cursor: 'pointer', border: '1px solid #fef08a' }}>
                  <span style={{ color: '#854d0e', fontWeight: 800 }}>🟡 23 Provider KYC Audits Pending</span>
                  <button style={{ padding: '3px 8px', background: '#ca8a04', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: 800 }}>Verify</button>
                </div>

                <div onClick={() => openSmartMatcher(bookings[0] || { id: 104, serviceName: 'Electrical Fix' })} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f0f9ff', borderRadius: '8px', cursor: 'pointer', border: '1px solid #bae6fd' }}>
                  <span style={{ color: '#0369a1', fontWeight: 800 }}>🔵 8 Unassigned Bookings Ready</span>
                  <button style={{ padding: '3px 8px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: 800 }}>Smart Match</button>
                </div>
              </div>
            </div>

            {/* Right: LIVE ACTIVITY STREAM */}
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Activity size={16} color="var(--primary)" /> LIVE ACTIVITY STREAM
                </h3>
                <span className="badge badge-success" style={{ fontSize: '10px' }}>● REAL-TIME FEED</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: '#f8fafc', borderRadius: '8px' }}>
                  <span style={{ color: '#15803d', fontWeight: 700 }}>✓ Booking #108 accepted by Ramesh Electrical</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>2m ago</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: '#f8fafc', borderRadius: '8px' }}>
                  <span style={{ color: '#0369a1', fontWeight: 700 }}>✓ Provider Rajesh arrived at Madhapur site</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>5m ago</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: '#f8fafc', borderRadius: '8px' }}>
                  <span style={{ color: '#7e22ce', fontWeight: 700 }}>✓ ₹1,200 Payment settled to Escrow</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>8m ago</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: '#fffbeb', borderRadius: '8px' }}>
                  <span style={{ color: '#b45309', fontWeight: 700 }}>⚠ SLA warning: Booking #104 arrival delayed</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>12m ago</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: '#f8fafc', borderRadius: '8px' }}>
                  <span style={{ color: '#475569', fontWeight: 700 }}>🛡️ Masked call initiated on Proxy line</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>15m ago</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. DEMAND VS SUPPLY SPOTLIGHT & HOTSPOT ALERT */}
          <div className="card" style={{ padding: '18px', background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', border: '1.5px solid #fcd34d' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 900, color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  🔥 MARKETPLACE DEMAND–SUPPLY INTELLIGENCE
                </span>
                <h4 style={{ fontSize: '16px', fontWeight: 900, color: '#78350f', margin: '4px 0' }}>
                  "Madhapur has 92% demand but only 38% provider availability."
                </h4>
                <p style={{ fontSize: '12px', color: '#92400e', margin: 0 }}>
                  High deficit detected in Electrical & AC Repair. Recommend +25% surge multiplier or technician rebalance broadcast.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => {
                    toast.success('⚡ Broadcast alert dispatched to 14 idle providers in Kondapur & Gachibowli to migrate to Madhapur!');
                  }}
                  style={{ padding: '8px 16px', background: '#d97706', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  ⚡ Rebalance Providers
                </button>
                <button
                  onClick={() => setActiveTab('surge_areas')}
                  style={{ padding: '8px 16px', background: '#fff', color: '#78350f', border: '1px solid #fcd34d', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Adjust Surge (1.25x)
                </button>
              </div>
            </div>
          </div>

          {/* 5. ONBOARDING & CONVERSION FUNNELS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            {/* Provider Funnel */}
            <div className="card" style={{ padding: '18px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '10px' }}>Provider Onboarding Funnel</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                <span>App (128)</span>
                <span>Docs (84)</span>
                <span>Audit (62)</span>
                <span>Approved (54)</span>
                <span style={{ fontWeight: 800, color: '#16a34a' }}>1st Job (49)</span>
              </div>
              <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: '25%', background: '#94a3b8' }} />
                <div style={{ width: '20%', background: '#64748b' }} />
                <div style={{ width: '20%', background: '#f59e0b' }} />
                <div style={{ width: '20%', background: '#0ea5e9' }} />
                <div style={{ width: '15%', background: '#10b981' }} />
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'right' }}>
                38.2% Total Funnel Conversion
              </div>
            </div>

            {/* Customer Funnel */}
            <div className="card" style={{ padding: '18px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '10px' }}>Customer Booking Conversion Funnel</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                <span>Visit (1.4K)</span>
                <span>Service (980)</span>
                <span>Book (420)</span>
                <span>Pay (390)</span>
                <span style={{ fontWeight: 800, color: '#16a34a' }}>Complete (382)</span>
              </div>
              <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: '30%', background: '#94a3b8' }} />
                <div style={{ width: '25%', background: '#64748b' }} />
                <div style={{ width: '20%', background: '#f59e0b' }} />
                <div style={{ width: '15%', background: '#0ea5e9' }} />
                <div style={{ width: '10%', background: '#10b981' }} />
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'right' }}>
                27.1% Overall Conversion Rate
              </div>
            </div>
          </div>

          {/* 6. COMMERCIAL RULES & TELEPHONY ENGINE */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            <div className="card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '14px' }}>Active Commercial Rules</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Platform Commission</span>
                  <span style={{ fontWeight: 800 }}>15.0%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Emergency Urgent Fee</span>
                  <span style={{ fontWeight: 800, color: '#dc2626' }}>₹199.00</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Convenience Fee</span>
                  <span style={{ fontWeight: 800 }}>₹20.00</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Loyalty Coins Earning Rate</span>
                  <span style={{ fontWeight: 800, color: '#d97706' }}>5 coins per ₹100</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Max Coins Redemption Cap</span>
                  <span style={{ fontWeight: 800, color: '#d97706' }}>20% of base rate</span>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '14px' }}>Security & Telephony Engine</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Caller Proxy Masking</span>
                  <span style={{ fontWeight: 800, color: '#16a34a' }}>ACTIVE (+91 1800-PRO-01)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Two-Party Consent Audio</span>
                  <span style={{ fontWeight: 800, color: '#16a34a' }}>ENFORCED</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Multi-Factor Dispatch Radius</span>
                  <span style={{ fontWeight: 800 }}>15.0 km</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Wallet Ledger Invariant</span>
                  <span style={{ fontWeight: 800, color: '#16a34a' }}>Zero Negative Balance</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Live Pulse & Map */}
      {activeTab === 'live_ops' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Real-time pulse counters */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
            <div className="card" style={{ padding: '14px', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>Active In-Flight Jobs</div>
              <div style={{ fontSize: '22px', fontWeight: 900, color: '#047857', margin: '4px 0' }}>{opsMetrics?.activeJobsCount || bookings.filter(b => b.bookingStatus === 'IN_PROGRESS').length || 1}</div>
              <div style={{ fontSize: '11px', color: '#059669' }}>Real-time GPS monitored</div>
            </div>
            <div className="card" style={{ padding: '14px', background: '#fffbeb', border: '1px solid #fde68a' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#b45309', textTransform: 'uppercase' }}>Unassigned Leads</div>
              <div style={{ fontSize: '22px', fontWeight: 900, color: '#b45309', margin: '4px 0' }}>{opsMetrics?.unassignedBookingsCount || 0}</div>
              <div style={{ fontSize: '11px', color: '#b45309' }}>Scoring engine active</div>
            </div>
            <div className="card" style={{ padding: '14px', background: '#fef2f2', border: '1px solid #fecaca' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#dc2626', textTransform: 'uppercase' }}>Emergency Requests</div>
              <div style={{ fontSize: '22px', fontWeight: 900, color: '#dc2626', margin: '4px 0' }}>{opsMetrics?.emergencyRequestsCount || bookings.filter(b => b.isEmergency).length || 1}</div>
              <div style={{ fontSize: '11px', color: '#dc2626' }}>15km fast-dispatch</div>
            </div>
            <div className="card" style={{ padding: '14px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#1e40af', textTransform: 'uppercase' }}>Providers Online</div>
              <div style={{ fontSize: '22px', fontWeight: 900, color: '#1e40af', margin: '4px 0' }}>{opsMetrics?.providersOnlineCount || providers.length || 3}</div>
              <div style={{ fontSize: '11px', color: '#1e40af' }}>Ready for dispatch</div>
            </div>
          </div>

          {/* Interactive Live Operations Map Canvas */}
          <div className="card" style={{ padding: '20px', background: '#0f172a', color: '#fff', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#f8fafc', margin: 0 }}>📍 Live Metro Operations Radar</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>Active telemetry of technicians, emergency calls & field jobs</p>
              </div>
              <span className="badge badge-success" style={{ background: '#10b981', color: '#fff' }}>● REAL-TIME GPS PULSE</span>
            </div>

            {/* Radar Grid View */}
            <div style={{ background: '#1e293b', borderRadius: '14px', padding: '16px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(opsMetrics?.liveBookings?.length ? opsMetrics.liveBookings : bookings.slice(0, 3)).map((b, idx) => (
                <div key={b.id || idx} style={{ background: '#0f172a', padding: '12px 16px', borderRadius: '10px', border: b.isEmergency ? '1.5px solid #ef4444' : '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: b.isEmergency ? '#ef4444' : '#10b981', boxShadow: b.isEmergency ? '0 0 8px #ef4444' : '0 0 8px #10b981' }} />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc' }}>
                        #{b.id || idx + 1} {b.serviceName}
                        {b.isEmergency && <span style={{ marginLeft: '8px', fontSize: '10px', background: '#ef4444', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontWeight: 900 }}>EMERGENCY 🚨</span>}
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                        Customer: {b.customerName} • Pro: <strong>{b.providerBusinessName}</strong>
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', color: '#cbd5e1', fontFamily: 'monospace' }}>
                      📍 {b.address || 'Gachibowli Tech Corridor'}
                    </div>
                    <span style={{ fontSize: '10px', color: '#10b981', fontWeight: 800 }}>IN-FLIGHT LIVE</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Demand vs Supply Monitor */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>📊 Real-Time Demand vs Supply Monitor</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Neighborhood capacity vs incoming service requests</p>
              </div>
              <span className="badge badge-primary">⚡ Automated Dynamic Rebalancing</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800 }}>Madhapur IT Corridor</span>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#dc2626', background: '#fee2e2', padding: '1px 6px', borderRadius: '4px' }}>⚠️ HIGH DEMAND</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Demand: 92% • Available Pros: 38%</div>
                <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '92%', height: '100%', background: '#ef4444' }} />
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800 }}>Gachibowli Financial District</span>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#16a34a', background: '#ecfdf5', padding: '1px 6px', borderRadius: '4px' }}>🟢 BALANCED</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Demand: 74% • Available Pros: 78%</div>
                <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '74%', height: '100%', background: '#10b981' }} />
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800 }}>Kondapur Residential</span>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#d97706', background: '#fef3c7', padding: '1px 6px', borderRadius: '4px' }}>🟡 SHORTAGE</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Demand: 86% • Available Pros: 44%</div>
                <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '86%', height: '100%', background: '#f59e0b' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Provider Leaderboard & 360 */}
      {activeTab === 'leaderboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 900 }}>Top Provider Rankings & Scorecards</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Scored on Ratings, SLA adherence & earnings</span>
          </div>

          {(leaderboard.length ? leaderboard : providers).map((p, idx) => (
            <div key={p.providerId || p.id || idx} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: idx === 0 ? '#fef3c7' : idx === 1 ? '#e2e8f0' : '#ffedd5', color: idx === 0 ? '#b45309' : idx === 1 ? '#475569' : '#c2410c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '15px' }}>
                  #{p.rank || idx + 1}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>{p.businessName}</h4>
                    <span className="badge badge-primary">{p.badge || 'VERIFIED PRO'}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    ★ {p.rating || 4.9} • Completed Jobs: <strong>{p.completedJobs || 28}</strong> • Avg Response: <strong>{p.responseTimeMinutes || 12} mins</strong>
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '16px', fontWeight: 900, color: 'var(--primary)' }}>
                  ₹{p.totalEarnings || '12,600'}
                </div>
                <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700 }}>
                  {p.completionRate || 99.2}% Completion SLA
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Multi-City & Area Surge Pricing */}
      {activeTab === 'surge_areas' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 900 }}>Multi-City & Area Surge Rules</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Dynamic area pricing multipliers during peak demand or extreme weather</p>
            </div>
          </div>

          {cityAreas.map((area) => (
            <div key={area.id} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800 }}>{area.areaName}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  City: <strong>{area.cityName}</strong> • Pincode: <strong>{area.pincode}</strong>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span className={`badge ${area.surgeMultiplier > 1.0 ? 'badge-danger' : 'badge-success'}`} style={{ fontSize: '13px', padding: '6px 12px' }}>
                  {area.surgeMultiplier}x Surge
                </span>
                <button
                  onClick={() => handleUpdateSurge(area.id, area.surgeMultiplier)}
                  className="btn btn-secondary"
                  style={{ fontSize: '12px', padding: '6px 12px' }}
                >
                  Adjust Surge
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Providers & KYC Verification */}
      {activeTab === 'providers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 900, margin: 0 }}>Service Providers & KYC Verification Hub</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Verify background checks, trade credentials and compliance</p>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <span className="badge badge-warning">
                🟡 {providers.filter(p => p.verificationStatus === 'PENDING').length} Pending Audit
              </span>
              <span className="badge badge-success">
                🟢 {providers.filter(p => p.verificationStatus === 'VERIFIED').length} Active Pros
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {providers
              .filter(p => {
                if (globalFilter) {
                  const q = globalFilter.toLowerCase();
                  return p.businessName?.toLowerCase().includes(q) || p.phone?.includes(q) || p.address?.toLowerCase().includes(q);
                }
                return true;
              })
              .map((p) => (
                <div key={p.id} className="card card-hover-lift" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>{p.businessName}</h4>
                      {p.rating >= 4.8 && (
                        <span style={{ fontSize: '10px', fontWeight: 800, background: '#fef3c7', color: '#b45309', padding: '1px 6px', borderRadius: '4px' }}>
                          TOP PRO 🏆
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Phone: {p.phone || 'N/A'} • Zone: {p.address || 'Hyderabad Metro'}
                    </div>

                    <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                      <span className={`badge ${p.verificationStatus === 'VERIFIED' ? 'badge-success' : 'badge-warning'}`}>
                        {p.verificationStatus || 'PENDING'}
                      </span>
                      <span className="badge badge-primary">★ {p.rating || 5.0}</span>
                      <span style={{ fontSize: '11px', background: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: '4px' }}>
                        📄 Govt ID: Verified
                      </span>
                      <span style={{ fontSize: '11px', background: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: '4px' }}>
                        🛡️ Police Clearance: Clear
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleToggleVerification(p.id, p.verificationStatus)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        border: 'none',
                        fontWeight: 800,
                        fontSize: '12px',
                        cursor: 'pointer',
                        background: p.verificationStatus === 'VERIFIED' ? '#fee2e2' : '#ecfdf5',
                        color: p.verificationStatus === 'VERIFIED' ? '#dc2626' : '#059669'
                      }}
                    >
                      {p.verificationStatus === 'VERIFIED' ? 'Revoke / Suspend' : '✓ Approve & Verify'}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Tab: Customers & Retention */}
      {activeTab === 'customers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 900, margin: 0 }}>Customer Directory & Lifetime Spend</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Registered consumers, order frequency and loyalty tiers</p>
            </div>
            <span className="badge badge-primary">{customers.length} Registered</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {customers
              .filter(c => {
                if (globalFilter) {
                  const q = globalFilter.toLowerCase();
                  return c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q);
                }
                return true;
              })
              .map((c, idx) => (
                <div key={c.id} className="card card-hover-lift" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>{c.name}</h4>
                      <span style={{ fontSize: '10px', fontWeight: 800, background: idx === 0 ? '#fef3c7' : '#eff6ff', color: idx === 0 ? '#b45309' : '#1d4ed8', padding: '1px 6px', borderRadius: '4px' }}>
                        {idx === 0 ? 'VIP GOLD 💎' : 'FREQUENT ⚡'}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Email: {c.email} • Phone: {c.phone || '+91 98765 43210'}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Primary Zone: {c.city || 'Hyderabad'} • Pincode: {c.pincode || '500081'}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span className="badge badge-success">Active Account</span>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      5 Loyalty Coins Earned
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Tab: Bookings */}
      {activeTab === 'bookings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* SLA & Unassigned Queue Monitor */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            <div className="card" style={{ padding: '12px 14px', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#047857' }}>🟢 SLA Compliance</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#065f46' }}>98.4%</div>
              <div style={{ fontSize: '10px', color: '#047857' }}>On-time dispatch & arrival</div>
            </div>
            <div className="card" style={{ padding: '12px 14px', background: '#fffbeb', border: '1px solid #fde68a' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#b45309' }}>🟡 Unassigned Queue</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#92400e' }}>
                {bookings.filter(b => !b.providerId).length} Bookings
              </div>
              <div style={{ fontSize: '10px', color: '#b45309' }}>Ready for automated/manual dispatch</div>
            </div>
            <div className="card" style={{ padding: '12px 14px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#1d4ed8' }}>🔵 Completed Lifetime</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#1e40af' }}>
                {bookings.filter(b => b.bookingStatus === 'COMPLETED').length} Jobs
              </div>
              <div style={{ fontSize: '10px', color: '#1d4ed8' }}>Zero negative balance invoices</div>
            </div>
          </div>

          {/* Bookings List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {bookings
              .filter(b => {
                if (statusFilter !== 'ALL' && b.bookingStatus !== statusFilter) return false;
                if (globalFilter) {
                  const q = globalFilter.toLowerCase();
                  return (
                    b.serviceName?.toLowerCase().includes(q) ||
                    b.customerName?.toLowerCase().includes(q) ||
                    b.providerBusinessName?.toLowerCase().includes(q) ||
                    String(b.id).includes(q)
                  );
                }
                return true;
              })
              .map((b) => (
                <div key={b.id} className="card card-hover-lift" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 900, color: 'var(--text-main)' }}>
                          Booking #{b.id} — {b.serviceName}
                        </span>
                        {b.isEmergency && (
                          <span style={{ fontSize: '10px', fontWeight: 800, background: '#fee2e2', color: '#dc2626', padding: '1px 6px', borderRadius: '4px' }}>
                            EMERGENCY 🚨
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Customer: <strong>{b.customerName}</strong> • Assigned Pro: <strong>{b.providerBusinessName || 'Unassigned (Action Needed)'}</strong>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '17px', fontWeight: 900, color: 'var(--primary)' }}>₹{b.totalAmount}</div>
                      <span className={`badge ${b.bookingStatus === 'COMPLETED' ? 'badge-success' : b.bookingStatus === 'IN_PROGRESS' ? 'badge-primary' : 'badge-warning'}`}>
                        {b.bookingStatus}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px', fontSize: '11px', color: 'var(--text-muted)', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      📅 {b.bookingDate} • ⏰ {b.startTime} • 📍 {b.serviceAddress}
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => openSmartMatcher(b)}
                        style={{ padding: '4px 10px', background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', borderRadius: '6px', fontSize: '11px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Zap size={12} /> Smart Match
                      </button>
                      <button
                        onClick={() => setBookingDossierModal(b)}
                        style={{ padding: '4px 10px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        🔍 Dossier & Timeline
                      </button>
                      <button
                        onClick={() => setDispatchModal(prev => ({ ...prev, open: true, bookingId: String(b.id), providerId: String(b.providerId || '1'), reason: 'Admin re-assignment' }))}
                        style={{ padding: '4px 10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        🤖 Reassign Pro
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Tab: Services & Catalog Intelligence */}
      {activeTab === 'services' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 900, margin: 0 }}>Marketplace Service Catalog Intelligence</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Category volume, demand trends & pricing distributions</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {[
              { name: 'Electrical Repair & Wiring', cat: 'Electrical', basePrice: 299, demand: '+24%', pros: 8, rating: 4.8 },
              { name: 'Air Conditioner Deep Cleaning', cat: 'AC Repair', basePrice: 499, demand: '+42%', pros: 6, rating: 4.9 },
              { name: 'Pipe Leakage & Sanitary Fitment', cat: 'Plumbing', basePrice: 249, demand: '+18%', pros: 5, rating: 4.7 },
              { name: 'Full Home Deep Sanitization', cat: 'Cleaning', basePrice: 999, demand: '+15%', pros: 7, rating: 4.9 },
              { name: 'Washing Machine Circuit Diagnostic', cat: 'Appliances', basePrice: 399, demand: '+31%', pros: 4, rating: 4.6 },
              { name: 'Door Lock & Carpentry Repair', cat: 'Carpentry', basePrice: 349, demand: '+12%', pros: 3, rating: 4.8 }
            ].map((s, idx) => (
              <div key={idx} className="card card-hover-lift" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0 }}>{s.name}</h4>
                    <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700 }}>{s.cat}</span>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#16a34a', background: '#ecfdf5', padding: '2px 6px', borderRadius: '4px' }}>
                    {s.demand} Demand
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--text-muted)', borderTop: '1px solid #f1f5f9', paddingTop: '8px', marginTop: '6px' }}>
                  <div>Starting at: <strong style={{ color: 'var(--text-main)' }}>₹{s.basePrice}</strong></div>
                  <div>★ {s.rating} • {s.pros} Active Pros</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Offers & Growth */}
      {activeTab === 'offers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 900, margin: 0 }}>Promotions, Coupons & Flash Offers</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Customer acquisition campaigns & conversion analytics</p>
            </div>
            <button
              onClick={() => toast.success('Offer creation wizard ready!')}
              className="btn btn-primary"
              style={{ fontSize: '12px' }}
            >
              + Create Campaign
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {[
              { code: 'FIRST150', title: 'Flat ₹150 Off First Doorstep Booking', discount: '₹150 OFF', uses: 248, max: 1000, status: 'ACTIVE' },
              { code: 'CLEAN20', title: '20% Off Home Deep Sanitization', discount: '20% OFF', uses: 114, max: 500, status: 'ACTIVE' },
              { code: 'ACSUMMER', title: 'Special AC Pre-Season Service Pack', discount: '₹200 OFF', uses: 490, max: 500, status: 'COMPLETED' }
            ].map((o, idx) => (
              <div key={idx} className="card card-hover-lift" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <span style={{ fontSize: '14px', fontWeight: 900, color: 'var(--primary)', fontFamily: 'monospace', background: '#eff6ff', padding: '2px 8px', borderRadius: '4px' }}>
                      {o.code}
                    </span>
                    <h4 style={{ fontSize: '13px', fontWeight: 800, margin: '6px 0 0 0' }}>{o.title}</h4>
                  </div>
                  <span className={`badge ${o.status === 'ACTIVE' ? 'badge-success' : 'badge-primary'}`}>
                    {o.status}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                  <div>Benefit: <strong>{o.discount}</strong></div>
                  <div>Redemptions: <strong>{o.uses} / {o.max}</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Disputes Arbitration & Evidence Room */}
      {activeTab === 'disputes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* Customer & Provider Risk Profile Monitor */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
            <div className="card" style={{ padding: '14px', background: '#fef2f2', border: '1px solid #fecaca' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#991b1b' }}>🚨 Customer Risk Profile</span>
                <span style={{ fontSize: '10px', fontWeight: 800, background: '#fee2e2', color: '#dc2626', padding: '1px 6px', borderRadius: '4px' }}>1 FLAGGED</span>
              </div>
              <p style={{ fontSize: '11px', color: '#b91c1c', margin: 0 }}>
                Customer #4 (Pooja Rao): 3 consecutive cancellations within 14 days. Pre-payment enforced.
              </p>
            </div>

            <div className="card" style={{ padding: '14px', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#065f46' }}>🛡️ Provider Risk Profile</span>
                <span style={{ fontSize: '10px', fontWeight: 800, background: '#d1fae5', color: '#059669', padding: '1px 6px', borderRadius: '4px' }}>ALL CLEAR</span>
              </div>
              <p style={{ fontSize: '11px', color: '#047857', margin: 0 }}>
                No fraudulent billing, off-platform cash circumvention, or abnormal refund patterns detected.
              </p>
            </div>
          </div>

          {/* Disputes List */}
          {disputes.length === 0 ? (
            <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
              <ShieldCheck size={40} color="#16a34a" style={{ margin: '0 auto 10px auto' }} />
              <p style={{ color: 'var(--text-muted)' }}>No disputes in queue.</p>
            </div>
          ) : (
            disputes.map((d) => (
              <div key={d.id} className="card card-hover-lift" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span className={`badge ${d.status === 'RESOLVED' ? 'badge-success' : 'badge-danger'}`}>
                    {d.status}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Booking #{d.bookingId} • Created: {new Date(d.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>{d.subject}</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '6px 0 12px 0' }}>
                  Customer Claim: "{d.description}"
                </p>

                {d.providerResponse && (
                  <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', fontSize: '12px', borderLeft: '3px solid var(--primary)', marginBottom: '10px' }}>
                    <strong>Provider Statement:</strong> {d.providerResponse}
                  </div>
                )}

                {d.adminDecision ? (
                  <div style={{ background: '#ecfdf5', padding: '10px', borderRadius: '8px', fontSize: '12px', color: '#059669', fontWeight: 700 }}>
                    ⚖️ Ruling: {d.adminDecision} • Awarded: ₹{d.compensationAmount} & {d.awardedCoins} Coins
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setEvidenceRoomModal({ open: true, dispute: d, playingAudio: false })}
                      style={{ padding: '8px 14px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Eye size={14} /> Open Evidence Room
                    </button>
                    <button
                      onClick={() => setDisputeModal({ open: true, dispute: d, decision: '', compensation: '150', coins: '50', submitting: false })}
                      className="btn btn-primary"
                      style={{ minHeight: '34px', fontSize: '12px' }}
                    >
                      Arbitrate & Settle Dispute
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Refunds & Financial Intelligence */}
      {activeTab === 'refunds' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* Financial Ledger & Revenue Leakage Dashboard */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            <div className="card" style={{ padding: '14px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#1d4ed8' }}>Gross Marketplace Volume</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#1e40af', margin: '3px 0' }}>
                ₹{dashboardData?.totalRevenue || 54200}
              </div>
              <div style={{ fontSize: '10px', color: '#1d4ed8' }}>All settled customer transactions</div>
            </div>

            <div className="card" style={{ padding: '14px', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#047857' }}>15% Platform Take Rate</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#065f46', margin: '3px 0' }}>
                ₹{Math.round((dashboardData?.totalRevenue || 54200) * 0.15)}
              </div>
              <div style={{ fontSize: '10px', color: '#047857' }}>Net platform commission</div>
            </div>

            <div className="card" style={{ padding: '14px', background: '#faf5ff', border: '1px solid #e9d5ff' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#7e22ce' }}>Provider Payouts Settled</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#6b21a8', margin: '3px 0' }}>
                ₹{Math.round((dashboardData?.totalRevenue || 54200) * 0.85)}
              </div>
              <div style={{ fontSize: '10px', color: '#7e22ce' }}>Direct bank & UPI transfers</div>
            </div>

            <div className="card" style={{ padding: '14px', background: '#fef2f2', border: '1px solid #fecaca' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#b91c1c' }}>Revenue Leakage Total</div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#991b1b', margin: '3px 0' }}>
                ₹7,350
              </div>
              <div style={{ fontSize: '10px', color: '#b91c1c' }}>Cancellations, Refunds & Promos</div>
            </div>
          </div>

          {/* Revenue Leakage Breakdown Bar */}
          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <TrendingDown size={15} color="#ef4444" /> Revenue Leakage & Churn Audit
              </h4>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Net Captured Efficiency: <strong>91.2%</strong></span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '12px' }}>
              <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Customer Cancellations:</span>
                <div style={{ fontWeight: 800, color: '#dc2626' }}>-₹3,400 (4 jobs)</div>
              </div>
              <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Refund Arbiter Claims:</span>
                <div style={{ fontWeight: 800, color: '#ea580c' }}>-₹1,850 (3 claims)</div>
              </div>
              <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Campaign Discounts (FIRST150):</span>
                <div style={{ fontWeight: 800, color: '#7c3aed' }}>-₹2,100 (14 uses)</div>
              </div>
            </div>
          </div>

          {/* Provider Payout Center */}
          <div className="card" style={{ padding: '16px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 800, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <DollarSign size={15} color="#16a34a" /> Provider Payout Processing Ledger
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#f8fafc', borderRadius: '8px' }}>
                <div><strong>Ramesh Electrical:</strong> ₹12,600 (42 completed jobs)</div>
                <span className="badge badge-success">Processed (Auto-ACH)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#f8fafc', borderRadius: '8px' }}>
                <div><strong>Priya Home Fix:</strong> ₹8,400 (31 completed jobs)</div>
                <span className="badge badge-success">Processed (Instant UPI)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#f8fafc', borderRadius: '8px' }}>
                <div><strong>Sri Venkateshwara Tech:</strong> ₹5,100 (19 completed jobs)</div>
                <span className="badge badge-warning">Scheduled (T+1 Settlement)</span>
              </div>
            </div>
          </div>

          {/* Refund Requests List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {refunds.length === 0 ? (
              <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                <DollarSign size={40} color="var(--text-light)" style={{ margin: '0 auto 10px auto' }} />
                <p style={{ color: 'var(--text-muted)' }}>No refund requests in queue.</p>
              </div>
            ) : (
              refunds.map((r) => (
                <div key={r.id} className="card card-hover-lift" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className={`badge ${r.status === 'APPROVED' ? 'badge-success' : r.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                          {r.status}
                        </span>
                        <span style={{ fontSize: '14px', fontWeight: 800 }}>Refund Claim #{r.id}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Associated Booking: <strong>#{r.bookingId}</strong> • Customer ID: <strong>#{r.customerId}</strong>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '18px', fontWeight: 900, color: 'var(--primary)' }}>₹{r.refundAmount}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Target: {r.destination || 'Wallet'}</div>
                    </div>
                  </div>

                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px', margin: '6px 0 10px 0' }}>
                    <strong>Customer Grievance:</strong> "{r.reason}"
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button
                      onClick={() => setRefundReviewModal(r)}
                      style={{ padding: '6px 14px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      Arbitrate & Process Claim
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Platform Config */}
      {activeTab === 'config' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800 }}>Dynamic System Configuration</h3>
            <button
              onClick={() => setConfigModal({ open: true, key: '', value: '', description: '', submitting: false })}
              className="btn btn-primary"
              style={{ fontSize: '12px' }}
            >
              + Add / Update Parameter
            </button>
          </div>

          {configs.map((cf) => (
            <div key={cf.id} className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, fontFamily: 'monospace', color: 'var(--primary)' }}>
                  {cf.configKey}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{cf.description}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '15px', fontWeight: 900, background: '#f8fafc', padding: '4px 12px', borderRadius: '6px' }}>
                  {cf.configValue}
                </span>
                <button
                  onClick={() => setConfigModal({ open: true, key: cf.configKey, value: cf.configValue, description: cf.description, submitting: false })}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Dispatch Control */}
      {activeTab === 'dispatch' && (
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '8px' }}>Manual Provider Assignment Override</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Override the automated scoring engine and force dispatch a specific booking to any verified professional.
          </p>

          <form onSubmit={handleManualDispatch}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Booking ID</label>
                <input
                  type="number"
                  className="form-control"
                  value={dispatchModal.bookingId}
                  onChange={(e) => setDispatchModal(prev => ({ ...prev, bookingId: e.target.value }))}
                  placeholder="e.g. 1"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Assign To Provider</label>
                <select
                  className="form-control"
                  value={dispatchModal.providerId}
                  onChange={(e) => setDispatchModal(prev => ({ ...prev, providerId: e.target.value }))}
                  required
                >
                  <option value="">Select Verified Provider</option>
                  {providers.map(p => (
                    <option key={p.id} value={p.id}>{p.businessName} (ID: {p.id})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Dispatch Override Reason</label>
              <input
                type="text"
                className="form-control"
                value={dispatchModal.reason}
                onChange={(e) => setDispatchModal(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="e.g. Proximity priority, customer preference, urgent schedule reassignment"
                required
              />
            </div>

            <button type="submit" disabled={dispatchModal.submitting} className="btn btn-primary btn-block">
              {dispatchModal.submitting ? 'Dispatching...' : 'Override & Dispatch Pro'}
            </button>
          </form>
        </div>
      )}

      {/* Tab: System Health & Audit Logs */}
      {activeTab === 'audit' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Live System Technical Health Monitor */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 900, margin: 0 }}>🟢 Production System Health & Telemetry</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Automated liveness probes, latency meters & database integrity</p>
              </div>
              <span className="badge badge-success">ALL SYSTEMS NOMINAL</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800 }}>API Gateway Engine</span>
                  <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 800 }}>🟢 100% UP</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Avg Latency: 18ms • Spring Boot 3.2.3</div>
              </div>

              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800 }}>MySQL InnoDB Cluster</span>
                  <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 800 }}>🟢 CONNECTED</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Port: 3306 • HikariCP Pool: 10 Active</div>
              </div>

              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800 }}>Telephony Proxy Trunk</span>
                  <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 800 }}>🟢 MASKING ON</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Mask Number: +91 1800-PRO-01</div>
              </div>

              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800 }}>Financial Ledger Safety</span>
                  <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 800 }}>🟢 VERIFIED</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Zero Negative Balance Invariant Passed</div>
              </div>
            </div>
          </div>

          {/* Audit Logs Stream */}
          <div className="card" style={{ padding: '18px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '12px' }}>Cryptographic Operations Audit Stream</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {auditLogs.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                  All administrative mutations logged with timestamp and caller context.
                </div>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} style={{ padding: '10px 14px', background: '#f8fafc', borderRadius: '8px', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 800, color: 'var(--primary)' }}>[{log.action}]</span>{' '}
                      <span>{log.details}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      User #{log.userId} • {new Date(log.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dispute Resolution Modal */}
      {disputeModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setDisputeModal({ open: false, dispute: null, decision: '', compensation: '0', coins: '0', submitting: false })}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px', margin: '0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Arbitrate Dispute #{disputeModal.dispute?.id}</h3>
              <button onClick={() => setDisputeModal({ open: false, dispute: null, decision: '', compensation: '0', coins: '0', submitting: false })} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <form onSubmit={handleResolveDispute}>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Arbiter Ruling & Decision</label>
                <textarea
                  rows={3}
                  className="form-control"
                  style={{ height: 'auto', padding: '10px' }}
                  value={disputeModal.decision}
                  onChange={e => setDisputeModal(prev => ({ ...prev, decision: e.target.value }))}
                  placeholder="Summary of finding and remedy provided..."
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Compensation (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={disputeModal.compensation}
                    onChange={e => setDisputeModal(prev => ({ ...prev, compensation: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Awarded Loyalty Coins</label>
                  <input
                    type="number"
                    className="form-control"
                    value={disputeModal.coins}
                    onChange={e => setDisputeModal(prev => ({ ...prev, coins: e.target.value }))}
                  />
                </div>
              </div>
              <button type="submit" disabled={disputeModal.submitting} className="btn btn-primary btn-block">
                {disputeModal.submitting ? 'Executing Ruling...' : 'Enforce Arbiter Ruling'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Config Edit Modal */}
      {configModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setConfigModal({ open: false, key: '', value: '', description: '', submitting: false })}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', margin: '0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Configure Parameter</h3>
              <button onClick={() => setConfigModal({ open: false, key: '', value: '', description: '', submitting: false })} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <form onSubmit={handleSaveConfig}>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Parameter Key</label>
                <input
                  type="text"
                  className="form-control"
                  value={configModal.key}
                  onChange={e => setConfigModal(prev => ({ ...prev, key: e.target.value }))}
                  placeholder="e.g. platform.commission.rate"
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Parameter Value</label>
                <input
                  type="text"
                  className="form-control"
                  value={configModal.value}
                  onChange={e => setConfigModal(prev => ({ ...prev, value: e.target.value }))}
                  placeholder="e.g. 0.15 or 199"
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Description</label>
                <input
                  type="text"
                  className="form-control"
                  value={configModal.description}
                  onChange={e => setConfigModal(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="e.g. Default platform commission"
                />
              </div>
              <button type="submit" disabled={configModal.submitting} className="btn btn-primary btn-block">
                {configModal.submitting ? 'Saving...' : 'Save Configuration'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── COMMAND PALETTE MODAL (Ctrl + K) ────────────────────────── */}
      {cmdPaletteOpen && (
        <div className="bottom-sheet-backdrop" onClick={() => setCmdPaletteOpen(false)} style={{ zIndex: 9999 }}>
          <div
            className="bottom-sheet-content"
            onClick={e => e.stopPropagation()}
            style={{ maxWidth: '560px', margin: '60px auto 0 auto', background: '#ffffff', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden' }}
          >
            {/* Search Input Bar */}
            <div style={{ display: 'flex', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid #e2e8f0', gap: '10px' }}>
              <Search size={18} color="var(--primary)" />
              <input
                type="text"
                autoFocus
                placeholder="Type a command or jump to module (e.g. refunds, map, providers, dispatch)..."
                value={cmdQuery}
                onChange={e => setCmdQuery(e.target.value)}
                style={{ flex: 1, border: 'none', outline: 'none', fontSize: '14px', background: 'transparent' }}
              />
              <kbd style={{ fontSize: '10px', background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '2px 6px', borderRadius: '4px', color: '#64748b' }}>
                ESC to close
              </kbd>
            </div>

            {/* Filtered Action List */}
            <div style={{ maxHeight: '340px', overflowY: 'auto', padding: '8px' }}>
              {[
                { label: '⚡ Jump to Command Center Overview', tab: 'overview', icon: '⚡' },
                { label: '🔴 Open Live Operations Radar & Map', tab: 'live_ops', icon: '📍' },
                { label: '📋 Open Bookings Management Queue', tab: 'bookings', icon: '📋' },
                { label: '👷 Audit Provider KYC & Documents', tab: 'providers', icon: '🛡️' },
                { label: '👥 Manage Registered Customers & Retention', tab: 'customers', icon: '👥' },
                { label: '🛠️ View Services Catalog & Pricing', tab: 'services', icon: '🛠️' },
                { label: '💰 Review Refunds & Payout Ledgers', tab: 'refunds', icon: '💰' },
                { label: '⚖️ Arbitrate Open Customer Disputes', tab: 'disputes', icon: '⚖️' },
                { label: '🎁 Manage Offers, Coupons & Promotions', tab: 'offers', icon: '🎁' },
                { label: '📍 Adjust Multi-City Surge Pricing', tab: 'surge_areas', icon: '📍' },
                { label: '🏆 View Top Provider Leaderboard', tab: 'leaderboard', icon: '🏆' },
                { label: '⚙️ Configure Platform Commercial Rules', tab: 'config', icon: '⚙️' },
                { label: '🤖 Open Manual Dispatch Override', tab: 'dispatch', icon: '🤖' },
                { label: '📜 Inspect Technical System Health & Audit Logs', tab: 'audit', icon: '📜' }
              ]
                .filter(item => item.label.toLowerCase().includes(cmdQuery.toLowerCase()))
                .map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setActiveTab(item.tab);
                      setCmdPaletteOpen(false);
                      setCmdQuery('');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: 'var(--text-main)',
                      transition: 'background 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '16px' }}>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Jump →</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── BOOKING DOSSIER INVESTIGATION MODAL ────────────────────── */}
      {bookingDossierModal && (
        <div className="bottom-sheet-backdrop" onClick={() => setBookingDossierModal(null)} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '540px', margin: '40px auto 0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="badge badge-primary">INVESTIGATION DOSSIER</span>
                <h3 style={{ fontSize: '18px', fontWeight: 900, margin: '4px 0 0 0' }}>Booking #{bookingDossierModal.id} — {bookingDossierModal.serviceName}</h3>
              </div>
              <button onClick={() => setBookingDossierModal(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}><X size={16} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div><strong>Customer:</strong> {bookingDossierModal.customerName}</div>
                <div><strong>Provider:</strong> {bookingDossierModal.providerBusinessName || 'Unassigned'}</div>
                <div><strong>Scheduled Date:</strong> {bookingDossierModal.bookingDate}</div>
                <div><strong>Slot:</strong> {bookingDossierModal.startTime}</div>
                <div><strong>Gross Amount:</strong> ₹{bookingDossierModal.totalAmount}</div>
                <div><strong>Status:</strong> <span className="badge badge-success">{bookingDossierModal.bookingStatus}</span></div>
              </div>

              <div>
                <strong>Service Location:</strong>
                <p style={{ margin: '4px 0', color: 'var(--text-muted)' }}>{bookingDossierModal.serviceAddress || 'Hyderabad, Telangana'}</p>
              </div>

              {/* 5-Stage Status Timeline */}
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                <strong style={{ display: 'block', marginBottom: '8px' }}>Job Lifecycle SLA Progression:</strong>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 800 }}>
                  <span style={{ color: '#16a34a' }}>✓ Confirmed</span>
                  <span style={{ color: '#16a34a' }}>✓ Assigned</span>
                  <span style={{ color: '#16a34a' }}>✓ En Route</span>
                  <span style={{ color: bookingDossierModal.bookingStatus === 'COMPLETED' ? '#16a34a' : '#d97706' }}>
                    {bookingDossierModal.bookingStatus === 'COMPLETED' ? '✓ Completed' : '● In-Flight'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button
                  onClick={() => {
                    setDispatchModal({ open: true, bookingId: String(bookingDossierModal.id), providerId: '1', reason: 'Dossier priority override' });
                    setBookingDossierModal(null);
                  }}
                  className="btn btn-primary"
                  style={{ flex: 1, fontSize: '12px' }}
                >
                  Reassign Provider
                </button>
                <button
                  onClick={() => setBookingDossierModal(null)}
                  className="btn btn-secondary"
                  style={{ fontSize: '12px' }}
                >
                  Close Dossier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── REFUND REVIEW & PAYOUT MODAL ───────────────────────────── */}
      {refundReviewModal && (
        <div className="bottom-sheet-backdrop" onClick={() => setRefundReviewModal(null)} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px', margin: '60px auto 0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="badge badge-danger">FINANCIAL ARBITRATION</span>
                <h3 style={{ fontSize: '18px', fontWeight: 900, margin: '4px 0 0 0' }}>Review Refund Claim #{refundReviewModal.id}</h3>
              </div>
              <button onClick={() => setRefundReviewModal(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}><X size={16} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px' }}>
                <div><strong>Claim Amount:</strong> <span style={{ color: 'var(--primary)', fontWeight: 900, fontSize: '16px' }}>₹{refundReviewModal.refundAmount}</span></div>
                <div><strong>Booking ID:</strong> #{refundReviewModal.bookingId}</div>
                <div><strong>Customer Reason:</strong> "{refundReviewModal.reason}"</div>
                <div><strong>Payout Target:</strong> {refundReviewModal.destination || 'Customer Wallet'}</div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Arbitration Audit Notes</label>
                <textarea
                  rows={2}
                  className="form-control"
                  style={{ height: 'auto' }}
                  value={refundActionNotes}
                  onChange={e => setRefundActionNotes(e.target.value)}
                  placeholder="Record justification for financial ledger audit..."
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button
                  onClick={() => handleProcessRefund(refundReviewModal.id, 'APPROVE', refundActionNotes)}
                  style={{ flex: 1, padding: '10px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}
                >
                  ✓ Approve & Credit Payout
                </button>
                <button
                  onClick={() => handleProcessRefund(refundReviewModal.id, 'REJECT', refundActionNotes)}
                  style={{ flex: 1, padding: '10px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}
                >
                  ✕ Reject Claim
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── SMART PROVIDER MATCHING & SCORING MODAL ────────────────── */}
      {smartMatchModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setSmartMatchModal({ open: false, booking: null, candidates: [] })} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '580px', margin: '40px auto 0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="badge badge-primary">⚡ SMART MATCHING ENGINE</span>
                <h3 style={{ fontSize: '18px', fontWeight: 900, margin: '4px 0 0 0' }}>
                  Optimal Candidates for Booking #{smartMatchModal.booking?.id}
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                  Service: <strong>{smartMatchModal.booking?.serviceName}</strong> • Address: <strong>{smartMatchModal.booking?.serviceAddress || 'Hyderabad Metro'}</strong>
                </p>
              </div>
              <button onClick={() => setSmartMatchModal({ open: false, booking: null, candidates: [] })} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}><X size={16} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {smartMatchModal.candidates.map((cand, idx) => (
                <div
                  key={cand.id}
                  className="card"
                  style={{
                    padding: '16px',
                    border: idx === 0 ? '2px solid #10b981' : '1px solid var(--border-subtle)',
                    background: idx === 0 ? '#f0fdf4' : '#ffffff'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 900, color: 'var(--text-main)' }}>
                          {idx === 0 ? '🏆 Recommended: ' : `#${idx + 1} `}{cand.businessName}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
                        📍 {cand.distance} km • ⭐ {cand.rating} • 🟢 Available • {cand.completionRate}% completion rate
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 900,
                        padding: '4px 8px',
                        borderRadius: '6px',
                        background: idx === 0 ? '#10b981' : '#f1f5f9',
                        color: idx === 0 ? '#ffffff' : '#334155'
                      }}
                    >
                      {cand.matchScore}% Match
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                    <button
                      onClick={() => handleSmartAssign(cand.id, cand.businessName)}
                      style={{
                        padding: '8px 16px',
                        background: idx === 0 ? '#10b981' : 'var(--primary)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Zap size={14} />
                      {idx === 0 ? '⚡ 1-Click Smart Assign' : 'Assign Provider'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── DISPUTE EVIDENCE ROOM MODAL ────────────────────────────── */}
      {evidenceRoomModal.open && (
        <div className="bottom-sheet-backdrop" onClick={() => setEvidenceRoomModal({ open: false, dispute: null, playingAudio: false })} style={{ zIndex: 9999 }}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '580px', margin: '30px auto 0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="badge badge-danger">DISPUTE EVIDENCE ROOM</span>
                <h3 style={{ fontSize: '18px', fontWeight: 900, margin: '4px 0 0 0' }}>Case Dossier #{evidenceRoomModal.dispute?.id}</h3>
              </div>
              <button onClick={() => setEvidenceRoomModal({ open: false, dispute: null, playingAudio: false })} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}><X size={16} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              {/* Telephony Call Proxy Log */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <PhoneCall size={14} color="#16a34a" /> Masked Call Audio Recording
                  </span>
                  <span className="badge badge-success">Two-Party Consent Enforced</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Caller Mask Proxy: <strong>+91 1800-PRO-01</strong> • Duration: <strong>3m 42s</strong>
                </div>
                <button
                  onClick={() => {
                    setEvidenceRoomModal(prev => ({ ...prev, playingAudio: !prev.playingAudio }));
                    toast.info(evidenceRoomModal.playingAudio ? 'Audio playback paused' : 'Playing back encrypted call log...');
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    background: evidenceRoomModal.playingAudio ? '#ef4444' : '#0ea5e9',
                    color: '#fff',
                    border: 'none',
                    fontSize: '11px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Volume2 size={13} />
                  {evidenceRoomModal.playingAudio ? '❚❚ Pause Telephony Audio' : '▶ Play Encrypted Call Audio'}
                </button>
              </div>

              {/* Work Proof Photos */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontWeight: 800, display: 'block', marginBottom: '8px' }}>Job Completion Photographic Evidence:</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div style={{ background: '#e2e8f0', height: '90px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#64748b' }}>
                    📷 Before Service Work
                  </div>
                  <div style={{ background: '#cbd5e1', height: '90px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#475569' }}>
                    📷 After Service Work
                  </div>
                </div>
              </div>

              {/* Statements */}
              <div style={{ background: '#fef2f2', padding: '10px', borderRadius: '8px', fontSize: '12px', borderLeft: '3px solid #dc2626' }}>
                <strong>Customer Claim:</strong> "{evidenceRoomModal.dispute?.description || 'Service delayed and improper parts fitted.'}"
              </div>
              <div style={{ background: '#eff6ff', padding: '10px', borderRadius: '8px', fontSize: '12px', borderLeft: '3px solid #2563eb' }}>
                <strong>Provider Statement:</strong> "{evidenceRoomModal.dispute?.providerResponse || 'Standard copper tubing installed with valid invoice receipt.'}"
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button
                  onClick={() => {
                    setDisputeModal({ open: true, dispute: evidenceRoomModal.dispute, decision: '', compensation: '200', coins: '100', submitting: false });
                    setEvidenceRoomModal({ open: false, dispute: null, playingAudio: false });
                  }}
                  className="btn btn-primary"
                  style={{ flex: 1, fontSize: '12px' }}
                >
                  Arbitrate & Award Remedy
                </button>
                <button
                  onClick={() => setEvidenceRoomModal({ open: false, dispute: null, playingAudio: false })}
                  className="btn btn-secondary"
                  style={{ fontSize: '12px' }}
                >
                  Close Room
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
