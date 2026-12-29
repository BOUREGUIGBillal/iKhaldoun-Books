// Load dashboard data
async function loadDashboardData() {
    try {
        // Get total users count
        const usersSnapshot = await db.collection('users').get();
        document.getElementById('totalUsers').textContent = usersSnapshot.size;

        // Get total books count
        const booksSnapshot = await db.collection('books').get();
        document.getElementById('totalBooks').textContent = booksSnapshot.size;

        // Get pending requests count
        const pendingRequestsSnapshot = await db.collection('borrowsings')
            .where('status', '==', 'pending')
            .get();
        document.getElementById('pendingRequests').textContent = pendingRequestsSnapshot.size;

        // Get active borrows count
        const activeBorrowsSnapshot = await db.collection('borrowsings')
            .where('status', '==', 'approved')
            .get();
        document.getElementById('activeBorrows').textContent = activeBorrowsSnapshot.size;

        // Load recent activity
        const recentActivitySnapshot = await db.collection('borrowsings')
            .orderBy('borrowDate', 'desc')
            .limit(10)
            .get();

        const activityTable = document.getElementById('recentActivity').getElementsByTagName('tbody')[0];
        activityTable.innerHTML = '';

        for (const doc of recentActivitySnapshot.docs) {
            const borrow = doc.data();

            // Skip if essential data missing
            if (!borrow.borrowDate || !borrow.bookTitle || !borrow.studentName) continue;

            const row = activityTable.insertRow();
            row.insertCell(0).textContent = new Date(borrow.borrowDate.toDate()).toLocaleDateString();
            row.insertCell(1).textContent = `${borrow.status} - ${borrow.bookTitle}`;
            row.insertCell(2).textContent = borrow.studentName;
        }

    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showAlert('Error loading dashboard data.', 'danger');
    }
}

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

// Show alert message
function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    document.querySelector('.main-content').insertBefore(alertDiv, document.querySelector('.card'));

    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Initialize page
document.addEventListener('DOMContentLoaded', loadDashboardData);
