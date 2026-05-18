// Simple interaction logic
function navigateTo(featureName) {
    const btn = event.currentTarget;
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        btn.style.transform = 'translateY(-5px)';
        
        if (featureName === 'AI Assistant') {
            window.location.href = 'ai-assistant.html';
        } else if (featureName === 'Weather') {
            window.location.href = 'weather.html';
        } else if (featureName === 'Market Prices') {
            window.location.href = 'market.html';
        } else if (featureName === 'Disease Scan') {
            window.location.href = 'disease.html';
        } else if (featureName === 'Tracker') {
            window.location.href = 'tracker.html';
        } else if (featureName === 'Profile') {
            window.location.href = 'profile.html';
        } else {
            console.log(`Navigating to ${featureName}`);
            showToast(`Opening ${featureName}...`);
        }
    }, 150);
}

function showToast(message) {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    
    // Add toast styles dynamically
    Object.assign(toast.style, {
        position: 'absolute',
        bottom: '90px',
        left: '50%',
        transform: 'translateX(-50%) translateY(20px)',
        backgroundColor: 'var(--text-main)',
        color: 'white',
        padding: '12px 24px',
        borderRadius: '20px',
        fontSize: '14px',
        opacity: '0',
        transition: 'all 0.3s ease',
        zIndex: '1000',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    });

    document.querySelector('.app-container').appendChild(toast);

    // Animate in
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    }, 10);

    // Animate out
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

// Add a little load animation
document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.menu-card');
    buttons.forEach((btn, index) => {
        btn.style.opacity = '0';
        btn.style.transform = 'translateY(20px)';
        setTimeout(() => {
            btn.style.transition = 'all 0.5s ease';
            btn.style.opacity = '1';
            btn.style.transform = 'translateY(0)';
        }, 100 * (index + 1));
    });

    // Check user data to update name
    if (typeof firebase !== 'undefined' && !window.mockFirebase) {
        firebase.auth().onAuthStateChanged(async (user) => {
            if (user) {
                try {
                    const doc = await firebase.firestore().collection('users').doc(user.uid).get();
                    if (doc.exists) {
                        const data = doc.data();
                        const name = data.name || "Farmer";
                        updateWelcomeName(name);
                    }
                } catch(e) {
                    console.error("Error fetching user for welcome msg", e);
                }
            }
        });
    } else {
        const localName = localStorage.getItem('krishi_farmer_name');
        if (localName) updateWelcomeName(localName);
    }
});

function updateWelcomeName(name) {
    const welcomeEl = document.querySelector('.user-info p');
    if (welcomeEl) {
        // If it's a translated element, we might need to handle it properly, 
        // but for now we simply replace the text.
        welcomeEl.textContent = `Welcome back, ${name}!`;
    }
}
