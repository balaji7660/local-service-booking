import React, { useState } from 'react';
import {
  Sparkles, X, Send, Bot, MessageSquare, AlertTriangle, ShieldCheck,
  CheckCircle, ArrowRight, Star, DollarSign, Wrench
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { aiApi } from '../services/api';

export const AiAssistantWidget = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('diagnose'); // 'diagnose' or 'chat'

  // Diagnose Mode State
  const [symptoms, setSymptoms] = useState('');
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState(null);

  // Chat Mode State
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am your 24/7 LocalPro AI Assistant. How can I assist you with your home services today?'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [quickActions, setQuickActions] = useState([
    'Where is my Start OTP?',
    'How do Warranties work?',
    'Diagnose AC Problem',
    'Check Wallet Balance'
  ]);

  const handleRunDiagnosis = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return;
    setDiagnosing(true);
    setDiagnosisResult(null);
    try {
      const res = await aiApi.diagnose(symptoms);
      setDiagnosisResult(res.data);
    } catch (err) {
      alert(err.message || 'Failed to diagnose symptoms');
    } finally {
      setDiagnosing(false);
    }
  };

  const handleSendMessage = async (messageText) => {
    const textToSend = messageText || chatInput;
    if (!textToSend.trim()) return;

    const userMsg = { sender: 'user', text: textToSend };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await aiApi.chat(textToSend);
      setChatMessages(prev => [...prev, { sender: 'ai', text: res.data.reply }]);
      if (res.data.quickActions && res.data.quickActions.length > 0) {
        setQuickActions(res.data.quickActions);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an issue reaching the assistant. Please try again.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 999,
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
          color: '#fff',
          border: 'none',
          borderRadius: '999px',
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: 800,
          fontSize: '13px',
          boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.5), 0 8px 10px -6px rgba(79, 70, 229, 0.5)',
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out'
        }}
      >
        <Sparkles size={16} /> Ask LocalPro AI
      </button>

      {/* Modal Dialog */}
      {isOpen && (
        <div className="bottom-sheet-backdrop" onClick={() => setIsOpen(false)}>
          <div
            className="bottom-sheet-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '520px',
              margin: '0 auto',
              background: '#fff',
              borderRadius: '24px',
              padding: '24px',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', padding: '8px', borderRadius: '10px', color: '#fff' }}>
                  <Bot size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 900, margin: 0 }}>LocalPro AI Copilot</h3>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Smart Symptom Diagnosis & 24/7 Support</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Mode Tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', background: '#f8fafc', padding: '4px', borderRadius: '12px' }}>
              <button
                onClick={() => setActiveTab('diagnose')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === 'diagnose' ? '#fff' : 'transparent',
                  fontWeight: 800,
                  fontSize: '12px',
                  color: activeTab === 'diagnose' ? 'var(--primary)' : 'var(--text-muted)',
                  boxShadow: activeTab === 'diagnose' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                  cursor: 'pointer'
                }}
              >
                🔍 AI Symptom Diagnosis
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === 'chat' ? '#fff' : 'transparent',
                  fontWeight: 800,
                  fontSize: '12px',
                  color: activeTab === 'chat' ? 'var(--primary)' : 'var(--text-muted)',
                  boxShadow: activeTab === 'chat' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                  cursor: 'pointer'
                }}
              >
                💬 24/7 Support Assistant
              </button>
            </div>

            {/* Tab 1: AI Diagnosis */}
            {activeTab === 'diagnose' && (
              <div style={{ overflowY: 'auto', flex: 1 }}>
                <form onSubmit={handleRunDiagnosis} style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
                    Describe Your Issue or Appliance Symptoms:
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      className="form-control"
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder="e.g. Split AC blowing warm air and making vibrating noise..."
                      required
                    />
                    <button type="submit" disabled={diagnosing} className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                      {diagnosing ? 'Analyzing...' : 'Diagnose'}
                    </button>
                  </div>
                </form>

                {/* Quick Symptom Chips */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                  {['AC not cooling', 'Kitchen pipe leak', 'Power MCB tripped', 'Sofa deep clean'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setSymptoms(chip)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: '#f1f5f9',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Diagnosis Result Card */}
                {diagnosisResult && (
                  <div className="card" style={{ padding: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className={`badge ${diagnosisResult.urgencyLevel === 'HIGH' ? 'badge-danger' : 'badge-primary'}`}>
                        {diagnosisResult.urgencyLevel} Priority
                      </span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                        Category: {diagnosisResult.suggestedCategoryName}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
                      Recommended: {diagnosisResult.suggestedServiceName}
                    </h4>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                      {diagnosisResult.aiRecommendationSummary}
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', background: '#fff', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '12px' }}>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Estimated Cost:</div>
                        <strong style={{ color: '#16a34a', fontSize: '14px' }}>
                          ₹{diagnosisResult.estimatedCostMin} - ₹{diagnosisResult.estimatedCostMax}
                        </strong>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Est. Duration:</div>
                        <strong>~{diagnosisResult.estimatedDurationMinutes} mins</strong>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate(`/search?category=${diagnosisResult.suggestedCategoryId}`);
                      }}
                      className="btn btn-primary btn-block"
                      style={{ fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      Browse Certified Specialists <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: AI Chat Assistant */}
            {activeTab === 'chat' && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '380px' }}>
                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '4px' }}>
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '82%',
                        background: m.sender === 'user' ? 'var(--primary)' : '#f1f5f9',
                        color: m.sender === 'user' ? '#fff' : 'var(--text-main)',
                        padding: '10px 14px',
                        borderRadius: m.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                        fontSize: '12px',
                        lineHeight: 1.4
                      }}
                    >
                      {m.text}
                    </div>
                  ))}
                  {chatLoading && (
                    <div style={{ alignSelf: 'flex-start', background: '#f1f5f9', padding: '8px 14px', borderRadius: '12px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      LocalPro AI is thinking...
                    </div>
                  )}
                </div>

                {/* Suggestion Chips */}
                <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', padding: '8px 0 6px 0' }}>
                  {quickActions.map((qa, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(qa)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: '#eef2ff',
                        color: 'var(--primary)',
                        border: 'none',
                        fontSize: '11px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        cursor: 'pointer'
                      }}
                    >
                      {qa}
                    </button>
                  ))}
                </div>

                {/* Input Row */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  style={{ display: 'flex', gap: '8px', marginTop: '6px' }}
                >
                  <input
                    type="text"
                    className="form-control"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask about OTP, warranties, refunds..."
                  />
                  <button type="submit" disabled={chatLoading} className="btn btn-primary" style={{ padding: '0 16px' }}>
                    <Send size={15} />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
