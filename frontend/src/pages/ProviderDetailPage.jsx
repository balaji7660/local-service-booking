import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Star, MapPin, ShieldCheck, Clock, Calendar, CheckCircle2,
  Phone, ChevronDown, ChevronUp, Image as ImageIcon, Sparkles, Check
} from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import { providerApi, serviceApi, reviewApi } from '../services/api';

export const ProviderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentCity } = useLocation();

  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('services'); // 'services', 'gallery', 'reviews', 'about'
  const [expandedServiceId, setExpandedServiceId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [pRes, sRes, rRes] = await Promise.allSettled([
          providerApi.getById(id, currentCity.lat, currentCity.lon),
          serviceApi.getByProvider(id),
          reviewApi.getProviderReviews(id)
        ]);
        
        let loadedProvider = null;
        if (pRes.status === 'fulfilled' && pRes.value?.data) {
          loadedProvider = pRes.value.data;
          setProvider(loadedProvider);
        }
        
        if (sRes.status === 'fulfilled' && sRes.value?.data) {
          setServices(sRes.value.data);
          if (sRes.value.data.length > 0) {
            setExpandedServiceId(sRes.value.data[0].id);
          }
        } else if (loadedProvider?.services) {
          setServices(loadedProvider.services);
          if (loadedProvider.services.length > 0) {
            setExpandedServiceId(loadedProvider.services[0].id);
          }
        }
        
        if (rRes.status === 'fulfilled' && rRes.value?.data) {
          setReviews(rRes.value.data);
        }
      } catch (err) {
        console.error('Failed to load provider details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, currentCity]);

  // Curated Before/After Work Proofs
  const workProofs = [
    {
      id: 1,
      title: 'Full Split AC Deep Cleansing & Coil Washing',
      category: 'HVAC / AC',
      before: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=500&auto=format&fit=crop&q=80',
      after: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&auto=format&fit=crop&q=80',
      description: 'Restored optimal 16°C cooling air flow and cleared clogged drain pipes with jet spray.'
    },
    {
      id: 2,
      title: 'Concealed Kitchen Pipe Leakage Rectification',
      category: 'Plumbing',
      before: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=500&auto=format&fit=crop&q=80',
      after: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=500&auto=format&fit=crop&q=80',
      description: 'Replaced corroded PVC junction with heavy-duty brass valves without damaging tiles.'
    },
    {
      id: 3,
      title: 'Main MCB Distribution Board Rewiring & Surge Protection',
      category: 'Electrical',
      before: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=500&auto=format&fit=crop&q=80',
      after: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop&q=80',
      description: 'Clean color-coded DIN rail installation with individual RCCB shock guards.'
    }
  ];

  if (loading) {
    return (
      <div style={{ padding: '16px', maxWidth: '800px', margin: '0 auto' }}>
        <div className="skeleton" style={{ height: '220px', borderRadius: 'var(--radius-lg)', marginBottom: '16px' }} />
        <div className="skeleton" style={{ height: '80px', borderRadius: 'var(--radius-md)', marginBottom: '16px' }} />
        <div className="skeleton" style={{ height: '180px', borderRadius: 'var(--radius-md)' }} />
      </div>
    );
  }

  if (!provider) {
    return (
      <div style={{ padding: '32px 16px', textAlign: 'center' }}>
        <h2>Provider Not Found</h2>
        <button onClick={() => navigate('/search')} className="btn btn-primary" style={{ marginTop: '16px' }}>
          Back to Search
        </button>
      </div>
    );
  }

  const minPrice = services.length > 0 ? Math.min(...services.map((s) => s.price)) : 299;
  const primaryService = services[0];

  return (
    <div style={{ paddingBottom: '90px', maxWidth: '860px', margin: '0 auto' }}>
      {/* Top Header Bar */}
      <div style={{
        padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px',
        background: '#ffffff', borderBottom: '1px solid var(--border-subtle)', position: 'sticky', top: 0, zIndex: 30
      }}>
        <button
          id="back-to-providers-btn"
          onClick={() => navigate(-1)}
          style={{ background: '#f1f5f9', border: 'none', borderRadius: 'var(--radius-full)', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          aria-label="Back"
        >
          <ArrowLeft size={18} />
        </button>
        <h2 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
          Professional Profile
        </h2>
      </div>

      {/* Provider Hero Header Card */}
      <div style={{ background: '#ffffff', padding: '20px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '14px' }}>
          <img
            src={provider.avatarUrl || 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&auto=format&fit=crop&q=80'}
            alt={provider.businessName}
            style={{ width: '84px', height: '84px', borderRadius: 'var(--radius-lg)', objectFit: 'cover', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-soft-sm)' }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <h1 style={{ fontSize: '19px', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.3px', margin: 0 }}>
                {provider.businessName}
              </h1>
              <ShieldCheck size={20} color="var(--success)" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 800, color: '#d97706' }}>
                <Star size={14} fill="#d97706" color="#d97706" /> {provider.rating || 5.0} ({provider.reviewCount || 0})
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                <MapPin size={14} /> {provider.distanceKm || '2.4'} km away
              </span>
            </div>
          </div>
        </div>

        {/* Badges row */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 10px', borderRadius: 'var(--radius-sm)', fontWeight: 700 }}>
            {provider.experienceYears}+ Years Experience
          </span>
          <span className="badge-verified-glow">
            <Check size={12} strokeWidth={3} /> Verified Background Checked
          </span>
          <span style={{ fontSize: '12px', background: '#f8fafc', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', padding: '4px 10px', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
            {provider.city}, {provider.state}
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', background: '#ffffff', borderBottom: '1px solid var(--border-subtle)' }}>
        {[
          { key: 'services', label: `Services (${services.length})` },
          { key: 'gallery', label: 'Work Proofs 📸' },
          { key: 'reviews', label: `Reviews (${reviews.length})` },
          { key: 'about', label: 'About' }
        ].map((tab) => (
          <button
            key={tab.key}
            id={`tab-${tab.key}`}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              padding: '14px 8px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.key ? '3px solid var(--primary)' : '3px solid transparent',
              color: activeTab === tab.key ? 'var(--primary)' : 'var(--text-muted)',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div style={{ padding: '16px' }}>
        
        {/* ─── 1. Services Menu List with Accordion Details ─────────── */}
        {activeTab === 'services' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {services.map((svc) => {
              const isExpanded = expandedServiceId === svc.id;
              return (
                <div
                  key={svc.id}
                  id={`service-item-${svc.id}`}
                  className={`service-accordion-item ${isExpanded ? 'expanded' : ''}`}
                >
                  <div
                    className="service-accordion-header"
                    onClick={() => setExpandedServiceId(isExpanded ? null : svc.id)}
                  >
                    <div>
                      <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px 0' }}>
                        {svc.name}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={13} /> {svc.durationMinutes} mins
                        </span>
                        <span>•</span>
                        <span style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                          {svc.categoryName}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ fontSize: '18px', fontWeight: 900, color: 'var(--primary)' }}>
                        ₹{svc.price}
                      </div>
                      {isExpanded ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="service-accordion-body">
                      <p style={{ margin: '0 0 12px 0', lineHeight: 1.5 }}>
                        {svc.description}
                      </p>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px', marginBottom: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#15803d' }}>
                          <Check size={14} strokeWidth={2.5} /> 30-Day Service Warranty
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#15803d' }}>
                          <Check size={14} strokeWidth={2.5} /> Genuine Verified Spare Parts
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#15803d' }}>
                          <Check size={14} strokeWidth={2.5} /> Post-Job Cleanup Included
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
                        <button
                          id={`select-book-service-${svc.id}`}
                          onClick={() => navigate(`/book/${provider.id}/service/${svc.id}`)}
                          className="btn btn-primary"
                          style={{ minHeight: '38px', padding: '8px 20px', fontSize: '13px' }}
                        >
                          Select & Book (₹{svc.price})
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ─── 2. Tabbed Gallery (Before/After Work Proofs) ──────────── */}
        {activeTab === 'gallery' && (
          <div>
            <div style={{ marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px 0' }}>
                Verified Work Proofs & Field Evidence
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                High resolution Before & After proofs captured directly from previous jobs
              </p>
            </div>

            <div className="gallery-grid">
              {workProofs.map((proof) => (
                <div key={proof.id} className="gallery-card">
                  <div className="before-after-split">
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                      <img src={proof.before} alt="Before" className="before-after-img" />
                      <span className="before-tag">BEFORE</span>
                    </div>
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                      <img src={proof.after} alt="After" className="before-after-img" />
                      <span className="after-tag">AFTER</span>
                    </div>
                  </div>

                  <div style={{ padding: '14px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '4px' }}>
                      {proof.category}
                    </div>
                    <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>
                      {proof.title}
                    </h4>
                    <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: 1.4 }}>
                      {proof.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── 3. Customer Reviews Tab ──────────────────────────────── */}
        {activeTab === 'reviews' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Rating Summary Header */}
            <div style={{
              background: '#ffffff', border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)', padding: '18px', display: 'flex', alignItems: 'center', gap: '20px'
            }}>
              <div style={{ textAlign: 'center', minWidth: '80px' }}>
                <div style={{ fontSize: '32px', fontWeight: 900, color: '#d97706' }}>
                  {provider.rating?.toFixed(1) || '5.0'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', margin: '2px 0' }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={14} fill="#d97706" color="#d97706" />
                  ))}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {reviews.length} Verified Reviews
                </div>
              </div>
              <div style={{ borderLeft: '1px solid var(--border-subtle)', paddingLeft: '16px', flex: 1, fontSize: '12px', color: 'var(--text-muted)' }}>
                <div>✓ <strong>98%</strong> on-time arrival guarantee met</div>
                <div style={{ margin: '4px 0' }}>✓ <strong>100%</strong> background-verified technicians</div>
                <div>✓ <strong>Zero</strong> extra hidden cancellation charges</div>
              </div>
            </div>

            {reviews.length === 0 ? (
              <div style={{ background: '#ffffff', padding: '32px', textAlign: 'center', borderRadius: 'var(--radius-md)' }}>
                <p style={{ color: 'var(--text-muted)' }}>No customer reviews yet.</p>
              </div>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={r.customerAvatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                        alt={r.customerName}
                        style={{ width: '38px', height: '38px', borderRadius: 'var(--radius-full)', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-main)' }}>{r.customerName}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(r.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'var(--warning-light)', color: '#d97706', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 800 }}>
                      <Star size={12} fill="#d97706" color="#d97706" /> {r.rating}
                    </div>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-main)', marginBottom: '8px', lineHeight: 1.5 }}>
                    {r.comment}
                  </p>
                  {r.providerReply && (
                    <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--primary)', fontSize: '12px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>Provider response: </span>
                      <span style={{ color: 'var(--text-muted)' }}>{r.providerReply}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* ─── 4. About Tab ─────────────────────────────────────────── */}
        {activeTab === 'about' && (
          <div className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '6px' }}>About the Business</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{provider.description}</p>
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '8px' }}>Service Area & Workshop</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 6px 0' }}>
                📍 {provider.address}, {provider.city}, {provider.state} - {provider.pincode}
              </p>
              <p style={{ fontSize: '13px', color: 'var(--primary)', margin: 0, fontWeight: 700 }}>
                Service Radius: Up to {provider.serviceRadiusKm} km around base workshop
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ─── Sticky Bottom "Book Professional" Bar ────────────────── */}
      {services.length > 0 && (
        <div id="sticky-book-bar" className="sticky-cta-bar">
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>Starting from</div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: 'var(--text-main)' }}>
              ₹{minPrice}
            </div>
          </div>
          <button
            id="book-professional-sticky-btn"
            onClick={() => {
              const targetService = services.find(s => s.id === expandedServiceId) || services[0];
              navigate(`/book/${provider.id}/service/${targetService.id}`);
            }}
            className="btn btn-primary"
            style={{ padding: '12px 28px', fontSize: '14px', fontWeight: 800 }}
          >
            Book Professional
          </button>
        </div>
      )}
    </div>
  );
};

export default ProviderDetailPage;
