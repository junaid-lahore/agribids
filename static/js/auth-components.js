// Agribids - Authentication Components JavaScript

// Global variables for authentication
window.currentUser = null;
window.pendingChatRedirect = null;

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize authentication components if they exist on the page
    initializeAuthComponents();
    
    // Check if user is already logged in
    checkUserSession();
});

/**
 * Initialize authentication components on any page that includes them
 */
function initializeAuthComponents() {
    // Check if auth container exists on the current page
    const authContainer = document.getElementById('auth-container');
    if (!authContainer) return;
    
    // Load the authentication components dynamically
    loadAuthComponents(authContainer);
    
    // Initialize event listeners for the auth forms
    initializeAuthEventListeners();
}

/**
 * Load authentication components into the specified container
 * @param {HTMLElement} container - The container to load auth components into
 */
function loadAuthComponents(container) {
    // Create the auth components HTML structure
    const authHTML = `
        <div class="card shadow-lg border-0" style="max-width: 800px; margin: 0 auto;">
            <div class="card-body p-0">
                <div class="row g-0">
                    <div class="col-lg-5 d-none d-lg-block">
                        <div class="bg-success h-100 d-flex flex-column justify-content-center text-white p-4" style="border-radius: 0.375rem 0 0 0.375rem;">
                            <div class="text-center mb-4">
                                <i class="fas fa-leaf fa-3x mb-3"></i>
                                <h2 class="fw-bold">Agribids</h2>
                                <p class="lead">Connecting farmers directly with consumers</p>
                            </div>
                            <div class="d-none d-xl-block">
                                <div class="mb-3">
                                    <i class="fas fa-check-circle me-2"></i>
                                    <span>Access to premium agricultural products</span>
                                </div>
                                <div class="mb-3">
                                    <i class="fas fa-check-circle me-2"></i>
                                    <span>Direct connection with farmers</span>
                                </div>
                                <div class="mb-3">
                                    <i class="fas fa-check-circle me-2"></i>
                                    <span>Competitive prices and quality assurance</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-7 p-3 p-lg-4">
                        <ul class="nav nav-pills mb-3" id="authTab" role="tablist">
                            <li class="nav-item" role="presentation">
                                <button class="nav-link active px-3" id="login-tab" data-bs-toggle="tab" data-bs-target="#login" type="button" role="tab" aria-controls="login" aria-selected="true">Login</button>
                            </li>
                            <li class="nav-item" role="presentation">
                                <button class="nav-link px-3" id="signup-tab" data-bs-toggle="tab" data-bs-target="#signup" type="button" role="tab" aria-controls="signup" aria-selected="false">Signup</button>
                            </li>
                        </ul>
                        <div class="tab-content" id="authTabContent">
                            <!-- Login Form -->
                            <div class="tab-pane fade show active" id="login" role="tabpanel" aria-labelledby="login-tab">
                                <h3 class="mb-3 fw-bold">Welcome Back</h3>
                                <form id="login-form" class="auth-form">
                                    <div class="mb-3">
                                        <label for="login-identifier" class="form-label">Email / Phone Number</label>
                                        <input type="text" class="form-control" id="login-identifier" placeholder="name@example.com or 03001234567" required>
                                    </div>
                                                                        <div class="mb-3">
                                        <label for="login-password" class="form-label">Password</label>
                                        <div class="input-group">
                                            <input type="password" class="form-control" id="login-password" placeholder="••••••••" required>
                                            <button class="btn btn-outline-secondary" type="button" id="toggle-password">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                        </div>
                                    </div>
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <div class="form-check">
                                            <input type="checkbox" class="form-check-input" id="remember-me">
                                            <label class="form-check-label" for="remember-me">Remember me</label>
                                        </div>
                                        <a href="#" id="forgot-password-link" class="text-success">Forgot password?</a>
                                    </div>
                                    <button type="submit" class="btn btn-success w-100 mb-3">Login</button>
                                    
                                    <div class="auth-divider">
                                        <span>or continue with</span>
                                    </div>
                                    
                                    <button type="button" class="btn social-login-btn google-btn mt-3">
                                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg" width="16" height="16" class="me-2" alt="Google logo">
                                        Login with Google
                                    </button>
                                </form>
                            </div>
                            
                            <!-- Signup Form -->
                            <div class="tab-pane fade" id="signup" role="tabpanel" aria-labelledby="signup-tab">
                                <h3 class="mb-3 fw-bold">Create Account</h3>
                                <form id="signup-form" class="auth-form">
                                    <div class="mb-3">
                                        <label for="signup-identifier" class="form-label">Email / Phone Number</label>
                                        <input type="text" class="form-control" id="signup-identifier" placeholder="name@example.com or 03001234567" required>
                                    </div>
                                    <div class="mb-3">
                                        <label for="signup-password" class="form-label">Password</label>
                                        <div class="input-group">
                                            <input type="password" class="form-control" id="signup-password" placeholder="••••••••" required>
                                            <button class="btn btn-outline-secondary" type="button" id="toggle-signup-password">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                        </div>
                                        <div class="form-text">Password must be at least 8 characters long</div>
                                    </div>
                                    <div class="mb-3 form-check">
                                        <input type="checkbox" class="form-check-input" id="terms" required>
                                        <label class="form-check-label" for="terms">I agree to the <a href="#" class="text-success">Terms and Conditions</a></label>
                                    </div>
                                    <button type="submit" class="btn btn-success w-100 mb-3">Signup</button>
                                    
                                    <div class="auth-divider">
                                        <span>or continue with</span>
                                    </div>
                                    
                                    <button type="button" class="btn social-login-btn google-btn mt-3">
                                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg" width="16" height="16" class="me-2" alt="Google logo">
                                        Signup with Google
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Set the HTML content of the container
    container.innerHTML = authHTML;
}

/**
 * Initialize event listeners for authentication forms
 */
function initializeAuthEventListeners() {
    // Login form submission
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }
    
    // Signup form submission
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleSignup();
        });
    }
    
    // Google auth buttons
    const googleAuthButtons = document.querySelectorAll('.social-login-btn.google-btn');
    googleAuthButtons.forEach(button => {
        button.addEventListener('click', function() {
            handleGoogleAuth(this.closest('.tab-pane').id === 'signup');
        });
    });
    
    // Forgot password link
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            handleForgotPassword();
        });
    }
    
    // Password toggle visibility for login
    const togglePasswordBtn = document.getElementById('toggle-password');
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', function() {
            togglePasswordVisibility('login-password', this.querySelector('i'));
        });
    }
    
    // Password toggle visibility for signup
    const toggleSignupPasswordBtn = document.getElementById('toggle-signup-password');
    if (toggleSignupPasswordBtn) {
        toggleSignupPasswordBtn.addEventListener('click', function() {
            togglePasswordVisibility('signup-password', this.querySelector('i'));
        });
    }
}

/**
 * Toggle password field visibility
 * @param {string} inputId - The ID of the password input field
 * @param {HTMLElement} icon - The icon element to toggle
 */
function togglePasswordVisibility(inputId, icon) {
    const passwordInput = document.getElementById(inputId);
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

/**
 * Handle login form submission
 */
function handleLogin() {
    const identifier = document.getElementById('login-identifier').value.trim();
    const isEmail = identifier.includes('@');
    const email = isEmail ? identifier : '';
    const phone = isEmail ? '' : identifier;
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    console.log('Login attempt:', { email, phone, password, rememberMe });
    if (!identifier) { alert('Please enter email or phone number.'); return; }

    // For demo purposes, simulate successful login
    // In a real app, this would validate credentials with a server
    const displayName = email ? (email.split('@')[0]) : (phone || 'User');
    const user = {
        id: 'user_' + Math.floor(Math.random() * 1000000),
        email: email || '',
        phone: phone || '',
        name: displayName,
        profilePicture: 'static/images/farmer1.svg'
    };
    
    // Save user to session
    saveUserSession(user, rememberMe);
    
    // Update UI to reflect logged in state
    updateUIForLoggedInUser(user);
    
    // Check if there's a pending chat redirect
    if (pendingChatRedirect) {
        const { sellerId, sellerName } = pendingChatRedirect;
        pendingChatRedirect = null;
        
        // Close the auth modal if it exists
        const authModal = document.getElementById('authModal');
        if (authModal) {
            const bsModal = bootstrap.Modal.getInstance(authModal);
            if (bsModal) bsModal.hide();
        }
        
        // Redirect to the chat
        if (window.chatSystem && typeof window.chatSystem.openChatBox === 'function') {
            setTimeout(() => {
                window.chatSystem.openChatBox(sellerId, sellerName);
            }, 500);
        }
    } else {
        // Redirect to home page
        window.location.href = 'index.html';
    }
}

/**
 * Handle signup form submission
 */
function handleSignup() {
    const identifier = document.getElementById('signup-identifier').value.trim();
    const isEmail = identifier.includes('@');
    const email = isEmail ? identifier : '';
    const phone = isEmail ? '' : identifier;
    const password = document.getElementById('signup-password').value;
    const termsAccepted = document.getElementById('terms').checked;
    
    console.log('Signup attempt:', { email, phone, password, termsAccepted });
    if (!identifier) { alert('Please provide email or phone number.'); return; }

    // For demo purposes, simulate successful signup
    // In a real app, this would register the user with a server
    const displayName = email ? (email.split('@')[0]) : (phone || 'User');
    const user = {
        id: 'user' + Math.floor(Math.random() * 1000000),
        email: email || '',
        phone: phone || '',
        name: displayName,
        profilePicture: 'static/images/farmer2.svg'
    };
    
    // Save user to session
    saveUserSession(user, true);
    
    // Update UI to reflect logged in state
    updateUIForLoggedInUser(user);
    
    // Check if there's a pending chat redirect
    if (pendingChatRedirect) {
        const { sellerId, sellerName } = pendingChatRedirect;
        pendingChatRedirect = null;
        
        // Close the auth modal if it exists
        const authModal = document.getElementById('authModal');
        if (authModal) {
            const bsModal = bootstrap.Modal.getInstance(authModal);
            if (bsModal) bsModal.hide();
        }
        
        // Redirect to the chat
        if (window.chatSystem && typeof window.chatSystem.openChatBox === 'function') {
            setTimeout(() => {
                window.chatSystem.openChatBox(sellerId, sellerName);
            }, 500);
        }
    } else {
        // Redirect to home page
        window.location.href = 'index.html';
    }
}

/**
 * Handle Google authentication
 * @param {boolean} isSignup - Whether this is for signup (true) or login (false)
 */
function handleGoogleAuth(isSignup) {
    console.log(`Google ${isSignup ? 'signup' : 'login'} attempt`);
    
    // For demo purposes, simulate successful Google auth
    // In a real app, this would use Google OAuth
    const user = {
        id: 'google_user_' + Math.floor(Math.random() * 1000000),
        email: 'user@gmail.com',
        phone: '',
        name: 'Google User',
        profilePicture: 'static/images/farmer3.svg'
    };
    
    // Save user to session
    saveUserSession(user, true);
    
    // Update UI to reflect logged in state
    updateUIForLoggedInUser(user);
    
    // Check if there's a pending chat redirect
    if (pendingChatRedirect) {
        const { sellerId, sellerName } = pendingChatRedirect;
        pendingChatRedirect = null;
        
        // Close the auth modal if it exists
        const authModal = document.getElementById('authModal');
        if (authModal) {
            const bsModal = bootstrap.Modal.getInstance(authModal);
            if (bsModal) bsModal.hide();
        }
        
        // Redirect to the chat
        if (window.chatSystem && typeof window.chatSystem.openChatBox === 'function') {
            setTimeout(() => {
                window.chatSystem.openChatBox(sellerId, sellerName);
            }, 500);
        }
    } else {
        // Redirect to home page
        window.location.href = 'index.html';
    }
}

/**
 * Handle forgot password request
 */
function handleForgotPassword() {
    const identifierInput = document.getElementById('login-identifier');
    const preset = identifierInput ? identifierInput.value.trim() : '';
    createPasswordResetModal(preset);
}

/**
 * Validate if a string is a valid email address
 * @param {string} email - The email string to validate
 * @returns {boolean} - True if valid email, false otherwise
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate if a string is a valid Pakistani phone number
 * @param {string} phone - The phone string to validate
 * @returns {boolean} - True if valid phone, false otherwise
 */
function isValidPhoneNumber(phone) {
    // Remove all non-digit characters for validation
    const cleanPhone = phone.replace(/\D/g, '');

    // Pakistani phone number patterns:
    // 03xxxxxxxxx (11 digits starting with 03)
    // +923xxxxxxxxx (13 digits starting with +923)
    // 923xxxxxxxxx (12 digits starting with 923)
    const phoneRegex = /^(\+?92|0)?3[0-9]{9}$/;
    return phoneRegex.test(cleanPhone);
}

/**
 * Generate a random 6-digit verification code
 * @returns {string} - 6-digit verification code
 */
function generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Simulate sending reset code via email
 * @param {string} email - The email address to send to
 * @param {string} code - The verification code
 */
function sendResetCodeByEmail(email, code) {
    // In a real application, this would call your email service API
    console.log(`Sending email to ${email} with code: ${code}`);

    // Simulate email sending delay
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                message: `Reset code sent to your email: ${email}`
            });
        }, 1000);
    });
}

/**
 * Simulate sending reset code via SMS
 * @param {string} phone - The phone number to send to
 * @param {string} code - The verification code
 */
function sendResetCodeBySMS(phone, code) {
    // In a real application, this would call your SMS service API (like Twilio, etc.)
    console.log(`Sending SMS to ${phone} with code: ${code}`);

    // Simulate SMS sending delay
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                message: `Reset code sent to your phone: ${phone}`
            });
        }, 1000);
    });
}

/**
 * Create a modal for password reset
 * @param {string} identifier - The email or phone to pre-fill
 */
function createPasswordResetModal(identifier) {
    // Create modal element
    const modalHTML = `
        <div class="modal fade" id="passwordResetModal" tabindex="-1" aria-labelledby="passwordResetModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="passwordResetModalLabel">Reset Password</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <p>Enter your email or phone number to receive a verification code.</p>
                        <div class="mb-3">
                            <label for="reset-identifier" class="form-label">Email / Phone Number</label>
                            <input type="text" class="form-control" id="reset-identifier" value="${identifier || ''}" placeholder="name@example.com or 03001234567" required>
                            <div class="form-text">
                                <small>
                                    <i class="fas fa-envelope me-1"></i> Email: Code will be sent to your email inbox<br>
                                    <i class="fas fa-sms me-1"></i> Phone: Code will be sent via SMS
                                </small>
                            </div>
                        </div>
                        <div id="reset-status" class="mt-3" style="display: none;">
                            <div class="alert alert-info" role="alert">
                                <i class="fas fa-spinner fa-spin me-2"></i>
                                <span id="reset-status-text">Processing...</span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" id="send-reset-code">
                            <i class="fas fa-paper-plane me-1"></i>
                            Send Reset Code
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Initialize modal
    const modal = new bootstrap.Modal(document.getElementById('passwordResetModal'));
    modal.show();

    // Clean up modal when hidden
    document.getElementById('passwordResetModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });

    // Add event listener for send reset code button
    document.getElementById('send-reset-code').addEventListener('click', async function() {
        const target = document.getElementById('reset-identifier').value.trim();
        const statusDiv = document.getElementById('reset-status');
        const statusText = document.getElementById('reset-status-text');
        const sendButton = this;

        if (!target) {
            alert('Please enter your email address or phone number.');
            return;
        }

        // Disable button and show loading status
        sendButton.disabled = true;
        sendButton.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Sending...';
        statusDiv.style.display = 'block';
        statusText.textContent = 'Processing your request...';

        try {
            // Generate verification code
            const verificationCode = generateVerificationCode();

            // Determine if input is email or phone number
            if (isValidEmail(target)) {
                // Send code via email
                statusText.innerHTML = '<i class="fas fa-envelope me-1"></i> Sending verification code to your email...';
                const result = await sendResetCodeByEmail(target, verificationCode);

                if (result.success) {
                    statusDiv.querySelector('.alert').className = 'alert alert-success';
                    statusText.innerHTML = `<i class="fas fa-check-circle me-1"></i> ${result.message}`;

                    // Store verification code for later verification (in real app, this would be handled server-side)
                    sessionStorage.setItem('resetCode', verificationCode);
                    sessionStorage.setItem('resetTarget', target);
                    sessionStorage.setItem('resetMethod', 'email');

                    setTimeout(() => {
                        modal.hide();
                        showVerificationCodeModal(target, 'email');
                    }, 2000);
                }
            } else if (isValidPhoneNumber(target)) {
                // Send code via SMS
                statusText.innerHTML = '<i class="fas fa-sms me-1"></i> Sending verification code to your phone...';
                const result = await sendResetCodeBySMS(target, verificationCode);

                if (result.success) {
                    statusDiv.querySelector('.alert').className = 'alert alert-success';
                    statusText.innerHTML = `<i class="fas fa-check-circle me-1"></i> ${result.message}`;

                    // Store verification code for later verification (in real app, this would be handled server-side)
                    sessionStorage.setItem('resetCode', verificationCode);
                    sessionStorage.setItem('resetTarget', target);
                    sessionStorage.setItem('resetMethod', 'sms');

                    setTimeout(() => {
                        modal.hide();
                        showVerificationCodeModal(target, 'sms');
                    }, 2000);
                }
            } else {
                // Invalid format
                statusDiv.querySelector('.alert').className = 'alert alert-danger';
                statusText.innerHTML = '<i class="fas fa-exclamation-triangle me-1"></i> Please enter a valid email address or Pakistani phone number (e.g., 03001234567)';
                sendButton.disabled = false;
                sendButton.innerHTML = '<i class="fas fa-paper-plane me-1"></i> Send Reset Code';
            }
        } catch (error) {
            console.error('Error sending reset code:', error);
            statusDiv.querySelector('.alert').className = 'alert alert-danger';
            statusText.innerHTML = '<i class="fas fa-exclamation-triangle me-1"></i> Failed to send verification code. Please try again.';
            sendButton.disabled = false;
            sendButton.innerHTML = '<i class="fas fa-paper-plane me-1"></i> Send Reset Code';
        }
    });
}

/**
 * Show verification code modal for password reset
 * @param {string} target - The email or phone where code was sent
 * @param {string} method - The method used ('email' or 'sms')
 */
function showVerificationCodeModal(target, method) {
    const methodIcon = method === 'email' ? 'fas fa-envelope' : 'fas fa-sms';
    const methodText = method === 'email' ? 'email' : 'phone';

    const modalHTML = `
        <div class="modal fade" id="verificationCodeModal" tabindex="-1" aria-labelledby="verificationCodeModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="verificationCodeModalLabel">Enter Verification Code</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <div class="text-center mb-4">
                            <i class="${methodIcon} fa-3x text-success mb-3"></i>
                            <p>We sent a verification code to your ${methodText}:</p>
                            <strong>${target}</strong>
                        </div>
                        <div class="mb-3">
                            <label for="verification-code" class="form-label">Enter 6-digit code</label>
                            <input type="text" class="form-control text-center" id="verification-code" placeholder="000000" maxlength="6" style="font-size: 1.5rem; letter-spacing: 0.5rem;">
                            <div class="form-text">Enter the 6-digit code you received</div>
                        </div>
                        <div id="verify-status" class="mt-3" style="display: none;">
                            <div class="alert alert-info" role="alert">
                                <span id="verify-status-text">Verifying...</span>
                            </div>
                        </div>
                        <div class="text-center">
                            <button type="button" class="btn btn-link" id="resend-code">
                                <i class="fas fa-redo me-1"></i>
                                Didn't receive the code? Resend
                            </button>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" id="verify-code-btn">
                            <i class="fas fa-check me-1"></i>
                            Verify Code
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Initialize modal
    const modal = new bootstrap.Modal(document.getElementById('verificationCodeModal'));
    modal.show();

    // Clean up modal when hidden
    document.getElementById('verificationCodeModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });

    // Auto-format and limit verification code input
    const codeInput = document.getElementById('verification-code');
    codeInput.addEventListener('input', function() {
        // Only allow numbers
        this.value = this.value.replace(/[^0-9]/g, '');

        // Auto-verify when 6 digits are entered
        if (this.value.length === 6) {
            setTimeout(() => {
                document.getElementById('verify-code-btn').click();
            }, 500);
        }
    });

    // Focus on input
    setTimeout(() => {
        codeInput.focus();
    }, 500);

    // Verify code button
    document.getElementById('verify-code-btn').addEventListener('click', function() {
        const enteredCode = document.getElementById('verification-code').value.trim();
        const storedCode = sessionStorage.getItem('resetCode');
        const verifyStatus = document.getElementById('verify-status');
        const verifyStatusText = document.getElementById('verify-status-text');
        const verifyButton = this;

        if (!enteredCode) {
            alert('Please enter the verification code.');
            return;
        }

        if (enteredCode.length !== 6) {
            alert('Please enter a 6-digit verification code.');
            return;
        }

        // Show verifying status
        verifyButton.disabled = true;
        verifyButton.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Verifying...';
        verifyStatus.style.display = 'block';
        verifyStatusText.textContent = 'Verifying your code...';

        setTimeout(() => {
            if (enteredCode === storedCode) {
                // Code is correct
                verifyStatus.querySelector('.alert').className = 'alert alert-success';
                verifyStatusText.innerHTML = '<i class="fas fa-check-circle me-1"></i> Code verified successfully!';

                setTimeout(() => {
                    modal.hide();
                    showNewPasswordModal(target);
                }, 1500);
            } else {
                // Code is incorrect
                verifyStatus.querySelector('.alert').className = 'alert alert-danger';
                verifyStatusText.innerHTML = '<i class="fas fa-times-circle me-1"></i> Invalid verification code. Please try again.';
                verifyButton.disabled = false;
                verifyButton.innerHTML = '<i class="fas fa-check me-1"></i> Verify Code';
                codeInput.value = '';
                codeInput.focus();
            }
        }, 1000);
    });

    // Resend code button
    document.getElementById('resend-code').addEventListener('click', async function() {
        const resendButton = this;
        const originalText = resendButton.innerHTML;

        resendButton.disabled = true;
        resendButton.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Resending...';

        try {
            // Generate new verification code
            const newCode = generateVerificationCode();

            if (method === 'email') {
                await sendResetCodeByEmail(target, newCode);
            } else {
                await sendResetCodeBySMS(target, newCode);
            }

            // Update stored code
            sessionStorage.setItem('resetCode', newCode);

            alert(`New verification code sent to your ${methodText}.`);
            codeInput.value = '';
            codeInput.focus();
        } catch (error) {
            console.error('Error resending code:', error);
            alert('Failed to resend code. Please try again.');
        }

        resendButton.disabled = false;
        resendButton.innerHTML = originalText;
    });
}

/**
 * Show new password modal after verification
 * @param {string} target - The email or phone that was verified
 */
function showNewPasswordModal(target) {
    const modalHTML = `
        <div class="modal fade" id="newPasswordModal" tabindex="-1" aria-labelledby="newPasswordModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="newPasswordModalLabel">Create New Password</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <div class="text-center mb-4">
                            <i class="fas fa-key fa-3x text-success mb-3"></i>
                            <p>Create a new password for your account</p>
                        </div>
                        <form id="new-password-form">
                            <div class="mb-3">
                                <label for="new-password" class="form-label">New Password</label>
                                <div class="input-group">
                                    <input type="password" class="form-control" id="new-password" placeholder="Enter new password" required>
                                    <button class="btn btn-outline-secondary" type="button" id="toggle-new-password">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                </div>
                                <div class="form-text">Password must be at least 8 characters long</div>
                            </div>
                            <div class="mb-3">
                                <label for="confirm-password" class="form-label">Confirm Password</label>
                                <div class="input-group">
                                    <input type="password" class="form-control" id="confirm-password" placeholder="Confirm new password" required>
                                    <button class="btn btn-outline-secondary" type="button" id="toggle-confirm-password">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                </div>
                            </div>
                        </form>
                        <div id="password-status" class="mt-3" style="display: none;">
                            <div class="alert alert-info" role="alert">
                                <span id="password-status-text">Updating password...</span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-success" id="update-password-btn">
                            <i class="fas fa-check me-1"></i>
                            Update Password
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Initialize modal
    const modal = new bootstrap.Modal(document.getElementById('newPasswordModal'));
    modal.show();

    // Clean up modal when hidden
    document.getElementById('newPasswordModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
        // Clear stored reset data
        sessionStorage.removeItem('resetCode');
        sessionStorage.removeItem('resetTarget');
        sessionStorage.removeItem('resetMethod');
    });

    // Password toggle buttons
    document.getElementById('toggle-new-password').addEventListener('click', function() {
        togglePasswordVisibility('new-password', this.querySelector('i'));
    });

    document.getElementById('toggle-confirm-password').addEventListener('click', function() {
        togglePasswordVisibility('confirm-password', this.querySelector('i'));
    });

    // Update password button
    document.getElementById('update-password-btn').addEventListener('click', function() {
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const passwordStatus = document.getElementById('password-status');
        const passwordStatusText = document.getElementById('password-status-text');
        const updateButton = this;

        if (!newPassword || !confirmPassword) {
            alert('Please fill in both password fields.');
            return;
        }

        if (newPassword.length < 8) {
            alert('Password must be at least 8 characters long.');
            return;
        }

        if (newPassword !== confirmPassword) {
            alert('Passwords do not match.');
            return;
        }

        // Show updating status
        updateButton.disabled = true;
        updateButton.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Updating...';
        passwordStatus.style.display = 'block';
        passwordStatusText.textContent = 'Updating your password...';

        // Simulate password update (in real app, this would call your API)
        setTimeout(() => {
            passwordStatus.querySelector('.alert').className = 'alert alert-success';
            passwordStatusText.innerHTML = '<i class="fas fa-check-circle me-1"></i> Password updated successfully!';

            setTimeout(() => {
                modal.hide();
                alert('Password reset complete! You can now login with your new password.');
            }, 1500);
        }, 1500);
    });
}

