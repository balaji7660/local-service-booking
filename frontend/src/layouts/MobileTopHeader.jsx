import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation as useRouterLocation, NavLink } from 'react-router-dom';
import {
  MapPin, Bell, Search, User as UserIcon, Home, Calendar,
  MessageSquare, Gift, LogOut, ShieldCheck, Sparkles, ChevronDown,
  Zap, X, CheckCircle2, Shield, Wrench, Sun, Moon,
  Navigation, Users, Scale, DollarSign, Activity, Briefcase, Clock,
  Headphones, TrendingUp, Tag
} from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { notificationApi, coinsApi } from '../services/api';
import { ScratchCardModal } from '../components/ScratchCardModal';

const getRoleInfo = (role) => {
  switch (role) {
    case 'ADMIN':
    case 'SUPER_ADMIN':
      return {
        badgeText: '🛡️ SYSTEM ADMINISTRATOR',
        badgeBg: 'rgba(239, 68, 68, 0.15)',
        badgeColor: '#ef4444',
        bannerTitle: 'ADMIN MISSION CONTROL',
        bannerSubtitle: 'Live Telemetry: Operational',
        bannerBg: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, var(--bg-card) 100%)',
        bannerColor: 'var(--primary)',
        isStaff: true
      };
    case 'OPERATIONS_MANAGER':
    case 'OPERATIONS_AGENT':
      return {
        badgeText: '🚨 OPERATIONS LEAD',
        badgeBg: 'rgba(239, 68, 68, 0.15)',
        badgeColor: '#ef4444',
        bannerTitle: 'OPERATIONS CONTROL RADAR',
        bannerSubtitle: 'Live Dispatch & SLA Monitor',
        bannerBg: 'linear-gradient(135deg, rgba(239, 68, 68, 0.25) 0%, var(--bg-card) 100%)',
        bannerColor: '#f87171',
        isStaff: true
      };
    case 'SUPPORT_AGENT':
      return {
        badgeText: '🎧 SUPPORT SPECIALIST',
        badgeBg: 'rgba(2, 132, 199, 0.15)',
        badgeColor: '#0284c7',
        bannerTitle: 'SUPPORT RESOLUTION DESK',
        bannerSubtitle: 'Active Ticket Queue & Live Chats',
        bannerBg: 'linear-gradient(135deg, rgba(2, 132, 199, 0.25) 0%, var(--bg-card) 100%)',
        bannerColor: '#38bdf8',
        isStaff: true
      };
    case 'FINANCE_ADMIN':
      return {
        badgeText: '💰 FINANCE & SETTLEMENTS',
        badgeBg: 'rgba(16, 185, 129, 0.15)',
        badgeColor: '#10b981',
        bannerTitle: 'FINANCE & PAYOUTS HQ',
        bannerSubtitle: 'Settlements, GMV & Refunds Desk',
        bannerBg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, var(--bg-card) 100%)',
        bannerColor: '#34d399',
        isStaff: true
      };
    case 'VERIFICATION_AGENT':
      return {
        badgeText: '🛡️ TRUST & VERIFICATION',
        badgeBg: 'rgba(124, 58, 237, 0.15)',
        badgeColor: '#7c3aed',
        bannerTitle: 'TRUST & COMPLIANCE DESK',
        bannerSubtitle: 'Provider KYC & License Vetting',
        bannerBg: 'linear-gradient(135deg, rgba(124, 58, 237, 0.25) 0%, var(--bg-card) 100%)',
        bannerColor: '#c084fc',
        isStaff: true
      };
    case 'MARKETING_MANAGER':
      return {
        badgeText: '📈 MARKETING STUDIO',
        badgeBg: 'rgba(219, 39, 119, 0.15)',
        badgeColor: '#db2777',
        bannerTitle: 'GROWTH & CAMPAIGNS HQ',
        bannerSubtitle: 'Dynamic Promotions & Coupon Rules',
        bannerBg: 'linear-gradient(135deg, rgba(219, 39, 119, 0.25) 0%, var(--bg-card) 100%)',
        bannerColor: '#f472b6',
        isStaff: true
      };
    case 'PROVIDER':
    case 'TECHNICIAN':
      return {
        badgeText: '⚡ VERIFIED SERVICE PRO',
        badgeBg: 'rgba(245, 158, 11, 0.15)',
        badgeColor: '#f59e0b',
        bannerTitle: 'PROVIDER BUSINESS WORKSPACE',
        bannerSubtitle: 'Active Service Mode',
        bannerBg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, var(--bg-card) 100%)',
        bannerColor: '#f59e0b',
        isProvider: true
      };
    case 'CUSTOMER':
    default:
      return {
        badgeText: '👑 VERIFIED CUSTOMER',
        badgeBg: 'rgba(16, 185, 129, 0.15)',
        badgeColor: '#10b981',
        isCustomer: true
      };
  }
};

