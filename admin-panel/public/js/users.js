// DOM Elements
const usersTable = document.getElementById('usersTable').getElementsByTagName('tbody')[0];
const userModal = document.getElementById('userModal');
const deleteModal = document.getElementById('deleteModal');
const userForm = document.getElementById('userForm');
const modalTitle = document.getElementById('modalTitle');
const addUserBtn = document.getElementById('addUserBtn');
const confirmDeleteBtn = document.getElementById('confirmDelete');
const cancelDeleteBtn = document.getElementById('cancelDelete');

let currentUserId = null;

// Load users from Firestore
async function loadUsers() {
  try {
    const snapshot = await db.collection('users').get();
    usersTable.innerHTML = '';

    snapshot.forEach(doc => {
      const user = doc.data();
      const row = usersTable.insertRow();

      row.insertCell(0).textContent = user.registration_number;
      row.insertCell(1).textContent = `${user.first_name} ${user.last_name}`;
      row.insertCell(2).textContent = user.email;
      row.insertCell(3).textContent = user.department;
      row.insertCell(4).textContent = user.major;

      const actionsCell = row.insertCell(5);
      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-primary';
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => openEditModal(doc.id, user);

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-danger';
      deleteBtn.textContent = 'Delete';
      deleteBtn.onclick = () => openDeleteModal(doc.id);

      actionsCell.append(editBtn, deleteBtn);
    });
  } catch (error) {
    showAlert('Error loading users.', 'danger');
    console.error(error);
  }
}

// Add User
addUserBtn.onclick = () => {
  currentUserId = null;
  modalTitle.textContent = 'Add New User';
  userForm.reset();
  userModal.style.display = 'block';
};

// Edit User
function openEditModal(id, user) {
  currentUserId = id;
  modalTitle.textContent = 'Edit User';
  document.getElementById('registrationNumber').value = user.registration_number;
  document.getElementById('firstName').value = user.first_name;
  document.getElementById('lastName').value = user.last_name;
  document.getElementById('email').value = user.email;
  document.getElementById('personalEmail').value = user.personal_email;
  document.getElementById('department').value = user.department;
  document.getElementById('major').value = user.major;
  document.getElementById('password').value = '';
  userModal.style.display = 'block';
}

// Delete User
function openDeleteModal(id) {
  currentUserId = id;
  deleteModal.style.display = 'block';
}

// Close Modals
document.querySelectorAll('.modal-close').forEach(btn => {
  btn.onclick = () => {
    userModal.style.display = 'none';
    deleteModal.style.display = 'none';
  };
});

cancelDeleteBtn.onclick = () => {
  deleteModal.style.display = 'none';
};

// Form Submit
// Form Submit
userForm.onsubmit = async (e) => {
  e.preventDefault();

  const userData = {
    registration_number: document.getElementById('registrationNumber').value,
    first_name: document.getElementById('firstName').value,
    last_name: document.getElementById('lastName').value,
    email: document.getElementById('email').value,
    personal_email: document.getElementById('personalEmail').value,
    department: document.getElementById('department').value,
    major: document.getElementById('major').value
  };

  try {
    if (currentUserId) {
      // Update user
      await db.collection('users').doc(currentUserId).update(userData);
      showAlert('User updated successfully.', 'success');
    } else {
      // Create user with custom document ID (registration_number)
      const password = document.getElementById('password').value;
      const cred = await auth.createUserWithEmailAndPassword(userData.email, password);
      
      await db.collection('users').doc(userData.registration_number).set({
        ...userData,
        isAdmin: false,
        uid: cred.user.uid
      });
      showAlert('User created successfully.', 'success');
    }

    userModal.style.display = 'none';
    loadUsers();
  } catch (err) {
    console.error(err);
    showAlert(err.message, 'danger');
  }
};


// Confirm Delete
confirmDeleteBtn.onclick = async () => {
  try {
    await db.collection('users').doc(currentUserId).delete();
    deleteModal.style.display = 'none';
    showAlert('User deleted successfully.', 'success');
    loadUsers();
  } catch (err) {
    console.error(err);
    showAlert(err.message, 'danger');
  }
};

// Show Alert
function showAlert(msg, type) {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = msg;
  document.querySelector('.main-content').insertBefore(alert, document.querySelector('.card'));
  setTimeout(() => alert.remove(), 5000);
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  userModal.style.display = 'none';
  deleteModal.style.display = 'none';
  loadUsers();
});
