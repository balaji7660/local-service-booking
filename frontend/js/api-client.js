class ApiClient {
    static BASE_URL = `http://${window.location.hostname}:8081/api`;

    static async request(endpoint, options = {}) {
        const url = this.BASE_URL + endpoint;
        const token = localStorage.getItem('token');

        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            ...options
        };

        if (options.body) {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // User APIs
    static async userLogin(mobile, password) {
        return this.request('/users/login', {
            method: 'POST',
            body: { mobileNumber: mobile, password }
        });
    }

    static async registerUser(userData) {
        return this.request('/users/register', {
            method: 'POST',
            body: userData
        });
    }

    static async getUserProfile(userId) {
        return this.request(`/users/${userId}`);
    }

    static async updateUserProfile(userId, userData) {
        return this.request(`/users/${userId}`, {
            method: 'PUT',
            body: userData
        });
    }

    // Service Provider APIs
    static async providerLogin(mobile, password) {
        return this.request('/providers/login', {
            method: 'POST',
            body: { mobileNumber: mobile, password }
        });
    }

    static async registerProvider(providerData) {
        return this.request('/providers', {
            method: 'POST',
            body: providerData
        });
    }

    static async getProviderProfile(providerId) {
        return this.request(`/providers/${providerId}`);
    }

    static async updateProviderProfile(providerId, providerData) {
        return this.request(`/providers/${providerId}`, {
            method: 'PUT',
            body: providerData
        });
    }

    // Service APIs
    static async searchServices(serviceType, keyword) {
        if (keyword) {
            return this.request(`/providers/search?keyword=${encodeURIComponent(keyword)}`);
        } else if (serviceType) {
            return this.request(`/providers/search?keyword=${encodeURIComponent(serviceType)}`);
        } else {
            return this.request('/providers/available');
        }
    }

    static async getProviderDetails(providerId) {
        return this.request(`/providers/${providerId}`);
    }

    // Booking APIs
    static async createBooking(bookingData) {
        return this.request('/bookings', {
            method: 'POST',
            body: bookingData
        });
    }

    static async getUserBookings(userId) {
        return this.request(`/bookings/user/${userId}`);
    }

    static async getProviderBookings(providerId) {
        return this.request(`/bookings/provider/${providerId}`);
    }

    static async updateBookingStatus(bookingId, status) {
        return this.request(`/bookings/${bookingId}/status`, {
            method: 'PUT',
            body: { status }
        });
    }

    static async addReview(bookingId, rating, review) {
        return this.request(`/bookings/${bookingId}/review`, {
            method: 'PUT',
            body: { rating, review }
        });
    }

    // Admin APIs
    static async adminLogin(username, password) {
        return this.request('/admin/login', {
            method: 'POST',
            body: { username, password }
        });
    }

    static async getDashboardStats() {
        return this.request('/admin/dashboard');
    }

    static async getAllUsers() {
        return this.request('/users');
    }

    static async getAllProviders() {
        return this.request('/providers');
    }

    static async getAllBookings() {
        return this.request('/bookings/user/0');
    }

    static async updateUserStatus(userId, status) {
        return this.request(`/users/${userId}`, {
            method: 'PUT',
            body: { status }
        });
    }

    static async updateProviderStatus(providerId, available) {
        return this.request(`/providers/${providerId}/availability?available=${available}`, {
            method: 'PUT'
        });
    }
}