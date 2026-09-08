import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Star, ShieldCheck, Zap, Wrench, Fan, Sparkles,
  Tv, Paintbrush, ShieldAlert, Hammer, ArrowRight, Clock, Bell, Car,
  Repeat, ChevronRight, Heart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { categoryApi, providerApi, bookingApi } from '../services/api';
import { InstantServiceBanner } from '../components/InstantServiceBanner';
import { FlashDealsWidget } from '../components/FlashDealsWidget';
import { LiveBookingCard } from '../components/LiveBookingCard';
import { FastCheckoutModal } from '../components/FastCheckoutModal';
import { getSearchSuggestions, getFavorites, isFavorite, toggleFavorite } from '../utils/uiInteractions';

export const HomePage = () => {
  const { user } = useAuth();
  const { currentCity, setIsLocationModalOpen } = useLocation();
  const toast = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBooking, setActiveBooking] = useState(null);
  const [favList, setFavList] = useState(() => getFavorites());
  const [pastBookings, setPastBookings] = useState([]);
  const [fastCheckout, setFastCheckout] = useState({ open: false, service: null, provider: null });

  useEffect(() => {
    if (user?.role === 'PROVIDER') {
      navigate('/provider/dashboard', { replace: true });
      return;
    }
    if (user?.role === 'ADMIN') {
      navigate('/admin/dashboard', { replace: true });
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [catRes, provRes] = await Promise.all([
          categoryApi.getAll(),
          providerApi.search({
            city: currentCity.name,
            latitude: currentCity.lat,
            longitude: currentCity.lon,
            maxDistanceKm: 50.0
          })
        ]);
        setCategories(catRes.data || []);
        setProviders(provRes.data || []);

        if (user && user.profileId) {
          try {
            const bRes = await bookingApi.getByCustomer(user.profileId);
            const list = bRes.data || [];
            const active = list.find(b => b.bookingStatus === 'IN_PROGRESS' || b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'ACCEPTED');
            setActiveBooking(active || null);
            const completed = list.filter(b => b.bookingStatus === 'COMPLETED');
            setPastBookings(completed.slice(0, 3));
          } catch {}
        }
      } catch (err) {
        console.error('Failed to load home data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentCity, user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const handleClaimFlashOffer = (offer) => {
    setFastCheckout({
      open: true,
      service: { id: offer.serviceId, name: offer.title, price: offer.offerPrice },
      provider: null
    });
  };

  return (
    <div style={{ padding: '16px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* ─── Prominent Search Bar with Natural Language Suggestions ── */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
        borderRadius: 'var(--radius-xl)',
        padding: '22px 20px',
        color: '#ffffff',
        marginBottom: '20px',
        boxShadow: 'var(--shadow-soft-lg)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: '-40px', right: '-40px',
          width: '150px', height: '150px', borderRadius: '50%',
          background: 'rgba(99, 102, 241, 0.35)', filter: 'blur(32px)'
        }} />

        <h1 style={{ fontSize: '20px', fontWeight: 900, marginBottom: '4px', letterSpacing: '-0.3px' }}>
          Hello, {user ? user.name.split(' ')[0] : 'Guest'} 👋
        </h1>
        <p style={{ fontSize: '13px', color: '#e0e7ff', marginBottom: '16px' }}>
          Book certified doorstep professionals in minutes
        </p>

        {/* Search Input Form */}
        <form onSubmit={handleSearchSubmit} style={{ position: 'relative' }}>
          <input
            id="home-search-input"
            type="text"
            className="form-control"
            placeholder="Search electrician, plumber, AC repair..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              paddingLeft: '44px',
              paddingRight: '46px',
              height: '50px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
              fontSize: '14px',
              color: '#0f172a',
              background: '#ffffff'
            }}
          />
          <Search size={18} color="#64748b" style={{ position: 'absolute', left: '16px', top: '16px' }} />
          <button
            id="home-search-submit"
            type="submit"
            style={{
              position: 'absolute', right: '6px', top: '6px',
              width: '38px', height: '38px', borderRadius: 'var(--radius-full)',
              background: 'var(--primary)', border: 'none', color: '#ffffff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer'
            }}
            aria-label="Search submit"
          >
            <ArrowRight size={16} />
          </button>

          {/* Dynamic JavaScript Search Suggestions Dropdown */}
          {searchQuery.trim().length > 1 && (
            <div className="search-suggestions-dropdown" style={{ textAlign: 'left' }}>
              {getSearchSuggestions(searchQuery).map((sugg, idx) => (
                <div
                  key={idx}
                  className="search-suggestion-item"
                  onClick={() => {
                    navigate(`/search?q=${encodeURIComponent(sugg.query)}`);
                  }}
                >
                  <span>{sugg.label}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#94a3b8' }}>in {sugg.category}</span>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Quick Natural Language Search Suggestions */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginTop: '12px', scrollbarWidth: 'none' }}>
          {[
            { label: '❄️ AC not cooling', q: 'AC not cooling' },
            { label: '🚰 Tap leaking', q: 'Tap leaking' },
            { label: '⚡ Fan wobbly', q: 'Fan' },
            { label: '🧹 Deep house clean', q: 'Cleaning' },
            { label: '🚪 Door lock fix', q: 'Lock' }
          ].map((pill, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => navigate(`/search?q=${encodeURIComponent(pill.q)}`)}
              style={{
                background: 'rgba(255, 255, 255, 0.16)',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                color: '#ffffff',
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                fontSize: '11px',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                cursor: 'pointer'
              }}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── 3. Active Booking Live Tracker Card (High Priority) ────── */}
      {activeBooking && (
        <div style={{ marginBottom: '20px' }}>
          <LiveBookingCard booking={activeBooking} />
        </div>
      )}

      {/* ─── 4. ⚡ NEED HELP NOW Hyperlocal Instant Dispatch Hero ──── */}
      <InstantServiceBanner
        categories={categories}
        onSelectCategory={(catId) => navigate(`/search?category=${catId}`)}
      />

      {/* ─── 5. 4-Column Quick Service Grid with SVG illustrations ─── */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
              Quick Services
            </h2>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Verified local technicians on-demand</p>
          </div>
          <button
            id="view-all-services-btn"
            onClick={() => navigate('/search')}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
          >
            View All →
          </button>
        </div>

        <div className="quick-service-grid" id="quick-service-grid">
          {[
            { id: 1, name: 'Electrician', icon: Zap, bg: '#fef3c7', color: '#d97706' },
            { id: 2, name: 'Plumbing', icon: Wrench, bg: '#e0f2fe', color: '#0284c7' },
            { id: 3, name: 'AC Repair', icon: Fan, bg: '#e0e7ff', color: '#4f46e5' },
            { id: 4, name: 'Cleaning', icon: Sparkles, bg: '#fce7f3', color: '#db2777' },
            { id: 8, name: 'Carpentry', icon: Hammer, bg: '#fef2f2', color: '#dc2626' },
            { id: 6, name: 'Painting', icon: Paintbrush, bg: '#f3e8ff', color: '#9333ea' },
            { id: 5, name: 'Appliance', icon: Tv, bg: '#ecfdf5', color: '#059669' },
            { id: 9, name: 'Vehicle', icon: Car, bg: '#fff7ed', color: '#ea580c' }
          ].map(item => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                id={`quick-service-${item.name.toLowerCase()}`}
                className="quick-service-item"
                onClick={() => navigate(`/search?category=${item.id}`)}
              >
                <div className="quick-service-icon-wrap" style={{ background: item.bg, color: item.color }}>
                  <Icon size={22} strokeWidth={2.2} />
                </div>
                <span className="quick-service-label">{item.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── 6. Flash Service Deals with live countdown timers ──────── */}
      <FlashDealsWidget onClaimOffer={handleClaimFlashOffer} />

      {/* ─── 7. LocalCoins Reward Card & LocalPass Membership Banner ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        <div
          id="localcoins-card"
          style={{
            background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            border: '1.5px solid #fde68a',
            borderRadius: 'var(--radius-lg)',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-soft-sm)'
          }}
          onClick={() => navigate('/profile')}
        >
          <div>
            <span style={{ fontSize: '10px', fontWeight: 800, color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              🪙 LOCALCOINS REWARD
            </span>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#78350f', margin: '2px 0' }}>
              340 Coins Active
            </div>
            <p style={{ fontSize: '12px', color: '#92400e', margin: 0 }}>
              Save up to <strong>₹34</strong> on your next service
            </p>
          </div>
          <span style={{ fontSize: '32px' }}>🪙</span>
        </div>

        <div
          id="localpass-banner"
          style={{
            background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-soft-sm)'
          }}
          onClick={() => navigate('/profile')}
        >
          <div>
            <span style={{ fontSize: '10px', fontWeight: 900, background: '#facc15', color: '#000', padding: '2px 8px', borderRadius: '10px', textTransform: 'uppercase' }}>
              LOCALPASS VIP
            </span>
            <div style={{ fontSize: '16px', fontWeight: 900, margin: '4px 0 2px 0' }}>
              Save 20% on Every Job
            </div>
            <p style={{ fontSize: '12px', opacity: 0.85, margin: 0 }}>
              Zero convenience fees • Priority dispatch
            </p>
          </div>
          <span style={{ fontSize: '30px' }}>👑</span>
        </div>
      </div>

      {/* ─── 8. One-Tap Rebook & Popular Services near user's pincode ─── */}
      {pastBookings.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Repeat size={18} color="var(--primary)" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
              One-Tap Rebook
            </h3>
          </div>
          <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '4px', scrollbarWidth: 'none' }}>
            {pastBookings.map((pb) => (
              <div
                key={pb.id}
                style={{
                  minWidth: '240px', background: '#ffffff', border: '1.5px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)', padding: '14px', boxShadow: 'var(--shadow-soft-sm)',
                  display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
                }}
              >
                <div>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#059669', background: '#ecfdf5', padding: '2px 6px', borderRadius: '4px' }}>
                    PREVIOUSLY BOOKED
                  </span>
                  <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '6px 0 2px 0', color: '#0f172a' }}>
                    {pb.serviceName}
                  </h4>
                  <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>{pb.providerBusinessName}</p>
                </div>
                <button
                  onClick={() => navigate(`/book/${pb.providerProfileId || 1}/service/${pb.serviceId || 1}`)}
                  className="btn btn-primary"
                  style={{ minHeight: '34px', padding: '6px 12px', fontSize: '12px', marginTop: '10px' }}
                >
                  Rebook for ₹{pb.totalAmount || 299}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Popular / Nearby Services */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
              Popular Services Near You
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
              Top rated verified professionals in {currentCity.name}
            </p>
          </div>
          <button
            onClick={() => navigate('/search')}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
          >
            Filters
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '240px', borderRadius: 'var(--radius-lg)' }} />
            ))}
          </div>
        ) : providers.length === 0 ? (
          <div style={{
            background: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            padding: '36px 20px',
            textAlign: 'center',
            border: '1px solid var(--border-subtle)'
          }}>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>📍</div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
              No providers in this area yet
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Try selecting Hyderabad or Bengaluru to see active service professionals in your area.
            </p>
            <button onClick={() => navigate('/search')} className="btn btn-primary">
              Browse All Providers
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {providers.map((p) => {
              const primaryService = p.services?.[0];
              const minPrice = p.services?.length ? Math.min(...p.services.map(s => s.price)) : 299;

              return (
                <div
                  key={p.id}
                  className="card provider-card card-hover-lift"
                  onClick={() => navigate(`/providers/${p.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="provider-img-wrap" style={{ position: 'relative' }}>
                    <img
                      src={p.avatarUrl || 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&auto=format&fit=crop&q=80'}
                      alt={p.businessName}
                      className="provider-img"
                    />
                    <div className="badge-distance">
                      <MapPin size={12} />
                      <span>{p.distanceKm || '2.4'} km away</span>
                    </div>
                    <div className="badge-rating">
                      <Star size={13} fill="#d97706" color="#d97706" />
                      <span>{p.rating || 5.0}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>({p.reviewCount || 1})</span>
                    </div>

                    {/* Favorite Heart Button with Micro-Interaction */}
                    <button
                      className={`heart-btn ${favList.includes(p.id) ? 'liked' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        const isNow = toggleFavorite(p.id);
                        setFavList([...getFavorites()]);
                        if (isNow) toast.success(`Saved ${p.businessName} to favorites! ❤️`);
                        else toast.info(`Removed from favorites`);
                      }}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: 'rgba(15, 23, 42, 0.65)',
                        backdropFilter: 'blur(4px)',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: 'none',
                        cursor: 'pointer',
                        zIndex: 2
                      }}
                      aria-label="Toggle favorite"
                    >
                      <Heart size={16} fill={favList.includes(p.id) ? '#ef4444' : 'none'} color={favList.includes(p.id) ? '#ef4444' : '#ffffff'} />
                    </button>
                  </div>

                  <div style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                        {p.businessName}
                      </h3>
                      <span className="badge badge-VERIFIED">Verified</span>
                    </div>

                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {p.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', background: 'var(--primary-light)', color: 'var(--primary)', padding: '3px 8px', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                        {primaryService ? primaryService.name : 'Home Services'}
                      </span>
                      <span style={{ fontSize: '12px', background: '#f1f5f9', color: 'var(--text-muted)', padding: '3px 8px', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                        {p.experienceYears}+ yrs exp
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Starting from</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>₹{minPrice}</div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/providers/${p.id}`);
                        }}
                        className="btn btn-primary"
                        style={{ minHeight: '38px', padding: '8px 16px', fontSize: '13px' }}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Fast Checkout Modal */}
      <FastCheckoutModal
        isOpen={fastCheckout.open}
        onClose={() => setFastCheckout({ open: false, service: null, provider: null })}
        service={fastCheckout.service}
        provider={fastCheckout.provider}
        onBookingComplete={() => navigate('/bookings')}
      />
    </div>
  );
};

export default HomePage;
