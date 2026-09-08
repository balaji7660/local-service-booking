import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/rbac';
import {
  Headphones, AlertTriangle, Clock, CheckCircle2, Search, Filter, MessageSquare,
  User, Shield, ChevronRight, Send, CornerUpRight, RefreshCw, FileText,
  Star, Phone, Mail, ArrowUpRight, Check, X, ShieldAlert, BarChart3, HelpCircle
} from 'lucide-react';
import { complaintApi } from '../services/api';

export const SupportPortalPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('tickets');
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const loadTickets = async () => {
    setLoading(true);
    try {
      const res = await complaintApi.getAll();
      const list = res.data || [];
      const mapped = list.map(c => {
        let msgs = [];
        try {
          if (c.messagesJson) msgs = JSON.parse(c.messagesJson);
        } catch (e) {
          msgs = [];
        }
        if (!msgs.length) {
          msgs = [
            { sender: 'customer', name: c.customerName || 'Customer', text: c.description, time: 'Initial Report' }
          ];
          if (c.resolution) {
            msgs.push({ sender: 'agent', name: c.assignedTo || 'Support Lead', text: c.resolution, time: 'Resolution' });
          }
        }

        return {
          id: 'TCK-' + c.id,
          rawId: c.id,
          customer: c.customerName || 'Customer',
          customerPhone: c.customerPhone || '+91 98450 11223',
          customerEmail: c.customerEmail || 'customer@gmail.com',
          provider: c.providerName || 'LocalPro Partner',
          providerPhone: c.providerPhone || '+91 98000 11122',
          category: c.serviceName || 'Booking Problem',
          subject: c.subject,
          priority: c.priority || 'URGENT',
          status: c.status === 'OPEN' ? 'In Progress' : (c.status === 'RESOLVED' ? 'Resolved' : (c.status === 'ESCALATED' ? 'Escalated' : c.status)),
          assignedTo: c.assignedTo || 'Priya Mehta',
          createdAt: 'Active Record',
          slaTime: c.status === 'RESOLVED' ? 'Completed' : '20m remaining',
          slaBreached: false,
          bookingId: c.bookingId ? 'BK-' + c.bookingId : 'BK-1021',
          bookingAmount: '₹850',
          service: c.serviceName || 'Home Service',
          messages: msgs
        };
      });

      setTickets(mapped);
      if (mapped.length > 0) {
        setSelectedTicket(mapped[0]);
      }
    } catch (err) {
      console.error('Failed to load support tickets', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const filteredTickets = tickets.filter(t => {
    const matchSearch = t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.bookingId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });

  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedTicket) return;
    const newMsg = {
      sender: isInternalNote ? 'internal' : 'agent',
      name: isInternalNote ? `Internal Note (${user?.name || 'Agent'})` : (user?.name || 'Support Agent'),
      text: replyText,
      time: 'Just now',
      isInternal: isInternalNote
    };
    const updatedMessages = [...selectedTicket.messages, newMsg];
    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        return { ...t, messages: updatedMessages };
      }
      return t;
    });
    setTickets(updated);
    setSelectedTicket({ ...selectedTicket, messages: updatedMessages });
    setReplyText('');
    showToast(isInternalNote ? 'Internal note appended' : 'Customer response dispatched');

    try {
      await complaintApi.addMessage(selectedTicket.rawId, JSON.stringify(updatedMessages));
    } catch (e) {
      console.error('Failed to persist message to database', e);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!selectedTicket) return;
    const updated = tickets.map(t => t.id === selectedTicket.id ? { ...t, status: newStatus } : t);
    setTickets(updated);
    setSelectedTicket({ ...selectedTicket, status: newStatus });
    showToast(`Ticket status changed to ${newStatus}`);

    try {
      const dbStatus = newStatus === 'Resolved' ? 'RESOLVED' : (newStatus === 'Escalated' ? 'ESCALATED' : 'INVESTIGATING');
      await complaintApi.updateTicket(selectedTicket.rawId, { status: dbStatus });
    } catch (e) {
      console.error('Failed to update status in database', e);
    }
  };

  const handleEscalate = async () => {
    if (!selectedTicket) return;
    handleUpdateStatus('Escalated');
    const escMsg = {
      sender: 'internal',
      name: 'Escalation Router',
      text: `Escalated by ${user?.name || 'Support Agent'} to Operations & Risk Management. Priority set to CRITICAL.`,
      time: 'Just now',
      isInternal: true
    };
    const updatedMessages = [...selectedTicket.messages, escMsg];
    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        return { ...t, status: 'Escalated', priority: 'CRITICAL', messages: [...t.messages, escMsg] };
      }
      return t;
    });
    setTickets(updated);
    setSelectedTicket({ ...selectedTicket, status: 'Escalated', priority: 'CRITICAL', messages: [...selectedTicket.messages, escMsg] });
    showToast('🚨 Ticket Escalated to Senior Operations');
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 16px', minHeight: '90vh' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
          background: 'var(--bg-card)', color: 'var(--text-main)', padding: '12px 20px', borderRadius: '10px',
          boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: '10px',
          borderLeft: '4px solid #0284c7', border: '1px solid var(--border-subtle)', animation: 'fadeIn 0.2s ease-out'
        }}>
          <CheckCircle2 size={18} color="#0284c7" />
          <span style={{ fontSize: '13px', fontWeight: 700 }}>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0369a1 0%, #0284c7 50%, #38bdf8 100%)',
        borderRadius: '20px', padding: '24px 32px', color: '#ffffff', marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(2, 132, 199, 0.25)', display: 'flex', flexWrap: 'wrap',
        justifyContent: 'space-between', alignItems: 'center', gap: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)'
          }}>
            <Headphones size={30} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Support Portal 🎧</h1>
              <span style={{ background: '#ecfdf5', color: '#059669', fontSize: '11px', fontWeight: 800, padding: '3px 10px', borderRadius: '20px' }}>
                LIVE QUEUE ACTIVE
              </span>
            </div>
            <p style={{ margin: '4px 0 0 0', opacity: 0.9, fontSize: '13px' }}>
              Customer & Provider Issue Resolution Desk • Real-time Dispute Mediation
            </p>
          </div>
        </div>

        {/* Quick Navigation Tabs */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.18)', padding: '6px', borderRadius: '12px' }}>
          <button
            onClick={() => setActiveTab('tickets')}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              background: activeTab === 'tickets' ? '#fff' : 'transparent',
              color: activeTab === 'tickets' ? '#0369a1' : '#fff',
              fontWeight: 800, fontSize: '13px', transition: 'all 0.15s'
            }}
          >
            Ticket Queue ({tickets.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              background: activeTab === 'analytics' ? '#fff' : 'transparent',
              color: activeTab === 'analytics' ? '#0369a1' : '#fff',
              fontWeight: 800, fontSize: '13px', transition: 'all 0.15s'
            }}
          >
            Support Analytics 📊
          </button>
        </div>
      </div>

      {/* KPI Top Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Open Tickets', val: tickets.filter(t => t.status !== 'Resolved').length, change: `${tickets.length} total registered`, icon: Headphones, color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)' },
          { label: 'Urgent / Escalated', val: tickets.filter(t => t.priority === 'CRITICAL' || t.priority === 'URGENT').length, change: 'Requires priority handling', icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)' },
          { label: 'SLA Breaches', val: tickets.filter(t => t.slaBreached).length, change: '100% targeted < 15m', icon: Clock, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' },
          { label: 'Avg Resolution Time', val: '14 mins', change: '⚡ Optimized resolution', icon: CheckCircle2, color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' },
          { label: 'Customer CSAT', val: '4.85 ★', change: 'Verified platform score', icon: Star, color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.12)' },
        ].map((kpi, idx) => (
          <div key={idx} style={{
            background: 'var(--bg-card)', borderRadius: '16px', padding: '18px',
            boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-subtle)',
            display: 'flex', alignItems: 'center', gap: '14px'
          }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: kpi.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <kpi.icon size={22} color={kpi.color} />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>{kpi.label}</div>
              <div style={{ fontSize: '22px', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>{kpi.val}</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: kpi.color }}>{kpi.change}</div>
            </div>
          </div>
        ))}
      </div>

      {/* MAIN VIEW: TICKETS SPLIT WORKBENCH */}
      {activeTab === 'tickets' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(340px, 420px) 1fr', gap: '20px' }}>
          
          {/* LEFT LIST COLUMN */}
          <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', height: '760px', overflow: 'hidden' }}>
            
            {/* Search & Filter Bar */}
            <div style={{ padding: '16px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-main)' }}>
              <div style={{ position: 'relative', marginBottom: '12px' }}>
                <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input
                  type="text"
                  placeholder="Search ticket ID, customer, booking..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px',
                    border: '1px solid var(--border-subtle)', background: 'var(--bg-card)',
                    color: 'var(--text-main)', fontSize: '13px', outline: 'none'
                  }}
                />
              </div>

              {/* Status Filter Pills */}
              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {['ALL', 'In Progress', 'Waiting for Customer', 'Escalated', 'Resolved'].map(st => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    style={{
                      padding: '5px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 800,
                      border: statusFilter === st ? '1px solid #0284c7' : '1px solid var(--border-subtle)',
                      cursor: 'pointer', whiteSpace: 'nowrap',
                      background: statusFilter === st ? '#0284c7' : 'var(--bg-card)',
                      color: statusFilter === st ? '#ffffff' : 'var(--text-muted)',
                      transition: 'all 0.15s'
                    }}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Ticket Cards List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
              {filteredTickets.map(t => {
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    style={{
                      padding: '14px', borderRadius: '12px', marginBottom: '10px', cursor: 'pointer',
                      border: isSelected ? '2px solid #0284c7' : '1px solid var(--border-subtle)',
                      background: isSelected ? 'rgba(2, 132, 199, 0.12)' : 'var(--bg-main)',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 800, color: '#0284c7' }}>{t.id}</span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <span style={{
                          fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px',
                          background: t.priority === 'CRITICAL' || t.priority === 'URGENT' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          color: t.priority === 'CRITICAL' || t.priority === 'URGENT' ? '#ef4444' : '#f59e0b'
                        }}>
                          {t.priority}
                        </span>
                        <span style={{
                          fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px',
                          background: t.status === 'Resolved' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(2, 132, 199, 0.15)',
                          color: t.status === 'Resolved' ? '#10b981' : '#0284c7'
                        }}>
                          {t.status}
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', lineHeight: 1.35 }}>
                      {t.subject}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--text-muted)' }}>
                      <span>👤 {t.customer}</span>
                      <span>⏱️ {t.createdAt}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT DETAIL WORKBENCH */}
          {selectedTicket && (
            <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', height: '760px', overflow: 'hidden' }}>
              
              {/* Ticket Top Action Bar */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-main)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 900, color: 'var(--text-main)' }}>{selectedTicket.id}: {selectedTicket.subject}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Category: <b style={{ color: 'var(--text-main)' }}>{selectedTicket.category}</b> • Assigned To: <b style={{ color: 'var(--text-main)' }}>{selectedTicket.assignedTo}</b>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={handleEscalate}
                    style={{
                      padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.35)',
                      background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', fontWeight: 800, fontSize: '12px',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.15s'
                    }}
                  >
                    <AlertTriangle size={14} /> Escalate to Ops
                  </button>

                  <button
                    onClick={() => handleUpdateStatus('Resolved')}
                    style={{
                      padding: '8px 14px', borderRadius: '8px', border: 'none',
                      background: '#10b981', color: '#ffffff', fontWeight: 800, fontSize: '12px',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                      boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                    }}
                  >
                    <Check size={14} /> Mark Resolved
                  </button>
                </div>
              </div>

              {/* 360 Customer & Booking Metadata Ribbon */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', padding: '14px 20px', background: 'var(--bg-main)', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ background: 'var(--bg-card)', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>CUSTOMER DETAILS</div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>{selectedTicket.customer}</div>
                  <div style={{ fontSize: '11px', color: '#0284c7', fontWeight: 700 }}>📞 {selectedTicket.customerPhone}</div>
                </div>

                <div style={{ background: 'var(--bg-card)', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>SERVICE PROVIDER</div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>{selectedTicket.provider}</div>
                  <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 700 }}>📞 {selectedTicket.providerPhone}</div>
                </div>

                <div style={{ background: 'var(--bg-card)', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>LINKED BOOKING</div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>{selectedTicket.bookingId} ({selectedTicket.bookingAmount})</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{selectedTicket.service}</div>
                </div>
              </div>

              {/* Chat & Interaction History Stream */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'var(--bg-card)' }}>
                {selectedTicket.messages.map((msg, i) => (
                  <div
                    key={i}
                    style={{
                      alignSelf: msg.sender === 'agent' ? 'flex-end' : msg.sender === 'internal' ? 'center' : 'flex-start',
                      maxWidth: msg.sender === 'internal' ? '90%' : '75%',
                      background: msg.sender === 'agent' ? '#0284c7' : msg.sender === 'internal' ? 'rgba(245, 158, 11, 0.15)' : 'var(--bg-main)',
                      color: msg.sender === 'agent' ? '#ffffff' : msg.sender === 'internal' ? '#d97706' : 'var(--text-main)',
                      padding: '12px 16px', borderRadius: '14px',
                      border: msg.sender === 'internal' ? '1px dashed #f59e0b' : '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '12px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 800, opacity: 0.9 }}>{msg.name}</span>
                      <span style={{ fontSize: '10px', opacity: 0.7 }}>{msg.time}</span>
                    </div>
                    <div style={{ fontSize: '13px', lineHeight: 1.45 }}>{msg.text}</div>
                  </div>
                ))}
              </div>

              {/* Reply Input Area */}
              <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-main)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, color: isInternalNote ? '#d97706' : '#0284c7', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={isInternalNote}
                      onChange={(e) => setIsInternalNote(e.target.checked)}
                    />
                    📝 Internal Staff Note Only (Hidden from Customer)
                  </label>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder={isInternalNote ? "Type internal investigation notes..." : "Type response to customer..."}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
                    style={{
                      flex: 1, padding: '12px 16px', borderRadius: '10px',
                      border: isInternalNote ? '2px solid #f59e0b' : '1px solid var(--border-subtle)',
                      background: 'var(--bg-card)', color: 'var(--text-main)',
                      fontSize: '13px', outline: 'none'
                    }}
                  />
                  <button
                    onClick={handleSendReply}
                    style={{
                      padding: '12px 20px', borderRadius: '10px', border: 'none',
                      background: isInternalNote ? '#d97706' : '#0284c7', color: '#ffffff',
                      fontWeight: 800, fontSize: '13px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '6px'
                    }}
                  >
                    <Send size={15} /> Send
                  </button>
                </div>
              </div>

            </div>
          )}
        </div>
      )}

      {/* ANALYTICS TAB */}
      {activeTab === 'analytics' && (
        <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '20px', color: 'var(--text-main)' }}>Support SLA & Performance Analytics 📈</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div style={{ background: 'var(--bg-main)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '14px', color: 'var(--text-main)' }}>Tickets by Category</h3>
              {[
                { cat: 'Booking Delays & No-shows', count: 42, pct: '45%', color: '#0284c7' },
                { cat: 'Payment / Double Deductions', count: 28, pct: '30%', color: '#10b981' },
                { cat: 'Service Quality / Property Damage', count: 12, pct: '15%', color: '#ef4444' },
                { cat: 'Account & Verification Support', count: 8, pct: '10%', color: '#8b5cf6' }
              ].map((item, idx) => (
                <div key={idx} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '4px', color: 'var(--text-main)' }}>
                    <span>{item.cat}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{item.count} tickets ({item.pct})</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--border-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: item.pct, height: '100%', background: item.color }} />
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: 'var(--bg-main)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '14px', color: 'var(--text-main)' }}>Agent Resolution Leaderboard</h3>
              {[
                { name: 'Priya Mehta', resolved: 38, avgTime: '11m', csat: '4.9 ★' },
                { name: 'Rahul Sen', resolved: 29, avgTime: '14m', csat: '4.8 ★' },
                { name: 'Ananya Roy', resolved: 24, avgTime: '16m', csat: '4.7 ★' }
              ].map((ag, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg-card)', borderRadius: '8px', marginBottom: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)' }}>{ag.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Avg Speed: {ag.avgTime}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '13px', fontWeight: 900, color: '#10b981' }}>{ag.resolved} Resolved</div>
                    <div style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 800 }}>{ag.csat}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SupportPortalPage;
