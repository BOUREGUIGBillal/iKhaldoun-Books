// Inject this object as window.__FIREBASE_CONFIG__ by your local/deployment setup.
// See firebase-config.example.js for the expected shape.
const firebaseConfig = window.__FIREBASE_CONFIG__ || {
  apiKey: "YOUR_FIREBASE_WEB_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_FIREBASE_WEB_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();

// Optional: Firebase Messaging (ignore if not used)
let messaging = null;
if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
  navigator.serviceWorker.register('/firebase-messaging-sw.js')
    .then(function(registration) {
      messaging = firebase.messaging();
      messaging.useServiceWorker(registration);
    })
    .catch(function(err) {
      console.error('Service Worker registration failed:', err);
    });
}

// Export Firebase services
window.auth = auth;
window.db = db;
window.messaging = messaging;