/**
 * Save user session to localStorage
 * @param {Object} user - User object with email, name, and profilePicture
 * @param {boolean} rememberMe - Whether to persist the session
 */
function saveUserSession(user, rememberMe) {
    // Set current user in memory
    window.currentUser = user;
    
    // Save to localStorage if rememberMe is true
    if (rememberMe) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        // Save to sessionStorage if not remembering
        sessionStorage.setItem('currentUser', JSON.stringify(user));
    }
    
    console.log('User session saved:', { user, rememberMe });
}

/**
 * Check if user is already logged in from previous session
 */
function checkUserSession() {
    // Check localStorage first (for remembered users)
    const savedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    
    if (savedUser) {
        try {
            window.currentUser = JSON.parse(savedUser);
            updateUIForLoggedInUser(window.currentUser);
            
            // Check if there's a pending chat redirect
            if (window.pendingChatRedirect && window.chatSystem) {
                const { sellerId, sellerName } = window.pendingChatRedirect;
                window.chatSystem.openChatBox(sellerId, sellerName);
                window.pendingChatRedirect = null;
            }
        } catch (e) {
            console.error('Error parsing saved user:', e);
            // Clear invalid session data
            localStorage.removeItem('currentUser');
            sessionStorage.removeItem('currentUser');
        }
    }
    
    // Make this function available globally
    window.checkUserSession = checkUserSession;
    
    return window.currentUser !== null;
}

