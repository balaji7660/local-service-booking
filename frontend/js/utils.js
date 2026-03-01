// Utility functions
class Utils {
    static validateMobile(mobile) {
        const mobileRegex = /^[6-9]\d{9}$/;
        return mobileRegex.test(mobile);
    }

    static validatePassword(password) {
        return password.length >= 6;
    }

    static validateName(name) {
        return name.trim().length >= 2;
    }

    static validateEmail(email) {
        if (!email) return true; // Email is optional
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    static showError(elementId, message) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = message;
            element.style.display = 'block';
        }
    }

    static hideError(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.display = 'none';
        }
    }

    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    static getStatusBadge(status) {
        const statusMap = {
            'PENDING': 'status-pending',
            'ACCEPTED': 'status-accepted',
            'COMPLETED': 'status-completed',
            'REJECTED': 'status-rejected',
            'CANCELLED': 'status-rejected'
        };
        const badgeClass = statusMap[status] || 'status-pending';
        return `<span class="status-badge ${badgeClass}">${status}</span>`;
    }

    static generateRatingStars(rating) {
        if (!rating) return 'No ratings';
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return `<span class="rating-stars">${stars} (${rating})</span>`;
    }
}

// Authentication check
function isAuthenticated() {
    return localStorage.getItem('token') !== null;
}

function getCurrentUser() {
    return {
        id: localStorage.getItem('userId'),
        role: localStorage.getItem('userRole'),
        token: localStorage.getItem('token')
    };
}

// Show/Hide elements
function showElement(id) {
    const element = document.getElementById(id);
    if (element) element.style.display = 'block';
}

function hideElement(id) {
    const element = document.getElementById(id);
    if (element) element.style.display = 'none';
}

function toggleElement(id) {
    const element = document.getElementById(id);
    if (element) {
        element.style.display = element.style.display === 'none' ? 'block' : 'none';
    }
}

// Alert functions
function showAlert(message, type = 'success', containerId = 'alertContainer') {
    const alertClass = type === 'success' ? 'alert-success' :
        type === 'error' ? 'alert-danger' : 'alert-warning';

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert ${alertClass}`;
    alertDiv.textContent = message;

    const container = document.getElementById(containerId) || document.body;
    container.insertBefore(alertDiv, container.firstChild);

    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Form handling
function clearFormErrors(formId) {
    const form = document.getElementById(formId);
    if (form) {
        const errorElements = form.querySelectorAll('.error-message');
        errorElements.forEach(element => {
            element.style.display = 'none';
        });

        const inputErrors = form.querySelectorAll('.input-error');
        inputErrors.forEach(element => {
            element.classList.remove('input-error');
        });
    }
}

// Loading states
function setLoading(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        const originalText = button.innerHTML;
        button.setAttribute('data-original-text', originalText);
        button.innerHTML = '<div class="spinner"></div>';
    } else {
        button.disabled = false;
        const originalText = button.getAttribute('data-original-text');
        if (originalText) {
            button.innerHTML = originalText;
        }
    }
}

// Local storage helpers
function storeUserData(userData) {
    localStorage.setItem('token', userData.token);
    localStorage.setItem('userId', userData.userId);
    localStorage.setItem('userRole', userData.role);
    localStorage.setItem('userName', userData.name);
}

function clearUserData() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
}

// Navigation
function redirectToLogin() {
    const path = window.location.pathname;
    if (path.includes('/admin/')) {
        window.location.href = 'login.html';
    } else if (path.includes('/user/')) {
        window.location.href = 'login.html';
    } else if (path.includes('/provider/')) {
        window.location.href = 'login.html';
    } else {
        window.location.href = 'user/login.html';
    }
}

function logout() {
    clearUserData();
    redirectToLogin();
}

// API error handling
function handleApiError(error) {
    console.error('API Error:', error);
    if (error.message === 'Unauthorized' || error.message.includes('401')) {
        showAlert('Session expired. Please login again.', 'error');
        logout();
    } else {
        showAlert(error.message || 'Something went wrong. Please try again.', 'error');
    }
}