let currentUser = null;
let providers = [];
let userBookings = [];

// Load user dashboard
async function loadUserDashboard() {
    try {
        const userId = localStorage.getItem('userId');
        const response = await ApiClient.getUserProfile(userId);

        if (response.success) {
            currentUser = response.data;
            document.getElementById('userName').textContent = currentUser.name;

            // Load booking stats
            await loadUserBookings();
        } else {
            showAlert('Error loading user profile', 'error');
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showAlert('Error loading dashboard', 'error');
    }
}

// Load user bookings
async function loadUserBookings() {
    try {
        const userId = localStorage.getItem('userId');
        const response = await ApiClient.getUserBookings(userId);

        if (response.success) {
            userBookings = response.data || [];
            updateBookingStats();
            loadRecentBookings();
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Update booking statistics
function updateBookingStats() {
    const total = userBookings.length;
    const pending = userBookings.filter(b => b.status === 'PENDING').length;
    const completed = userBookings.filter(b => b.status === 'COMPLETED').length;
    const cancelled = userBookings.filter(b => b.status === 'CANCELLED' || b.status === 'REJECTED').length;

    document.getElementById('totalBookings').textContent = total;
    document.getElementById('pendingBookings').textContent = pending;
    document.getElementById('completedBookings').textContent = completed;
    document.getElementById('cancelledBookings').textContent = cancelled;
}

// Load recent bookings
function loadRecentBookings() {
    const tableBody = document.getElementById('recentBookingsTable');
    tableBody.innerHTML = '';

    const recentBookings = userBookings.slice(0, 5); // Show last 5 bookings

    if (recentBookings.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No bookings found</td></tr>';
        return;
    }

    recentBookings.forEach(booking => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${booking.bookingId}</td>
            <td>${booking.serviceType}</td>
            <td>${booking.providerName || 'N/A'}</td>
            <td>${Utils.formatDate(booking.bookingDateTime)}</td>
            <td>${Utils.getStatusBadge(booking.status)}</td>
            <td>
                ${booking.status === 'COMPLETED' && !booking.userRating ?
                `<button class="btn btn-warning btn-sm" onclick="showReviewModal(${booking.bookingId})">Review</button>` :
                ''
            }
                ${booking.status === 'PENDING' ?
                `<button class="btn btn-danger btn-sm" onclick="cancelBooking(${booking.bookingId})">Cancel</button>` :
                ''
            }
                ${booking.status === 'ACCEPTED' ?
                `<button class="btn btn-success btn-sm" onclick="payNow(${booking.bookingId}, ${booking.totalAmount})">Pay Now</button>` :
                ''
            }
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Search services
async function searchServices() {
    try {
        const serviceType = document.getElementById('serviceType').value;
        const searchTerm = document.getElementById('serviceSearch').value;

        const response = await ApiClient.searchServices(serviceType, searchTerm);

        if (response.success) {
            const rawProviders = response.data || [];
            // Filter providers by logged-in user's location
            const userLoc = (currentUser && currentUser.location ? currentUser.location : "").toLowerCase().trim();
            providers = rawProviders.filter(provider => {
                const providerLoc = (provider.address || "").toLowerCase().trim();
                return userLoc === "" || providerLoc === userLoc;
            });
            displaySearchResults(providers);
        } else {
            showAlert('Error searching services', 'error');
        }
    } catch (error) {
        console.error('Error searching services:', error);
        showAlert('Error searching services', 'error');
    }
}

// Display search results
function displaySearchResults(providers) {
    const resultsContainer = document.getElementById('searchResults');

    if (providers.length === 0) {
        resultsContainer.innerHTML = '<p class="text-center">No service providers found</p>';
        return;
    }

    resultsContainer.innerHTML = providers.map(provider => `
        <div class="provider-card">
            <div class="provider-header">
                <div class="provider-info">
                    <h4>${provider.name}</h4>
                    <div class="provider-meta">
                        <span><i class="fas fa-tag"></i> ${provider.serviceType}</span>
                        <span><i class="fas fa-map-marker-alt"></i> ${provider.address || 'N/A'}</span>
                        <span><i class="fas fa-star"></i> ${provider.averageRating || 'No ratings'}</span>
                    </div>
                </div>
                <div class="provider-rating">
                    <span class="price">₹${provider.price || 0}</span>
                </div>
            </div>
            <p>${provider.description || 'No description available'}</p>
            <div class="provider-meta">
                <span><i class="fas fa-briefcase"></i> ${provider.experience}</span>
                <span><i class="fas fa-clock"></i> ${provider.availability ? 'Available' : 'Not Available'}</span>
            </div>
            <button class="btn btn-success mt-2" onclick="openBookingModal(${provider.providerId})" 
                    ${!provider.availability ? 'disabled' : ''}>
                <i class="fas fa-calendar-plus"></i> Book Now
            </button>
        </div>
    `).join('');
}

// Open booking modal
async function openBookingModal(providerId) {
    try {
        const response = await ApiClient.getProviderDetails(providerId);

        if (response.success) {
            const provider = response.data;

            document.getElementById('selectedProviderId').value = providerId;
            document.getElementById('modalServiceType').value = provider.serviceType;
            document.getElementById('modalProviderName').value = provider.name;
            document.getElementById('estimatedCost').textContent = provider.price || 0;

            // Set minimum date to today
            const today = new Date();
            today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
            document.getElementById('serviceDateTime').min = today.toISOString().slice(0, 16);

            document.getElementById('bookingModal').style.display = 'flex';
        }
    } catch (error) {
        console.error('Error loading provider details:', error);
        showAlert('Error loading provider details', 'error');
    }
}

// Close booking modal
function closeBookingModal() {
    document.getElementById('bookingModal').style.display = 'none';
    document.getElementById('bookingForm').reset();
}

// Submit booking
async function submitBooking(event) {
    if (event) event.preventDefault();

    try {
        const providerId = document.getElementById('selectedProviderId').value;
        const serviceDateTime = document.getElementById('serviceDateTime').value;
        const address = document.getElementById('serviceAddress').value;
        const instructions = document.getElementById('specialInstructions').value;

        if (!serviceDateTime || !address) {
            showAlert('Please fill all required fields', 'error');
            return;
        }

        const bookingData = {
            userId: parseInt(localStorage.getItem('userId')),
            providerId: parseInt(providerId),
            serviceType: document.getElementById('modalServiceType').value,
            bookingDateTime: serviceDateTime,
            address: address,
            specialInstructions: instructions,
            totalAmount: parseFloat(document.getElementById('estimatedCost').textContent)
        };

        const response = await ApiClient.createBooking(bookingData);

        if (response.success) {
            showAlert('Booking created successfully!', 'success');
            closeBookingModal();
            await loadUserBookings(); // Refresh dashboard
        } else {
            showAlert(response.message || 'Booking failed', 'error');
        }

    } catch (error) {
        console.error('Error creating booking:', error);
        showAlert('Error creating booking: ' + error.message, 'error');
    }
}

// Cancel booking
async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }

    try {
        const response = await ApiClient.updateBookingStatus(bookingId, 'CANCELLED');

        if (response.success) {
            showAlert('Booking cancelled successfully!', 'success');
            await loadUserBookings();
        } else {
            showAlert(response.message || 'Cancellation failed', 'error');
        }

    } catch (error) {
        console.error('Error cancelling booking:', error);
        showAlert('Error cancelling booking', 'error');
    }
}

// Show review modal
function showReviewModal(bookingId) {
    const rating = prompt('Please rate the service (1-5 stars):');
    if (!rating) return;

    const numRating = parseInt(rating);
    if (numRating < 1 || numRating > 5) {
        showAlert('Please enter a rating between 1 and 5', 'error');
        return;
    }

    const review = prompt('Please provide your review:');
    if (!review) return;

    submitReview(bookingId, numRating, review);
}

// Submit review
async function submitReview(bookingId, rating, review) {
    try {
        const response = await ApiClient.addReview(bookingId, rating, review);

        if (response.success) {
            showAlert('Review submitted successfully!', 'success');
            await loadUserBookings();
        } else {
            showAlert(response.message || 'Review submission failed', 'error');
        }

    } catch (error) {
        console.error('Error submitting review:', error);
        showAlert('Error submitting review', 'error');
    }
}

// Toggle service search section
function toggleServiceSearch() {
    const section = document.getElementById('serviceSearchSection');
    if (section.style.display === 'none') {
        section.style.display = 'block';
        searchServices();
    } else {
        section.style.display = 'none';
    }
}

// Show service search section
function showServiceSearch() {
    const section = document.getElementById('serviceSearchSection');
    section.style.display = 'block';
    searchServices();
}

// --- Payment Scanner Logic ---
let html5QrcodeScanner = null;
let currentPaymentBookingId = null;
let currentPaymentAmount = null;

function closePaymentScanner() {
    document.getElementById('paymentScannerModal').style.display = 'none';
    if (html5QrcodeScanner) {
        html5QrcodeScanner.clear().catch(error => {
            console.error("Failed to clear html5QrcodeScanner. ", error);
        });
        html5QrcodeScanner = null;
    }
}

// Pay Now (Opens Scanner)
async function payNow(bookingId, amount) {
    currentPaymentBookingId = bookingId;
    currentPaymentAmount = amount;
    
    document.getElementById('paymentScannerModal').style.display = 'flex';
    
    html5QrcodeScanner = new Html5QrcodeScanner(
        "qr-reader", { fps: 10, qrbox: 250 });
        
    html5QrcodeScanner.render(onScanSuccess, onScanError);
}

async function onScanSuccess(decodedText, decodedResult) {
    // Stop scanning after a successful read
    closePaymentScanner();
    showAlert(`Scanned Payment ID: ${decodedText}. Processing...`, 'success');
    
    try {
        // We pass the decodedText (Payment ID/Method) if needed, but for now we proceed similarly
        const response = await ApiClient.initiatePayment(currentPaymentBookingId, currentPaymentAmount);
        if (response.success) {
            const paymentId = response.data.paymentId;
            showAlert('Payment initiated! Verifying...', 'success');

            // Simulate verification
            const verifyResponse = await ApiClient.verifyPayment(paymentId);
            if (verifyResponse.success) {
                showAlert('Payment Successful! Status updated to PAID.', 'success');
                if (typeof loadUserBookings === 'function') {
                    await loadUserBookings();
                }
            } else {
                showAlert('Payment verification failed.', 'error');
            }
        } else {
            showAlert('Failed to initiate payment.', 'error');
        }
    } catch (error) {
        console.error('Payment error:', error);
        showAlert('Error processing payment.', 'error');
    }
}

function onScanError(errorMessage) {
    // handle scan error quietly without spamming console usually
}