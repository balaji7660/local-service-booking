let dashboardStats = {};
let allUsers = [];
let allProviders = [];
let allBookings = [];

// Load admin dashboard
async function loadAdminDashboard() {
    try {
        await loadDashboardStats();
        await loadRecentData();
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showAlert('Error loading dashboard', 'error');
    }
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const response = await ApiClient.getDashboardStats();

        if (response.success) {
            dashboardStats = response.data;
            updateStatsDisplay();
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Update stats display
function updateStatsDisplay() {
    document.getElementById('totalUsers').textContent = dashboardStats.totalUsers || 0;
    document.getElementById('totalProviders').textContent = dashboardStats.totalProviders || 0;
    document.getElementById('totalBookings').textContent = dashboardStats.totalBookings || 0;
    document.getElementById('pendingBookings').textContent = dashboardStats.pendingBookings || 0;
}

// Load recent data
async function loadRecentData() {
    await loadRecentUsers();
    await loadRecentProviders();
    await loadRecentBookings();
}

// Load recent users
async function loadRecentUsers() {
    try {
        const response = await ApiClient.getAllUsers();

        if (response.success) {
            allUsers = response.data || [];
            displayRecentUsers(allUsers.slice(0, 5));
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Display recent users
function displayRecentUsers(users) {
    const container = document.getElementById('recentUsers');

    if (users.length === 0) {
        container.innerHTML = '<p class="text-center">No users found</p>';
        return;
    }

    container.innerHTML = users.map(user => `
        <div class="provider-card">
            <div class="provider-header">
                <div class="provider-info">
                    <h4>${user.name}</h4>
                    <div class="provider-meta">
                        <span><i class="fas fa-phone"></i> ${user.mobileNumber}</span>
                        <span><i class="fas fa-map-marker-alt"></i> ${user.location}</span>
                    </div>
                </div>
                <span class="status-badge status-completed">Active</span>
            </div>
            <p>Joined: ${Utils.formatDate(user.createdAt)}</p>
        </div>
    `).join('');
}

// Load recent providers
async function loadRecentProviders() {
    try {
        const response = await ApiClient.getAllProviders();

        if (response.success) {
            allProviders = response.data || [];
            displayRecentProviders(allProviders.slice(0, 5));
        }
    } catch (error) {
        console.error('Error loading providers:', error);
    }
}

// Display recent providers
function displayRecentProviders(providers) {
    const container = document.getElementById('recentProviders');

    if (providers.length === 0) {
        container.innerHTML = '<p class="text-center">No providers found</p>';
        return;
    }

    container.innerHTML = providers.map(provider => `
        <div class="provider-card">
            <div class="provider-header">
                <div class="provider-info">
                    <h4>${provider.name}</h4>
                    <div class="provider-meta">
                        <span><i class="fas fa-tag"></i> ${provider.serviceType}</span>
                        <span><i class="fas fa-star"></i> ${provider.averageRating || 'No ratings'}</span>
                    </div>
                </div>
                <span class="status-badge ${provider.availability ? 'status-completed' : 'status-pending'}">
                    ${provider.availability ? 'Available' : 'Busy'}
                </span>
            </div>
            <p>${provider.experience} • ₹${provider.serviceCost}</p>
        </div>
    `).join('');
}

// Load recent bookings
async function loadRecentBookings() {
    try {
        const response = await ApiClient.getAllBookings();

        if (response.success) {
            allBookings = response.data || [];
            displayRecentBookings(allBookings.slice(0, 5));
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Display recent bookings
function displayRecentBookings(bookings) {
    const container = document.getElementById('recentBookings');

    if (bookings.length === 0) {
        container.innerHTML = '<p class="text-center">No bookings found</p>';
        return;
    }

    container.innerHTML = bookings.map(booking => `
        <div class="provider-card">
            <div class="provider-header">
                <div class="provider-info">
                    <h4>${booking.serviceType} Service</h4>
                    <div class="provider-meta">
                        <span>User: ${booking.user?.name || 'N/A'}</span>
                        <span>Provider: ${booking.serviceProvider?.name || 'N/A'}</span>
                    </div>
                </div>
                ${Utils.getStatusBadge(booking.status)}
            </div>
            <p>Date: ${Utils.formatDate(booking.bookingDateTime)}</p>
            <p>Amount: ₹${booking.totalAmount || '0'}</p>
        </div>
    `).join('');
}

// Load all users for management
async function loadAllUsers() {
    try {
        const response = await ApiClient.getAllUsers();

        if (response.success) {
            allUsers = response.users || [];
            displayAllUsers();
        }
    } catch (error) {
        console.error('Error loading users:', error);
        showAlert('Error loading users', 'error');
    }
}

// Display all users
function displayAllUsers() {
    const tableBody = document.getElementById('usersTable');
    tableBody.innerHTML = '';

    if (allUsers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No users found</td></tr>';
        return;
    }

    allUsers.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.userId}</td>
            <td>${user.name}</td>
            <td>${user.mobileNumber}</td>
            <td>${user.email || 'N/A'}</td>
            <td>${user.location}</td>
            <td>${Utils.formatDate(user.createdAt)}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.userId})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Load all providers for management
async function loadAllProviders() {
    try {
        const response = await ApiClient.getAllProviders();

        if (response.success) {
            allProviders = response.providers || [];
            displayAllProviders();
        }
    } catch (error) {
        console.error('Error loading providers:', error);
        showAlert('Error loading providers', 'error');
    }
}

// Display all providers
function displayAllProviders() {
    const tableBody = document.getElementById('providersTable');
    tableBody.innerHTML = '';

    if (allProviders.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="text-center">No providers found</td></tr>';
        return;
    }

    allProviders.forEach(provider => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${provider.providerId}</td>
            <td>${provider.name}</td>
            <td>${provider.mobileNumber}</td>
            <td>${provider.serviceType}</td>
            <td>${provider.experience}</td>
            <td>₹${provider.serviceCost}</td>
            <td>${Utils.getStatusBadge(provider.availability ? 'AVAILABLE' : 'BUSY')}</td>
            <td>
                <button class="btn btn-warning btn-sm" onclick="toggleProviderStatus(${provider.providerId}, ${!provider.availability})">
                    ${provider.availability ? 'Disable' : 'Enable'}
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteProvider(${provider.providerId})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Toggle provider status
async function toggleProviderStatus(providerId, status) {
    try {
        const response = await ApiClient.updateProviderStatus(providerId, status);

        if (response.success) {
            showAlert('Provider status updated successfully!', 'success');
            await loadAllProviders();
        } else {
            showAlert(response.message || 'Failed to update provider status', 'error');
        }
    } catch (error) {
        console.error('Error updating provider status:', error);
        showAlert('Error updating provider status', 'error');
    }
}

// Delete user
async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    showAlert('User deletion functionality would be implemented here', 'warning');
}

// Delete provider
async function deleteProvider(providerId) {
    if (!confirm('Are you sure you want to delete this provider?')) return;

    showAlert('Provider deletion functionality would be implemented here', 'warning');
}