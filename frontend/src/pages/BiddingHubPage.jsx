import React, { useState, useEffect } from 'react';
import {
  Gavel, Plus, DollarSign, Clock, Calendar, MapPin, CheckCircle,
  AlertCircle, ChevronRight, Shield, Star, Filter, ArrowRight, User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { biddingApi, serviceApi } from '../services/api';

export const BiddingHubPage = () => {
  const { user } = useAuth();
  const isProvider = user?.role === 'PROVIDER';

  const [categories, setCategories] = useState([]);
  const [openRequirements, setOpenRequirements] = useState([]);
  const [myRequirements, setMyRequirements] = useState([]);
  const [selectedReq, setSelectedReq] = useState(null);
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Requirement Form Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    categoryId: '',
    title: '',
    description: '',
    preferredDate: '',
    preferredTimeSlot: '10:00 - 12:00',
    maxBudget: '',
    serviceAddress: '',
    city: 'Hyderabad'
  });

  // Submit Quotation Modal (Provider)
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quoteTargetReq, setQuoteTargetReq] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    serviceCost: '',
    materialCost: '0',
    travelCost: '0',
    taxAmount: '0',
    discountAmount: '0',
    estimatedDurationHours: '2',
    notes: 'Includes standard 30-day service warranty'
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const catRes = await serviceApi.getCategories();
      setCategories(catRes.data || []);

      if (isProvider) {
        const openRes = await biddingApi.getOpenRequirements();
        setOpenRequirements(openRes.data || []);
      } else {
        const myRes = await biddingApi.getMyRequirements();
        setMyRequirements(myRes.data || []);
      }
    } catch (err) {
      console.error('Failed to load bidding data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Load quotes for a selected requirement
  const handleViewQuotes = async (req) => {
    setSelectedReq(req);
    try {
      const res = await biddingApi.getQuotations(req.id);
      setQuotations(res.data || []);
    } catch (err) {
      console.error('Failed to load quotations', err);
    }
  };

  // Customer creates a new requirement
  const handleCreateRequirement = async (e) => {
    e.preventDefault();
    try {
      await biddingApi.createRequirement({
        ...createForm,
        categoryId: Number(createForm.categoryId),
        maxBudget: createForm.maxBudget ? Number(createForm.maxBudget) : null
      });
      alert('Your service requirement has been broadcast to verified local providers!');
      setIsCreateModalOpen(false);
      setCreateForm({
        categoryId: '',
        title: '',
        description: '',
        preferredDate: '',
        preferredTimeSlot: '10:00 - 12:00',
        maxBudget: '',
        serviceAddress: '',
        city: 'Hyderabad'
      });
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to post requirement');
    }
  };

  // Provider submits quote
  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    try {
      await biddingApi.submitQuotation({
        requirementId: quoteTargetReq.id,
        serviceCost: Number(quoteForm.serviceCost),
        materialCost: Number(quoteForm.materialCost),
        travelCost: Number(quoteForm.travelCost),
        taxAmount: Number(quoteForm.taxAmount),
        discountAmount: Number(quoteForm.discountAmount),
        estimatedDurationHours: Number(quoteForm.estimatedDurationHours),
        notes: quoteForm.notes
      });
      alert('Your quotation has been sent to the customer!');
      setIsQuoteModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to submit quote');
    }
  };

  // Customer accepts a quote
  const handleAcceptQuote = async (quotationId) => {
    if (!window.confirm('Accept this quotation? Competing bids will expire and an official booking will be confirmed.')) return;
    try {
      await biddingApi.acceptQuotation(quotationId);
      alert('Quotation accepted! Official booking confirmed with Start & Completion OTPs.');
      setSelectedReq(null);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to accept quote');
    }
  };

  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '24px 20px 90px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 800, fontSize: '13px', textTransform: 'uppercase' }}>
            <Gavel size={16} /> Quotation & Bidding Marketplace
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px', marginTop: '2px' }}>
            {isProvider ? 'Open Job Leads & Quotations' : 'Custom Service Bidding Hub'}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            {isProvider
              ? 'Browse customer requests, submit itemized quotations, and win commercial contracts'
              : 'Post your custom service scope and receive competitive itemized bids from verified pros'}
          </p>
        </div>

        {!isProvider && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: 'var(--radius-md)' }}
          >
            <Plus size={16} /> Post Custom Service Lead
          </button>
        )}
      </div>

      {/* Customer Mode: My Posted Requirements */}
      {!isProvider && (
        <div>
          {myRequirements.length === 0 ? (
            <div className="card" style={{ padding: '48px 24px', textAlign: 'center', background: '#fff' }}>
              <Gavel size={48} color="var(--primary)" style={{ margin: '0 auto 14px auto', opacity: 0.8 }} />
              <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>No Active Service Leads</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 20px auto' }}>
                Have a unique repair, renovation, or bulk cleaning need? Post a requirement and get competing bids from top providers.
              </p>
              <button onClick={() => setIsCreateModalOpen(true)} className="btn btn-primary">
                Post First Service Lead
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              {myRequirements.map((r) => (
                <div key={r.id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <span className={`badge ${r.status === 'ACCEPTED' ? 'badge-success' : r.status === 'QUOTED' ? 'badge-primary' : 'badge-warning'}`}>
                        {r.status}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--primary)' }}>
                        {r.maxBudget ? `Budget: ₹${r.maxBudget}` : 'Open Budget'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
                      {r.title}
                    </h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                      {r.description}
                    </p>

                    <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div>📅 <strong>Preferred Date:</strong> {r.preferredDate} ({r.preferredTimeSlot})</div>
                      <div>📍 <strong>Address:</strong> {r.serviceAddress}</div>
                      <div>🏷️ <strong>Category:</strong> {r.categoryName}</div>
                    </div>
                  </div>

                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                      💬 {r.quotationsCount} {r.quotationsCount === 1 ? 'Bid Received' : 'Bids Received'}
                    </span>
                    <button
                      onClick={() => handleViewQuotes(r)}
                      className="btn btn-secondary"
                      style={{ fontSize: '12px', padding: '6px 14px' }}
                    >
                      Compare Bids
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Provider Mode: Open Job Leads */}
      {isProvider && (
        <div>
          {openRequirements.length === 0 ? (
            <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
              <AlertCircle size={44} color="var(--text-muted)" style={{ margin: '0 auto 12px auto' }} />
              <h3 style={{ fontSize: '17px', fontWeight: 800 }}>No Open Customer Leads Right Now</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Check back shortly! New customer custom requests appear here in real-time.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              {openRequirements.map((r) => (
                <div key={r.id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span className="badge badge-primary">{r.categoryName}</span>
                      <span style={{ fontSize: '13px', fontWeight: 800, color: '#16a34a' }}>
                        {r.maxBudget ? `Target: ₹${r.maxBudget}` : 'Negotiable'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>{r.title}</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                      {r.description}
                    </p>

                    <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div>👤 <strong>Customer:</strong> {r.customerName}</div>
                      <div>📅 <strong>Preferred:</strong> {r.preferredDate} ({r.preferredTimeSlot})</div>
                      <div>📍 <strong>Location:</strong> {r.city} • {r.serviceAddress}</div>
                    </div>
                  </div>

                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                    <button
                      onClick={() => {
                        setQuoteTargetReq(r);
                        setIsQuoteModalOpen(true);
                      }}
                      className="btn btn-primary btn-block"
                      style={{ fontSize: '13px' }}
                    >
                      Submit Custom Quotation
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Customer Modal: Compare Quotations */}
      {selectedReq && (
        <div className="bottom-sheet-backdrop" onClick={() => setSelectedReq(null)}>
          <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px', margin: '0 auto', background: '#fff', borderRadius: '24px', padding: '24px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 900 }}>Received Quotations for #{selectedReq.id}</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{selectedReq.title}</p>
              </div>
              <button onClick={() => setSelectedReq(null)} className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }}>Close</button>
            </div>

            {quotations.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                Waiting for providers to submit proposals...
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {quotations.map((q) => (
                  <div key={q.id} className="card" style={{ padding: '16px', border: q.status === 'ACCEPTED' ? '2px solid #16a34a' : '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <h4 style={{ fontSize: '15px', fontWeight: 800 }}>{q.providerBusinessName}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
                          <Star size={12} fill="#eab308" color="#eab308" /> {q.providerRating} • Estimated Duration: {q.estimatedDurationHours} hrs
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '20px', fontWeight: 900, color: 'var(--primary)' }}>₹{q.totalAmount}</div>
                        <span className={`badge ${q.status === 'ACCEPTED' ? 'badge-success' : 'badge-primary'}`}>{q.status}</span>
                      </div>
                    </div>

                    {/* Cost Breakdown */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px', fontSize: '11px', textAlign: 'center', margin: '10px 0' }}>
                      <div><strong>Labor:</strong> ₹{q.serviceCost}</div>
                      <div><strong>Parts:</strong> ₹{q.materialCost}</div>
                      <div><strong>Travel:</strong> ₹{q.travelCost}</div>
                      <div><strong>Tax:</strong> ₹{q.taxAmount}</div>
                    </div>

                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                      <strong>Provider Notes:</strong> "{q.notes}"
                    </p>

                    {selectedReq.status !== 'ACCEPTED' && q.status === 'SUBMITTED' && (
                      <button
                        onClick={() => handleAcceptQuote(q.id)}
                        className="btn btn-primary btn-block"
                        style={{ background: '#16a34a', fontSize: '13px' }}
                      >
                        Accept Quotation & Confirm Booking
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Customer Modal: Post Requirement */}
      {isCreateModalOpen && (
        <div className="bottom-sheet-backdrop" onClick={() => setIsCreateModalOpen(false)}>
          <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px', margin: '0 auto', background: '#fff', borderRadius: '24px', padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, marginBottom: '6px' }}>Post Service Requirement</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Broadcast your custom scope to all nearby verified service providers.
            </p>

            <form onSubmit={handleCreateRequirement}>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Service Category</label>
                <select
                  className="form-control"
                  value={createForm.categoryId}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, categoryId: e.target.value }))}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Job Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={createForm.title}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. 3BHK Deep Cleaning & Disinfection"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Detailed Scope & Symptoms</label>
                <textarea
                  rows={3}
                  className="form-control"
                  style={{ height: 'auto', padding: '10px' }}
                  value={createForm.description}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Explain exactly what needs to be fixed, cleaned or replaced..."
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Preferred Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={createForm.preferredDate}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, preferredDate: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Target Budget (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={createForm.maxBudget}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, maxBudget: e.target.value }))}
                    placeholder="Optional max limit"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Service Address</label>
                <input
                  type="text"
                  className="form-control"
                  value={createForm.serviceAddress}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, serviceAddress: e.target.value }))}
                  placeholder="e.g. Skyline Towers, Flat 804, Gachibowli"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                  Broadcast Lead to Pros
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Provider Modal: Submit Quotation */}
      {isQuoteModalOpen && quoteTargetReq && (
        <div className="bottom-sheet-backdrop" onClick={() => setIsQuoteModalOpen(false)}>
          <div className="bottom-sheet-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px', margin: '0 auto', background: '#fff', borderRadius: '24px', padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, marginBottom: '4px' }}>Submit Quotation</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Target: {quoteTargetReq.title} (Customer Budget: ₹{quoteTargetReq.maxBudget || 'Negotiable'})
            </p>

            <form onSubmit={handleSubmitQuote}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Service Labor Cost (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={quoteForm.serviceCost}
                    onChange={(e) => setQuoteForm(prev => ({ ...prev, serviceCost: e.target.value }))}
                    placeholder="e.g. 800"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Materials/Parts (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={quoteForm.materialCost}
                    onChange={(e) => setQuoteForm(prev => ({ ...prev, materialCost: e.target.value }))}
                    placeholder="0"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Travel / Logistics (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={quoteForm.travelCost}
                    onChange={(e) => setQuoteForm(prev => ({ ...prev, travelCost: e.target.value }))}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Estimated Hours</label>
                  <input
                    type="number"
                    className="form-control"
                    value={quoteForm.estimatedDurationHours}
                    onChange={(e) => setQuoteForm(prev => ({ ...prev, estimatedDurationHours: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 700 }}>Quotation Notes & Scope Breakdown</label>
                <textarea
                  rows={3}
                  className="form-control"
                  style={{ height: 'auto', padding: '10px' }}
                  value={quoteForm.notes}
                  onChange={(e) => setQuoteForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Detail what is included, warranty coverage, and arrival protocol..."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setIsQuoteModalOpen(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                  Submit Formal Quotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
