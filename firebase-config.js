const firebaseConfig = {
    // TODO: Replace with your actual Firebase Project config
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase only if API key is provided (prevents crashing during UI testing)
if (firebaseConfig.apiKey !== "YOUR_API_KEY") {
    firebase.initializeApp(firebaseConfig);
} else {
    console.warn("Firebase is not initialized. Please add your credentials in firebase-config.js");
    // Mock Firebase for UI testing when config is missing
    window.mockFirebase = true;
}

const auth = window.mockFirebase ? null : firebase.auth();
const db = window.mockFirebase ? null : firebase.firestore();
