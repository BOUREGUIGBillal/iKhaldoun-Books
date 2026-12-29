// book.js

// إعدادات Firebase و Cloudinary (ضع بياناتك هنا)
const firebaseConfig = {
  // ... إعدادات Firebase هنا ...
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const cloudName = 'your_cloud_name'; // غيّرها باسم حسابك في Cloudinary
const uploadPreset = 'your_upload_preset'; // غيّرها باسم preset الخاص بك في Cloudinary

// متغيرات DOM
const bookForm = document.getElementById('bookForm');
const bookModal = document.getElementById('bookModal');
const deleteModal = document.getElementById('deleteModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const logoutBtn = document.getElementById('logoutBtn');
const booksTableBody = document.getElementById('booksTableBody');

let currentBookId = null; // لتحديد الكتاب عند التعديل أو الحذف

// تحميل الكتب وعرضها في الجدول
async function loadBooks() {
  booksTableBody.innerHTML = '';
  try {
    const snapshot = await db.collection('books').orderBy('title').get();
    snapshot.forEach(doc => {
      const book = doc.data();
      const tr = document.createElement('tr');

      tr.innerHTML = `
        <td>${book.title || ''}</td>
        <td>${book.author || ''}</td>
        <td>${book.category || ''}</td>
        <td>${book.publishedYear || ''}</td>
        <td>${book.isAvailableForBorrow ? 'Yes' : 'No'}</td>
        <td>${(book.keywords || []).join(', ')}</td>
        <td>
          <button class="editBtn" data-id="${doc.id}">Edit</button>
          <button class="deleteBtn" data-id="${doc.id}">Delete</button>
        </td>
      `;

      booksTableBody.appendChild(tr);
    });

    // إضافة مستمعات الأزرار بعد الإنشاء
    document.querySelectorAll('.editBtn').forEach(btn => {
      btn.onclick = () => editBook(btn.dataset.id);
    });

    document.querySelectorAll('.deleteBtn').forEach(btn => {
      btn.onclick = () => confirmDeleteBook(btn.dataset.id);
    });
  } catch (error) {
    console.error('Error loading books:', error);
    showAlert('Failed to load books.', 'danger');
  }
}

// فتح نموذج إضافة كتاب جديد
function openAddBookModal() {
  currentBookId = null;
  bookForm.reset();
  bookModal.style.display = 'block';
  document.getElementById('modalTitle').textContent = 'Add New Book';
}

// فتح نموذج تعديل كتاب موجود
async function editBook(id) {
  try {
    const doc = await db.collection('books').doc(id).get();
    if (!doc.exists) {
      showAlert('Book not found.', 'danger');
      return;
    }
    currentBookId = id;
    const book = doc.data();

    // تعبئة الحقول
    document.getElementById('title').value = book.title || '';
    document.getElementById('author').value = book.author || '';
    document.getElementById('category').value = book.category || '';
    document.getElementById('publishedYear').value = book.publishedYear || '';
    document.getElementById('isAvailableForBorrow').checked = book.isAvailableForBorrow || false;
    document.getElementById('keywords').value = (book.keywords || []).join(', ');

    document.getElementById('modalTitle').textContent = 'Edit Book';
    bookModal.style.display = 'block';
  } catch (error) {
    console.error('Error editing book:', error);
    showAlert('Failed to load book details.', 'danger');
  }
}

// تأكيد حذف كتاب
function confirmDeleteBook(id) {
  currentBookId = id;
  deleteModal.style.display = 'block';
}

// حفظ أو تحديث بيانات الكتاب
bookForm.onsubmit = async (e) => {
  e.preventDefault();

  const keywordsText = document.getElementById('keywords').value.trim();
  const keywordsArray = keywordsText ? keywordsText.split(',').map(k => k.trim()).filter(k => k) : [];

  const bookData = {
    title: document.getElementById('title').value.trim(),
    author: document.getElementById('author').value.trim(),
    category: document.getElementById('category').value.trim(),
    publishedYear: parseInt(document.getElementById('publishedYear').value, 10),
    isAvailableForBorrow: document.getElementById('isAvailableForBorrow').checked,
    keywords: keywordsArray,
  };

  try {
    // رفع صورة إن وجدت
    const imageFile = document.getElementById('imageUrl').files[0];
    if (imageFile) {
      const imageUrl = await uploadToCloudinary(imageFile, 'image');
      bookData.imageUrl = imageUrl;
    }

    // رفع ملف PDF إن وجد
    const pdfFile = document.getElementById('pdfLink').files[0];
    if (pdfFile) {
      const pdfUrl = await uploadToCloudinary(pdfFile, 'raw');
      bookData.pdfLink = pdfUrl;
    }

    if (currentBookId) {
      await db.collection('books').doc(currentBookId).update(bookData);
      showAlert('Book updated successfully.', 'success');
    } else {
      await db.collection('books').add(bookData);
      showAlert('Book added successfully.', 'success');
    }

    bookModal.style.display = 'none';
    bookForm.reset();
    loadBooks();
  } catch (error) {
    console.error('Error saving book:', error);
    showAlert('Failed to save book.', 'danger');
  }
};

// رفع ملف إلى Cloudinary
async function uploadToCloudinary(file, resourceType) {
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(url, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Cloudinary upload failed');
  }

  const data = await response.json();
  return data.secure_url;
}

// حذف الكتاب بعد التأكيد
confirmDeleteBtn.onclick = async () => {
  if (!currentBookId) return;
  try {
    await db.collection('books').doc(currentBookId).delete();
    deleteModal.style.display = 'none';
    showAlert('Book deleted successfully.', 'success');
    loadBooks();
  } catch (error) {
    console.error('Error deleting book:', error);
    showAlert('Failed to delete book.', 'danger');
  }
};

// تسجيل الخروج
logoutBtn.onclick = () => {
  firebase.auth().signOut().then(() => {
    window.location.href = 'login.html';
  });
};

// إظهار التنبيهات المؤقتة
function showAlert(message, type = 'info') {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  document.body.appendChild(alert);
  setTimeout(() => alert.remove(), 3000);
}

// إغلاق المودالات عند النقر خارج المحتوى
window.onclick = (event) => {
  if (event.target === bookModal) {
    bookModal.style.display = 'none';
  }
  if (event.target === deleteModal) {
    deleteModal.style.display = 'none';
  }
};

// تحميل الكتب عند تحميل الصفحة
window.onload = () => {
  loadBooks();
};
