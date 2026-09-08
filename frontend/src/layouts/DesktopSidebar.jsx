import React from 'react';
import { hasPermission, ROLES, ROLE_HOME_ROUTES } from '../utils/rbac';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Search, Calendar, Bell, User, LayoutDashboard, Wrench, Shield, LogOut,
  MapPin, CheckCircle, MessageSquare, Gavel, ShieldCheck, Activity, Users, Scale,
  DollarSign, Sliders, Cpu, FileText, Trophy, Inbox, Briefcase, Clock, Gift, Star, Eye,
  Headphones, Flame, CreditCard, TrendingUp, Sparkles, Radio
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';

export const DesktopSidebar = () => {
  const { user, logout } = useAuth();
  const { currentCity, setIsLocationModalOpen } = useLocation();
  const navigate = useNavigate();

  const [theme, setTheme] = React.useState(() => localStorage.getItem('app-theme') || 'dark');

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const isStaffOrAdmin = Boolean(
    user && [
      ROLES.ADMIN,
      ROLES.SUPER_ADMIN,
      ROLES.SUPPORT_AGENT,
      ROLES.OPERATIONS_MANAGER,
      ROLES.FINANCE_ADMIN,
      ROLES.VERIFICATION_AGENT,
      ROLES.MARKETING_MANAGER,
      ROLES.PROVIDER,
      ROLES.TECHNICIAN
    ].includes(user.role)
  );

  return (
    <aside className="desktop-sidebar">
      {/* Brand Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', paddingLeft: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--primary) 0%, #6366f1 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '20px'
          }}>
            LP
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
              LocalPro
            </h2>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
              Enterprise Marketplace
            </span>
          </div>
        </div>

        {/* Theme Mode Toggle Button */}
        <button
          onClick={toggleTheme}
          style={{
            background: 'var(--primary-light)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '6px 10px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 700,
            color: theme === 'dark' ? '#fbbf24' : 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
          title="Toggle Theme"
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      {/* Location Selector */}
      <div
        onClick={() => setIsLocationModalOpen(true)}
        style={{
          background: 'var(--primary-light)',
          padding: '10px 12px',
          borderRadius: 'var(--radius-md)',
          marginBottom: '16px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          border: '1px solid rgba(99, 102, 241, 0.2)'
        }}
      >
        <MapPin size={16} color="var(--primary)" />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>Active Location</div>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>{currentCity.name}, {currentCity.state}</div>
        </div>
        <span style={{ fontSize: '10px', color: 'var(--primary)' }}>Change</span>
      </div>

      {/* Navigation Links */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, overflowY: 'auto' }}>
        
        {/* ─── 1. SUPPORT PORTAL (🎧) ─────────────────────────────────── */}
        {(hasPermission(user, 'support.ticket.view') || user?.role === ROLES.SUPPORT_AGENT) && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px 4px 12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Support Portal 🎧
              </span>
            </div>
            <NavLink
              to="/support/dashboard"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? '#0284c7' : 'var(--text-muted)',
                background: isActive ? '#f0f9ff' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Headphones size={16} color="#0284c7" />
              <span>Ticket Resolution Desk</span>
            </NavLink>
          </>
        )}

        {/* ─── 2. OPERATIONS MISSION CONTROL (🚨) ──────────────────────── */}
        {(hasPermission(user, 'operations.booking.view') || user?.role === ROLES.OPERATIONS_MANAGER) && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px 4px 12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Operations Control 🚨
              </span>
            </div>
            <NavLink
              to="/operations/dashboard"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? '#dc2626' : 'var(--text-muted)',
                background: isActive ? '#fef2f2' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Activity size={16} color="#dc2626" />
              <span>Live Dispatch Radar</span>
            </NavLink>
          </>
        )}

        {/* ─── 3. FINANCE & SETTLEMENTS (💰) ───────────────────────────── */}
        {(hasPermission(user, 'finance.payment.view') || user?.role === ROLES.FINANCE_ADMIN) && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px 4px 12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Finance & Payouts 💰
              </span>
            </div>
            <NavLink
              to="/finance/dashboard"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? '#059669' : 'var(--text-muted)',
                background: isActive ? '#ecfdf5' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <DollarSign size={16} color="#059669" />
              <span>Settlements & Refunds</span>
            </NavLink>
          </>
        )}

        {/* ─── 4. VERIFICATION & TRUST (🛡️) ────────────────────────────── */}
        {(hasPermission(user, 'verification.provider.view') || user?.role === ROLES.VERIFICATION_AGENT) && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px 4px 12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Trust & Verification 🛡️
              </span>
            </div>
            <NavLink
              to="/verification/dashboard"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? '#7c3aed' : 'var(--text-muted)',
                background: isActive ? '#f5f3ff' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <ShieldCheck size={16} color="#7c3aed" />
              <span>KYC & Document Vetting</span>
            </NavLink>
          </>
        )}

        {/* ─── 5. MARKETING & GROWTH (📈) ──────────────────────────────── */}
        {(hasPermission(user, 'marketing.campaign.create') || user?.role === ROLES.MARKETING_MANAGER) && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px 4px 12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#db2777', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Marketing Studio 📈
              </span>
            </div>
            <NavLink
              to="/marketing/dashboard"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? '#db2777' : 'var(--text-muted)',
                background: isActive ? '#fdf2f8' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <TrendingUp size={16} color="#db2777" />
              <span>Campaigns & Coupons</span>
            </NavLink>
          </>
        )}

        {/* ─── ADMIN COMMAND CENTER MENU ────────────────────────────── */}
        {hasPermission(user, 'role.manage') && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px 4px 12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Admin Mission Control
              </span>
              <kbd style={{ fontSize: '9px', fontWeight: 800, background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '1px 5px', color: '#64748b' }}>
                Ctrl K
              </kbd>
            </div>

            <NavLink
              to="/admin/dashboard?tab=overview"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Shield size={16} color="#6366f1" />
              <span>Platform Metrics</span>
            </NavLink>

            <NavLink
              to="/admin/dashboard?tab=live_ops"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Radio size={16} color="#ef4444" />
              <span>Live Ops Radar</span>
            </NavLink>

            <NavLink
              to="/admin/dashboard?tab=roles"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Users size={16} color="#10b981" />
              <span>RBAC Permissions</span>
            </NavLink>
          </>
        )}

        {/* ─── PROVIDER WORKSPACE MENU ──────────────────────────────── */}
        {user?.role === 'PROVIDER' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px 4px 12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Pro Workspace
              </span>
              <kbd style={{ fontSize: '9px', fontWeight: 800, background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '4px', padding: '1px 5px', color: '#b45309' }}>
                Ctrl K
              </kbd>
            </div>

            <NavLink
              to="/provider/dashboard?tab=overview"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? '#f59e0b' : 'var(--text-muted)',
                background: isActive ? '#fffbeb' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <LayoutDashboard size={16} color="#f59e0b" />
              <span>Command Hub</span>
            </NavLink>

            <NavLink
              to="/provider/dashboard?tab=requests"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? '#f59e0b' : 'var(--text-muted)',
                background: isActive ? '#fffbeb' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Inbox size={16} color="#f59e0b" />
              <span>Job Requests</span>
            </NavLink>

            <NavLink
              to="/provider/dashboard?tab=jobs"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? '#f59e0b' : 'var(--text-muted)',
                background: isActive ? '#fffbeb' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Calendar size={16} />
              <span>My Jobs Workspace</span>
            </NavLink>
          </>
        )}

        {/* ─── CUSTOMER MARKETPLACE MENU (Hidden for Staff & Admin) ────────────────────── */}
        {!isStaffOrAdmin ? (
          <>
            <div style={{ padding: '8px 12px 4px 12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Consumer Discovery
              </span>
            </div>

            <NavLink
              to="/home"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Home size={16} />
              <span>Home Services</span>
            </NavLink>

            <NavLink
              to="/search"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Search size={16} />
              <span>Search & Filters</span>
            </NavLink>

            <NavLink
              to="/bookings"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Calendar size={16} />
              <span>My Bookings</span>
            </NavLink>

            <NavLink
              to="/bidding"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Gavel size={16} color="#8b5cf6" />
              <span>Custom Quotes</span>
            </NavLink>

            <NavLink
              to="/messages"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <MessageSquare size={16} />
              <span>Messages</span>
            </NavLink>

            <NavLink
              to="/notifications"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '13px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Bell size={16} />
              <span>Notifications</span>
            </NavLink>
          </>
        ) : (
          <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
            <NavLink
              to="/home"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', borderRadius: 'var(--radius-md)',
                textDecoration: 'none', fontWeight: 600, fontSize: '12px',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s'
              })}
            >
              <Home size={15} />
              <span>Customer Storefront</span>
            </NavLink>
          </div>
        )}
      </div>


      {/* User Section / Auth */}
      <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: '10px' }}>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div
              onClick={() => navigate('/profile')}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', flex: 1, minWidth: 0 }}
            >
              <img
                src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                alt={user?.name || 'User'}
                style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', objectFit: 'cover' }}
              />
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                  {user?.name || 'User'}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--primary)', fontWeight: 700 }}>
                  {user?.role || 'CUSTOMER'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--danger, #ef4444)',
                  padding: '6px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Log Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="btn btn-primary btn-block"
            style={{ fontSize: '13px', padding: '10px' }}
          >
            Sign In / Demo Login
          </button>
        )}
      </div>
    </aside>
  );
};

export default DesktopSidebar;
