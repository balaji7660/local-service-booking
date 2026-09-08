import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercept requests to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Intercept responses for global error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getCurrentUser: () => api.get('/auth/me'),
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const providerApi = {
  search: (filter) => api.post('/providers/search', filter),
  getById: (id, lat, lon) => api.get(`/providers/${id}`, { params: { lat, lon } }),
  getByUserId: (userId) => api.get(`/providers/user/${userId}`),
  getAvailableSlots: (id, date, serviceId) => api.get(`/providers/${id}/slots`, { params: { date, serviceId } }),
  getReviews: (id) => api.get(`/providers/${id}/reviews`),
  updateProfile: (id, data) => api.put(`/providers/${id}/profile`, data),
  updateAvailabilities: (id, data) => api.put(`/providers/${id}/availabilities`, data),
};

export const customerApi = {
  getProfile: (id) => api.get(`/customer/${id}/profile`),
  getByUserId: (userId) => api.get(`/customer/user/${userId}`),
  updateProfile: (id, data) => api.put(`/customer/${id}/profile`, data),
};

export const serviceApi = {
  getByProvider: (providerId) => api.get(`/services/provider/${providerId}`),
  getByCategory: (categoryId) => api.get(`/services/category/${categoryId}`),
  getById: (id) => api.get(`/services/${id}`),
  create: (providerId, data) => api.post(`/services/provider/${providerId}`, data),
  update: (id, providerId, data) => api.put(`/services/${id}/provider/${providerId}`, data),
  delete: (id, providerId) => api.delete(`/services/${id}/provider/${providerId}`),
};

export const bookingApi = {
  create: (customerId, data) => api.post(`/bookings/customer/${customerId}`, data),
  getCustomerBookings: (customerId) => api.get(`/bookings/customer/${customerId}`),
  getProviderBookings: (providerId) => api.get(`/bookings/provider/${providerId}`),
  getById: (id) => api.get(`/bookings/${id}`),
  updateStatus: (id, status, reason) => api.patch(`/bookings/${id}/status`, null, { params: { status, reason } }),
  cancel: (id, reason) => api.patch(`/bookings/${id}/cancel`, null, { params: { reason } }),
};

export const paymentApi = {
  process: (data) => api.post('/payments/process', data),
  getByBooking: (bookingId) => api.get(`/payments/booking/${bookingId}`),
};

export const reviewApi = {
  submit: (customerId, data) => api.post(`/reviews/customer/${customerId}`, data),
  getProviderReviews: (providerId) => api.get(`/reviews/provider/${providerId}`),
  reply: (reviewId, providerId, reply) => api.post(`/reviews/${reviewId}/reply/provider/${providerId}`, reply),
};

export const complaintApi = {
  create: (customerId, data) => api.post(`/complaints/customer/${customerId}`, data),
  getCustomerComplaints: (customerId) => api.get(`/complaints/customer/${customerId}`),
  getAll: () => api.get('/complaints/all'),
  resolve: (id, status, resolution) => api.patch(`/complaints/${id}/resolve`, null, { params: { status, resolution } }),
  addMessage: (id, messageJson) => api.post(`/complaints/${id}/messages`, typeof messageJson === 'string' ? messageJson : JSON.stringify(messageJson)),
  updateTicket: (id, params) => api.patch(`/complaints/${id}/status`, null, { params }),
};

export const notificationApi = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
};

export const dashboardApi = {
  getAdmin: () => api.get('/admin/dashboard'),
  getProvider: (providerId) => api.get(`/dashboard/provider/${providerId}`),
  getCustomer: (customerId) => api.get(`/dashboard/customer/${customerId}`),
  getAllProviders: () => api.get('/admin/providers'),
  getAllCustomers: () => api.get('/admin/customers'),
  getAllBookings: () => api.get('/admin/bookings'),
  toggleUserStatus: (userId, status) => api.patch(`/admin/users/${userId}/status`, null, { params: { status } }),
};

export const walletApi = {
  getMyWallet: () => api.get('/wallet'),
  topUp: (amount, paymentMethod) => api.post('/wallet/top-up', { amount, paymentMethod }),
};

