<div align="center">

# iKhaldoun-Books
### Bibliotheca Universitatis Ibn Khaldoun - Tiaret
**نظام مكتبي أكاديمي ذكي لجامعة ابن خلدون - تيارت**

<p dir="rtl" align="center">
  <b>منصة رقمية متكاملة لاستعارة الكتب وإدارة المكتبة الجامعية</b>
</p>

<a href="#العربية">العربية</a> | <a href="#english">English</a>

</div>

---

<table>
  <tr>
    <td width="200" align="center" valign="middle">
      <img src="./mobile-app/images/ibnkhaldoun.png" alt="Ibn Khaldoun Library emblem" width="180">
    </td>
    <td valign="middle">
      <h3><em>Bibliotheca Universitatis Ibn Khaldoun - Tiaret</em></h3>
      <p><strong>تراث عريق في خدمة المعرفة الأكاديمية الرقمية</strong></p>
      <p>A unified library management and book reservation platform for the students and academic staff of <b>Université Ibn Khaldoun - Tiaret</b> (UT Tiaret), featuring a cross-platform Flutter client and a dedicated web administration panel backed by secure Firebase services.</p>
    </td>
  </tr>
</table>

<p align="center">
  <img src="https://img.shields.io/badge/Flutter-Mobile_App-1b4d3e?style=flat-square&logo=flutter&logoColor=white" alt="Flutter">
  <img src="https://img.shields.io/badge/Dart-Application-0b6b53?style=flat-square&logo=dart&logoColor=white" alt="Dart">
  <img src="https://img.shields.io/badge/Firebase-Auth_%7C_Firestore_%7C_FCM-d9a74a?style=flat-square&logo=firebase&logoColor=1b4d3e" alt="Firebase">
  <img src="https://img.shields.io/badge/Web-Admin_Panel-1b4d3e?style=flat-square&logo=html5&logoColor=white" alt="Admin Panel">
  <img src="https://img.shields.io/badge/License-MIT-0b6b53?style=flat-square" alt="License">
</p>

---

<a id="english"></a>

## 🌟 Overview

**iKhaldoun-Books** bridges traditional academic archival standards with modern mobile and web technology. Named after the historic **Université Ibn Khaldoun - Tiaret**, the system delivers:
- **For Students:** A frictionless Flutter mobile experience to search the library catalog, inspect book details, request borrowings, track active loans, and receive automated return reminders.
- **For Librarians:** A responsive web administration console to manage catalog inventories, review student accounts, approve or decline reservation requests, and coordinate notification schedules.

---

## 🏗️ Architecture & Workflows

### System Architecture
```mermaid
flowchart LR
    subgraph Mobile ["Student App (Flutter)"]
        UI[Catalog & UI]
    end
    subgraph Web ["Librarian Panel (Web)"]
        Admin[Dashboard & Control]
    end
    subgraph Backend ["Firebase Cloud"]
        Auth[Firebase Authentication]
        Firestore[Cloud Firestore]
        Functions[Cloud Functions]
        FCM[Cloud Messaging]
    end

    Mobile -->|Sign in / Auth| Auth
    Mobile -->|Borrow Requests| Firestore
    Admin -->|Staff Auth| Auth
    Admin -->|Inventory & Loan Mgmt| Firestore
    Firestore -->|Scheduled Triggers| Functions
    Functions -->|Push Reminders| FCM
    FCM -->|Alerts| Mobile
```

### Borrowing Lifecycle Flow
```mermaid
flowchart TD
    A["Student browses catalog"] --> B["Submits book reservation"]
    B --> C["Record stored in Cloud Firestore"]
    C --> D["Librarian inspects request in Admin Panel"]
    D -->|Approve| E["Loan status updated to active"]
    D -->|Decline| F["Notice sent to student"]
    E --> G["Due-date automated schedule set"]
    G --> H["FCM reminder sent before deadline"]
    H --> I["Student returns book to library"]
    I --> J["Librarian records return in system"]
```

---

## 📊 Feature Comparison

| Capability | Student App (Flutter) | Web Admin Panel (Librarians) |
| :--- | :--- | :--- |
| **Primary Audience** | University Students & Researchers | Library Staff & Administrators |
| **Authentication** | Email & Password (Firebase Auth) | Secure Role-Verified Sign-In |
| **Catalog Discovery** | Full text search & category filtering | Full inventory management (CRUD) |
| **Loan Operations** | Request and track active borrowings | Approve, reject, and inspect all loans |
| **Notifications** | Push alerts & due-date reminders via FCM | Administrative notice oversight |

---

<details open>
<summary><strong>🚀 Quick Start & Installation</strong></summary>

### Prerequisites
- **Git** & **Flutter SDK** (stable channel)
- **Firebase CLI** & an active Firebase project (Auth, Firestore, FCM)
- **Python 3** or a local static file server for testing the web admin panel

### 1. Clone Repository
```bash
git clone https://github.com/BOUREGUIGBillal/iKhaldoun-Books.git
cd iKhaldoun-Books
```

