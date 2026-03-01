let currentProvider = null;
let providerBookings = [];

// Load provider dashboard
async function loadProviderDashboard() {
    try {
        const providerId = localStorage.getItem('userId');
        const response = await ApiClient.getProviderProfile(providerId);

        if (response.success) {
            currentProvider = response.data;
            document.getElementById('providerName').textContent = currentProvider.name;

            // Load booking stats
            await loadProviderBookings();
        } else {
            showAlert('Error loading provider profile', 'error');
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showAlert('Error loading dashboard', 'error');
    }
}

// Load provider bookings
async function loadProviderBookings() {
    try {
        const providerId = localStorage.getItem('userId');
        const response = await ApiClient.getProviderBookings(providerId);

        if (response.success) {
            providerBookings = response.data || [];
            updateProviderStats();
            loadRecentBookings();
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Update provider statistics
function updateProviderStats() {
    const total = providerBookings.length;
    const pending = providerBookings.filter(b => b.status === 'PENDING').length;
    const accepted = providerBookings.filter(b => b.status === 'ACCEPTED').length;
    const completed = providerBookings.filter(b => b.status === 'COMPLETED').length;

    document.getElementById('totalBookings').textContent = total;
    document.getElementById('pendingBookings').textContent = pending;
    document.getElementById('acceptedBookings').textContent = accepted;
    document.getElementById('completedBookings').textContent = completed;
}

// Load recent bookings
function loadRecentBookings() {
    const tableBody = document.getElementById('recentBookingsTable');
    tableBody.innerHTML = '';

    const recentBookings = providerBookings.slice(0, 5);

    if (recentBookings.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center">No bookings found</td></tr>';
        return;
    }

    recentBookings.forEach(booking => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${booking.bookingId}</td>
            <td>${booking.serviceType}</td>
            <td>${booking.userName || 'N/A'}</td>
            <td>${Utils.formatDate(booking.bookingDateTime)}</td>
            <td>₹${booking.totalAmount || '0'}</td>
            <td>${Utils.getStatusBadge(booking.status)}</td>
            <td>
                ${booking.status === 'PENDING' ?
                `<button class="btn btn-success btn-sm" onclick="updateBookingStatus(${booking.bookingId}, 'ACCEPTED')">Accept</button>
                     <button class="btn btn-danger btn-sm" onclick="updateBookingStatus(${booking.bookingId}, 'REJECTED')">Reject</button>` :
                ''
            }
                ${booking.status === 'ACCEPTED' ?
                `<button class="btn btn-success btn-sm" onclick="updateBookingStatus(${booking.bookingId}, 'COMPLETED')">Complete</button>` :
                ''
            }
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Update booking status
async function updateBookingStatus(bookingId, status) {
    try {
        const response = await ApiClient.updateBookingStatus(bookingId, status);

        if (response.success) {
            showAlert(`Booking ${status.toLowerCase()} successfully!`, 'success');
            await loadProviderBookings();
        } else {
            showAlert(response.message || 'Failed to update booking', 'error');
        }
    } catch (error) {
        console.error('Error updating booking:', error);
        showAlert('Error updating booking', 'error');
    }
}

// Update provider profile
async function updateProviderProfile(event) {
    if (event) event.preventDefault();

    try {
        const providerId = localStorage.getItem('userId');
        const formData = new FormData(document.getElementById('providerProfileForm'));

        const profileData = {
            name: formData.get('name'),
            email: formData.get('email'),
            serviceType: formData.get('serviceType'),
            experience: formData.get('experience'),
            serviceCost: parseFloat(formData.get('serviceCost')),
            location: formData.get('location'),
            description: formData.get('description'),
            availability: formData.get('availability') === 'on'
        };

        const response = await ApiClient.updateProviderProfile(providerId, profileData);

        if (response.success) {
            showAlert('Profile updated successfully!', 'success');
            currentProvider = response.data;
        } else {
            showAlert(response.message || 'Failed to update profile', 'error');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showAlert('Error updating profile', 'error');
    }
}

// Load provider profile form
function loadProviderProfileForm() {
    if (!currentProvider) return;

    document.getElementById('providerName').value = currentProvider.name;
    document.getElementById('providerEmail').value = currentProvider.email || '';
    document.getElementById('providerServiceType').value = currentProvider.serviceType;
    document.getElementById('providerExperience').value = currentProvider.experience;
    document.getElementById('providerCost').value = currentProvider.serviceCost;
    document.getElementById('providerLocation').value = currentProvider.location;
    document.getElementById('providerDescription').value = currentProvider.description || '';
    document.getElementById('providerAvailability').checked = currentProvider.availability;
}