import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, MapPin, Phone, Mail, LogOut, Shield, Briefcase, Settings,
  HelpCircle, ChevronRight, Edit3, Check, Wallet, Coins, PlusCircle,
  ArrowDownLeft, ArrowUpRight, History, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { customerApi, providerApi, walletApi, coinsApi } from '../services/api';

export const ProfilePage = () => {
  const { user, logout, setUser } = useAuth();
  const { currentCity, customAddress, setCustomAddress } = useLocation();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(customAddress || '');
  const [city, setCity] = useState(currentCity.name || 'Hyderabad');
  const [state, setState] = useState(currentCity.state || 'Telangana');
  const [pincode, setPincode] = useState('500081');
  const [saving, setSaving] = useState(false);

  // Financial Hub States
  const [wallet, setWallet] = useState(null);
  const [coinWallet, setCoinWallet] = useState(null);
  const [topUpModal, setTopUpModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('500');
  const [topUpMethod, setTopUpMethod] = useState('UPI');
  const [topUpLoading, setTopUpLoading] = useState(false);
  const [ledgerModal, setLedgerModal] = useState(false);

  const loadFinancials = async () => {
    if (!user || user.role !== 'CUSTOMER') return;
    try {
      const [wRes, cRes] = await Promise.allSettled([
        walletApi.getMyWallet(),
        coinsApi.getMyCoins()
      ]);
      if (wRes.status === 'fulfilled') setWallet(wRes.value.data);
      if (cRes.status === 'fulfilled') setCoinWallet(cRes.value.data);
    } catch (e) {
      console.error('Failed to load wallet/coins', e);
    }
  };

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      loadFinancials();
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (user.role === 'CUSTOMER') {
        const customerProfileId = user.profileId || 1;
        await customerApi.updateProfile(customerProfileId, {
          name,
          phone,
          address,
          city,
          state,
          pincode
        });
      } else if (user.role === 'PROVIDER') {
        const providerProfileId = user.profileId || 1;
        await providerApi.updateProfile(providerProfileId, {
          businessName: name,
          phone,
          address,
          city,
          state,
          pincode
        });
      }

      setCustomAddress(address);
      const updated = { ...user, name, phone };
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTopUpSubmit = async (e) => {
    e.preventDefault();
    const amt = Number(topUpAmount);
    if (!amt || amt <= 0) return;
    setTopUpLoading(true);
    try {
      await walletApi.topUp(amt, topUpMethod);
      alert(`₹${amt} added successfully to your LocalPro Wallet!`);
      setTopUpModal(false);
      loadFinancials();
    } catch (err) {
      alert(err.message || 'Top-up failed');
    } finally {
      setTopUpLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '24px 20px 90px 20px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 900, color: 'var(--text-main)', marginBottom: '20px' }}>
        My Account & Financial Hub
      </h1>

      {/* User Profile Card */}
      <div className="card" style={{ padding: '20px', marginBottom: '20px', position: 'relative' }}>
        <button
          onClick={() => setIsEditing(!isEditing)}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'var(--primary-light)',
            border: 'none',
            borderRadius: 'var(--radius-full)',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)',
            cursor: 'pointer'
          }}
          title="Edit Profile"
        >
          <Edit3 size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #6366f1)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 900, flexShrink: 0 }}>
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '2px' }}>
              {user?.name}
            </h2>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>
              {user?.email} • {user?.phone || '+91 98765 43210'}
            </div>
            <span className="badge badge-primary">
              {user?.role} ACCOUNT
            </span>
          </div>
        </div>
      </div>

      {/* Customer Financial Hub: Wallet & App Coins */}
      {user?.role === 'CUSTOMER' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          {/* LocalPro Cash & Refund Wallet */}
          <div className="card" style={{ padding: '20px', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38bdf8' }}>
                  <Wallet size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800 }}>LocalPro Wallet</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Instant Checkout & Refunds</div>
                </div>
              </div>
              <button
                onClick={() => setLedgerModal(true)}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#cbd5e1', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <History size={12} /> Ledger
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Available Balance</div>
              <div style={{ fontSize: '28px', fontWeight: 900, color: '#38bdf8' }}>
                ₹{wallet?.totalBalance != null ? wallet.totalBalance : '1,250.00'}
              </div>
            </div>

            {/* Sub balances */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '10px', marginBottom: '16px', fontSize: '11px' }}>
              <div>
                <div style={{ color: '#94a3b8' }}>Cash</div>
                <div style={{ fontWeight: 800, color: '#fff' }}>₹{wallet?.cashBalance != null ? wallet.cashBalance : '1,000.00'}</div>
              </div>
              <div>
                <div style={{ color: '#94a3b8' }}>Refund</div>
                <div style={{ fontWeight: 800, color: '#4ade80' }}>₹{wallet?.refundBalance != null ? wallet.refundBalance : '0.00'}</div>
              </div>
              <div>
                <div style={{ color: '#94a3b8' }}>Promo</div>
                <div style={{ fontWeight: 800, color: '#f59e0b' }}>₹{wallet?.promotionalBalance != null ? wallet.promotionalBalance : '250.00'}</div>
              </div>
            </div>

            <button
              onClick={() => setTopUpModal(true)}
              style={{ width: '100%', padding: '10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 800, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              <PlusCircle size={16} /> Add Money to Wallet
            </button>
          </div>

          {/* App Loyalty Coins Widget */}
          <div className="card" style={{ padding: '20px', background: 'linear-gradient(135deg, #78350f 0%, #451a03 100%)', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
                  <Coins size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800 }}>App Loyalty Coins</div>
                  <div style={{ fontSize: '11px', color: '#fde68a' }}>Earn 5 Coins per ₹100 Spent</div>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: '#fde68a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Redeemable Coins</div>
              <div style={{ fontSize: '28px', fontWeight: 900, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>{coinWallet?.availableCoins != null ? coinWallet.availableCoins : 150}</span>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#fef3c7' }}>(₹{coinWallet?.availableCoins != null ? coinWallet.availableCoins : 150} value)</span>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.08)', padding: '12px', borderRadius: '10px', fontSize: '12px', lineHeight: 1.4, color: '#fef3c7' }}>
              🪙 <strong>Redemption Policy:</strong> Use up to 20% of service value using App Coins on checkout. Coins never expire.
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Form Modal / Inline */}
      {isEditing && (
        <div className="card" style={{ padding: '20px', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '16px' }}>Edit Profile Information</h3>
          <form onSubmit={handleSaveProfile}>
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Contact Phone</label>
              <input
                type="text"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Default Service Address</label>
              <input
                type="text"
                className="form-control"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="form-control"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Pincode</label>
                <input
                  type="text"
                  className="form-control"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn btn-primary" style={{ flex: 2 }}>
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Menu Options List */}
      <div className="card" style={{ padding: '6px 0', marginBottom: '24px' }}>
        {user?.role === 'PROVIDER' && (
          <div
            onClick={() => navigate('/provider/dashboard')}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Briefcase size={18} color="var(--primary)" />
              <span style={{ fontSize: '14px', fontWeight: 600 }}>Provider Management Hub</span>
            </div>
            <ChevronRight size={18} color="var(--text-light)" />
          </div>
        )}

        {user?.role === 'ADMIN' && (
          <div
            onClick={() => navigate('/admin/dashboard')}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Shield size={18} color="var(--primary)" />
              <span style={{ fontSize: '14px', fontWeight: 600 }}>Admin Master Dashboard</span>
            </div>
            <ChevronRight size={18} color="var(--text-light)" />
          </div>
        )}

        <div
          onClick={() => navigate('/bookings')}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <User size={18} color="var(--primary)" />
            <span style={{ fontSize: '14px', fontWeight: 600 }}>Booking History</span>
          </div>
          <ChevronRight size={18} color="var(--text-light)" />
        </div>

        <div
          onClick={() => navigate('/notifications')}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Mail size={18} color="var(--primary)" />
            <span style={{ fontSize: '14px', fontWeight: 600 }}>Notifications & Alerts</span>
          </div>
          <ChevronRight size={18} color="var(--text-light)" />
        </div>
      </div>

      {/* Top-up Modal */}
      {topUpModal && (
        <div className="bottom-sheet-backdrop" onClick={() => setTopUpModal(false)}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', margin: '0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Top Up LocalPro Wallet</h3>
              <button onClick={() => setTopUpModal(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <form onSubmit={handleTopUpSubmit}>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Select or Enter Amount (₹)</label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                  {['200', '500', '1000', '2000'].map(val => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setTopUpAmount(val)}
                      style={{ flex: 1, padding: '8px', borderRadius: '8px', border: topUpAmount === val ? '2px solid var(--primary)' : '1px solid #cbd5e1', background: topUpAmount === val ? 'var(--primary-light)' : '#fff', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}
                    >
                      ₹{val}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  className="form-control"
                  value={topUpAmount}
                  onChange={e => setTopUpAmount(e.target.value)}
                  min="100"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '18px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Payment Method</label>
                <select className="form-control" value={topUpMethod} onChange={e => setTopUpMethod(e.target.value)}>
                  <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                  <option value="NET_BANKING">Net Banking (Instant)</option>
                  <option value="DEBIT_CARD">Debit / Credit Card</option>
                </select>
              </div>

              <button type="submit" disabled={topUpLoading} className="btn btn-primary btn-block">
                {topUpLoading ? 'Processing Payment...' : `Top Up ₹${topUpAmount} Now`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Ledger Modal */}
      {ledgerModal && (
        <div className="bottom-sheet-backdrop" onClick={() => setLedgerModal(false)}>
          <div className="bottom-sheet-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px', margin: '0 auto', background: '#fff', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Wallet Transaction Ledger</h3>
              <button onClick={() => setLedgerModal(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '350px', overflowY: 'auto' }}>
              {wallet?.transactions && wallet.transactions.length > 0 ? (
                wallet.transactions.map((tx) => (
                  <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', fontSize: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{tx.description}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : 'Recent'} • {tx.type}</div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '14px', color: tx.type === 'CREDIT' ? '#16a34a' : '#dc2626' }}>
                      {tx.type === 'CREDIT' ? '+' : '-'}₹{tx.amount}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Welcome bonus ₹250 promotional credit applied to your wallet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Logout Action */}
      <button
        onClick={logout}
        className="btn btn-danger btn-block"
      >
        <LogOut size={18} />
        <span>Log Out</span>
      </button>
    </div>
  );
};
