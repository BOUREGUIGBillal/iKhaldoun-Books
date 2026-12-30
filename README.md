<div align="center">

# iKhaldoun-Books
### Bibliotheca Universitatis Ibn Khaldoun - Tiaret
**نظام مكتبي أكاديمي ذكي لجامعة ابن خلدون - تيارت**

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/ikhaldoun-signature-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/ikhaldoun-signature-light.svg">
    <img alt="iKhaldoun Signature" src="assets/ikhaldoun-signature-light.svg" width="400">
  </picture>
</p>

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
      <p>A unified library management and book reservation platform for the students and academic staff of <b>Université Ibn Khaldoun - Tiaret</b> (UT Tiaret). This system delivers a prestige digital experience for the scholarly community, combining archival heritage with modern mobile and web technology.</p>
    </td>
  </tr>
</table>

<p align="center">
  <img src="https://img.shields.io/badge/Flutter-Mobile_App-1b4d3e?style=for-the-badge&logo=flutter&logoColor=white" alt="Flutter">
  <img src="https://img.shields.io/badge/Dart-Application-0b6b53?style=for-the-badge&logo=dart&logoColor=white" alt="Dart">
  <img src="https://img.shields.io/badge/Firebase-Auth_%7C_Firestore_%7C_FCM-d9a74a?style=for-the-badge&logo=firebase&logoColor=1b4d3e" alt="Firebase">
  <img src="https://img.shields.io/badge/Web-Admin_Panel-1b4d3e?style=for-the-badge&logo=html5&logoColor=white" alt="Admin Panel">
</p>

---

<a id="english"></a>

## 🏛️ Project Identity

**iKhaldoun-Books** bridges traditional academic archival standards with modern mobile and web technology. Inspired by the scholarly legacy of **Ibn Khaldoun**, the platform is designed with an identity of archival ivory, emerald green, and burnished brass.

### 🌟 Value Proposition
- **For Students:** A frictionless Flutter mobile experience to search the library catalog, inspect book details, request borrowings, and receive automated return reminders.
- **For Librarians:** A responsive web administration console to manage inventories, review student accounts, and coordinate loan approvals.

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
- **Git** & **Flutter SDK**
- **Firebase CLI** & an active Firebase project
- **Python 3** (for serving the web admin panel locally)

### 1. Clone Repository
```bash
git clone https://github.com/BOUREGUIGBillal/iKhaldoun-Books.git
cd iKhaldoun-Books
```

### 2. Configure Firebase Examples
Copy the tracked template files into your active local configuration:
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
│   ├── public/                 # Librarian login & management views
│   └── functions/              # Automated Cloud Functions & return reminders
└── mobile-app/
    ├── lib/                    # Student interface screens & catalog views
    ├── images/                 # App assets & Ibn Khaldoun emblem
    └── android/app/            # Android-specific configuration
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

- **Credential Hygiene:** Never commit real API keys, service-account JSON files, or signing credentials.
- **Access Control:** Enforce least-privilege Firebase Firestore security rules for every authenticated route.
- **Role Verification:** Require explicit role validation before granting administrative privileges.

</details>

---

<a id="العربية"></a>

<div dir="rtl">

# iKhaldoun-Books — النسخة العربية

## 🏛️ نبذة عن النظام والمكتبة

يُعد مشروع **iKhaldoun-Books** نظاماً أكاديمياً متكاملاً لإدارة المكتبات الجامعية وخدمات استعارة الكتب لصالح **جامعة ابن خلدون - تيارت**. يربط النظام بين الطلاب وفريق الإدارة عبر بيئة رقمية موثوقة تعكس التراث الأكاديمي العريق.

### 📱 مميزات النظام الأساسية
- **تطبيق الطالب (Flutter):** استعراض الفهرس، تقديم طلبات الاستعارة، ومتابعة حالة الكتب.
- **لوحة إدارة الويب:** مساحة تحكم خاصة بالمكتبيين لإدارة المخزون والطلاب والطلبات.
- **بنية Firebase:** توثيق المستخدمين، تخزين البيانات السحابي، والتنبيهات الفورية.

---

## 🛠️ دليل الإعداد السريع

```powershell
# نسخ قوالب الإعدادات المحلية
Copy-Item mobile-app/lib/firebase_options.example.dart mobile-app/lib/firebase_options.dart
Copy-Item mobile-app/android/app/google-services.example.json mobile-app/android/app/google-services.json
Copy-Item admin-panel/public/js/firebase-config.example.js admin-panel/public/js/firebase-config.js
```

استخدم بيانات مشروعك الخاص داخل هذه الملفات المحلية، مع الالتزام التام بقواعد الأمان.

</div>

---

<div align="center">
  <small>Bibliotheca Universitatis Ibn Khaldoun - Tiaret • All Rights Reserved</small>
</div>
