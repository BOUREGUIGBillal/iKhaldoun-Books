# Library Management System - Admin Panel

A complete web-based library management system with Firebase integration, featuring user management, book management, and borrow request handling.

## Features

- 🔐 Secure authentication with admin role checking
- 👥 User management (CRUD operations)
- 📚 Book management with availability tracking
- 📖 Borrow request handling
- 🔔 Push notifications for return reminders
- 📱 Responsive design
- 🔄 Real-time updates

## Prerequisites

- Node.js (v14 or higher)
- Firebase account
- Firebase CLI (`npm install -g firebase-tools`)

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd library-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Setup**

   a. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)

   b. Enable the following services:
   - Authentication (Email/Password)
   - Firestore Database
   - Cloud Functions
   - Cloud Messaging

   c. Initialize Firebase in your project:
   ```bash
   firebase login
   firebase init
   ```
   Select the following options:
   - Hosting
   - Functions
   - Firestore

4. **Configure Firebase**

   Update the Firebase configuration in `public/js/firebase-config.js` with your project's credentials:
   ```javascript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-auth-domain",
     projectId: "your-project-id",
     storageBucket: "your-storage-bucket",
     messagingSenderId: "your-messaging-sender-id",
     appId: "your-app-id"
   };
   ```

5. **Create Admin User**

   a. Enable Email/Password authentication in Firebase Console
   b. Create a new user through Firebase Console
   c. Add the following document to Firestore:
   ```javascript
   Collection: users
   Document ID: <user-uid>
   {
     "email": "admin@example.com",
     "first_name": "Admin",
     "last_name": "User",
     "isAdmin": true,
     "registration_number": "ADMIN001",
     "department": "Administration",
     "major": "System Administration"
   }
   ```

6. **Deploy the Application**

   a. Deploy the web app:
   ```bash
   firebase deploy --only hosting
   ```

   b. Deploy the Cloud Functions:
   ```bash
   firebase deploy --only functions
   ```

## Project Structure

```
/
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── firebase-config.js
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── users.js
│   │   ├── books.js
│   │   └── borrows.js
│   ├── html/
│   │   ├── login.html
│   │   ├── dashboard.html
│   │   ├── users.html
│   │   ├── books.html
│   │   └── borrows.html
│   └── firebase-messaging-sw.js
└── functions/
    └── index.js
```

## Usage

1. **Access the Application**
   - Open the deployed URL (e.g., `https://your-project-id.web.app`)
   - Log in with admin credentials

2. **User Management**
   - Add new users
   - Edit user details
   - Delete users
   - Assign admin roles

3. **Book Management**
   - Add new books
   - Update book information
   - Track book availability
   - Delete books

4. **Borrow Requests**
   - View pending requests
   - Approve/reject requests
   - Track active borrows
   - Handle book returns

## Security Rules

Add the following Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    match /books/{bookId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    match /borrows/{borrowId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
  }
}
```

## Notifications

The system uses Firebase Cloud Messaging (FCM) for notifications:
- Return reminders are sent automatically
- Admins receive notifications for overdue books
- Users receive notifications about their borrow status

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue in the repository or contact the development team. 