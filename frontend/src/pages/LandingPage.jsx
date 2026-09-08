import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Star, ShieldCheck, Clock, CheckCircle2,
  Zap, Wrench, Fan, Sparkles, Tv, Paintbrush, ShieldAlert, Hammer,
  ArrowRight, Shield, ChevronDown, User, LogIn, Phone, Mail, Award,
  Sparkle, ThumbsUp, HeartHandshake
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { categoryApi, providerApi } from '../services/api';

const CATEGORIES_DATA = [
  { id: 1, icon: Zap,         name: 'Electrician',   desc: 'Wiring, Fan, Switchboard', color: '#f59e0b', bg: '#fef3c7' },
  { id: 2, icon: Wrench,      name: 'Plumbing',      desc: 'Pipes, Taps, Leakages',    color: '#3b82f6', bg: '#dbeafe' },
  { id: 3, icon: Fan,         name: 'AC Repair',     desc: 'Service, Gas & Cooling',   color: '#06b6d4', bg: '#cffafe' },
  { id: 4, icon: Sparkles,    name: 'Home Cleaning', desc: 'Deep Clean & Sanitization',color: '#8b5cf6', bg: '#ede9fe' },
  { id: 5, icon: Tv,          name: 'Appliances',    desc: 'Fridge, Washing Machine',  color: '#ef4444', bg: '#fee2e2' },
  { id: 6, icon: Paintbrush,  name: 'Painting',      desc: 'Interior, Exterior & Deco',color: '#10b981', bg: '#d1fae5' },
  { id: 7, icon: ShieldAlert, name: 'Pest Control',  desc: 'Termite, Bugs, Cockroach', color: '#f97316', bg: '#ffedd5' },
  { id: 8, icon: Hammer,      name: 'Carpentry',     desc: 'Furniture, Doors & Locks', color: '#92400e', bg: '#fef3c7' },
];

const TESTIMONIALS = [
  {
    name: 'Rohan Deshmukh',
    location: 'Gachibowli, Hyderabad',
    rating: 5,
    service: 'Fan & Switchboard Repair',
    text: 'VoltCraft arrived within 25 minutes of booking! Fixed two ceiling fans and replaced a burnt circuit breaker cleanly. Extremely professional and courteous.'
  },
  {
    name: 'Ananya Reddy',
    location: 'Jubilee Hills, Hyderabad',
    rating: 5,
    service: 'Full Home Deep Cleaning',
    text: 'SparkleNest team transformed our 3BHK before housewarming. Every corner of the kitchen and bathrooms was sanitized spotless. Highest standard of service!'
  },
  {
    name: 'Vikram Sharma',
    location: 'Madhapur, Hyderabad',
    rating: 5,
    service: 'AC Jet Pump Servicing',
    text: 'CoolBreeze did a thorough inspection, refilled refrigerant gas, and cleaned the split AC outdoor unit. The cooling is back to brand new level.'
  }
];

