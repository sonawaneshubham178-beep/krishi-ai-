let confirmationResult = null;
let recaptchaVerifier = null;

// Tab Switching
function switchTab(tab) {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('signup-section').classList.add('hidden');
    document.querySelectorAll('.auth-tab').forEach(btn => btn.classList.remove('active'));

    document.getElementById(`${tab}-section`).classList.remove('hidden');
    event.target.classList.add('active');
    hideError();
}

// Login Method Switching
function switchLoginMethod(method) {
    document.getElementById('email-login-form').classList.add('hidden');
    document.getElementById('phone-login-form').classList.add('hidden');
    document.querySelectorAll('.method-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById(`${method}-login-form`).classList.remove('hidden');
    event.target.classList.add('active');
    hideError();
}

function showError(msg) {
    const errDiv = document.getElementById('auth-error');
    errDiv.textContent = msg;
    errDiv.classList.remove('hidden');
}

function hideError() {
    document.getElementById('auth-error').classList.add('hidden');
}

// Ensure Recaptcha is initialized
function setupRecaptcha() {
    if (window.mockFirebase || recaptchaVerifier) return;
    try {
        recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
            'size': 'normal',
            'callback': (response) => {
                // reCAPTCHA solved
            },
            'expired-callback': () => {
                showError("Recaptcha expired. Please try again.");
            }
        });
        recaptchaVerifier.render();
    } catch (e) {
        console.error("Recaptcha setup error:", e);
    }
}

// Call setupRecaptcha when the page loads, just in case user switches to Phone login
document.addEventListener('DOMContentLoaded', () => {
    if (!window.mockFirebase) {
        setupRecaptcha();
    }
});

// -- LOGIN FORMS --

// 1. Email Login
document.getElementById('email-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('login-btn');
    btn.disabled = true;
    btn.textContent = "Logging in...";

    if (window.mockFirebase) {
        setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        return;
    }

    try {
        await auth.signInWithEmailAndPassword(email, password);
        window.location.href = 'index.html';
    } catch (error) {
        showError(error.message);
        btn.disabled = false;
        btn.textContent = "Login";
    }
});

// 2. Phone Login (Send OTP)
window.sendOTP = async function() {
    hideError();
    const phone = document.getElementById('login-phone').value;
    if (!phone || phone.length < 10) {
        showError("Please enter a valid phone number with country code (e.g., +919876543210)");
        return;
    }

    if (window.mockFirebase) {
        document.getElementById('phone-input-step').classList.add('hidden');
        document.getElementById('otp-input-step').classList.remove('hidden');
        return;
    }

    const btn = document.getElementById('send-otp-btn');
    btn.disabled = true;
    btn.textContent = "Sending...";

    try {
        if (!recaptchaVerifier) setupRecaptcha();
        confirmationResult = await auth.signInWithPhoneNumber(phone, recaptchaVerifier);
        document.getElementById('phone-input-step').classList.add('hidden');
        document.getElementById('otp-input-step').classList.remove('hidden');
    } catch (error) {
        showError(error.message);
        btn.disabled = false;
        btn.textContent = "Send OTP";
        if (recaptchaVerifier) {
            recaptchaVerifier.render().then((widgetId) => {
                grecaptcha.reset(widgetId);
            });
        }
    }
};

// Verify OTP
window.verifyOTP = async function() {
    hideError();
    const otp = document.getElementById('login-otp').value;
    if (!otp) {
        showError("Please enter the OTP.");
        return;
    }

    if (window.mockFirebase) {
        window.location.href = 'index.html';
        return;
    }

    const btn = document.getElementById('verify-otp-btn');
    btn.disabled = true;
    btn.textContent = "Verifying...";

    try {
        await confirmationResult.confirm(otp);
        window.location.href = 'index.html';
    } catch (error) {
        showError("Invalid OTP. Please try again.");
        btn.disabled = false;
        btn.textContent = "Verify & Login";
    }
};

// -- SIGNUP FORM --
document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();
    
    const name = document.getElementById('signup-name').value;
    const phone = document.getElementById('signup-phone').value;
    const city = document.getElementById('signup-city').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    const btn = document.getElementById('signup-btn');
    btn.disabled = true;
    btn.textContent = "Creating Account...";

    if (window.mockFirebase) {
        setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        return;
    }

    try {
        // Create auth user
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Save user details to Firestore
        await db.collection('users').doc(user.uid).set({
            name: name,
            phone: phone,
            city: city,
            email: email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        // Redirect to Home
        window.location.href = 'index.html';
    } catch (error) {
        showError(error.message);
        btn.disabled = false;
        btn.textContent = "Create Account";
    }
});

// -- FORGOT PASSWORD --
window.forgotPassword = async function() {
    const email = document.getElementById('login-email').value;
    if (!email) {
        showError("Please enter your email address first, then click Forgot Password.");
        return;
    }

    if (window.mockFirebase) {
        alert("Password reset email would be sent to " + email);
        return;
    }

    try {
        await auth.sendPasswordResetEmail(email);
        alert("Password reset link sent to your email. Please check your inbox.");
    } catch (error) {
        showError(error.message);
    }
};

// Check if user is already logged in
if (!window.mockFirebase) {
    auth.onAuthStateChanged((user) => {
        if (user) {
            // Already logged in, go home
            window.location.href = 'index.html';
        }
    });
}