export const coinsApi = {
  getMyCoins: () => api.get('/coins'),
};

export const chargesApi = {
  getCharges: (bookingId) => api.get(`/charges/booking/${bookingId}`),
  requestCharge: (data) => api.post('/charges/request', data),
  respondCharge: (chargeId, approve) => api.post(`/charges/${chargeId}/respond`, null, { params: { approve } }),
};

export const invoicesApi = {
  getInvoice: (bookingId) => api.get(`/invoices/booking/${bookingId}`),
};

export const refundsApi = {
  requestRefund: (data) => api.post('/refunds/request', data),
  getMyRefunds: () => api.get('/refunds/my'),
  getAllRefunds: () => api.get('/refunds'),
  approveRefund: (id, amount, adminNotes) => api.post(`/refunds/${id}/approve`, { amount, adminNotes }),
  rejectRefund: (id, adminReason) => api.post(`/refunds/${id}/reject`, { adminReason }),
};

export const disputesApi = {
  open: (data) => api.post('/disputes/open', data),
  getMyDisputes: () => api.get('/disputes/my'),
  getAllDisputes: () => api.get('/disputes'),
  providerRespond: (id, response) => api.post(`/disputes/${id}/respond`, { response }),
  resolve: (id, data) => api.post(`/disputes/${id}/resolve`, data),
};

export const callsApi = {
  initiate: (bookingId, callerRole) => api.post('/calls/initiate', { bookingId, callerRole }),
  getCalls: (bookingId) => api.get(`/calls/booking/${bookingId}`),
};

export const configApi = {
  getAll: () => api.get('/admin/config'),
  update: (key, value, description) => api.post('/admin/config', { key, value, description }),
};

export const auditLogsApi = {
  getRecent: () => api.get('/admin/audit-logs'),
};

export const assignmentApi = {
  getAssignments: (bookingId) => api.get(`/assignments/booking/${bookingId}`),
  adminAssign: (bookingId, providerId, reason) => api.post('/assignments/admin-assign', { bookingId, providerId, reason }),
};

export const biddingApi = {
  createRequirement: (data) => api.post('/bidding/requirements', data),
  getOpenRequirements: (categoryId) => api.get('/bidding/requirements/open', { params: categoryId ? { categoryId } : {} }),
  getMyRequirements: () => api.get('/bidding/requirements/my'),
  submitQuotation: (data) => api.post('/bidding/quotations/submit', data),
  getQuotations: (reqId) => api.get(`/bidding/requirements/${reqId}/quotations`),
  acceptQuotation: (quoteId) => api.post(`/bidding/quotations/${quoteId}/accept`),
};

export const executionApi = {
  verifyStartOtp: (bookingId, otp) => api.post('/execution/verify-start-otp', { bookingId, otp }),
  getChecklist: (categoryId) => api.get(`/execution/checklist/${categoryId}`),
  submitReport: (data) => api.post('/execution/submit-report', data),
  verifyCompletionOtp: (bookingId, otp) => api.post('/execution/verify-completion-otp', { bookingId, otp }),
  getReport: (bookingId) => api.get(`/execution/report/booking/${bookingId}`),
};

export const warrantiesApi = {
  getMyWarranties: () => api.get('/warranties/my'),
  claimWarranty: (warrantyId, data) => api.post(`/warranties/${warrantyId}/claim`, data),
  updateClaimStatus: (claimId, status, resolutionNotes) =>
    api.patch(`/warranties/claims/${claimId}/status`, null, { params: { status, resolutionNotes } }),
};

export const recurringApi = {
  subscribe: (data) => api.post('/recurring/subscribe', data),
  getMySchedules: () => api.get('/recurring/my'),
  toggle: (id, active) => api.patch(`/recurring/${id}/toggle`, null, { params: { active } }),
};

export const aiApi = {
  diagnose: (symptoms) => api.post('/ai/diagnose', { symptoms }),
  chat: (message, currentBookingId) => api.post('/ai/support-chat', { message, currentBookingId }),
};