/**
 * Update UI elements to reflect logged in state
 * @param {Object} user - User object with email, name, and profilePicture
 */
function updateUIForLoggedInUser(user) {
    // Update navbar to show user profile and hide login/signup buttons
    updateNavbar(user);
    
    // Hide auth container if on login page
    const authContainer = document.getElementById('auth-container');
    if (authContainer) {
        authContainer.style.display = 'none';
        
        // Show welcome message with profile picture
        const welcomeDiv = document.createElement('div');
        welcomeDiv.className = 'text-center my-5';
        welcomeDiv.innerHTML = `
            <div class="mb-4">
                <img src="${user.profilePicture}" alt="${user.name}" class="rounded-circle" width="100" height="100">
            </div>
            <h2>Welcome, ${user.name}!</h2>
            <p class="lead">You are now logged in.</p>
            <button id="logout-btn" class="btn btn-outline-danger mt-3">Logout</button>
        `;
        
        // Insert after auth container
        authContainer.parentNode.insertBefore(welcomeDiv, authContainer.nextSibling);
        
        // Add logout button event listener
        document.getElementById('logout-btn').addEventListener('click', handleLogout);
    }
    
    // Close any auth modal if it exists
    const authModal = document.getElementById('authModal');
    if (authModal) {
        const modal = bootstrap.Modal.getInstance(authModal);
        if (modal) {
            modal.hide();
        }
    }
}

