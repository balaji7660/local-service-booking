// Login validation
function validateLogin(mobile, password) {
    let isValid = true;

    // Mobile validation
    if (!Utils.validateMobile(mobile)) {
        Utils.showError('mobileError', 'Please enter a valid mobile number');
        document.getElementById('mobile').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('mobileError');
        document.getElementById('mobile').classList.remove('input-error');
    }

    // Password validation
    if (!Utils.validatePassword(password)) {
        Utils.showError('passwordError', 'Password must be at least 6 characters long');
        document.getElementById('password').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('passwordError');
        document.getElementById('password').classList.remove('input-error');
    }

    return isValid;
}

// User registration validation
function validateUserRegistration(name, mobile, email, password, confirmPassword, location) {
    let isValid = true;

    // Name validation
    if (!Utils.validateName(name)) {
        Utils.showError('nameError', 'Name must be at least 2 characters long');
        document.getElementById('name').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('nameError');
        document.getElementById('name').classList.remove('input-error');
    }

    // Mobile validation
    if (!Utils.validateMobile(mobile)) {
        Utils.showError('mobileError', 'Please enter a valid mobile number');
        document.getElementById('mobile').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('mobileError');
        document.getElementById('mobile').classList.remove('input-error');
    }

    // Email validation
    if (email && !Utils.validateEmail(email)) {
        Utils.showError('emailError', 'Please enter a valid email address');
        document.getElementById('email').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('emailError');
        document.getElementById('email').classList.remove('input-error');
    }

    // Password validation
    if (!Utils.validatePassword(password)) {
        Utils.showError('passwordError', 'Password must be at least 6 characters long');
        document.getElementById('password').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('passwordError');
        document.getElementById('password').classList.remove('input-error');
    }

    // Confirm password validation
    if (password !== confirmPassword) {
        Utils.showError('confirmPasswordError', 'Passwords do not match');
        document.getElementById('confirmPassword').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('confirmPasswordError');
        document.getElementById('confirmPassword').classList.remove('input-error');
    }

    // Location validation
    if (!location.trim()) {
        Utils.showError('locationError', 'Please enter your location');
        document.getElementById('location').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('locationError');
        document.getElementById('location').classList.remove('input-error');
    }

    return isValid;
}

// Provider registration validation
function validateProviderRegistration(name, mobile, email, password, confirmPassword, serviceType, experience, cost, location) {
    let isValid = true;

    // Name validation
    if (!Utils.validateName(name)) {
        Utils.showError('nameError', 'Name must be at least 2 characters long');
        document.getElementById('name').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('nameError');
        document.getElementById('name').classList.remove('input-error');
    }

    // Mobile validation
    if (!Utils.validateMobile(mobile)) {
        Utils.showError('mobileError', 'Please enter a valid mobile number');
        document.getElementById('mobile').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('mobileError');
        document.getElementById('mobile').classList.remove('input-error');
    }

    // Email validation
    if (email && !Utils.validateEmail(email)) {
        Utils.showError('emailError', 'Please enter a valid email address');
        document.getElementById('email').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('emailError');
        document.getElementById('email').classList.remove('input-error');
    }

    // Password validation
    if (!Utils.validatePassword(password)) {
        Utils.showError('passwordError', 'Password must be at least 6 characters long');
        document.getElementById('password').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('passwordError');
        document.getElementById('password').classList.remove('input-error');
    }

    // Confirm password validation
    if (password !== confirmPassword) {
        Utils.showError('confirmPasswordError', 'Passwords do not match');
        document.getElementById('confirmPassword').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('confirmPasswordError');
        document.getElementById('confirmPassword').classList.remove('input-error');
    }

    // Service type validation
    if (!serviceType) {
        Utils.showError('serviceTypeError', 'Please select a service type');
        document.getElementById('serviceType').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('serviceTypeError');
        document.getElementById('serviceType').classList.remove('input-error');
    }

    // Experience validation
    if (!experience) {
        Utils.showError('experienceError', 'Please enter your experience');
        document.getElementById('experience').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('experienceError');
        document.getElementById('experience').classList.remove('input-error');
    }

    // Cost validation
    if (!cost || cost <= 0) {
        Utils.showError('costError', 'Please enter a valid service cost');
        document.getElementById('cost').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('costError');
        document.getElementById('cost').classList.remove('input-error');
    }

    // Location validation
    if (!location.trim()) {
        Utils.showError('locationError', 'Please enter your location');
        document.getElementById('location').classList.add('input-error');
        isValid = false;
    } else {
        Utils.hideError('locationError');
        document.getElementById('location').classList.remove('input-error');
    }

    return isValid;
}