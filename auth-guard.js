// Protect routes - redirects to auth.html if not logged in
if (!window.mockFirebase) {
    firebase.auth().onAuthStateChanged((user) => {
        if (!user && window.location.pathname.indexOf('auth.html') === -1) {
            window.location.href = 'auth.html';
        }
    });
} else {
    console.log("Mock Firebase: Skipping Auth Guard.");
}

function logoutUser() {
    if (!window.mockFirebase) {
        firebase.auth().signOut().then(() => {
            window.location.href = 'auth.html';
        }).catch((error) => {
            console.error("Logout error", error);
        });
    } else {
        window.location.href = 'auth.html';
    }
}