/**
 * Update navbar to show user profile and hide login/signup buttons
 * @param {Object} user - User object with email, name, and profilePicture
 */
function updateNavbar(user) {
    // Find existing navigation elements
    const navProfilePic = document.getElementById('nav-profile-pic');
    const navUsername = document.getElementById('nav-username');
    const userNavDropdown = document.getElementById('user-nav-dropdown');
    const loginNavItem = document.getElementById('login-nav-item');

    // Update profile information
    if (navProfilePic) navProfilePic.src = user.profilePicture || 'assets/images/farmer1.svg';
    if (navUsername) navUsername.textContent = user.name || 'User';

    // Show user dropdown, hide login link
    if (userNavDropdown) userNavDropdown.style.display = 'block';
    if (loginNavItem) loginNavItem.style.display = 'none';

    // Add logout event listener if not already added
    const navLogout = document.getElementById('nav-logout');
    if (navLogout && !navLogout.hasAttribute('data-listener-added')) {
        navLogout.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogout();
        });
        navLogout.setAttribute('data-listener-added', 'true');
    }
}

/**
 * Handle user logout
 */
function handleLogout() {
    // Clear user session
    window.currentUser = null;
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    
    console.log('User logged out');
    
    // Redirect to home page and refresh
    window.location.href = 'index.html';
}