export const MobileTopHeader = () => {
  const { currentCity, setIsLocationModalOpen } = useLocation();
  const { user, logout } = useAuth();
  const roleInfo = getRoleInfo(user?.role);
  const toast = useToast();
  const navigate = useNavigate();
  const routerLocation = useRouterLocation();

  const [unreadCount, setUnreadCount] = useState(0);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isScratchModalOpen, setIsScratchModalOpen] = useState(false);
  const [coinsBalance, setCoinsBalance] = useState(0);
  const [claimedDaily, setClaimedDaily] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('app-theme') || 'dark');

  const profileRef = useRef(null);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('app-theme', next);
    document.documentElement.setAttribute('data-theme', next);
    toast.info(`Switched to ${next === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}`);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    if (isProfileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isProfileOpen]);

  // Close profile on route change
  useEffect(() => {
    setIsProfileOpen(false);
  }, [routerLocation.pathname]);

  // Fetch unread notifications and real coins balance
  useEffect(() => {
    if (user) {
      notificationApi.getUnreadCount()
        .then((res) => setUnreadCount(res.data ?? 0))
        .catch(() => {});

      coinsApi.getMyCoins()
        .then(res => {
          if (res.data && res.data.balance !== undefined) {
            setCoinsBalance(res.data.balance);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  // JavaScript Action: Claim daily coin bonus
  const handleClaimDailyCoins = () => {
    if (claimedDaily) return;
    setCoinsBalance(prev => prev + 25);
    setClaimedDaily(true);
    toast.success('+25 LocalCoins added to your wallet!');
  };

  // Modern navigation links
  const navLinks = [
    { label: 'Home', path: '/home', icon: Home },
    { label: 'Services', path: '/search', icon: Search },
    { label: 'Bookings', path: '/bookings', icon: Calendar },
    { label: 'Messages', path: '/messages', icon: MessageSquare, badge: 1 }
  ];

  return (
    <>
      <header
        className="mobile-top-header"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border-subtle)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          padding: '10px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)'
        }}
      >
        {/* Top Bar: Brand + Location (Left) & Notifications + Profile (Right Corner) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          
          {/* Brand & Location Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              onClick={() => navigate('/home')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                userSelect: 'none'
              }}
            >
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: 900,
                fontSize: '16px',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)'
              }}>
                ⚡
              </div>
              <span style={{ fontSize: '17px', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
                LocalPro
              </span>
            </div>

            {/* Location Pill */}
            <button
              id="header-location-pill"
              onClick={() => setIsLocationModalOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-full)',
                padding: '5px 10px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <MapPin size={13} color="var(--primary)" />
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-main)' }}>
                {currentCity.name || 'Moosapet'}
              </span>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>▼</span>
            </button>
          </div>

          {/* Right Corner Actions: Search + Bell + Profile Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            
            {/* Quick Search Button */}
            <button
              id="header-search-btn"
              onClick={() => navigate('/search')}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-main)'
              }}
              aria-label="Search"
            >
              <Search size={17} />
            </button>

            {/* Notification Bell with Badge */}
            <button
              id="header-notification-btn"
              onClick={() => navigate('/notifications')}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-main)',
                position: 'relative'
              }}
              aria-label="Notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '6px',
                  right: '6px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#ef4444',
                  border: '1.5px solid var(--bg-card)'
                }} />
              )}
            </button>

            {/* ─── Profile on Right Corner ───────────────────────────── */}
            <div style={{ position: 'relative' }} ref={profileRef}>
              <button
                id="profile-corner-btn"
                onClick={() => setIsProfileOpen(prev => !prev)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: isProfileOpen ? 'var(--primary-light)' : 'var(--bg-card)',
                  border: isProfileOpen ? '1.5px solid var(--primary)' : '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-full)',
                  padding: '3px 10px 3px 4px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: 'var(--shadow-soft-sm)'
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = isProfileOpen ? 'var(--primary)' : 'var(--border-subtle)'}
                aria-label="User Profile Menu"
              >
                <div style={{ position: 'relative' }}>
                  <img
                    src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                    alt={user?.name || 'User'}
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      display: 'block'
                    }}
                  />
                  {/* Online dot */}
                  <span style={{
                    position: 'absolute',
                    bottom: '-1px',
                    right: '-1px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#10b981',
                    border: '1.5px solid var(--bg-card)'
                  }} />
                </div>

                <span style={{
                  fontSize: '13px',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                  maxWidth: '100px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {user ? (user.name ? user.name.split(' ')[0] : (user.email ? user.email.split('@')[0] : 'User')) : 'Guest'}
                </span>
                <ChevronDown size={14} color="var(--text-muted)" style={{ transform: isProfileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>

              {/* ─── Dynamic JavaScript Profile Drawer / Dropdown ─────── */}
              {isProfileOpen && (
                <div
                  id="profile-dropdown-drawer"
                  style={{
                    position: 'absolute',
                    top: '48px',
                    right: 0,
                    width: '320px',
                    background: 'var(--bg-glass, #0f172a)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    borderRadius: '20px',
                    boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.5), 0 0 1px 1px var(--border-subtle)',
                    padding: '16px',
                    zIndex: 200,
                    animation: 'zoomModal 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  {/* User Card Header - Clickable to Full Profile */}
                  <div
                    id="drawer-user-card"
                    onClick={() => { navigate('/profile'); setIsProfileOpen(false); }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '14px',
                      padding: '10px 12px',
                      borderRadius: '14px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.background = 'rgba(99, 102, 241, 0.08)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--border-subtle)';
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                    }}
                    title="Open Full Profile & Account Hub"
                  >
                    <img
                      src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                      alt="Avatar"
                      style={{ width: '48px', height: '48px', borderRadius: '14px', objectFit: 'cover', border: '1.5px solid var(--border-subtle)' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontSize: '15px', fontWeight: 900, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {user?.name || 'LocalPro Guest'}
                        </div>
                        <span style={{
                          fontSize: '10px',
                          color: 'var(--primary)',
                          fontWeight: 800,
                          background: 'var(--primary-light)',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-focus)'
                        }}>
                          Profile ↗
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user?.email || 'guest@localpro.in'}
                      </div>
                      <span style={{
                        display: 'inline-block',
                        background: roleInfo.badgeBg,
                        color: roleInfo.badgeColor,
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        marginTop: '4px'
                      }}>
                        {roleInfo.badgeText}
                      </span>
                    </div>
                  </div>

                  {/* Role-Specific Workspace Banner */}
                  {roleInfo.bannerTitle ? (
                    <div style={{
                      background: roleInfo.bannerBg,
                      borderRadius: '12px',
                      padding: '12px',
                      color: '#fff',
                      marginBottom: '12px',
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '10px', fontWeight: 900, color: roleInfo.bannerColor, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                          {roleInfo.bannerTitle}
                        </span>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>
                        {roleInfo.bannerSubtitle}
                      </div>
                    </div>
                  ) : (
                    /* Customer Super-App Coins & VIP Banner */
                    <div style={{
                      background: 'var(--bg-main)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '14px',
                      padding: '12px',
                      marginBottom: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div>
                        <span style={{ fontSize: '10px', fontWeight: 900, color: 'var(--warning, #f59e0b)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          🪙 LOCALCOINS WALLET
                        </span>
                        <div style={{ fontSize: '18px', fontWeight: 900, color: 'var(--text-main)', marginTop: '2px' }}>
                          {coinsBalance} Coins
                        </div>
                      </div>

                      <button
                        id="claim-daily-coins-btn"
                        onClick={handleClaimDailyCoins}
                        disabled={claimedDaily}
                        style={{
                          background: claimedDaily ? 'var(--border-subtle)' : 'var(--primary)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '11px',
                          fontWeight: 800,
                          cursor: claimedDaily ? 'default' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          boxShadow: claimedDaily ? 'none' : '0 2px 8px rgba(99, 102, 241, 0.3)'
                        }}
                      >
                        <Sparkles size={12} />
                        <span>{claimedDaily ? 'Claimed ✓' : '+25 Free'}</span>
                      </button>
                    </div>
                  )}

                  {/* Dark/Light Mode Switcher */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    background: 'var(--bg-main, #070a12)',
                    marginBottom: '10px',
                    border: '1px solid var(--border-subtle)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {theme === 'dark' ? <Moon size={16} color="#6366f1" /> : <Sun size={16} color="#f59e0b" />}
                      <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
                    </div>
                    <button
                      id="theme-toggle-btn"
                      onClick={toggleTheme}
                      style={{
                        padding: '4px 12px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: 800,
                        background: 'var(--primary)',
                        color: '#ffffff',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      Toggle
                    </button>
                  </div>

                  {/* Interactive Action Links: Strictly Role-Isolated */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {/* Universal Profile & Settings Link for ALL roles */}
                    <button
                      id="drawer-nav-universal-profile"
                      onClick={() => { navigate('/profile'); setIsProfileOpen(false); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                        padding: '10px 12px', borderRadius: '10px',
                        border: '1px solid var(--border-subtle)',
                        background: 'rgba(99, 102, 241, 0.08)',
                        color: 'var(--text-main)', fontSize: '13px', fontWeight: 800, cursor: 'pointer', textAlign: 'left',
                        marginBottom: '6px', transition: 'all 0.15s'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = 'var(--primary-light)';
                        e.currentTarget.style.borderColor = 'var(--primary)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'rgba(99, 102, 241, 0.08)';
                        e.currentTarget.style.borderColor = 'var(--border-subtle)';
                      }}
                    >
                      <UserIcon size={16} color="var(--primary)" />
                      <span>My Profile & Settings</span>
                      <span style={{ marginLeft: 'auto', fontSize: '10px', color: 'var(--primary)', fontWeight: 800, background: 'var(--primary-light)', padding: '2px 6px', borderRadius: '4px' }}>EDIT ↗</span>
                    </button>

                    {user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? (
                      <>
                        <button
                          onClick={() => { navigate('/admin/dashboard?tab=overview'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px',
                            border: '1px solid rgba(220, 38, 38, 0.3)', background: 'rgba(220, 38, 38, 0.12)',
                            color: '#f87171', fontSize: '13px', fontWeight: 800, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                        >
                          <Shield size={16} color="#f87171" />
                          <span>Admin Command Center</span>
                        </button>

                        <button
                          onClick={() => { navigate('/admin/dashboard?tab=live_ops'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Navigation size={16} color="#38bdf8" />
                          <span>Live Marketplace Radar</span>
                        </button>

                        <button
                          onClick={() => { navigate('/admin/dashboard?tab=bookings'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Calendar size={16} color="#818cf8" />
                          <span>Bookings & Smart Dispatch</span>
                        </button>

                        <button
                          onClick={() => { navigate('/admin/dashboard?tab=providers'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Users size={16} color="#34d399" />
                          <span>Provider KYC Approvals</span>
                        </button>

                        <button
                          onClick={() => { navigate('/admin/dashboard?tab=disputes'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Scale size={16} color="#fbbf24" />
                          <span>Disputes & Evidence Room</span>
                        </button>

                        <button
                          onClick={() => { navigate('/admin/dashboard?tab=refunds'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <DollarSign size={16} color="#4ade80" />
                          <span>Financials, Leakage & Payouts</span>
                        </button>

                        <button
                          onClick={() => { navigate('/admin/dashboard?tab=audit'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Activity size={16} color="#c084fc" />
                          <span>System Health & Audit Logs</span>
                        </button>

                        <button
                          onClick={() => { navigate('/home'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            marginTop: '6px', borderTop: '1px dashed var(--border-subtle)', paddingTop: '10px'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}
                        >
                          <Home size={16} color="var(--text-muted)" />
                          <span>Customer Storefront Preview</span>
                        </button>
                      </>
                    ) : user?.role === 'OPERATIONS_MANAGER' || user?.role === 'OPERATIONS_AGENT' ? (
                      <>
                        <button
                          onClick={() => { navigate('/operations/dashboard'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px',
                            border: '1px solid rgba(220, 38, 38, 0.3)', background: 'rgba(220, 38, 38, 0.12)',
                            color: '#f87171', fontSize: '13px', fontWeight: 800, cursor: 'pointer', textAlign: 'left'
                          }}
                        >
                          <Activity size={16} color="#f87171" />
                          <span>Live Dispatch Radar</span>
                        </button>

                        <button
                          onClick={() => { navigate('/operations/dashboard'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Navigation size={16} color="#38bdf8" />
                          <span>Provider Match & Dispatch Queue</span>
                        </button>

                        <button
                          onClick={() => { navigate('/operations/dashboard'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Clock size={16} color="#fbbf24" />
                          <span>SLA Breach Monitor</span>
                        </button>

                        <button
                          onClick={() => { navigate('/home'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            marginTop: '6px', borderTop: '1px dashed var(--border-subtle)', paddingTop: '10px'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}
                        >
                          <Home size={16} color="var(--text-muted)" />
                          <span>Customer Storefront Preview</span>
                        </button>
                      </>
                    ) : user?.role === 'SUPPORT_AGENT' ? (
                      <>
                        <button
                          onClick={() => { navigate('/support/dashboard'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px',
                            border: '1px solid rgba(2, 132, 199, 0.3)', background: 'rgba(2, 132, 199, 0.15)',
                            color: '#38bdf8', fontSize: '13px', fontWeight: 800, cursor: 'pointer', textAlign: 'left'
                          }}
                        >
                          <Headphones size={16} color="#38bdf8" />
                          <span>Ticket Resolution Desk</span>
                        </button>

                        <button
                          onClick={() => { navigate('/home'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            marginTop: '6px', borderTop: '1px dashed var(--border-subtle)', paddingTop: '10px'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}
                        >
                          <Home size={16} color="var(--text-muted)" />
                          <span>Customer Storefront Preview</span>
                        </button>
                      </>
                    ) : user?.role === 'FINANCE_ADMIN' ? (
                      <>
                        <button
                          onClick={() => { navigate('/finance/dashboard'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px',
                            border: '1px solid rgba(5, 150, 105, 0.3)', background: 'rgba(5, 150, 105, 0.15)',
                            color: '#34d399', fontSize: '13px', fontWeight: 800, cursor: 'pointer', textAlign: 'left'
                          }}
                        >
                          <DollarSign size={16} color="#34d399" />
                          <span>Settlements & Payouts HQ</span>
                        </button>

                        <button
                          onClick={() => { navigate('/home'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            marginTop: '6px', borderTop: '1px dashed var(--border-subtle)', paddingTop: '10px'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}
                        >
                          <Home size={16} color="var(--text-muted)" />
                          <span>Customer Storefront Preview</span>
                        </button>
                      </>
                    ) : user?.role === 'VERIFICATION_AGENT' ? (
                      <>
                        <button
                          onClick={() => { navigate('/verification/dashboard'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px',
                            border: '1px solid rgba(124, 58, 237, 0.3)', background: 'rgba(124, 58, 237, 0.15)',
                            color: '#a78bfa', fontSize: '13px', fontWeight: 800, cursor: 'pointer', textAlign: 'left'
                          }}
                        >
                          <ShieldCheck size={16} color="#a78bfa" />
                          <span>Provider KYC & Document Vetting</span>
                        </button>

                        <button
                          onClick={() => { navigate('/home'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            marginTop: '6px', borderTop: '1px dashed var(--border-subtle)', paddingTop: '10px'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}
                        >
                          <Home size={16} color="var(--text-muted)" />
                          <span>Customer Storefront Preview</span>
                        </button>
                      </>
                    ) : user?.role === 'MARKETING_MANAGER' ? (
                      <>
                        <button
                          onClick={() => { navigate('/marketing/dashboard'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px',
                            border: '1px solid rgba(219, 39, 119, 0.3)', background: 'rgba(219, 39, 119, 0.15)',
                            color: '#f472b6', fontSize: '13px', fontWeight: 800, cursor: 'pointer', textAlign: 'left'
                          }}
                        >
                          <TrendingUp size={16} color="#f472b6" />
                          <span>Promotions & Campaigns Studio</span>
                        </button>

                        <button
                          onClick={() => { navigate('/home'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            marginTop: '6px', borderTop: '1px dashed var(--border-subtle)', paddingTop: '10px'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}
                        >
                          <Home size={16} color="var(--text-muted)" />
                          <span>Customer Storefront Preview</span>
                        </button>
                      </>
                    ) : user?.role === 'PROVIDER' ? (
                      <>
                        <button
                          onClick={() => { navigate('/provider/dashboard?tab=overview'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Briefcase size={16} color="#34d399" />
                          <span>Provider Dashboard</span>
                        </button>

                        <button
                          onClick={() => { navigate('/provider/dashboard?tab=jobs'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Calendar size={16} color="#38bdf8" />
                          <span>Job Requests & Active Jobs</span>
                        </button>

                        <button
                          onClick={() => { navigate('/provider/dashboard?tab=earnings'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <DollarSign size={16} color="#4ade80" />
                          <span>Earnings & Payout Wallet</span>
                        </button>

                        <button
                          onClick={() => { navigate('/provider/dashboard?tab=calendar'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <Clock size={16} color="#818cf8" />
                          <span>Job Calendar & Schedule</span>
                        </button>

                        <button
                          onClick={() => { navigate('/provider/dashboard?tab=service_area'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid transparent', background: 'rgba(255, 255, 255, 0.02)',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                          <MapPin size={16} color="#fbbf24" />
                          <span>Service Area & Geo Coverage</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          id="drawer-nav-profile"
                          onClick={() => { navigate('/profile'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'background 0.15s'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-light)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                          <UserIcon size={16} color="var(--primary)" />
                          <span>My Profile & Addresses</span>
                        </button>

                        <button
                          id="drawer-nav-bookings"
                          onClick={() => { navigate('/bookings'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'background 0.15s'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-light)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                          <Calendar size={16} color="#0ea5e9" />
                          <span>My Bookings & Live Tracking</span>
                        </button>

                        <button
                          id="drawer-nav-messages"
                          onClick={() => { navigate('/messages'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'background 0.15s'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-light)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                          <MessageSquare size={16} color="#8b5cf6" />
                          <span>Direct Messages</span>
                        </button>

                        <button
                          id="drawer-nav-scratch"
                          onClick={() => { setIsScratchModalOpen(true); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'rgba(245, 158, 11, 0.18)',
                            color: '#fbbf24', fontSize: '13px', fontWeight: 800, cursor: 'pointer', textAlign: 'left',
                            margin: '4px 0'
                          }}
                        >
                          <Gift size={16} color="#fbbf24" />
                          <span>🎁 Play Scratch Card</span>
                          <span style={{ marginLeft: 'auto', fontSize: '10px', color: '#fbbf24', fontWeight: 800 }}>WIN REWARD</span>
                        </button>

                        <button
                          id="drawer-nav-warranties"
                          onClick={() => { navigate('/warranties'); setIsProfileOpen(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'none',
                            color: 'var(--text-main)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                            transition: 'background 0.15s'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-light)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                          <ShieldCheck size={16} color="#10b981" />
                          <span>30-Day Warranties Hub</span>
                        </button>

                        <button
                          id="drawer-switch-role-btn"
                          onClick={() => {
                            navigate('/provider/dashboard');
                            setIsProfileOpen(false);
                          }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                            padding: '10px 12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'var(--bg-main, #070a12)',
                            color: 'var(--text-main)', fontSize: '12px', fontWeight: 800, cursor: 'pointer', textAlign: 'left',
                            margin: '4px 0'
                          }}
                        >
                          <Wrench size={15} color="#4f46e5" />
                          <span>Provider Portal</span>
                        </button>
                      </>
                    )}
                  </div>

                  {/* Logout / Login button */}
                  <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', marginTop: '8px' }}>
                    {user ? (
                      <button
                        id="drawer-logout-btn"
                        onClick={() => {
                          logout();
                          navigate('/login');
                        }}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                          width: '100%', padding: '10px', borderRadius: '10px',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          background: 'rgba(239, 68, 68, 0.12)',
                          color: '#f87171', fontSize: '13px', fontWeight: 800, cursor: 'pointer',
                          transition: 'all 0.15s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.22)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)'}
                      >
                        <LogOut size={15} />
                        <span>Sign Out</span>
                      </button>
                    ) : (
                      <button
                        id="drawer-login-btn"
                        onClick={() => navigate('/login')}
                        className="btn btn-primary btn-block"
                        style={{ minHeight: '38px', fontSize: '13px' }}
                      >
                        Sign In / Create Account
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ─── Bottom Header Navigation Pills (Home, Services, Bookings, Messages) ── */}
        <nav
          id="top-nav-pills"
          style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            paddingBottom: '2px'
          }}
          aria-label="Primary Navigation"
        >
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = routerLocation.pathname === link.path || (link.path === '/home' && (routerLocation.pathname === '/' || routerLocation.pathname === ''));
            return (
              <NavLink
                key={link.path}
                id={`pill-${link.label.toLowerCase()}`}
                to={link.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 14px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '12px',
                  fontWeight: 800,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease',
                  background: isActive ? 'var(--primary)' : 'var(--bg-card)',
                  color: isActive ? '#ffffff' : 'var(--text-main)',
                  border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                  boxShadow: isActive ? 'var(--shadow-soft-sm)' : 'none'
                }}
              >
                <Icon size={14} strokeWidth={isActive ? 2.6 : 2} />
                <span>{link.label}</span>
                {link.badge && (
                  <span style={{
                    background: isActive ? '#ffffff' : 'var(--danger, #ef4444)',
                    color: isActive ? 'var(--primary)' : '#ffffff',
                    fontSize: '10px',
                    fontWeight: 900,
                    padding: '0 5px',
                    borderRadius: '10px'
                  }}>
                    {link.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </header>

      {/* Global Interactive Scratch Card Modal triggered from Profile Dropdown */}
      <ScratchCardModal
        isOpen={isScratchModalOpen}
        onClose={() => setIsScratchModalOpen(false)}
        onClaim={(reward) => {
          setCoinsBalance(prev => prev + reward);
        }}
        rewardAmount={75}
        promoCode="SUPER75"
      />
    </>
  );
};

export default MobileTopHeader;