export const LandingPage = () => {
  const { user } = useAuth();
  const { currentCity, setIsLocationModalOpen } = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [featuredProviders, setFeaturedProviders] = useState([]);

  // If already logged in, route to app
  useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN') navigate('/admin/dashboard', { replace: true });
      else if (user.role === 'PROVIDER') navigate('/provider/dashboard', { replace: true });
      else navigate('/home', { replace: true });
    }
  }, [user]);

  // Fetch verified providers for preview
  useEffect(() => {
    providerApi.search({
      city: currentCity?.name || 'Hyderabad',
      latitude: currentCity?.lat || 17.3850,
      longitude: currentCity?.lon || 78.4867,
      maxDistanceKm: 30.0
    }).then(res => {
      setFeaturedProviders((res.data || []).slice(0, 4));
    }).catch(() => {});
  }, [currentCity]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.append('q', searchQuery.trim());
    if (selectedCategory) params.append('category', selectedCategory);
    navigate(`/search?${params.toString()}`);
  };

  const [isDarkMode, setIsDarkMode] = useState(true);

  return (
    <div style={{
      minHeight: '100vh',
      background: isDarkMode ? '#070a12' : '#f8fafc',
      color: isDarkMode ? '#f8fafc' : '#0f172a',
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      transition: 'background 0.3s ease, color 0.3s ease',
      backgroundImage: isDarkMode ? 'radial-gradient(circle at 20% 15%, rgba(99, 102, 241, 0.15) 0%, transparent 40%), radial-gradient(circle at 80% 60%, rgba(14, 165, 233, 0.12) 0%, transparent 40%)' : 'none'
    }}>

      {/* ─── DESKTOP TOP NAVIGATION BAR ─── */}
      <header style={{
        background: isDarkMode ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(16px)',
        borderBottom: isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        padding: '0 40px',
        height: '72px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '20px',
              boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)'
            }}>
              LP
            </div>
            <div>
              <span style={{ fontSize: '20px', fontWeight: 800, color: isDarkMode ? '#ffffff' : '#0f172a', letterSpacing: '-0.5px' }}>
                Local<span style={{ color: '#818cf8' }}>Pro</span>
              </span>
              <span style={{ display: 'block', fontSize: '11px', color: isDarkMode ? '#94a3b8' : '#64748b', fontWeight: 600 }}>
                Verified Home Services
              </span>
            </div>
          </Link>

          {/* Location Selector Pill */}
          <button
            onClick={() => setIsLocationModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: isDarkMode ? 'rgba(30, 41, 59, 0.8)' : '#f1f5f9',
              border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #e2e8f0',
              padding: '8px 14px',
              borderRadius: '999px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
              color: isDarkMode ? '#e2e8f0' : '#334155'
            }}
          >
            <MapPin size={15} color="#818cf8" />
            <span>{currentCity.name}, {currentCity.state}</span>
            <ChevronDown size={14} color={isDarkMode ? '#94a3b8' : '#64748b'} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <a href="#categories" style={{ fontSize: '14px', fontWeight: 600, color: isDarkMode ? '#cbd5e1' : '#475569', textDecoration: 'none' }}>
            Services
          </a>
          <a href="#featured" style={{ fontSize: '14px', fontWeight: 600, color: isDarkMode ? '#cbd5e1' : '#475569', textDecoration: 'none' }}>
            Verified Pros
          </a>
          <a href="#how-it-works" style={{ fontSize: '14px', fontWeight: 600, color: isDarkMode ? '#cbd5e1' : '#475569', textDecoration: 'none' }}>
            How It Works
          </a>
          <a href="#reviews" style={{ fontSize: '14px', fontWeight: 600, color: isDarkMode ? '#cbd5e1' : '#475569', textDecoration: 'none' }}>
            Customer Reviews
          </a>
        </nav>

        {/* Theme Switcher & Auth CTA Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            style={{
              padding: '8px 14px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              border: isDarkMode ? '1px solid rgba(255,255,255,0.15)' : '1px solid #cbd5e1',
              background: isDarkMode ? '#1e293b' : '#f1f5f9',
              color: isDarkMode ? '#fbbf24' : '#6366f1',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {isDarkMode ? '☀️ Light Mode' : '🌙 Midnight Dark'}
          </button>

          <Link
            to="/login"
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: 700,
              color: isDarkMode ? '#f8fafc' : '#334155',
              textDecoration: 'none',
              border: isDarkMode ? '1.5px solid rgba(255, 255, 255, 0.15)' : '1.5px solid #e2e8f0',
              background: isDarkMode ? 'rgba(30, 41, 59, 0.6)' : '#ffffff',
              transition: 'all 0.15s'
            }}
          >
            Sign In
          </Link>
          <Link
            to="/register"
            style={{
              padding: '10px 22px',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: 700,
              color: '#ffffff',
              textDecoration: 'none',
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              boxShadow: '0 4px 18px rgba(99, 102, 241, 0.35)',
              transition: 'all 0.15s'
            }}
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* ─── DESKTOP HERO SECTION ─── */}
      <section style={{
        maxWidth: '1360px',
        margin: '0 auto',
        padding: '56px 40px 64px 40px',
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '56px',
        alignItems: 'center'
      }}>
        {/* Left Column: Headlines & Search Form */}
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: isDarkMode ? 'rgba(99, 102, 241, 0.15)' : '#eef2ff',
            border: isDarkMode ? '1px solid rgba(129, 140, 248, 0.3)' : '1px solid #c7d2fe',
            padding: '6px 14px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 700,
            color: isDarkMode ? '#a5b4fc' : '#4338ca',
            marginBottom: '20px'
          }}>
            <Sparkle size={15} color="#818cf8" fill="#818cf8" />
            #1 Local Service Booking Platform in Hyderabad
          </div>

          <h1 style={{
            fontSize: '52px',
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: '-1.5px',
            color: isDarkMode ? '#ffffff' : '#0f172a',
            marginBottom: '20px'
          }}>
            Expert home services,<br />
            delivered <span style={{
              background: 'linear-gradient(135deg, #818cf8 0%, #c084fc 50%, #f472b6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>on your schedule.</span>
          </h1>

          <p style={{
            fontSize: '18px',
            color: isDarkMode ? '#94a3b8' : '#475569',
            lineHeight: 1.6,
            marginBottom: '36px',
            maxWidth: '560px'
          }}>
            Book background-verified electricians, plumbers, AC technicians, and cleaners. Instant slot confirmation with live real-time tracking.
          </p>

          {/* Desktop Search Card */}
          <form
            onSubmit={handleSearch}
            style={{
              background: isDarkMode ? 'rgba(15, 23, 42, 0.85)' : '#ffffff',
              backdropFilter: 'blur(12px)',
              border: isDarkMode ? '2px solid rgba(99, 102, 241, 0.35)' : '2px solid #e2e8f0',
              borderRadius: '16px',
              padding: '12px',
              display: 'grid',
              gridTemplateColumns: '1.2fr 1fr auto',
              gap: '12px',
              boxShadow: isDarkMode ? '0 12px 32px rgba(0, 0, 0, 0.4), 0 0 20px rgba(99, 102, 241, 0.15)' : '0 12px 32px rgba(15, 23, 42, 0.08)',
              marginBottom: '32px'
            }}
          >
            {/* Service Input */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 12px', borderRight: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e2e8f0' }}>
              <Search size={20} color="#818cf8" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What service do you need? (e.g. Fan, Tap, AC)"
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  fontSize: '15px',
                  fontWeight: 500,
                  color: isDarkMode ? '#ffffff' : '#0f172a',
                  background: 'transparent'
                }}
              />
            </div>

            {/* Category Select */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 8px' }}>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: isDarkMode ? '#e2e8f0' : '#334155',
                  background: isDarkMode ? '#0f172a' : 'transparent',
                  cursor: 'pointer'
                }}
              >
                <option value="" style={{ background: '#0f172a', color: '#fff' }}>All Categories</option>
                {CATEGORIES_DATA.map(c => (
                  <option key={c.id} value={c.name} style={{ background: '#0f172a', color: '#fff' }}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '14px 28px',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
                transition: 'transform 0.15s'
              }}
            >
              <span>Search</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Trust Value Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {[
              { label: 'Verified Pros', sub: '100% Background-Checked', icon: ShieldCheck, color: '#10b981' },
              { label: 'Fast Dispatch', sub: 'Arrival in 15–30 mins', icon: Clock, color: '#38bdf8' },
              { label: '4.8★ Rated', sub: '2,350+ Happy Reviews', icon: Star, color: '#fbbf24' },
              { label: 'Secure Pay', sub: 'UPI, Cards & Cash', icon: Award, color: '#a855f7' }
            ].map(b => {
              const Icon = b.icon;
              return (
                <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: `${b.color}20`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <Icon size={18} color={b.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: isDarkMode ? '#f8fafc' : '#0f172a' }}>{b.label}</div>
                    <div style={{ fontSize: '11px', color: isDarkMode ? '#94a3b8' : '#64748b' }}>{b.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Hero Showcase Visual */}
        <div style={{ position: 'relative' }}>
          <div style={{
            borderRadius: '28px',
            overflow: 'hidden',
            boxShadow: isDarkMode ? '0 24px 48px rgba(0, 0, 0, 0.5), 0 0 30px rgba(99, 102, 241, 0.2)' : '0 24px 48px rgba(15, 23, 42, 0.14)',
            border: isDarkMode ? '2px solid rgba(255, 255, 255, 0.12)' : '4px solid #ffffff',
            background: '#1e293b',
            height: '520px',
            position: 'relative'
          }}>
            <img
              src="/technician.jpg"
              alt="Professional Technician"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top'
              }}
            />
            {/* Gradient Overlay for card contrast */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, transparent 40%, rgba(7, 10, 18, 0.85) 100%)'
            }} />

            {/* Floating Live Badge */}
            <div style={{
              position: 'absolute',
              top: '24px',
              left: '24px',
              background: isDarkMode ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(12px)',
              border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : 'none',
              padding: '10px 16px',
              borderRadius: '14px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 10px #10b981' }} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: isDarkMode ? '#fff' : '#0f172a' }}>150+ Pros Online</div>
                <div style={{ fontSize: '11px', color: isDarkMode ? '#94a3b8' : '#64748b' }}>Near Gachibowli & Hitec City</div>
              </div>
            </div>

            {/* Floating Review Card */}
            <div style={{
              position: 'absolute',
              bottom: '24px',
              left: '24px',
              right: '24px',
              background: isDarkMode ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(16px)',
              border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.12)' : 'none',
              padding: '16px 20px',
              borderRadius: '18px',
              boxShadow: '0 12px 32px rgba(0,0,0,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'rgba(245, 158, 11, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px'
                }}>
                  ⚡
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: isDarkMode ? '#ffffff' : '#0f172a' }}>VoltCraft Electricals</div>
                  <div style={{ fontSize: '12px', color: isDarkMode ? '#94a3b8' : '#64748b' }}>Fan & Switchboard Installation · 1.2 km away</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={16} fill="#fbbf24" color="#fbbf24" /> 4.9 (128)
                </div>
                <div style={{ fontSize: '11px', color: '#34d399', fontWeight: 700 }}>Available Today</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 8 CATEGORIES DESKTOP GRID ─── */}
      <section id="categories" style={{ maxWidth: '1360px', margin: '0 auto', padding: '40px 40px 60px 40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
          <div>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: isDarkMode ? '#ffffff' : '#0f172a', letterSpacing: '-0.5px' }}>
              Explore All Service Categories
            </h2>
            <p style={{ fontSize: '15px', color: isDarkMode ? '#94a3b8' : '#64748b', marginTop: '4px' }}>
              Choose a category to find verified local specialists near you
            </p>
          </div>
          <Link
            to="/search"
            style={{ fontSize: '14px', fontWeight: 700, color: '#818cf8', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            View all categories <ArrowRight size={16} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {CATEGORIES_DATA.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                onClick={() => navigate(`/search?category=${encodeURIComponent(cat.name)}`)}
                style={{
                  background: isDarkMode ? 'rgba(15, 23, 42, 0.75)' : '#ffffff',
                  backdropFilter: 'blur(12px)',
                  border: isDarkMode ? '1.5px solid rgba(255, 255, 255, 0.08)' : '1.5px solid #e2e8f0',
                  borderRadius: '18px',
                  padding: '24px 20px',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: isDarkMode ? '0 4px 16px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0, 0, 0, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = cat.color;
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = `0 12px 28px ${cat.color}30`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = isDarkMode ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0';
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = isDarkMode ? '0 4px 16px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0, 0, 0, 0.03)';
                }}
              >
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '14px',
                  background: `${cat.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={26} color={cat.color} />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: isDarkMode ? '#f8fafc' : '#0f172a', marginBottom: '4px' }}>
                    {cat.name}
                  </h3>
                  <p style={{ fontSize: '13px', color: isDarkMode ? '#94a3b8' : '#64748b', lineHeight: 1.4 }}>
                    {cat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── FEATURED VERIFIED PROVIDERS ─── */}
      <section id="featured" style={{
        background: isDarkMode ? '#0a0f1d' : '#ffffff',
        borderTop: isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
        borderBottom: isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
        padding: '60px 40px'
      }}>
        <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
                Top Verified Experts
              </div>
              <h2 style={{ fontSize: '28px', fontWeight: 800, color: isDarkMode ? '#ffffff' : '#0f172a', letterSpacing: '-0.5px' }}>
                Available Today in {currentCity.name}
              </h2>
            </div>
            <Link
              to="/search"
              style={{ fontSize: '14px', fontWeight: 700, color: '#818cf8', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              Browse all providers <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
            {featuredProviders.length > 0 ? (
              featuredProviders.map((p) => (
                <div
                  key={p.id}
                  style={{
                    background: isDarkMode ? 'rgba(15, 23, 42, 0.85)' : '#ffffff',
                    backdropFilter: 'blur(12px)',
                    border: isDarkMode ? '1.5px solid rgba(255, 255, 255, 0.08)' : '1.5px solid #e2e8f0',
                    borderRadius: '20px',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: isDarkMode ? '0 8px 24px rgba(0,0,0,0.3)' : '0 4px 16px rgba(0,0,0,0.04)',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#818cf8';
                    e.currentTarget.style.transform = 'translateY(-4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = isDarkMode ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0';
                    e.currentTarget.style.transform = 'none';
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '14px',
                        background: 'rgba(99, 102, 241, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '18px',
                        color: '#818cf8'
                      }}>
                        {p.businessName.charAt(0)}
                      </div>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'rgba(245, 158, 11, 0.2)',
                        color: '#fbbf24',
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: 700
                      }}>
                        <Star size={13} fill="#fbbf24" color="#fbbf24" /> {p.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '17px', fontWeight: 800, color: isDarkMode ? '#f8fafc' : '#0f172a', marginBottom: '4px' }}>
                      {p.businessName}
                    </h3>
                    <div style={{ fontSize: '13px', color: isDarkMode ? '#94a3b8' : '#64748b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={14} color="#818cf8" />
                      <span>{p.city} · {p.distanceKm?.toFixed(1) || '1.8'} km away</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#34d399', fontWeight: 700, marginBottom: '16px' }}>
                      ✓ {p.experienceYears} Years Experience · Verified Pro
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/providers/${p.id}`)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '14px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                    }}
                  >
                    <span>View & Book</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              ))
            ) : (
              <div style={{ gridColumn: 'span 4', textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                Loading verified providers in {currentCity.name}...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── CUSTOMER REVIEWS & TESTIMONIALS ─── */}
      <section id="reviews" style={{ maxWidth: '1360px', margin: '0 auto', padding: '60px 40px' }}>
        <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 40px auto' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            Real Feedback
          </div>
          <h2 style={{ fontSize: '28px', fontWeight: 800, color: isDarkMode ? '#ffffff' : '#0f172a', letterSpacing: '-0.5px' }}>
            Trusted by 50,000+ Hyderabad Households
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              style={{
                background: isDarkMode ? 'rgba(15, 23, 42, 0.75)' : '#ffffff',
                backdropFilter: 'blur(12px)',
                border: isDarkMode ? '1.5px solid rgba(255, 255, 255, 0.08)' : '1.5px solid #e2e8f0',
                borderRadius: '20px',
                padding: '28px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: isDarkMode ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.03)'
              }}
            >
              <div>
                <div style={{ display: 'flex', gap: '3px', marginBottom: '14px' }}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={16} fill="#fbbf24" color="#fbbf24" />
                  ))}
                </div>
                <p style={{ fontSize: '14px', color: isDarkMode ? '#e2e8f0' : '#334155', lineHeight: 1.6, marginBottom: '20px' }}>
                  "{t.text}"
                </p>
              </div>

              <div style={{ borderTop: isDarkMode ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f1f5f9', paddingTop: '16px' }}>
                <div style={{ fontSize: '15px', fontWeight: 800, color: isDarkMode ? '#ffffff' : '#0f172a' }}>{t.name}</div>
                <div style={{ fontSize: '12px', color: isDarkMode ? '#94a3b8' : '#64748b' }}>{t.service} · {t.location}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS (3 SIMPLE STEPS) ─── */}
      <section id="how-it-works" style={{
        background: isDarkMode ? '#0a0f1d' : '#ffffff',
        borderTop: isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
        padding: '60px 40px'
      }}>
        <div style={{ maxWidth: '1360px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 800, color: isDarkMode ? '#ffffff' : '#0f172a', marginBottom: '10px', letterSpacing: '-0.5px' }}>
            How LocalPro Works
          </h2>
          <p style={{ fontSize: '15px', color: isDarkMode ? '#94a3b8' : '#64748b', marginBottom: '40px' }}>
            Book trusted local assistance in 3 hassle-free steps
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px' }}>
            {[
              { step: '01', title: 'Choose Service & Time', desc: 'Browse 8 verified categories, pick your preferred date and dynamic 1-hour time slot.', icon: '📅' },
              { step: '02', title: 'Live GPS Tracking', desc: 'Follow your assigned technician in real time on the interactive map with live ETA.', icon: '📍' },
              { step: '03', title: 'Service & Easy Pay', desc: 'Pay seamlessly via UPI, Card or Cash with ₹150 first-order discount code FIRST150.', icon: '✨' }
            ].map(s => (
              <div
                key={s.step}
                style={{
                  background: isDarkMode ? 'rgba(15, 23, 42, 0.75)' : '#f8fafc',
                  border: isDarkMode ? '1.5px solid rgba(255, 255, 255, 0.08)' : '1.5px solid #e2e8f0',
                  borderRadius: '20px',
                  padding: '36px 28px',
                  textAlign: 'left'
                }}
              >
                <div style={{
                  fontSize: '32px',
                  marginBottom: '16px'
                }}>
                  {s.icon}
                </div>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#818cf8', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Step {s.step}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: isDarkMode ? '#ffffff' : '#0f172a', marginBottom: '8px' }}>
                  {s.title}
                </h3>
                <p style={{ fontSize: '14px', color: isDarkMode ? '#94a3b8' : '#64748b', lineHeight: 1.6 }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── DESKTOP FOOTER ─── */}
      <footer style={{ background: isDarkMode ? '#04070d' : '#0f172a', color: '#94a3b8', padding: '48px 40px 32px 40px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ maxWidth: '1360px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '32px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: '#6366f1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '18px'
            }}>
              LP
            </div>
            <div>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>LocalPro</span>
              <span style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>Hyderabad's Local Service Marketplace</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '32px', fontSize: '14px' }}>
            <Link to="/home" style={{ color: '#94a3b8', textDecoration: 'none' }}>Home</Link>
            <Link to="/search" style={{ color: '#94a3b8', textDecoration: 'none' }}>Find Services</Link>
            <Link to="/login" style={{ color: '#94a3b8', textDecoration: 'none' }}>Sign In</Link>
            <Link to="/register" style={{ color: '#94a3b8', textDecoration: 'none' }}>Become a Provider</Link>
          </div>
        </div>

        <div style={{ maxWidth: '1360px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
          <div>© 2026 LocalPro Technologies Pvt. Ltd. All rights reserved.</div>
          <div>Operating in Hyderabad · Gachibowli · Hitec City · Madhapur · Jubilee Hills · Banjara Hills</div>
        </div>
      </footer>
    </div>
  );
};

