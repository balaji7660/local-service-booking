import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { marketingApi } from '../services/api';
import {
  TrendingUp, Tag, Gift, Users, Sparkles, Percent, Plus, Search,
  Filter, CheckCircle2, Play, Pause, BarChart3, Target, DollarSign,
  Calendar, Layers, Award, Megaphone, ArrowUpRight, Check, X, Loader2
} from 'lucide-react';

export const MarketingPortalPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('campaigns');
  const [campaigns, setCampaigns] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCouponModal, setNewCouponModal] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('20% OFF');
  const [newCouponMin, setNewCouponMin] = useState('499');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const loadMarketingData = async () => {
    try {
      setLoading(true);
      const [cmpRes, cpnRes, segRes] = await Promise.all([
        marketingApi.getCampaigns(),
        marketingApi.getCoupons(),
        marketingApi.getSegments()
      ]);
      setCampaigns(cmpRes.data?.data || []);
      setCoupons(cpnRes.data?.data || []);
      setSegments(segRes.data?.data || []);
    } catch (err) {
      console.error('Failed to load marketing data', err);
      showToast('Error loading marketing data from database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarketingData();
  }, []);

  const handleToggleCampaign = async (id) => {
    try {
      const res = await marketingApi.toggleCampaign(id);
      if (res.data?.data) {
        setCampaigns(campaigns.map(c => c.id === id ? res.data.data : c));
        showToast(`Campaign ${res.data.data.name} is now ${res.data.data.status}`);
      }
    } catch (err) {
      console.error('Failed to toggle campaign', err);
      showToast('Error updating campaign status');
    }
  };

  const handleCreateCoupon = async () => {
    if (!newCouponCode.trim()) return;
    try {
      const minOrderVal = parseFloat(newCouponMin.replace(/[^0-9.]/g, '')) || 499;
      const payload = {
        code: newCouponCode.toUpperCase().trim(),
        type: 'Custom Promotion',
        val: newCouponDiscount,
        minOrder: minOrderVal,
        usageCount: 0,
        maxUsage: 2000,
        active: true
      };
      const res = await marketingApi.createCoupon(payload);
      if (res.data?.data) {
        setCoupons([res.data.data, ...coupons]);
        setNewCouponModal(false);
        setNewCouponCode('');
        showToast(`🎉 Coupon ${res.data.data.code} successfully published live!`);
      }
    } catch (err) {
      console.error('Failed to create coupon', err);
      showToast('Failed to create coupon');
    }
  };

  // Dynamic KPI computations from database records
  const totalGMVNum = campaigns.reduce((acc, c) => acc + (Number(c.revenueGenerated) || 0), 0);
  const formattedGMV = totalGMVNum > 0 ? `₹${totalGMVNum.toLocaleString('en-IN')}` : '₹0';
  const totalConversions = campaigns.reduce((acc, c) => acc + (Number(c.conversions) || 0), 0);
  const totalRedemptions = coupons.reduce((acc, c) => acc + (Number(c.usageCount) || 0), 0);
  const runningCampaignsCount = campaigns.filter(c => c.status === 'RUNNING').length;

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 16px', minHeight: '90vh' }}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
          background: '#0f172a', color: '#fff', padding: '12px 20px', borderRadius: '10px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: '10px',
          borderLeft: '4px solid #ec4899', animation: 'fadeIn 0.2s ease-out'
        }}>
          <Sparkles size={18} color="#f472b6" />
          <span style={{ fontSize: '13px', fontWeight: 600 }}>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #be185d 0%, #db2777 50%, #f472b6 100%)',
        borderRadius: '20px', padding: '24px 32px', color: '#ffffff', marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(219, 39, 119, 0.25)', display: 'flex', flexWrap: 'wrap',
        justifyContent: 'space-between', alignItems: 'center', gap: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)'
          }}>
            <TrendingUp size={32} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Growth & Marketing Studio 📈</h1>
              <span style={{ background: '#fdf2f8', color: '#be185d', fontSize: '11px', fontWeight: 800, padding: '3px 10px', borderRadius: '20px' }}>
                ACTIVE CAMPAIGNS ({runningCampaignsCount})
              </span>
            </div>
            <p style={{ margin: '4px 0 0 0', opacity: 0.9, fontSize: '13px' }}>
              Promotional Campaigns • Dynamic Coupon Rules • Customer Segmentation • Referral & Loyalty Program
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.15)', padding: '6px', borderRadius: '12px' }}>
          {[
            { id: 'campaigns', label: 'Campaigns & ROI' },
            { id: 'coupons', label: 'Coupon Engine' },
            { id: 'segments', label: 'Customer Segments' },
            { id: 'loyalty', label: 'Loyalty & Referrals' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                background: activeTab === tab.id ? '#fff' : 'transparent',
                color: activeTab === tab.id ? '#be185d' : '#fff',
                fontWeight: 700, fontSize: '13px', transition: 'all 0.15s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Attributed Campaign GMV', val: formattedGMV, change: `${campaigns.length} campaigns total`, icon: DollarSign, color: '#34d399', bg: 'rgba(52, 211, 153, 0.15)' },
          { label: 'Conversions Generated', val: `${totalConversions}`, change: `${runningCampaignsCount} running now`, icon: TrendingUp, color: '#f472b6', bg: 'rgba(244, 114, 182, 0.15)' },
          { label: 'Total Coupons Redeemed', val: `${totalRedemptions}`, change: `${coupons.length} voucher codes`, icon: Tag, color: '#a78bfa', bg: 'rgba(167, 139, 250, 0.15)' },
          { label: 'Customer Segments', val: `${segments.length}`, change: 'Dynamic clusters', icon: Users, color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
          { label: 'Loyalty Program', val: 'Active', change: 'Coins & 5% Cashback', icon: Award, color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.15)' }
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
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>{kpi.label}</div>
              <div style={{ fontSize: '22px', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>{kpi.val}</div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: kpi.color }}>{kpi.change}</div>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 12px auto', color: '#db2777' }} />
          <p style={{ fontWeight: 600 }}>Loading marketing insights and campaigns from database...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: CAMPAIGNS */}
          {activeTab === 'campaigns' && (
            <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>Live Promotional Campaigns ({campaigns.length})</h2>
                <button
                  onClick={() => setNewCouponModal(true)}
                  style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', background: '#db2777', color: '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={16} /> Launch New Campaign
                </button>
              </div>

              {campaigns.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No marketing campaigns configured in database. Click "Launch New Campaign" above to create one.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {campaigns.map(cmp => (
                    <div key={cmp.id} style={{ border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '20px', background: 'rgba(30, 41, 59, 0.5)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc' }}>{cmp.name}</span>
                            <span style={{ fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px', background: cmp.status === 'RUNNING' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)', color: cmp.status === 'RUNNING' ? '#34d399' : '#fbbf24' }}>
                              {cmp.status}
                            </span>
                          </div>
                          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                            Type: <b>{cmp.type}</b> • Target: <b>{cmp.category}</b> • Window: <b>{cmp.startDate || 'Immediate'} to {cmp.endDate || 'Ongoing'}</b>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleToggleCampaign(cmp.id)}
                            style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', background: 'rgba(30, 41, 59, 0.8)', color: '#f8fafc', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                          >
                            {cmp.status === 'RUNNING' ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Resume</>}
                          </button>
                        </div>
                      </div>

                      {/* Campaign ROI Metrics Bar */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', background: 'rgba(15, 23, 42, 0.6)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                        <div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Audience Reach</div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc' }}>{cmp.reach || 'Targeted users'}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Converted Bookings</div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: '#34d399' }}>{cmp.conversions || 0} orders</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Attributed GMV</div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc' }}>₹{Number(cmp.revenueGenerated || 0).toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Net Efficiency</div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: '#f472b6' }}>{cmp.roi || 'Active'}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: COUPON ENGINE */}
          {activeTab === 'coupons' && (
            <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc' }}>Active Promo Voucher Codes ({coupons.length})</h2>
                <button
                  onClick={() => setNewCouponModal(true)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#db2777', color: '#fff', fontWeight: 700, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={14} /> Add Coupon Code
                </button>
              </div>

              {coupons.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No coupons found in database. Click "Add Coupon Code" above to create one.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: 'rgba(30, 41, 59, 0.4)', borderBottom: '2px solid var(--border-subtle)', color: '#94a3b8', fontSize: '12px' }}>
                      <th style={{ padding: '12px' }}>COUPON CODE</th>
                      <th style={{ padding: '12px' }}>DISCOUNT OFFER</th>
                      <th style={{ padding: '12px' }}>MIN ORDER</th>
                      <th style={{ padding: '12px' }}>REDEMPTIONS</th>
                      <th style={{ padding: '12px' }}>VALID TILL</th>
                      <th style={{ padding: '12px' }}>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.map((c, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                        <td style={{ padding: '12px', fontWeight: 800, color: '#f472b6' }}>
                          <span style={{ border: '1px dashed rgba(244, 114, 182, 0.4)', padding: '3px 8px', borderRadius: '6px', background: 'rgba(219, 39, 119, 0.15)' }}>
                            {c.code}
                          </span>
                        </td>
                        <td style={{ padding: '12px', fontWeight: 700, color: '#ffffff' }}>{c.val}</td>
                        <td style={{ padding: '12px', color: '#94a3b8' }}>₹{c.minOrder || 0}</td>
                        <td style={{ padding: '12px', fontWeight: 700, color: '#ffffff' }}>{c.usageCount || 0} / {c.maxUsage || 1000}</td>
                        <td style={{ padding: '12px', color: '#94a3b8' }}>{c.expiryDate || 'Ongoing'}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px', background: c.active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)', color: c.active ? '#34d399' : '#f87171' }}>
                            {c.active ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB 3: CUSTOMER SEGMENTS */}
          {activeTab === 'segments' && (
            <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', marginBottom: '16px' }}>Targeted Customer Audiences</h2>
              
              {segments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No customer segments available.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                  {segments.map((seg, idx) => (
                    <div key={idx} style={{ border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '18px', background: 'rgba(30, 41, 59, 0.5)' }}>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', marginBottom: '4px' }}>{seg.name}</div>
                      <div style={{ fontSize: '13px', color: '#f472b6', fontWeight: 700, marginBottom: '10px' }}>
                        {seg.size} • Avg LTV: <b style={{ color: '#ffffff' }}>{seg.avgLTV}</b>
                      </div>
                      <div style={{ fontSize: '12px', color: '#cbd5e1', background: 'rgba(15, 23, 42, 0.6)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '14px' }}>
                        💡 <b>Growth Strategy:</b> {seg.strategy}
                      </div>
                      <button
                        onClick={() => showToast(`Automated notification campaign dispatched to ${seg.name}`)}
                        style={{ width: '100%', padding: '8px', borderRadius: '8px', border: 'none', background: '#db2777', color: '#fff', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}
                      >
                        Send Targeted Offer 🚀
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LOYALTY & REFERRALS */}
          {activeTab === 'loyalty' && (
            <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', marginBottom: '16px' }}>Loyalty Coins & Referral Program 🎁</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <div style={{ background: 'rgba(245, 158, 11, 0.15)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                  <div style={{ fontSize: '12px', color: '#fcd34d', fontWeight: 700 }}>REFERRAL BONUS</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>Give ₹100, Get ₹100</div>
                  <div style={{ fontSize: '11px', color: '#fcd34d', marginTop: '2px' }}>Credited to wallet upon successful first service completion</div>
                </div>
                <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                  <div style={{ fontSize: '12px', color: '#6ee7b7', fontWeight: 700 }}>LOCALPRO COINS CASHBACK</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>5% Coins on All Bookings</div>
                  <div style={{ fontSize: '11px', color: '#a7f3d0', marginTop: '2px' }}>1 Coin = ₹1. Redeemable on next booking seamlessly</div>
                </div>
                <div style={{ background: 'rgba(219, 39, 119, 0.15)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(219, 39, 119, 0.25)' }}>
                  <div style={{ fontSize: '12px', color: '#f472b6', fontWeight: 700 }}>PLATINUM VIP TIER</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#f472b6', marginTop: '4px' }}>5+ Bookings / Year</div>
                  <div style={{ fontSize: '11px', color: '#fbcfe8', marginTop: '2px' }}>Zero cancellation fee + 30-min guaranteed emergency arrival</div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* CREATE COUPON MODAL */}
      {newCouponModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '24px', width: '420px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', marginBottom: '12px' }}>
              Create New Promo Coupon
            </h3>
            
            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8' }}>Coupon Code (e.g. FESTIVE30)</label>
              <input
                type="text"
                placeholder="FESTIVE30"
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value)}
                className="form-control"
                style={{ width: '100%', marginTop: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8' }}>Discount Value</label>
              <input
                type="text"
                value={newCouponDiscount}
                onChange={(e) => setNewCouponDiscount(e.target.value)}
                className="form-control"
                style={{ width: '100%', marginTop: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8' }}>Minimum Booking Value</label>
              <input
                type="text"
                value={newCouponMin}
                onChange={(e) => setNewCouponMin(e.target.value)}
                className="form-control"
                style={{ width: '100%', marginTop: '4px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setNewCouponModal(false)}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', background: 'rgba(30, 41, 59, 0.8)', color: '#f8fafc', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCoupon}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#db2777', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
              >
                Publish Coupon
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MarketingPortalPage;
