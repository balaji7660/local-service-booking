// src/utils/rbac.js

/**
 * Enterprise Role-Based Access Control (RBAC) Engine
 * Roles: CUSTOMER, PROVIDER, TECHNICIAN, SUPPORT_AGENT, OPERATIONS_MANAGER,
 *        FINANCE_ADMIN, VERIFICATION_AGENT, MARKETING_MANAGER, ADMIN, SUPER_ADMIN
 */

export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  PROVIDER: 'PROVIDER',
  TECHNICIAN: 'TECHNICIAN',
  SUPPORT_AGENT: 'SUPPORT_AGENT',
  OPERATIONS_MANAGER: 'OPERATIONS_MANAGER',
  FINANCE_ADMIN: 'FINANCE_ADMIN',
  VERIFICATION_AGENT: 'VERIFICATION_AGENT',
  MARKETING_MANAGER: 'MARKETING_MANAGER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
};

// Granular atomic permission groups matching enterprise spec
export const PERMISSION_GROUPS = {
  SUPPORT: [
    'support.ticket.view',
    'support.ticket.create',
    'support.ticket.assign',
    'support.ticket.reply',
    'support.ticket.escalate',
    'support.ticket.resolve',
    'support.customer.view',
    'support.provider.view',
    'support.analytics.view'
  ],
  OPERATIONS: [
    'operations.booking.view',
    'operations.booking.assign',
    'operations.booking.reassign',
    'operations.booking.cancel',
    'operations.provider.view',
    'operations.provider.dispatch',
    'operations.emergency.manage',
    'operations.sla.view',
    'operations.analytics.view'
  ],
  FINANCE: [
    'finance.payment.view',
    'finance.payment.reconcile',
    'finance.refund.view',
    'finance.refund.approve',
    'finance.payout.view',
    'finance.payout.approve',
    'finance.payout.process',
    'finance.commission.view',
    'finance.commission.manage',
    'finance.invoice.view',
    'finance.analytics.view'
  ],
  VERIFICATION: [
    'verification.provider.view',
    'verification.document.view',
    'verification.document.approve',
    'verification.document.reject',
    'verification.document.resubmit',
    'verification.status.manage',
    'verification.expiry.manage',
    'verification.analytics.view'
  ],
  MARKETING: [
    'marketing.campaign.create',
    'marketing.campaign.edit',
    'marketing.campaign.publish',
    'marketing.offer.manage',
    'marketing.coupon.manage',
    'marketing.segment.view',
    'marketing.referral.view',
    'marketing.analytics.view'
  ],
  CORE_BOOKINGS: [
    'booking.view',
    'booking.create',
    'booking.edit',
    'booking.cancel',
    'booking.assign',
    'booking.reassign',
    'booking.accept',
    'booking.reject',
    'booking.start',
    'booking.complete',
  ],
  CORE_SERVICES: [
    'service.view',
    'service.create',
    'service.edit',
    'service.delete',
    'service.approve',
    'pricing.manage',
  ],
  ADMIN_SYSTEM: [
    'role.manage',
    'permission.manage',
    'audit.view',
    'system.configure',
    'system.logs'
  ]
};

// Mapping of role to permitted actions
export const ROLE_PERMISSIONS = {
  [ROLES.CUSTOMER]: [
    'booking.view',
    'booking.create',
    'booking.edit',
    'booking.cancel',
    'profile.view',
    'profile.edit',
    'review.create',
  ],
  [ROLES.PROVIDER]: [
    ...PERMISSION_GROUPS.CORE_BOOKINGS,
    ...PERMISSION_GROUPS.CORE_SERVICES,
    'profile.view',
    'profile.edit',
    'earnings.view',
    'calendar.view',
    'messages.view',
  ],
  [ROLES.TECHNICIAN]: [
    'booking.view',
    'booking.edit',
    'service.view',
    'messages.view',
    'profile.view',
  ],
  [ROLES.SUPPORT_AGENT]: [
    ...PERMISSION_GROUPS.SUPPORT,
    'booking.view',
    'profile.view',
    'review.view',
    'messages.view',
  ],
  [ROLES.OPERATIONS_MANAGER]: [
    ...PERMISSION_GROUPS.OPERATIONS,
    ...PERMISSION_GROUPS.CORE_BOOKINGS,
    'provider.view',
    'provider.edit',
    'service.view',
  ],
  [ROLES.FINANCE_ADMIN]: [
    ...PERMISSION_GROUPS.FINANCE,
    'booking.view',
    'provider.view',
  ],
  [ROLES.VERIFICATION_AGENT]: [
    ...PERMISSION_GROUPS.VERIFICATION,
    'provider.view',
  ],
  [ROLES.MARKETING_MANAGER]: [
    ...PERMISSION_GROUPS.MARKETING,
  ],
  [ROLES.ADMIN]: [
    ...Object.values(PERMISSION_GROUPS).flat(),
  ],
  [ROLES.SUPER_ADMIN]: [
    ...Object.values(PERMISSION_GROUPS).flat(),
  ],
};

