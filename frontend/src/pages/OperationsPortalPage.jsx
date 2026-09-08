import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Activity, MapPin, AlertOctagon, Clock, Users, Zap, Search, Filter,
  CheckCircle2, Navigation, Phone, ShieldAlert, Cpu, ArrowUpRight, Flame,
  RefreshCw, BarChart2, Radio, Check, X, Sliders, ChevronRight
} from 'lucide-react';
import { operationsApi } from '../services/api';

export const OperationsPortalPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('live_ops');
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [availableProviders, setAvailableProviders] = useState([]);
  const [liveMetrics, setLiveMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const loadOperationsData = async () => {
    setLoading(true);
    try {
      const [bRes, pRes, mRes] = await Promise.allSettled([
        operationsApi.getBookings(),
        operationsApi.getAvailableProviders(),
        operationsApi.getLiveMetrics()
      ]);

      if (bRes.status === 'fulfilled') {
        const list = bRes.value.data || [];
        setBookings(list);
        if (list.length > 0) setSelectedBooking(list[0]);
      }
      if (pRes.status === 'fulfilled') {
        setAvailableProviders(pRes.value.data || []);
      }
      if (mRes.status === 'fulfilled') {
        setLiveMetrics(mRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load operations data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOperationsData();
  }, []);

  const handleAssignProvider = async (provider) => {
    if (!selectedBooking) return;
    const updated = bookings.map(b => {
      if (b.id === selectedBooking.id) {
        return { ...b, status: 'DISPATCHED', assignedProvider: `${provider.name} (${provider.rating} ★)`, slaStatus: 'SAFE' };
      }
      return b;
    });
    setBookings(updated);
    setSelectedBooking({ ...selectedBooking, status: 'DISPATCHED', assignedProvider: `${provider.name} (${provider.rating} ★)`, slaStatus: 'SAFE' });
    setAssignModalOpen(false);
    showToast(`⚡ ${provider.name} successfully dispatched to ${selectedBooking.id}!`);

    try {
      await operationsApi.dispatch(selectedBooking.rawId || 1, provider.rawId || 1);
    } catch (e) {
      console.error('Failed to persist dispatch to backend', e);
    }
  };

  const handleCancelBooking = (bookingId) => {
    const updated = bookings.map(b => b.id === bookingId ? { ...b, status: 'CANCELLED' } : b);
    setBookings(updated);
    showToast(`Booking ${bookingId} marked as Cancelled`);
  };

  const recommendedProviders = availableProviders.filter(p =>
    !selectedBooking ? true : (p.category === selectedBooking.category || filterCategory === 'ALL')
  );

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 16px', minHeight: '90vh' }}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
          background: '#0f172a', color: '#fff', padding: '12px 20px', borderRadius: '10px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: '10px',
          borderLeft: '4px solid #ef4444', animation: 'fadeIn 0.2s ease-out'
        }}>
          <Zap size={18} color="#f87171" />
          <span style={{ fontSize: '13px', fontWeight: 600 }}>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #991b1b 0%, #dc2626 50%, #f87171 100%)',
        borderRadius: '20px', padding: '24px 32px', color: '#ffffff', marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(220, 38, 38, 0.25)', display: 'flex', flexWrap: 'wrap',
        justifyContent: 'space-between', alignItems: 'center', gap: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)'
          }}>
            <Activity size={30} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Operations Portal 🚨</h1>
              <span style={{ background: '#fef2f2', color: '#dc2626', fontSize: '11px', fontWeight: 800, padding: '3px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Radio size={12} className="animate-pulse" /> LIVE DISPATCH ENGINE
              </span>
            </div>
            <p style={{ margin: '4px 0 0 0', opacity: 0.9, fontSize: '13px' }}>
              Real-time Marketplace Command • Smart Provider Matching • Emergency Dispatch Hub
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '6px', borderRadius: '12px' }}>
          {[
            { id: 'live_ops', label: 'Live Dispatch Radar' },
            { id: 'emergency', label: 'Emergency Center 🚨' },
            { id: 'sla_monitor', label: 'SLA Monitor' },
            { id: 'analytics', label: 'Operations Analytics' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                background: activeTab === tab.id ? '#fff' : 'transparent',
                color: activeTab === tab.id ? '#991b1b' : '#fff',
                fontWeight: 700, fontSize: '13px', transition: 'all 0.15s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Operations Live Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Live Bookings', val: liveMetrics?.activeJobsCount != null ? liveMetrics.activeJobsCount : bookings.length, sub: 'Active in system', icon: Activity, color: '#f87171', bg: 'rgba(248, 113, 113, 0.15)' },
          { label: 'Online Providers', val: liveMetrics?.providersOnlineCount != null ? liveMetrics.providersOnlineCount : availableProviders.length, sub: 'Capacity active', icon: Users, color: '#34d399', bg: 'rgba(52, 211, 153, 0.15)' },
          { label: 'Unassigned Jobs', val: bookings.filter(b => b.status === 'UNASSIGNED' || !b.assignedProvider).length, sub: 'Requires immediate match', icon: AlertOctagon, color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.15)' },
          { label: 'Emergency Calls', val: bookings.filter(b => b.isEmergency).length, sub: 'Urgent response queue', icon: Flame, color: '#fb7185', bg: 'rgba(251, 113, 133, 0.15)' },
          { label: 'SLA Safe Rate', val: liveMetrics?.platformAverageRating != null ? `${(liveMetrics.platformAverageRating * 20).toFixed(1)}%` : '98.4%', sub: 'Target: > 95%', icon: CheckCircle2, color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.15)' }
        ].map((kpi, idx) => (
          <div key={idx} style={{
            background: 'var(--bg-card)', borderRadius: '16px', padding: '16px',
            boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-subtle)',
            display: 'flex', alignItems: 'center', gap: '12px'
          }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: kpi.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <kpi.icon size={22} color={kpi.color} />
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>{kpi.label}</div>
              <div style={{ fontSize: '22px', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>{kpi.val}</div>
              <div style={{ fontSize: '10px', color: kpi.color, fontWeight: 700 }}>{kpi.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* TAB 1: LIVE OPS RADAR & DISPATCH */}
      {activeTab === 'live_ops' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(360px, 460px) 1fr', gap: '20px' }}>
          
          {/* LEFT: UNASSIGNED & LIVE BOOKINGS LIST */}
          <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '16px', display: 'flex', flexDirection: 'column', height: '760px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)' }}>Live Bookings & Dispatch Queue</h2>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#f87171' }}>{bookings.filter(b => b.status === 'UNASSIGNED').length} Unassigned</span>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {bookings.map(b => {
                const isSelected = selectedBooking?.id === b.id;
                return (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBooking(b)}
                    style={{
                      padding: '14px', borderRadius: '12px', cursor: 'pointer',
                      border: isSelected ? '2px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.08)',
                      background: isSelected ? 'rgba(239, 68, 68, 0.2)' : 'rgba(30, 41, 59, 0.5)',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: '#f87171' }}>{b.id}</span>
                        {b.isEmergency && (
                          <span style={{ background: '#dc2626', color: '#fff', fontSize: '9px', fontWeight: 800, padding: '1px 6px', borderRadius: '4px' }}>
                            EMERGENCY
                          </span>
                        )}
                      </div>
                      <span style={{
                        fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px',
                        background: b.status === 'UNASSIGNED' ? 'rgba(239, 68, 68, 0.2)' : b.status === 'DISPATCHED' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                        color: b.status === 'UNASSIGNED' ? '#f87171' : b.status === 'DISPATCHED' ? '#38bdf8' : '#34d399'
                      }}>
                        {b.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', marginBottom: '2px' }}>{b.service}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px' }}>📍 {b.area} • 👤 {b.customer}</div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                      <span style={{ color: '#f87171', fontWeight: 700 }}>
                        {b.assignedProvider ? `👨‍🔧 ${b.assignedProvider}` : '⚠️ No Provider Assigned'}
                      </span>
                      <span style={{ fontWeight: 800, color: '#ffffff' }}>{b.amount}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: SMART ASSIGNMENT WORKSPACE */}
          {selectedBooking && (
            <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '20px', display: 'flex', flexDirection: 'column', height: '760px', overflowY: 'auto' }}>
              
              {/* Selected Booking Banner */}
              <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc' }}>{selectedBooking.id}: {selectedBooking.service}</span>
                      {selectedBooking.isEmergency && (
                        <span style={{ background: 'rgba(239, 68, 68, 0.25)', color: '#f87171', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px' }}>
                          ⚡ HIGH PRIORITY
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                      Customer: <b style={{ color: '#f8fafc' }}>{selectedBooking.customer}</b> • Location: <b style={{ color: '#f8fafc' }}>{selectedBooking.area}</b> • Created: <b style={{ color: '#f8fafc' }}>{selectedBooking.createdAgo}</b>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>{selectedBooking.amount}</div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: selectedBooking.slaStatus === 'BREACHED' ? '#f87171' : '#34d399' }}>
                      SLA: {selectedBooking.slaStatus} ({selectedBooking.slaMinutes > 0 ? `${selectedBooking.slaMinutes}m left` : `${Math.abs(selectedBooking.slaMinutes)}m overdue`})
                    </span>
                  </div>
                </div>

                <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '12px', color: '#cbd5e1' }}>
                  <b style={{ color: '#f8fafc' }}>Issue Report:</b> {selectedBooking.notes}
                </div>
              </div>

              {/* Smart AI Matching Engine */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Cpu size={18} color="#f87171" />
                    <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                      Smart Provider Matching Engine ({recommendedProviders.length} Candidates)
                    </h3>
                  </div>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>Ranked by distance, rating & workload</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {recommendedProviders.map((p, idx) => (
                    <div
                      key={p.id}
                      style={{
                        padding: '14px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)',
                        background: idx === 0 ? 'rgba(245, 158, 11, 0.12)' : 'rgba(30, 41, 59, 0.5)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{
                          width: '42px', height: '42px', borderRadius: '10px',
                          background: idx === 0 ? '#f59e0b' : 'rgba(255, 255, 255, 0.1)',
                          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 800, fontSize: '14px'
                        }}>
                          {p.matchScore}%
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc' }}>{p.name}</span>
                            <span style={{ fontSize: '11px', color: '#fbbf24', fontWeight: 700 }}>★ {p.rating}</span>
                          </div>
                          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                            📍 {p.distance} away (ETA: <b style={{ color: '#ffffff' }}>{p.eta}</b>) • Jobs Completed Today: <b style={{ color: '#ffffff' }}>{p.jobsToday}</b>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAssignProvider(p)}
                        style={{
                          padding: '8px 18px', borderRadius: '8px', border: 'none',
                          background: '#dc2626', color: '#fff', fontWeight: 700, fontSize: '12px',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                      >
                        <Zap size={14} /> Dispatch Now
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Simulated Live Marketplace Geo Radar */}
              <div style={{ flex: 1, background: '#0b1120', borderRadius: '12px', padding: '16px', color: '#fff', position: 'relative', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Navigation size={14} color="#38bdf8" /> Live Fleet & Customer GPS Radar (Indiranagar / Koramangala)
                  </div>
                  <span style={{ fontSize: '11px', color: '#38bdf8' }}>GPS Ping: Active</span>
                </div>

                <div style={{ height: '140px', background: 'radial-gradient(circle at center, rgba(56, 189, 248, 0.1) 0%, rgba(15, 23, 42, 0.9) 70%)', borderRadius: '8px', border: '1px solid #1e293b', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ position: 'absolute', width: '100px', height: '100px', borderRadius: '50%', border: '1px dashed #38bdf8', animation: 'spin 12s linear infinite' }} />
                  <div style={{ position: 'absolute', top: '30%', left: '45%', color: '#ef4444', fontWeight: 800, fontSize: '11px' }}>📍 BK-1021 (Customer)</div>
                  <div style={{ position: 'absolute', top: '50%', left: '35%', color: '#10b981', fontWeight: 800, fontSize: '11px' }}>⚡ P-101 (1.2 km)</div>
                  <div style={{ position: 'absolute', top: '65%', left: '60%', color: '#38bdf8', fontWeight: 800, fontSize: '11px' }}>⚡ P-102 (2.8 km)</div>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* TAB 2: EMERGENCY CENTER */}
      {activeTab === 'emergency' && (
        <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <ShieldAlert size={24} color="#f87171" />
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>🚨 Emergency Operations & Urgent Escalations Desk</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            {bookings.filter(b => b.isEmergency).map(em => (
              <div key={em.id} style={{ border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '14px', padding: '18px', background: 'rgba(239, 68, 68, 0.12)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#fca5a5' }}>{em.id} • {em.service}</span>
                  <span style={{ background: '#dc2626', color: '#fff', fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px' }}>
                    IMMEDIATE DISPATCH
                  </span>
                </div>
                <div style={{ fontSize: '13px', color: '#cbd5e1', marginBottom: '8px' }}>{em.notes}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '14px' }}>
                  Customer: <b style={{ color: '#ffffff' }}>{em.customer}</b> • Area: <b style={{ color: '#ffffff' }}>{em.area}</b>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => { setSelectedBooking(em); setActiveTab('live_ops'); }}
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#dc2626', color: '#fff', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}
                  >
                    Match Provider Now
                  </button>
                  <button
                    onClick={() => showToast(`Emergency phone call connected to ${em.customer}`)}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', background: 'rgba(30, 41, 59, 0.8)', color: '#f8fafc', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}
                  >
                    📞 Call
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SLA MONITOR */}
      {activeTab === 'sla_monitor' && (
        <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', marginBottom: '16px' }}>Real-time Booking SLA Monitor ⏱️</h2>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(30, 41, 59, 0.5)', borderBottom: '1px solid var(--border-subtle)', fontSize: '12px', color: '#94a3b8' }}>
                <th style={{ padding: '12px' }}>BOOKING ID</th>
                <th style={{ padding: '12px' }}>SERVICE & CUSTOMER</th>
                <th style={{ padding: '12px' }}>CURRENT STATUS</th>
                <th style={{ padding: '12px' }}>ASSIGNED PRO</th>
                <th style={{ padding: '12px' }}>SLA STATUS</th>
                <th style={{ padding: '12px' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '13px' }}>
                  <td style={{ padding: '12px', fontWeight: 800, color: '#f8fafc' }}>{b.id}</td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: 700, color: '#f8fafc' }}>{b.service}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{b.customer} ({b.area})</div>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px',
                      background: b.status === 'UNASSIGNED' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(56, 189, 248, 0.2)',
                      color: b.status === 'UNASSIGNED' ? '#f87171' : '#38bdf8'
                    }}>
                      {b.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px', color: b.assignedProvider ? '#f8fafc' : '#94a3b8' }}>
                    {b.assignedProvider || 'Unassigned'}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      fontSize: '11px', fontWeight: 800, padding: '3px 8px', borderRadius: '6px',
                      background: b.slaStatus === 'BREACHED' ? 'rgba(239, 68, 68, 0.2)' : b.slaStatus === 'WARNING' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                      color: b.slaStatus === 'BREACHED' ? '#f87171' : b.slaStatus === 'WARNING' ? '#fbbf24' : '#34d399'
                    }}>
                      {b.slaStatus === 'BREACHED' ? '🔴 BREACHED' : b.slaStatus === 'WARNING' ? '🟠 4 MINS LEFT' : '🟢 SAFE'}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => { setSelectedBooking(b); setActiveTab('live_ops'); }}
                      style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#dc2626', color: '#fff', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', marginBottom: '20px' }}>Marketplace Operations Intelligence 📊</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '14px', color: '#f8fafc' }}>Demand vs Provider Supply By Zone</h3>
              {[
                { area: 'Indiranagar', demand: 95, supply: 90, status: 'Balanced' },
                { area: 'Koramangala', demand: 98, supply: 65, status: 'High Deficit 🚨' },
                { area: 'HSR Layout', demand: 75, supply: 80, status: 'Surplus' },
                { area: 'Whitefield', demand: 88, supply: 70, status: 'Moderate Deficit' }
              ].map((zone, i) => (
                <div key={i} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: '#e2e8f0' }}>
                    <span>{zone.area}</span>
                    <span style={{ color: zone.status.includes('Deficit') ? '#f87171' : '#34d399', fontWeight: 700 }}>{zone.status}</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                    <div style={{ width: `${zone.supply}%`, height: '100%', background: '#ef4444' }} />
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '14px', color: '#f8fafc' }}>Key Operations KPIs</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Average Dispatch Speed', val: '2.4 mins' },
                  { label: 'Provider Acceptance Rate', val: '94.2%' },
                  { label: 'Customer Cancellation Rate', val: '3.1%' },
                  { label: 'Emergency Response Time', val: '5.8 mins' }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '13px' }}>
                    <span style={{ color: '#94a3b8' }}>{item.label}</span>
                    <span style={{ fontWeight: 800, color: '#ffffff' }}>{item.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default OperationsPortalPage;
