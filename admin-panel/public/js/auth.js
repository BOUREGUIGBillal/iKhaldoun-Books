// Static admin credentials
const STATIC_ADMIN = {
    email: 'admin@email.com',
    password: 'admin123'
};

// Initialize auth state observer
let authInitialized = false;
let currentUser = null;

// Initialize auth state
function initializeAuth() {
    if (authInitialized) return;
    
    auth.onAuthStateChanged(async (user) => {
        if (user) {
            // User is signed in
            currentUser = user;
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', user.email);
            
            // Check if user is admin
            try {
                const userDoc = await db.collection('users').doc(user.uid).get();
                if (!userDoc.exists || !userDoc.data().isAdmin) {
                    await logout();
                    return;
                }
            } catch (error) {
                console.error('Error checking admin status:', error);
                await logout();
                return;
            }
        } else {
            // User is signed out
            currentUser = null;
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userEmail');
        }
        authInitialized = true;
    });
}

// Check if user is logged in and is admin
async function checkAuth() {
    if (!authInitialized) {
        await new Promise(resolve => {
            const checkInterval = setInterval(() => {
                if (authInitialized) {
                    clearInterval(checkInterval);
                    resolve();
                }
            }, 100);
        });
    }

    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn || !currentUser) {
        // Only redirect to login if not on login page
        if (!window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
        }
        return false;
    }
    return true;
}

// Login function
async function login(email, password) {
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Check if user is admin
        const userDoc = await db.collection('users').doc(user.uid).get();
        if (!userDoc.exists || !userDoc.data().isAdmin) {
            await auth.signOut();
            throw new Error('Unauthorized access. Admin privileges required.');
        }
        
        // Set login status in localStorage
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userEmail', user.email);
        
        // Redirect to dashboard after successful login
        window.location.href = 'dashboard.html';
        return true;
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

// Logout function
async function logout() {
    try {
        await auth.signOut();
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userEmail');
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Logout error:', error);
        throw error;
    }
}

// Initialize auth when the script loads
initializeAuth();

// Login form submission
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        await login(email, password);
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});

// Forgot password
document.getElementById('forgotPasswordLink').addEventListener('click', (e) => {
    e.preventDefault();
    showAlert('Please contact the system administrator for password reset.', 'info');
});

// Show alert message
function showAlert(message, type) {
    const alertDiv = document.getElementById('alert');
    alertDiv.textContent = message;
    alertDiv.className = `alert alert-${type}`;
    alertDiv.style.display = 'block';
    
    // Hide alert after 5 seconds
    setTimeout(() => {
        alertDiv.style.display = 'none';
    }, 5000);
}

// Handle FCM token refresh
if (messaging) {
    messaging.onTokenRefresh(async () => {
        const user = auth.currentUser;
        if (user) {
            try {
                const fcmToken = await messaging.getToken();
                if (fcmToken) {
                    await db.collection('users').doc(user.uid).update({
                        fcmToken: fcmToken
                    });
                }
            } catch (error) {
                console.error('Error refreshing FCM token:', error);
            }
        }
    });
} 