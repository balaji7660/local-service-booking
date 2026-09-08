import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Send, Search, Phone, Video,
  Check, CheckCheck, Paperclip, Smile, Mic, Clock, MessageSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { bookingApi } from '../services/api';

/* ── Seed conversations from bookings ─────────────── */
const PROVIDER_AVATARS = {
  'VoltCraft': { emoji: '⚡', color: '#f59e0b', bg: '#fef3c7' },
  'AquaFlow':  { emoji: '🔧', color: '#3b82f6', bg: '#dbeafe' },
  'SparkleNest':{ emoji: '✨', color: '#8b5cf6', bg: '#ede9fe' },
  'CoolBreeze':{ emoji: '❄️', color: '#06b6d4', bg: '#cffafe' },
  default:     { emoji: '🛠️', color: '#64748b', bg: '#f1f5f9' },
};

const QUICK_REPLIES = [
  "On my way! 🚗",
  "Running 10 mins late",
  "Reached your location",
  "Please share exact address",
  "Work completed ✅",
  "Payment received, thank you!",
];

const SEED_MESSAGES = [
  [
    { from: 'provider', text: 'Hello! I have confirmed your booking. I will be at your location on time.', time: '09:15', read: true },
    { from: 'customer', text: 'Great, I will be home. Please call before you arrive.', time: '09:18', read: true },
    { from: 'provider', text: 'Sure, no problem! My contact number is +91 98765 43210.', time: '09:20', read: true },
    { from: 'provider', text: 'On my way! 🚗', time: '09:55', read: true },
    { from: 'customer', text: 'Okay, see you soon!', time: '09:57', read: true },
  ],
  [
    { from: 'provider', text: 'Hi there! Your AC service is scheduled for tomorrow at 2 PM.', time: 'Yesterday', read: true },
    { from: 'customer', text: 'Can you come at 3 PM instead?', time: 'Yesterday', read: true },
    { from: 'provider', text: 'Absolutely! Adjusted to 3 PM. See you then 👍', time: 'Yesterday', read: true },
  ],
  [
    { from: 'provider', text: 'Booking confirmed ✅ I will bring all necessary tools and cleaning supplies.', time: '2 days ago', read: true },
    { from: 'customer', text: 'Please focus on the bathroom tiles as well.', time: '2 days ago', read: true },
    { from: 'provider', text: 'Of course! Deep bathroom cleaning is included in your package.', time: '2 days ago', read: true },
    { from: 'customer', text: 'Perfect, thanks!', time: '2 days ago', read: true },
  ],
];

function getAvatar(name) {
  for (const [key, val] of Object.entries(PROVIDER_AVATARS)) {
    if (name?.includes(key)) return val;
  }
  return PROVIDER_AVATARS.default;
}

