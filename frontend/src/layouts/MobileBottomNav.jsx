import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Search, Calendar, Bell, User, LayoutDashboard, Wrench, Shield, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MobileBottomNav = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Role-specific bottom navigation tabs
  if (user?.role === 'PROVIDER') {
    return (
      <nav className="mobile-bottom-nav">
        <NavLink to="/provider/dashboard" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/provider/bookings" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Calendar size={20} />
          <span>Bookings</span>
        </NavLink>
        <NavLink to="/provider/services" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Wrench size={20} />
          <span>Services</span>
        </NavLink>
        <NavLink to="/notifications" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Bell size={20} />
          <span>Alerts</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <User size={20} />
          <span>Profile</span>
        </NavLink>
      </nav>
    );
  }

  if (user?.role === 'ADMIN') {
    return (
      <nav className="mobile-bottom-nav">
        <NavLink to="/admin/dashboard" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Shield size={20} />
          <span>Admin</span>
        </NavLink>
        <NavLink to="/admin/bookings" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Calendar size={20} />
          <span>Bookings</span>
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Search size={20} />
          <span>Search</span>
        </NavLink>
        <NavLink to="/notifications" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Bell size={20} />
          <span>Alerts</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <User size={20} />
          <span>Profile</span>
        </NavLink>
      </nav>
    );
  }

  // Default Customer Navigation
  return (
    <nav className="mobile-bottom-nav">
      <NavLink to="/home" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <Home size={20} />
        <span>Home</span>
      </NavLink>
      <NavLink to="/search" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <Search size={20} />
        <span>Search</span>
      </NavLink>
      <NavLink to="/messages" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <MessageSquare size={20} />
        <span>Messages</span>
      </NavLink>
      <NavLink to="/bookings" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <Calendar size={20} />
        <span>Bookings</span>
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <User size={20} />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
};