### 2. Configure Firebase Examples
Before running the apps, copy the tracked template files into your active local configuration (see the **Firebase Configuration** section below):
```powershell
# Flutter configuration
Copy-Item mobile-app/lib/firebase_options.example.dart mobile-app/lib/firebase_options.dart
Copy-Item mobile-app/android/app/google-services.example.json mobile-app/android/app/google-services.json

# Web Admin configuration
Copy-Item admin-panel/public/js/firebase-config.example.js admin-panel/public/js/firebase-config.js
```

### 3. Run the Flutter Student App
```bash
cd mobile-app
flutter pub get
flutter run
```

### 4. Serve the Web Admin Panel
```bash
cd admin-panel/public
python -m http.server 8080
```
Open `http://localhost:8080/html/login.html` in your browser.

</details>

<details>
<summary><strong>📂 Repository Structure</strong></summary>

```text
iKhaldoun-Books/
├── README.md
├── admin-panel/
│   ├── public/
│   │   ├── html/               # Librarian login & management views
│   │   ├── js/                 # Dashboard state, catalogue, & loan controller logic
│   │   ├── css/                # Styling and responsive layout assets
│   │   └── firebase-messaging-sw.js
│   └── functions/
│       └── index.js            # Automated Cloud Functions & return reminders
└── mobile-app/
    ├── lib/
    │   ├── screens/            # Student interface screens & catalog views
    │   └── firebase_options.example.dart
    ├── android/app/
    │   └── google-services.example.json
    └── images/
        └── ibnkhaldoun.png
```

</details>

<details>
<summary><strong>⚙️ Firebase .example Configuration Setup</strong></summary>

To maintain security, real keys are excluded from version control. Use the provided `.example` templates:

| Template File | Target Local File (Ignored) |
| :--- | :--- |
| `mobile-app/lib/firebase_options.example.dart` | `mobile-app/lib/firebase_options.dart` |
| `mobile-app/android/app/google-services.example.json` | `mobile-app/android/app/google-services.json` |
| `admin-panel/public/js/firebase-config.example.js` | `admin-panel/public/js/firebase-config.js` |

#### Flutter Dart-Define Injection
You can also inject project keys dynamically during compilation:
```bash
flutter run \
  --dart-define=FIREBASE_PROJECT_ID=YOUR_PROJECT_ID \
  --dart-define=FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID \
  --dart-define=FIREBASE_WEB_API_KEY=YOUR_WEB_API_KEY \
  --dart-define=FIREBASE_WEB_APP_ID=YOUR_WEB_APP_ID \
  --dart-define=FIREBASE_ANDROID_API_KEY=YOUR_ANDROID_API_KEY \
  --dart-define=FIREBASE_ANDROID_APP_ID=YOUR_ANDROID_APP_ID
```

</details>

<details>
<summary><strong>🔒 Secret Verification & Security Checklist</strong></summary>

Before committing changes or publishing updates, verify that no credentials are leaked:
```bash
git status
git check-ignore -v mobile-app/lib/firebase_options.dart
git check-ignore -v mobile-app/android/app/google-services.json
git grep -n "AIza"
```

- **Credential Hygiene:** Never commit real API keys, service-account JSON files, keystores, or `.env` secrets.
- **Access Control:** Enforce least-privilege Firebase Firestore and Storage security rules for every authenticated route.
- **Role Verification:** Require explicit backend or custom-claim role validation before granting administrative privileges to any user.

</details>

---

<a id="العربية"></a>

<div dir="rtl">

# iKhaldoun-Books — النسخة العربية

## 🏛️ نبذة عن النظام والمكتبة

يُعد مشروع **iKhaldoun-Books** نظاماً أكاديمياً متكاملاً لإدارة المكتبات الجامعية وخدمات استعارة الكتب لصالح **جامعة ابن خلدون - تيارت**. يربط النظام بين الطلاب والباحثين وفريق الإدارة والمكتبيين عبر بيئة رقمية موثوقة.

### 📱 مميزات النظام الأساسية
- **تطبيق الطالب (Flutter):** استعراض شامل لفهرس المكتبة، البحث السريع عن العناوين، تقديم طلبات الاستعارة، ومتابعة حالة الكتب والتنبيهات.
- **لوحة إدارة الويب:** مساحة تحكم خاصة بالمكتبيين لإدارة المستخدمين، إضافة وتحديث الكتب، اعتماد طلبات الاستعارة، ومراقبة المواعيد النهائية.
- **بنية Firebase الآمنة:** توثيق المستخدمين (Authentication)، تخزين البيانات السحابي (Cloud Firestore)، والتنبيهات الفورية (FCM).

---

## 🛠️ دليل الإعداد السريع

```powershell
# نسخ قوالب الإعدادات المحلية
Copy-Item mobile-app/lib/firebase_options.example.dart mobile-app/lib/firebase_options.dart
Copy-Item mobile-app/android/app/google-services.example.json mobile-app/android/app/google-services.json
Copy-Item admin-panel/public/js/firebase-config.example.js admin-panel/public/js/firebase-config.js
```

استخدم بيانات مشروعك الخاص من لوحة تحكم Firebase Console داخل هذه الملفات المحلية غير المتبوعة، مع الالتزام التام بقواعد الأمان وصلاحيات الوصول.

</div>

---

<div align="center">
  <small>Bibliotheca Universitatis Ibn Khaldoun - Tiaret • All Rights Reserved</small>
</div>
