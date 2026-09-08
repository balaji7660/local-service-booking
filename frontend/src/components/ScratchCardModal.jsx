import React, { useState } from 'react';
import { Gift, Sparkles, Award, CheckCircle2, X } from 'lucide-react';

export const ScratchCardModal = ({ isOpen, onClose, onClaim, rewardAmount = 50, promoCode = 'LOCAL50' }) => {
  const [isScratched, setIsScratched] = useState(false);

  if (!isOpen) return null;

  const handleClaim = () => {
    if (onClaim) onClaim(rewardAmount);
    onClose();
  };

  return (
    <div
      id="scratch-card-modal-backdrop"
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)',
        zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
        animation: 'fadeIn 0.25s ease'
      }}
    >
      <div
        style={{
          background: '#ffffff', borderRadius: '24px', maxWidth: '380px', width: '100%',
          padding: '24px', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          position: 'relative', overflow: 'hidden', animation: 'zoomModal 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Close Button */}
        <button
          id="close-reward-btn"
          onClick={onClose}
          style={{
            position: 'absolute', top: '16px', right: '16px', background: '#f1f5f9', border: 'none',
            borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer', color: '#64748b'
          }}
          aria-label="Close modal"
        >
          <X size={16} />
        </button>

        {/* Glow Header */}
        <div style={{
          position: 'absolute', top: '-50px', left: '50%', transform: 'translateX(-50%)',
          width: '180px', height: '180px', borderRadius: '50%', background: 'rgba(234, 179, 8, 0.25)', filter: 'blur(35px)'
        }} />

        <div style={{
          width: '60px', height: '60px', borderRadius: '20px', background: '#fef9c3',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto',
          boxShadow: '0 4px 12px rgba(202, 138, 4, 0.15)'
        }}>
          <Gift size={30} color="#ca8a04" />
        </div>

        <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#0f172a', margin: '0 0 6px 0' }}>
          🎁 Super-App Reward Unlocked!
        </h3>
        <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0' }}>
          Tap below to scratch and reveal your verified service bonus
        </p>

        {/* Scratch Card Area */}
        <div
          id="scratch-card-area"
          onClick={() => setIsScratched(true)}
          style={{
            height: '150px', borderRadius: '18px', position: 'relative', cursor: 'pointer',
            overflow: 'hidden', border: isScratched ? '2px solid #f59e0b' : '2px dashed #e2e8f0',
            marginBottom: '20px',
            background: isScratched
              ? 'linear-gradient(135deg, #fef9c3 0%, #fef08a 100%)'
              : 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: isScratched ? '0 10px 25px -5px rgba(245, 158, 11, 0.3)' : 'inset 0 2px 4px rgba(0,0,0,0.3)'
          }}
        >
          {isScratched ? (
            <div style={{ animation: 'slideUpSheet 0.3s ease' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#854d0e', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                🎉 YOU WON BONUS REWARD
              </span>
              <div style={{ fontSize: '32px', fontWeight: 900, color: '#713f12', margin: '4px 0' }}>
                +{rewardAmount} LocalCoins
              </div>
              <span style={{ fontSize: '12px', background: '#ffffff', color: '#b45309', padding: '4px 12px', borderRadius: '20px', fontWeight: 800, boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}>
                Use Code: {promoCode}
              </span>
            </div>
          ) : (
            <div>
              <Sparkles size={32} color="#facc15" style={{ margin: '0 auto 8px auto', display: 'block', animation: 'pulseSoft 1.5s infinite' }} />
              <div style={{ fontSize: '15px', fontWeight: 900, color: '#ffffff', letterSpacing: '0.3px' }}>
                ✨ TAP TO REVEAL REWARD
              </div>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>100% Guaranteed Cash/Coinback</span>
            </div>
          )}
        </div>

        <button
          id="claim-reward-btn"
          onClick={isScratched ? handleClaim : () => setIsScratched(true)}
          style={{
            width: '100%', minHeight: '46px', padding: '12px', borderRadius: '14px',
            background: isScratched ? 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)' : '#4f46e5',
            color: '#ffffff', border: 'none',
            fontWeight: 800, fontSize: '14px', cursor: 'pointer',
            boxShadow: isScratched ? '0 4px 14px rgba(202, 138, 4, 0.35)' : '0 4px 14px rgba(79, 70, 229, 0.25)',
            transition: 'all 0.2s ease'
          }}
        >
          {isScratched ? 'CLAIM & ADD TO WALLET' : 'SCRATCH NOW'}
        </button>
      </div>
    </div>
  );
};

export default ScratchCardModal;
