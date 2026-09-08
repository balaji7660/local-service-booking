import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck, FileText, CheckCircle2, XCircle, AlertTriangle, Eye,
  Search, Filter, Clock, UserCheck, ShieldAlert, Award, RefreshCw,
  Calendar, Check, X, ArrowRight, ExternalLink, Send
} from 'lucide-react';
import { verificationApi } from '../services/api';

export const VerificationPortalPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('queue');
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDocPreview, setSelectedDocPreview] = useState(null);
  const [rejectReasonModal, setRejectReasonModal] = useState(false);
  const [selectedDocForAction, setSelectedDocForAction] = useState(null);
  const [rejectReason, setRejectReason] = useState('Unclear / Blur image scan');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const loadApplications = async () => {
    setLoading(true);
    try {
      const res = await verificationApi.getApplications();
      const list = res.data || [];
      setApplications(list);
      if (list.length > 0) setSelectedApp(list[0]);
    } catch (err) {
      console.error('Failed to load verification applications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleApproveDoc = async (docId) => {
    if (!selectedApp) return;
    const rawDocId = docId.toString().replace('DOC-', '');
    const updatedDocs = selectedApp.documents.map(d => d.id === docId ? { ...d, status: 'VERIFIED' } : d);
    const updatedApp = {
      ...selectedApp,
      documents: updatedDocs,
      verificationHistory: [
        ...selectedApp.verificationHistory,
        { date: 'Just now', action: `Document ${docId} Approved`, agent: user?.name || 'Verification Agent' }
      ]
    };
    setApplications(applications.map(a => a.id === selectedApp.id ? updatedApp : a));
    setSelectedApp(updatedApp);
    showToast('✅ Document marked as Verified');

    try {
      await verificationApi.approveDoc(rawDocId);
    } catch (e) {
      console.error('Failed to persist document approval', e);
    }
  };

  const handleRejectDoc = async () => {
    if (!selectedDocForAction || !selectedApp) return;
    const rawDocId = selectedDocForAction.id.toString().replace('DOC-', '');
    const updatedDocs = selectedApp.documents.map(d => d.id === selectedDocForAction.id ? { ...d, status: 'REJECTED', reviewerNotes: rejectReason } : d);
    const updatedApp = {
      ...selectedApp,
      stage: 'RESUBMISSION_REQUIRED',
      documents: updatedDocs,
      verificationHistory: [
        ...selectedApp.verificationHistory,
        { date: 'Just now', action: `Document ${selectedDocForAction.id} Rejected (${rejectReason})`, agent: user?.name || 'Verification Agent' }
      ]
    };
    setApplications(applications.map(a => a.id === selectedApp.id ? updatedApp : a));
    setSelectedApp(updatedApp);
    setRejectReasonModal(false);
    showToast(`⚠️ Document rejected. Resubmission notification sent to provider`);

    try {
      await verificationApi.rejectDoc(rawDocId, rejectReason);
    } catch (e) {
      console.error('Failed to persist document rejection', e);
    }
  };

  const handleFinalApproveProvider = async () => {
    if (!selectedApp) return;
    const updatedApp = {
      ...selectedApp,
      stage: 'APPROVED',
      verificationHistory: [
        ...selectedApp.verificationHistory,
        { date: 'Just now', action: 'Final Verification Approved. Blue Shield Badge Issued', agent: user?.name || 'Verification Agent' }
      ]
    };
    setApplications(applications.map(a => a.id === selectedApp.id ? updatedApp : a));
    setSelectedApp(updatedApp);
    showToast(`🎉 Provider ${selectedApp.providerName} APPROVED & Live on Marketplace!`);

    try {
      await verificationApi.makeDecision(selectedApp.providerId, 'APPROVED');
    } catch (e) {
      console.error('Failed to persist provider decision', e);
    }
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 16px', minHeight: '90vh' }}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
          background: '#0f172a', color: '#fff', padding: '12px 20px', borderRadius: '10px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: '10px',
          borderLeft: '4px solid #8b5cf6', animation: 'fadeIn 0.2s ease-out'
        }}>
          <ShieldCheck size={18} color="#a78bfa" />
          <span style={{ fontSize: '13px', fontWeight: 600 }}>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #6d28d9 0%, #7c3aed 50%, #a78bfa 100%)',
        borderRadius: '20px', padding: '24px 32px', color: '#ffffff', marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(124, 58, 237, 0.25)', display: 'flex', flexWrap: 'wrap',
        justifyContent: 'space-between', alignItems: 'center', gap: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)'
          }}>
            <ShieldCheck size={32} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Verification & Trust HQ 🛡️</h1>
              <span style={{ background: '#ede9fe', color: '#6d28d9', fontSize: '11px', fontWeight: 800, padding: '3px 10px', borderRadius: '20px' }}>
                TRUST WORKFLOW ACTIVE
              </span>
            </div>
            <p style={{ margin: '4px 0 0 0', opacity: 0.9, fontSize: '13px' }}>
              Provider Identity Vetting • Trade License Audits • Police Background & Certificate Tracking
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.15)', padding: '6px', borderRadius: '12px' }}>
          {[
            { id: 'queue', label: 'Verification Queue' },
            { id: 'expiring', label: 'Expiring Documents (18)' },
            { id: 'audit', label: 'Audit Trail' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                background: activeTab === tab.id ? '#fff' : 'transparent',
                color: activeTab === tab.id ? '#6d28d9' : '#fff',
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
          { label: 'Pending Applications', val: '14', change: '4 high priority', icon: Clock, color: '#a78bfa', bg: 'rgba(167, 139, 250, 0.15)' },
          { label: 'Approved This Week', val: '48', change: '89.4% approval rate', icon: UserCheck, color: '#34d399', bg: 'rgba(52, 211, 153, 0.15)' },
          { label: 'Document Resubmissions', val: '6', change: 'Awaiting provider reply', icon: AlertTriangle, color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.15)' },
          { label: 'Expiring Certs (<30d)', val: '18', change: 'Auto-reminders sent', icon: Calendar, color: '#f87171', bg: 'rgba(248, 113, 113, 0.15)' },
          { label: 'Avg Vetting Speed', val: '4.2 hrs', change: 'Target: < 12 hrs', icon: ShieldCheck, color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' }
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
              <div style={{ fontSize: '11px', fontWeight: 700, color: kpi.color }}>{kpi.change}</div>
            </div>
          </div>
        ))}
      </div>

      {/* WORKBENCH: SPLIT QUEUE & REVIEW PANE */}
      {activeTab === 'queue' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(340px, 420px) 1fr', gap: '20px' }}>
          
          {/* LEFT APPLICATION QUEUE */}
          <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '16px', display: 'flex', flexDirection: 'column', height: '760px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>
              Applications Queue ({applications.length})
            </h2>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {applications.map(app => {
                const isSelected = selectedApp?.id === app.id;
                return (
                  <div
                    key={app.id}
                    onClick={() => setSelectedApp(app)}
                    style={{
                      padding: '14px', borderRadius: '12px', cursor: 'pointer',
                      border: isSelected ? '2px solid #7c3aed' : '1px solid var(--border-subtle)',
                      background: isSelected ? 'rgba(124, 58, 237, 0.15)' : 'var(--bg-main)',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 800, color: '#7c3aed' }}>{app.id}</span>
                      <span style={{
                        fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px',
                        background: app.stage === 'APPROVED' ? 'rgba(16, 185, 129, 0.15)' : app.stage === 'RESUBMISSION_REQUIRED' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                        color: app.stage === 'APPROVED' ? '#10b981' : app.stage === 'RESUBMISSION_REQUIRED' ? '#ef4444' : '#f59e0b'
                      }}>
                        {app.stage}
                      </span>
                    </div>

                    <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-main)' }}>{app.providerName}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      {app.businessName} • <b style={{ color: 'var(--text-main)' }}>{app.category}</b> ({app.experience})
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                      <span>📍 {app.city}</span>
                      <span>⏱️ {app.appliedAgo}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT DETAILED AUDIT WORKBENCH */}
          {selectedApp && (
            <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-subtle)', padding: '24px', display: 'flex', flexDirection: 'column', height: '760px', overflowY: 'auto' }}>
              
              {/* Application Top Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '16px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '20px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>{selectedApp.providerName}</h2>
                    <span style={{ fontSize: '12px', fontWeight: 800, padding: '3px 10px', borderRadius: '20px', background: 'rgba(124, 58, 237, 0.15)', color: '#7c3aed' }}>
                      {selectedApp.category} Expert
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Business: <b style={{ color: 'var(--text-main)' }}>{selectedApp.businessName}</b> • Phone: <b style={{ color: 'var(--text-main)' }}>{selectedApp.phone}</b> • Email: <b style={{ color: 'var(--text-main)' }}>{selectedApp.email}</b>
                  </div>
                </div>

                {selectedApp.stage !== 'APPROVED' ? (
                  <button
                    onClick={handleFinalApproveProvider}
                    style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#059669', color: '#fff', fontWeight: 800, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <CheckCircle2 size={16} /> Finalize & Approve Pro
                  </button>
                ) : (
                  <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '8px 16px', borderRadius: '10px', fontWeight: 800, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={18} /> Verified & Live
                  </div>
                )}
              </div>

              {/* Submitted Documents Inspection Grid */}
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '14px' }}>
                Submitted Compliance Documents ({selectedApp.documents.length})
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginBottom: '24px' }}>
                {selectedApp.documents.map(doc => (
                  <div key={doc.id} style={{ border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '16px', background: 'var(--bg-main)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)' }}>{doc.type}</span>
                      <span style={{
                        fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '12px',
                        background: doc.status === 'VERIFIED' ? 'rgba(16, 185, 129, 0.15)' : doc.status === 'REJECTED' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                        color: doc.status === 'VERIFIED' ? '#10b981' : doc.status === 'REJECTED' ? '#ef4444' : '#f59e0b'
                      }}>
                        {doc.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Doc Identifier: <b style={{ color: 'var(--text-main)' }}>{doc.number}</b></div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>Validity: {doc.expiry}</div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => setSelectedDocPreview(doc)}
                        style={{ flex: 1, padding: '6px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-card)', color: 'var(--text-main)', fontSize: '11px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                      >
                        <Eye size={13} /> Preview
                      </button>

                      {doc.status !== 'VERIFIED' && (
                        <>
                          <button
                            onClick={() => handleApproveDoc(doc.id)}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#059669', color: '#fff', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => { setSelectedDocForAction(doc); setRejectReasonModal(true); }}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Verification Audit Timeline */}
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>Verification Audit Trail</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {selectedApp.verificationHistory.map((h, i) => (
                  <div key={i} style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{h.action}</span>
                      <span style={{ color: 'var(--text-muted)', marginLeft: '8px' }}>by {h.agent}</span>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{h.date}</span>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      )}

      {/* REJECT MODAL */}
      {rejectReasonModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '24px', width: '440px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', marginBottom: '12px' }}>
              Reject Document: {selectedDocForAction?.type}
            </h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>
              Select reason for rejection. An automated SMS & App notification will be sent to the provider requesting a clean resubmission.
            </p>

            <select
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="form-control"
              style={{ width: '100%', marginBottom: '20px' }}
            >
              <option value="Unclear / Blur image scan">Unclear / Blur image scan</option>
              <option value="Document Expired / Past validity date">Document Expired / Past validity date</option>
              <option value="Name / Address mismatch with profile">Name / Address mismatch with profile</option>
              <option value="Incomplete pages / Missing signature">Incomplete pages / Missing signature</option>
              <option value="Invalid Certificate Authority">Invalid Certificate Authority</option>
            </select>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setRejectReasonModal(false)}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', background: 'rgba(30, 41, 59, 0.8)', color: '#f8fafc', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleRejectDoc}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#dc2626', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DOCUMENT PREVIEW MODAL */}
      {selectedDocPreview && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '24px', width: '560px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>{selectedDocPreview.type} - Inspection</h3>
              <button onClick={() => setSelectedDocPreview(null)} style={{ border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            
            <div style={{ height: '320px', background: '#070a12', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: '16px' }}>
              <img src={selectedDocPreview.previewUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop'} alt="Doc" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>
              Number: <b style={{ color: '#ffffff' }}>{selectedDocPreview.number}</b> • Expiry: <b style={{ color: '#ffffff' }}>{selectedDocPreview.expiry}</b>
            </div>

            <button
              onClick={() => setSelectedDocPreview(null)}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: 'none', background: '#7c3aed', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default VerificationPortalPage;