// Portal route mappings for each role
export const ROLE_HOME_ROUTES = {
  [ROLES.CUSTOMER]: '/home',
  [ROLES.PROVIDER]: '/provider/dashboard',
  [ROLES.TECHNICIAN]: '/provider/dashboard',
  [ROLES.SUPPORT_AGENT]: '/support/dashboard',
  [ROLES.OPERATIONS_MANAGER]: '/operations/dashboard',
  [ROLES.FINANCE_ADMIN]: '/finance/dashboard',
  [ROLES.VERIFICATION_AGENT]: '/verification/dashboard',
  [ROLES.MARKETING_MANAGER]: '/marketing/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.SUPER_ADMIN]: '/admin/dashboard',
};

// Portal display metadata
export const PORTAL_METADATA = {
  [ROLES.CUSTOMER]: { name: 'Customer Hub', icon: '👑', color: '#10b981', badge: 'Customer' },
  [ROLES.PROVIDER]: { name: 'Provider Business OS', icon: '⚡', color: '#f59e0b', badge: 'Service Pro' },
  [ROLES.SUPPORT_AGENT]: { name: 'Support Portal', icon: '🎧', color: '#0284c7', badge: 'Support Specialist' },
  [ROLES.OPERATIONS_MANAGER]: { name: 'Operations Mission Control', icon: '🚨', color: '#ef4444', badge: 'Operations Lead' },
  [ROLES.FINANCE_ADMIN]: { name: 'Finance & Payouts HQ', icon: '💰', color: '#10b981', badge: 'Finance Admin' },
  [ROLES.VERIFICATION_AGENT]: { name: 'Verification & Trust Portal', icon: '🛡️', color: '#8b5cf6', badge: 'Trust & Safety' },
  [ROLES.MARKETING_MANAGER]: { name: 'Growth & Marketing Studio', icon: '📈', color: '#ec4899', badge: 'Growth Lead' },
  [ROLES.ADMIN]: { name: 'Admin Command Center', icon: '⚡', color: '#6366f1', badge: 'Administrator' },
  [ROLES.SUPER_ADMIN]: { name: 'Super Admin Gateway', icon: '👑', color: '#4f46e5', badge: 'Root Super Admin' },
};

/**
 * Checks if a given user has permission to execute an action
 */
export function hasPermission(user, permission, resource = {}) {
  if (!user?.role) return false;

  // Super admin and Admin bypass all checks
  if (user.role === ROLES.SUPER_ADMIN || user.role === ROLES.ADMIN) return true;

  const allowed = ROLE_PERMISSIONS[user.role] || [];
  if (allowed.includes(permission)) {
    if (resource.booking) {
      const { providerId, status } = resource.booking;
      if (user.role === ROLES.PROVIDER && providerId && providerId !== user.id) {
        return false;
      }
      const statusRules = {
        accept: ['PENDING', 'CONFIRMED'],
        start: ['ACCEPTED', 'ARRIVED'],
        complete: ['IN_PROGRESS'],
        reject: ['PENDING', 'CONFIRMED'],
      };
      const action = permission.split('.')[1];
      if (statusRules[action] && !statusRules[action].includes(status)) {
        return false;
      }
    }
    return true;
  }
  return false;
}

export const can = (user, permission, resource) => hasPermission(user, permission, resource);
export const ALL_PERMISSIONS = Object.values(PERMISSION_GROUPS).flat();
