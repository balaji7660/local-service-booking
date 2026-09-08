import React from 'react';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME_ROUTES } from '../utils/rbac';

export const AccessDeniedModal = ({ requiredPermission, portalName }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const homeRoute = user?.role ? (ROLE_HOME_ROUTES[user.role] || '/home') : '/login';

  return (
    <div style={{
      minHeight: '70vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      <div style={{
        maxWidth: '520px',
        width: '100%',
        background: '#ffffff',
        borderRadius: '24px',
        padding: '36px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
        border: '1px solid #fee2e2',
        textAlign: 'center'
      }}>
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '20px',
          background: '#fee2e2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px auto'
        }}>
          <ShieldAlert size={36} color="#dc2626" />
        </div>

        <span style={{
          fontSize: '11px',
          fontWeight: 800,
          background: '#fef2f2',
          color: '#dc2626',
          padding: '4px 12px',
          borderRadius: '20px',
          letterSpacing: '0.5px'
        }}>
          403 FORBIDDEN • RBAC ENFORCED
        </span>

        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: '14px 0 8px 0' }}>
          Restricted Portal Access
        </h2>

        <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
          Your current active account role (<b>{user?.role || 'GUEST'}</b>) does not possess the authorized enterprise credentials to access <b>{portalName || 'this workspace'}</b>.
          {requiredPermission && (
            <span style={{ display: 'block', marginTop: '6px', fontSize: '11px', color: '#94a3b8' }}>
              Required permission: <code>{requiredPermission}</code>
            </span>
          )}
        </p>

        <div style={{
          background: '#f8fafc',
          padding: '12px 16px',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          fontSize: '12px',
          color: '#334155',
          marginBottom: '24px'
        }}>
          🔒 <b>Enterprise Isolation Rule:</b> Support, Operations, Finance, Verification, and Marketing portals are strictly role-isolated.
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#0f172a',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <ArrowLeft size={16} /> Go Back
          </button>

          <button
            onClick={() => navigate(homeRoute)}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '10px',
              border: 'none',
              background: '#6366f1',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Home size={16} /> My Workspace
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccessDeniedModal;