export const operationsApi = {
  getLiveMetrics: () => api.get('/operations/live-metrics'),
  getLeaderboard: () => api.get('/operations/provider-leaderboard'),
  getCityAreas: () => api.get('/operations/city-areas'),
  updateSurge: (id, surgeMultiplier) =>
    api.patch(`/operations/city-areas/${id}/surge`, null, { params: { surgeMultiplier } }),
  getBookings: () => api.get('/operations/bookings'),
  getAvailableProviders: () => api.get('/operations/available-providers'),
  dispatch: (bookingId, providerId) => api.post('/operations/dispatch', null, { params: { bookingId, providerId } }),
};

export const financeApi = {
  getOverview: () => api.get('/finance/overview'),
  getTransactions: () => api.get('/finance/transactions'),
  getRefunds: () => api.get('/finance/refunds'),
  getPayouts: () => api.get('/finance/payouts'),
  processPayout: (id) => api.post(`/finance/payouts/${id}/process`),
  togglePayoutHold: (id) => api.post(`/finance/payouts/${id}/hold`),
};

export const marketingApi = {
  getCampaigns: () => api.get('/marketing/campaigns'),
  createCampaign: (data) => api.post('/marketing/campaigns', data),
  toggleCampaign: (id) => api.patch(`/marketing/campaigns/${id}/toggle`),
  getCoupons: () => api.get('/marketing/coupons'),
  createCoupon: (data) => api.post('/marketing/coupons', data),
  getSegments: () => api.get('/marketing/segments'),
};

export const verificationApi = {
  getApplications: () => api.get('/verification/applications'),
  approveDoc: (docId) => api.post(`/verification/documents/${docId}/approve`),
  rejectDoc: (docId, reason) => api.post(`/verification/documents/${docId}/reject`, null, { params: { reason } }),
  makeDecision: (providerId, decision) => api.post(`/verification/providers/${providerId}/decision`, null, { params: { decision } }),
};

export const evidenceApi = {
  upload: (providerId, data) => api.post(`/evidence/upload/${providerId}`, data),
  getByBooking: (bookingId) => api.get(`/evidence/booking/${bookingId}`),
  getRequirements: (categoryId) => api.get(`/evidence/requirements/${categoryId}`),
  validate: (bookingId) => api.get(`/evidence/validate/${bookingId}`),
  submitCompletion: (providerId, bookingId, body) =>
    api.post(`/evidence/submit-completion/${providerId}/${bookingId}`, body || {}),
  customerApprove: (customerId, bookingId) =>
    api.post(`/evidence/customer-approve/${customerId}/${bookingId}`),
  customerDispute: (customerId, bookingId, reason) =>
    api.post(`/evidence/customer-dispute/${customerId}/${bookingId}`, { reason }),
  adminReview: (evidenceId, decision, notes) =>
    api.post(`/evidence/admin-review/${evidenceId}`, { decision, notes }),
  getTimeline: (bookingId) => api.get(`/evidence/timeline/${bookingId}`),
  getAdminDossier: (bookingId) => api.get(`/evidence/admin-dossier/${bookingId}`),
  getProviderCompliance: (providerId) => api.get(`/evidence/compliance/${providerId}`),
};

export const instantApi = {
  getMatchEta: (categoryId, lat, lng) =>
    api.get('/instant/match', { params: { categoryId, lat, lng } }),
  createPriceLock: (serviceId, customerId, couponCode, useCoins) =>
    api.post('/instant/price-lock', null, { params: { serviceId, customerId, couponCode, useCoins } }),
  getFlashOffers: () => api.get('/instant/flash-offers'),
  claimFlashOffer: (offerId, customerId) =>
    api.post(`/instant/flash-offers/${offerId}/claim`, null, { params: { customerId } }),
  rebook: (bookingId, customerId) =>
    api.post(`/instant/rebook/${bookingId}`, null, { params: { customerId } }),
  getHubs: () => api.get('/instant/hubs'),
};

// Aliases for compatibility
serviceApi.getCategories = categoryApi.getAll;
bookingApi.getByCustomer = bookingApi.getCustomerBookings;

export default api;

