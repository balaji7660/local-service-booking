import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertCircle, Clock, CheckCircle2, ChevronRight, Wrench, FileText, Send, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { warrantiesApi } from '../services/api';

export const WarrantyHubPage = () => {
  const { user } = useAuth();
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Claim Modal
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [claimDesc, setClaimDesc] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadWarranties = async () => {
    setLoading(true);
    try {
      const res = await warrantiesApi.getMyWarranties();
      setWarranties(res.data || []);
    } catch (err) {
      console.error('Failed to load warranties', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWarranties();
  }, []);

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!selectedWarranty) return;
    setSubmitting(true);
    try {
      await warrantiesApi.claimWarranty(selectedWarranty.id, {
        issueDescription: claimDesc,
        photoProofUrl: photoUrl
      });
      alert('Warranty claim submitted! Our quality team and your provider will arrange a priority re-inspection at zero cost.');
      setSelectedWarranty(null);
      setClaimDesc('');
      setPhotoUrl('');
      loadWarranties();
    } catch (err) {
      alert(err.message || 'Failed to submit warranty claim');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '24px 20px 90px 20px' }}>
      {/* Header Banner */}
      <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)', color: '#fff', borderRadius: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '12px' }}>
            <ShieldCheck size={28} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 900, letterSpacing: '-0.5px' }}>30-Day LocalPro Warranty Shield</h1>
            <p style={{ fontSize: '13px', color: '#d1fae5' }}>
              Every completed service is backed by our 100% free rework and repeat service guarantee.
            </p>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
        Active Protected Services ({warranties.length})
      </h2>

      {warranties.length === 0 ? (
        <div className="card" style={{ padding: '48px 24px', textAlign: 'center', background: '#fff' }}>
          <ShieldCheck size={48} color="#059669" style={{ margin: '0 auto 12px auto', opacity: 0.8 }} />
          <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>Zero Active Warranties</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto' }}>
            Complete your next verified home service booking to automatically receive an electronic 30-day LocalPro Warranty Shield certificate.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
          {warranties.map((w) => (
            <div key={w.id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span className={`badge ${w.status === 'ACTIVE' ? 'badge-success' : 'badge-warning'}`}>
                    🛡️ {w.status}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Booking #{w.bookingId}
                  </span>
                </div>

                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
                  {w.serviceName}
                </h3>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  Serviced by: <strong>{w.providerBusinessName}</strong>
                </div>

                <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Coverage:</span>
                    <strong>30 Days Full Coverage</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Valid Until:</span>
                    <strong style={{ color: '#059669' }}>{w.validUntil}</strong>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                {w.status === 'ACTIVE' ? (
                  <button
                    onClick={() => setSelectedWarranty(w)}
                    className="btn btn-primary btn-block"
                    style={{ fontSize: '13px', background: '#059669' }}
                  >
                    Claim Free Warranty Service
                  </button>
                ) : (
                  <div style={{ textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#d97706', padding: '6px' }}>
                    Claim Currently In Review / Scheduled
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Claim Modal */}
      {selectedWarranty && (
        <div className="bottom-sheet-backdrop" onClick={() => setSelectedWarranty(null)}>
          <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px', margin: '0 auto', background: '#fff', borderRadius: '24px', padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, marginBottom: '4px' }}>
              Claim Warranty Re-service
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Booking #{selectedWarranty.bookingId} — {selectedWarranty.serviceName}
            </p>

            <form onSubmit={handleClaimSubmit}>
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Describe Reoccurring Issue</label>
                <textarea
                  rows={4}
                  className="form-control"
                  style={{ height: 'auto', padding: '10px' }}
                  value={claimDesc}
                  onChange={(e) => setClaimDesc(e.target.value)}
                  placeholder="Explain what is not working properly following the service..."
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '18px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Photo Proof URL (Optional)</label>
                <input
                  type="url"
                  className="form-control"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setSelectedWarranty(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary" style={{ flex: 2, background: '#059669' }}>
                  {submitting ? 'Submitting Claim...' : 'Dispatch Free Warranty Tech'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
