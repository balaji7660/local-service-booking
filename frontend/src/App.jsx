import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './layouts/AppLayout';
import { hasPermission, ROLE_HOME_ROUTES, ROLES } from './utils/rbac';

import { LandingPage }          from './pages/LandingPage';
import { HomePage }             from './pages/HomePage';
import { SearchPage }           from './pages/SearchPage';
import { ProviderDetailPage }   from './pages/ProviderDetailPage';
import { BookingWizardPage }    from './pages/BookingWizardPage';
import { BookingsPage }         from './pages/BookingsPage';
import { MessagingPage }        from './pages/MessagingPage';
import { NotificationsPage }    from './pages/NotificationsPage';
import { ProfilePage }          from './pages/ProfilePage';
import { ProviderDashboardPage } from './pages/ProviderDashboardPage';
import { AdminDashboardPage }   from './pages/AdminDashboardPage';
import { SupportPortalPage }    from './pages/SupportPortalPage';
import { OperationsPortalPage } from './pages/OperationsPortalPage';
import { FinancePortalPage }    from './pages/FinancePortalPage';
import { VerificationPortalPage } from './pages/VerificationPortalPage';
import { MarketingPortalPage }  from './pages/MarketingPortalPage';
import { BiddingHubPage }       from './pages/BiddingHubPage';
import { WarrantyHubPage }      from './pages/WarrantyHubPage';
import { LoginPage }            from './pages/LoginPage';
import { RegisterPage }         from './pages/RegisterPage';
import { AccessDeniedModal }    from './components/AccessDeniedModal';
import { AiAssistantWidget }    from './components/AiAssistantWidget';

// ─── Route Guards ────────────────────────────────────────────────────────────

/** Redirects logged-in users away from auth pages to their dedicated workspace */
const GuestRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return children;
  const target = ROLE_HOME_ROUTES[user.role] || '/home';
  return <Navigate to={target} replace />;
};

/** Requires login; enforces atomic RBAC permission or allowedRoles */
const ProtectedRoute = ({ children, requiredPermission, allowedRoles, portalName }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    return <AccessDeniedModal requiredPermission={requiredPermission} portalName={portalName} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role) && user.role !== ROLES.ADMIN && user.role !== ROLES.SUPER_ADMIN) {
    return <AccessDeniedModal portalName={portalName} />;
  }

  return children;
};

// ─── App ─────────────────────────────────────────────────────────────────────

