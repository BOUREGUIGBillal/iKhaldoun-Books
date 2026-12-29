// Check if user is logged in
function checkAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    /*if (isLoggedIn !== 'true') {
        window.location.href = 'login.html';
    }*/
console.log('User is logged in:', isLoggedIn === 'true');
    }

// Logout function
function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    window.location.href = 'login.html';
} 