export const MessagingPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [loading, setLoading]         = useState(true);
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv]   = useState(null);
  const [messages, setMessages]       = useState([]);
  const [input, setInput]             = useState('');
  const [searchQ, setSearchQ]         = useState('');
  const messagesEndRef                = useRef(null);

  /* load bookings → derive conversations */
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const profileId = user.profileId || user.userId || 1;
    bookingApi.getCustomerBookings(profileId)
      .then(res => {
        const bks = (res.data || []).filter(b => b.bookingStatus !== 'CANCELLED');

        const seen = new Set();
        const convs = [];
        bks.forEach((b, i) => {
          const key = b.providerBusinessName;
          if (!seen.has(key)) {
            seen.add(key);
            const seedIdx = convs.length % SEED_MESSAGES.length;
            const seed = SEED_MESSAGES[seedIdx];
            const last = seed[seed.length - 1];
            convs.push({
              id: b.id,
              providerId: b.providerId,
              providerName: b.providerBusinessName,
              service: b.serviceName,
              bookingDate: b.bookingDate,
              status: b.bookingStatus,
              lastMsg: last.text,
              lastTime: last.time,
              unread: i === 0 ? 1 : 0,
              seed: seedIdx,
              avatar: getAvatar(b.providerBusinessName),
            });
          }
        });
        setConversations(convs);

        // default select first or matched
        const pName = searchParams.get('provider');
        let selected = convs[0];
        if (pName) {
          const found = convs.find(c => c.providerName.includes(pName));
          if (found) selected = found;
        }
        if (selected) {
          selectConversation(selected, convs);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const selectConversation = (conv, list = conversations) => {
    const msgs = (SEED_MESSAGES[conv.seed || 0] || []).map((m, i) => ({ ...m, id: i }));
    setMessages(msgs);
    setActiveConv({ ...conv, unread: 0 });
    setConversations(list.map(c => c.id === conv.id ? { ...c, unread: 0 } : c));
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
  };

  const sendMessage = () => {
    if (!input.trim() || !activeConv) return;
    const msg = {
      id: Date.now(),
      from: 'customer',
      text: input.trim(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setMessages(prev => [...prev, msg]);
    setInput('');
    setConversations(prev => prev.map(c => c.id === activeConv.id ? { ...c, lastMsg: msg.text, lastTime: msg.time } : c));
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);

    // simulated provider response
    const replies = [
      'Got it, thank you! 👍',
      'Sure, I am on it!',
      'On my way! 🚗 ETA: 15 minutes',
      'Work completed ✅ Please confirm in your app.',
      'Thank you! Let me know if you need anything else.',
    ];
    setTimeout(() => {
      const reply = {
        id: Date.now() + 1,
        from: 'provider',
        text: replies[Math.floor(Math.random() * replies.length)],
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        read: false
      };
      setMessages(prev => [...prev, reply]);
      setConversations(prev => prev.map(c => c.id === activeConv.id ? { ...c, lastMsg: reply.text, lastTime: reply.time } : c));
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }, 1000);
  };

  const filtered = conversations.filter(c => c.providerName.toLowerCase().includes(searchQ.toLowerCase()));

  return (
    <div style={{ padding: '24px', height: 'calc(100vh - 40px)', display: 'flex', flexDirection: 'column' }}>
      {/* Page Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
            Provider Messages
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Direct communication with your assigned service technicians
          </p>
        </div>
      </div>

      {/* Desktop 2-Column Chat Container */}
      <div style={{
        flex: 1,
        background: '#ffffff',
        borderRadius: '20px',
        border: '1.5px solid #e2e8f0',
        display: 'grid',
        gridTemplateColumns: '360px 1fr',
        overflow: 'hidden',
        boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
        minHeight: 0
      }}>

        {/* ─── LEFT COLUMN: CONVERSATION LIST ─── */}
        <div style={{ borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', background: '#ffffff' }}>
          {/* Search Box */}
          <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Search size={16} color="#64748b" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search conversations..."
                style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '13px', color: '#0f172a' }}
              />
            </div>
          </div>

          {/* List items */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[1, 2, 3].map(i => (
                  <div key={i} className="skeleton" style={{ height: '70px', borderRadius: '12px' }} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                <MessageSquare size={32} style={{ margin: '0 auto 8px auto', opacity: 0.4 }} />
                <div style={{ fontSize: '14px', fontWeight: 600 }}>No conversations</div>
              </div>
            ) : (
              filtered.map((conv) => {
                const isSelected = activeConv?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => selectConversation(conv)}
                    style={{
                      padding: '16px',
                      borderBottom: '1px solid #f8fafc',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: isSelected ? '#eef2ff' : '#ffffff',
                      borderLeft: isSelected ? '4px solid #4f46e5' : '4px solid transparent',
                      transition: 'all 0.15s'
                    }}
                  >
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '14px',
                        background: conv.avatar.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px'
                      }}>
                        {conv.avatar.emoji}
                      </div>
                      <span style={{
                        position: 'absolute',
                        bottom: '-1px',
                        right: '-1px',
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: '#10b981',
                        border: '2px solid #ffffff'
                      }} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                        <span style={{ fontSize: '14px', fontWeight: isSelected ? 800 : 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {conv.providerName}
                        </span>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {conv.lastTime}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '190px' }}>
                          {conv.lastMsg}
                        </span>
                        {conv.unread > 0 && (
                          <span style={{
                            background: '#4f46e5',
                            color: '#ffffff',
                            borderRadius: '999px',
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '2px 6px'
                          }}>
                            {conv.unread}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>
                        {conv.service} · {conv.bookingDate}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ─── RIGHT COLUMN: ACTIVE CHAT WINDOW ─── */}
        {activeConv ? (
          <div style={{ display: 'flex', flexDirection: 'column', background: '#f8fafc', minHeight: 0 }}>
            {/* Chat Top Header */}
            <div style={{
              padding: '16px 24px',
              background: '#ffffff',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '14px',
                  background: activeConv.avatar.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px'
                }}>
                  {activeConv.avatar.emoji}
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>
                    {activeConv.providerName}
                  </h3>
                  <div style={{ fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                    Active Provider · {activeConv.service}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  onClick={() => navigate('/bookings')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '10px',
                    background: '#eef2ff',
                    color: '#4f46e5',
                    border: '1px solid #c7d2fe',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Track Booking #{activeConv.id}
                </button>
                <button
                  onClick={() => toast.info(`Connecting masked call with ${activeConv.providerName}...`)}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#f1f5f9',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#334155'
                  }}
                  title="Phone Call"
                >
                  <Phone size={16} />
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                <span style={{ background: '#e2e8f0', padding: '4px 14px', borderRadius: '999px', fontSize: '11px', color: '#475569', fontWeight: 600 }}>
                  Today · Encrypted Booking Chat
                </span>
              </div>

              {messages.map((msg) => {
                const isMe = msg.from === 'customer';
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      flexDirection: isMe ? 'row-reverse' : 'row',
                      alignItems: 'flex-end',
                      gap: '10px'
                    }}
                  >
                    {!isMe && (
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '10px',
                        background: activeConv.avatar.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        flexShrink: 0
                      }}>
                        {activeConv.avatar.emoji}
                      </div>
                    )}
                    <div style={{
                      maxWidth: '60%',
                      padding: '12px 18px',
                      borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      background: isMe ? 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' : '#ffffff',
                      color: isMe ? '#ffffff' : '#0f172a',
                      fontSize: '14px',
                      lineHeight: 1.5,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      border: isMe ? 'none' : '1px solid #e2e8f0'
                    }}>
                      {msg.text}
                      <div style={{
                        fontSize: '10px',
                        color: isMe ? 'rgba(255,255,255,0.7)' : '#94a3b8',
                        marginTop: '4px',
                        textAlign: 'right',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '3px'
                      }}>
                        {msg.time}
                        {isMe && <CheckCheck size={12} />}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies Strip */}
            <div style={{ padding: '0 24px 8px 24px', display: 'flex', gap: '8px', overflowX: 'auto' }}>
              {QUICK_REPLIES.map(q => (
                <button
                  key={q}
                  onClick={() => setInput(q)}
                  style={{
                    flexShrink: 0,
                    padding: '6px 14px',
                    borderRadius: '999px',
                    background: '#ffffff',
                    border: '1px solid #c7d2fe',
                    color: '#4338ca',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div style={{ padding: '16px 24px', background: '#ffffff', borderTop: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                flex: 1,
                background: '#f8fafc',
                border: '1.5px solid #e2e8f0',
                borderRadius: '14px',
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message to your provider..."
                  style={{
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    width: '100%',
                    fontSize: '14px',
                    color: '#0f172a'
                  }}
                />
              </div>

              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  background: input.trim() ? 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' : '#e2e8f0',
                  color: '#ffffff',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: input.trim() ? 'pointer' : 'default',
                  transition: 'all 0.15s',
                  boxShadow: input.trim() ? '0 4px 12px rgba(79, 70, 229, 0.3)' : 'none'
                }}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#64748b' }}>
            <MessageSquare size={48} style={{ opacity: 0.3, marginBottom: '12px' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Select a conversation</h3>
            <p style={{ fontSize: '13px' }}>Choose a provider from the list to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};