export const App = () => {
  return (
    <AuthProvider>
      <LocationProvider>
        <ToastProvider>
          <Router>
            <Routes>

            {/* Public landing page — no shell layout */}
            <Route
              path="/"
              element={
                <GuestRoute>
                  <LandingPage />
                </GuestRoute>
              }
            />

            {/* Auth pages — no shell layout */}
            <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

            {/* ─── App Shell ────────────────────────────────── */}
            <Route path="/" element={<AppLayout />}>

              <Route path="home"          element={<HomePage />} />
              <Route path="search"        element={<SearchPage />} />
              <Route path="messages"      element={<MessagingPage />} />
              <Route path="providers/:id"                       element={<ProviderDetailPage />} />
              <Route path="book/:providerId/service/:serviceId" element={<BookingWizardPage />} />
              <Route path="bookings"      element={<BookingsPage />} />
              <Route path="bidding"       element={<ProtectedRoute><BiddingHubPage /></ProtectedRoute>} />
              <Route path="warranties"    element={<ProtectedRoute><WarrantyHubPage /></ProtectedRoute>} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="profile"       element={<ProfilePage />} />
              <Route path="access-denied" element={<AccessDeniedModal />} />

              {/* Provider Business OS — protected */}
              <Route path="provider/dashboard" element={
                <ProtectedRoute allowedRoles={['PROVIDER', 'TECHNICIAN', 'ADMIN', 'SUPER_ADMIN']} portalName="Provider Business OS">
                  <ProviderDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="provider/bookings" element={
                <ProtectedRoute allowedRoles={['PROVIDER', 'TECHNICIAN', 'ADMIN', 'SUPER_ADMIN']} portalName="Provider Business OS">
                  <ProviderDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="provider/services" element={
                <ProtectedRoute allowedRoles={['PROVIDER', 'TECHNICIAN', 'ADMIN', 'SUPER_ADMIN']} portalName="Provider Business OS">
                  <ProviderDashboardPage />
                </ProtectedRoute>
              } />

              {/* Admin Command Center — protected */}
              <Route path="admin/dashboard" element={
                <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} requiredPermission="role.manage" portalName="Admin Command Center">
                  <AdminDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="admin/bookings" element={
                <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} requiredPermission="role.manage" portalName="Admin Command Center">
                  <AdminDashboardPage />
                </ProtectedRoute>
              } />

              {/* 1. Support Portal 🎧 */}
              <Route path="support/dashboard" element={
                <ProtectedRoute allowedRoles={['SUPPORT_AGENT', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="support.ticket.view" portalName="Support Portal">
                  <SupportPortalPage />
                </ProtectedRoute>
              } />
              <Route path="support/portal" element={
                <ProtectedRoute allowedRoles={['SUPPORT_AGENT', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="support.ticket.view" portalName="Support Portal">
                  <SupportPortalPage />
                </ProtectedRoute>
              } />

              {/* 2. Operations Portal 🚨 */}
              <Route path="operations/dashboard" element={
                <ProtectedRoute allowedRoles={['OPERATIONS_MANAGER', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="operations.booking.view" portalName="Operations Mission Control">
                  <OperationsPortalPage />
                </ProtectedRoute>
              } />
              <Route path="operations/portal" element={
                <ProtectedRoute allowedRoles={['OPERATIONS_MANAGER', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="operations.booking.view" portalName="Operations Mission Control">
                  <OperationsPortalPage />
                </ProtectedRoute>
              } />

              {/* 3. Finance Portal 💰 */}
              <Route path="finance/dashboard" element={
                <ProtectedRoute allowedRoles={['FINANCE_ADMIN', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="finance.payment.view" portalName="Finance & Payouts HQ">
                  <FinancePortalPage />
                </ProtectedRoute>
              } />
              <Route path="finance/portal" element={
                <ProtectedRoute allowedRoles={['FINANCE_ADMIN', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="finance.payment.view" portalName="Finance & Payouts HQ">
                  <FinancePortalPage />
                </ProtectedRoute>
              } />

              {/* 4. Verification Portal 🛡️ */}
              <Route path="verification/dashboard" element={
                <ProtectedRoute allowedRoles={['VERIFICATION_AGENT', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="verification.provider.view" portalName="Verification & Trust Portal">
                  <VerificationPortalPage />
                </ProtectedRoute>
              } />
              <Route path="verification/portal" element={
                <ProtectedRoute allowedRoles={['VERIFICATION_AGENT', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="verification.provider.view" portalName="Verification & Trust Portal">
                  <VerificationPortalPage />
                </ProtectedRoute>
              } />

              {/* 5. Marketing Portal 📈 */}
              <Route path="marketing/dashboard" element={
                <ProtectedRoute allowedRoles={['MARKETING_MANAGER', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="marketing.campaign.create" portalName="Growth & Marketing Studio">
                  <MarketingPortalPage />
                </ProtectedRoute>
              } />
              <Route path="marketing/portal" element={
                <ProtectedRoute allowedRoles={['MARKETING_MANAGER', 'ADMIN', 'SUPER_ADMIN']} requiredPermission="marketing.campaign.create" portalName="Growth & Marketing Studio">
                  <MarketingPortalPage />
                </ProtectedRoute>
              } />

            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Global AI Copilot Assistant */}
          <AiAssistantWidget />
        </Router>
        </ToastProvider>
      </LocationProvider>
    </AuthProvider>
  );
};

export default App;
