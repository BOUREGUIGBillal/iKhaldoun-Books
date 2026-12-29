// DOM Elements
const pendingTable = document.querySelector('#pendingTable tbody');
const activeTable  = document.querySelector('#activeTable tbody');
const tabs         = document.querySelectorAll('.tab');
const tabContents  = document.querySelectorAll('.tab-content');

// Handle Tab Switching
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabId = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}Tab`);
        });
    });
});

// Load Pending Requests
async function loadPendingRequests() {
    try {
        const snapshot = await db.collection('borrowings')
            .where('status', '==', 'pending')
            .get();

        pendingTable.innerHTML = '';
        snapshot.forEach(doc => {
            const data = doc.data();
            const row = pendingTable.insertRow();
            row.innerHTML = `
                <td>${data.studentName || data.studentId}</td>
                <td>${data.bookTitle || data.bookId}</td>
                <td>${formatDateTime(data.borrowDate?.toDate?.())}</td>
                <td>
                    <button class="btn btn-primary" onclick="approveBorrow('${doc.id}')">Approve</button>
                    <button class="btn btn-danger" onclick="rejectBorrow('${doc.id}')">Reject</button>
                </td>
            `;
        });
    } catch (err) {
        console.error('Error loading pending requests:', err);
        showAlert('Error loading pending requests.', 'danger');
    }
}

// Load Active Borrows
async function loadActiveBorrows() {
    try {
        const snapshot = await db.collection('borrowings')
            .where('status', '==', 'approved')
            .get();

        activeTable.innerHTML = '';
        snapshot.forEach(doc => {
            const data = doc.data();
            const row = activeTable.insertRow();
            row.innerHTML = `
                <td>${data.studentName || data.studentId}</td>
                <td>${data.bookTitle || data.bookId}</td>
                <td>${formatDateTime(data.borrowDate?.toDate?.())}</td>
                <td>${formatDateTime(data.dueDate?.toDate?.())}</td>
                <td><span class="countdown">${calculateRemainingTime(data.dueDate?.toDate?.())}</span></td>
                <td><button class="btn btn-primary" onclick="returnBook('${doc.id}')">Return</button></td>
            `;
        });
    } catch (err) {
        console.error('Error loading active borrows:', err);
        showAlert('Error loading active borrows.', 'danger');
    }
}

// Approve Request
async function approveBorrow(id) {
    try {
        const ref = db.collection('borrowings').doc(id);
        await db.runTransaction(async tx => {
            const doc = await tx.get(ref);
            if (!doc.exists) throw new Error('Request not found');
            if (doc.data().status !== 'pending') throw new Error('Already processed');

            const now = new Date();
            const due = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

            tx.update(ref, {
                status: 'approved',
                borrowDate: now,
                dueDate: due
            });
        });

        showAlert('Approved successfully.', 'success');
        loadPendingRequests();
        loadActiveBorrows();
        document.querySelector('.tab[data-tab="active"]').click();
    } catch (err) {
        console.error('Approval error:', err);
        showAlert(err.message, 'danger');
    }
}

// Reject Request
async function rejectBorrow(id) {
    try {
        await db.collection('borrowings').doc(id).delete();
        showAlert('Request rejected.', 'success');
        loadPendingRequests();
    } catch (err) {
        console.error('Rejection error:', err);
        showAlert(err.message, 'danger');
    }
}

// Return Book
async function returnBook(id) {
    try {
        const ref = db.collection('borrowings').doc(id);
        await db.runTransaction(async tx => {
            const doc = await tx.get(ref);
            if (!doc.exists) throw new Error('Borrow not found');
            if (doc.data().status !== 'approved') throw new Error('Already returned');

            tx.update(ref, {
                status: 'returned',
                returnDate: new Date()
            });
        });

        showAlert('Book returned successfully.', 'success');
        loadActiveBorrows();
    } catch (err) {
        console.error('Return error:', err);
        showAlert(err.message, 'danger');
    }
}

// Format Full Date & Time
function formatDateTime(date) {
    if (!date) return '-';
    return date.toLocaleString(); // Includes date and time
}

// Calculate Remaining Time
function calculateRemainingTime(dueDate) {
    const now = new Date();
    const diff = dueDate - now;
    if (diff <= 0) return 'Overdue';

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    return `${d}d ${h}h ${m}m ${s}s`;
}

// Show Alert Message
function showAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    document.querySelector('.main-content').prepend(alert);
    setTimeout(() => alert.remove(), 5000);
}

// On Load
document.addEventListener('DOMContentLoaded', () => {
    loadPendingRequests();
    loadActiveBorrows();
    setInterval(loadActiveBorrows, 60000); // Refresh countdowns
});
