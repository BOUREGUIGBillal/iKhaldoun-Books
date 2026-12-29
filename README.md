# iKhaldoun-Books

<div align="right">
  <a href="#العربية">العربية</a> | <a href="#english">English</a>
</div>

<table>
  <tr>
    <td width="190" align="center" valign="middle">
      <img src="./mobile-app/images/ibnkhaldoun.png" alt="Ibn Khaldoun Library emblem" width="170">
    </td>
    <td valign="middle">
      <h3><em>Bibliotheca Universitatis Ibn Khaldoun - Tiaret</em></h3>
      <strong>نظام مكتبي أكاديمي بجامعة ابن خلدون - تيارت</strong><br>
      A digital library and borrowing platform for students and librarians.
    </td>
  </tr>
</table>

<p align="center">
  <img src="https://img.shields.io/badge/Flutter-Mobile-173f35?logo=flutter&logoColor=white" alt="Flutter">
  <img src="https://img.shields.io/badge/Dart-Application-0b6b53?logo=dart&logoColor=white" alt="Dart">
  <img src="https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore%20%7C%20FCM-c8a66a?logo=firebase&logoColor=173f35" alt="Firebase">
  <img src="https://img.shields.io/badge/Web-Admin%20Panel-173f35" alt="Web Admin Panel">
</p>

<a id="english"></a>

## Academic Library, Modern Collection

**iKhaldoun-Books** is a library management system for the academic community of **Université Ibn Khaldoun - Tiaret**. It brings catalog discovery and borrowing into a single Flutter experience, while an administrative web panel gives librarians a clear workspace for managing users, books, loans, and notices.

The project combines the readability of a traditional library catalogue with connected mobile and web workflows. Firebase Authentication secures access, Cloud Firestore stores the collection and borrowing records, and Firebase Cloud Messaging delivers timely return reminders.

## Features

### For Students

- Browse the library catalogue and open book details.
- Search for titles and discover relevant volumes.
- Request or track book borrowings.
- View borrowing history and account profile information.
- Receive Firebase Cloud Messaging reminders.

### For Librarians

- Review the library dashboard.
- Manage student accounts and administrative access.
- Create, update, and maintain book records.
- Approve, inspect, and manage borrowing records.
- Coordinate return reminders and notification delivery.

## Architecture & Borrowing Workflow

```mermaid
flowchart LR
    Student["Student<br/>Flutter app"]
    Librarian["Librarian<br/>Web admin panel"]
    Auth["Firebase Authentication"]
    Data["Cloud Firestore"]
    FCM["Firebase Cloud Messaging"]
    Functions["Scheduled Cloud Functions"]

    Student -->|Sign in| Auth
    Student -->|Catalogue & borrow requests| Data
    Librarian -->|Authentication & management| Auth
    Librarian -->|Users, books & loans| Data
    Data -->|Scheduled review| Functions
    Functions -->|Return reminders| FCM
    FCM -->|Notifications| Student
    FCM -->|Notices| Librarian
```

```mermaid
flowchart TD
    A["Student searches catalogue"] --> B["Student submits borrowing request"]
    B --> C["Request stored in Cloud Firestore"]
    C --> D["Librarian reviews request"]
    D -->|Approved| E["Loan becomes active"]
    D -->|Declined| F["Student receives status"]
    E --> G["Due-date reminder is scheduled"]
    G --> H["FCM notification is sent"]
    H --> I["Student returns book"]
    I --> J["Librarian records return"]
```

<details open>
<summary><strong>Quick start</strong></summary>

### Prerequisites

- Git
- Flutter SDK
- A Firebase project
- Firebase CLI
- Node.js for the admin panel tooling and Cloud Functions

### Clone and prepare

```bash
git clone https://github.com/BOUREGUIGBillal/iKhaldoun-Books.git
cd iKhaldoun-Books
```

Follow the `.example` setup below before running either client.

### Run the Flutter application

```bash
cd mobile-app
flutter pub get
flutter run
```

### Serve the web admin panel

```bash
cd admin-panel/public
python -m http.server 8080
```

Open `http://localhost:8080/html/login.html`.

</details>

<details>
<summary><strong>Repository structure</strong></summary>

```text
iKhaldoun-Books/
├── README.md
├── admin-panel/
│   ├── public/
│   │   ├── html/               # Login and librarian pages
│   │   ├── js/                 # Dashboard, catalogue and loan logic
│   │   ├── css/                # Web admin styles
│   │   └── firebase-messaging-sw.js
│   └── functions/
│       └── index.js            # Scheduled reminders and FCM updates
└── mobile-app/
    ├── lib/
    │   ├── screens/            # Student interface
    │   └── firebase_options.example.dart
    ├── android/app/
    │   └── google-services.example.json
    └── images/
        └── ibnkhaldoun.png
```

</details>

<details>
<summary><strong>Firebase .example configuration setup</strong></summary>

Create local configuration copies from the tracked templates only. Never commit the resulting local files or real credentials.

| Local source template | Ignored/generated local target |
|---|---|
| `mobile-app/lib/firebase_options.example.dart` | `mobile-app/lib/firebase_options.dart` |
| `mobile-app/android/app/google-services.example.json` | `mobile-app/android/app/google-services.json` |
| `admin-panel/public/js/firebase-config.example.js` | `admin-panel/public/js/firebase-config.js` |

### Flutter

Copy the template:

```powershell
Copy-Item mobile-app/lib/firebase_options.example.dart mobile-app/lib/firebase_options.dart
Copy-Item mobile-app/android/app/google-services.example.json mobile-app/android/app/google-services.json
```

Use Firebase Console values only in local copies. Pass supported values to Flutter with `--dart-define`:

```bash
flutter run \
  --dart-define=FIREBASE_PROJECT_ID=YOUR_PROJECT_ID \
  --dart-define=FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID \
  --dart-define=FIREBASE_WEB_API_KEY=YOUR_WEB_API_KEY \
  --dart-define=FIREBASE_WEB_APP_ID=YOUR_WEB_APP_ID \
  --dart-define=FIREBASE_ANDROID_API_KEY=YOUR_ANDROID_API_KEY \
  --dart-define=FIREBASE_ANDROID_APP_ID=YOUR_ANDROID_APP_ID
```

The remaining platform names are defined in `firebase_options.example.dart`, including `FIREBASE_AUTH_DOMAIN`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_IOS_API_KEY`, `FIREBASE_IOS_APP_ID`, and `FIREBASE_IOS_BUNDLE_ID`.

### Admin web panel

Copy the template and provide the Firebase web configuration locally:

```powershell
Copy-Item admin-panel/public/js/firebase-config.example.js admin-panel/public/js/firebase-config.js
```

Do not place real service-account credentials in browser JavaScript or Firebase Functions source.

</details>

<details>
<summary><strong>Secret verification</strong></summary>

Before committing or deploying:

```bash
git status
git check-ignore -v mobile-app/lib/firebase_options.dart
git check-ignore -v mobile-app/android/app/google-services.json
git grep -n "AIza"
```

- The ignore checks should identify the local Flutter and Android configuration files.
- `git grep -n "AIza"` should return no real tracked API keys.
- Revoke and rotate any credential that has been exposed; deleting it from the latest commit is not sufficient.

</details>

## Security Checklist

- Keep Firebase configuration in ignored local files or injected local build configuration.
- Never commit service-account JSON, private keys, keystores, `.env` files, or signing credentials.
- Restrict browser and platform API keys to authorized domains, bundle IDs, and required APIs.
- Use Firebase Authentication and least-privilege Firestore/Storage rules for every protected operation.
- Do not treat a public Firebase API key or a dashboard URL as authorization.
- Require a deliberate role check before granting librarian or administrative capabilities.
- Review notification, borrowing, and user-management logic before production deployment.
- If a real secret is committed, rotate it immediately and purge it from Git history across all clones.

---

<a id="العربية"></a>

# iKhaldoun-Books — العربية

## نبذة أكاديمية

مشروع **iKhaldoun-Books** نظام رقمي للمكتبة الجامعية التابعة لـ**جامعة ابن خلدون - تيارت**، ويجمع خدمات استعارة الكتب والعمل الإداري في تجربة تربط الطلاب بالمكتبيين.

- **للطلاب:** تصفح العناوين، عرض تفاصيل الكتب، متابعة الاستعارات، وإدارة الملف الشخصي.
- **للمكتبيين:** إدارة المستخدمين والكتب وطلبات الاستعارة والتنبيهات عبر لوحة إدارة ويب.
- **التقنيات:** Flutter وFirebase Authentication وCloud Firestore وFirebase Cloud Messaging وFirebase Functions.

<details>
<summary><strong>إعداد Firebase المحلي</strong></summary>

انسخ القوالب فقط من الملفات التالية، ولا ترفع النسخ المحلية أو بيانات الاعتماد الحقيقية:

```powershell
Copy-Item mobile-app/lib/firebase_options.example.dart mobile-app/lib/firebase_options.dart
Copy-Item mobile-app/android/app/google-services.example.json mobile-app/android/app/google-services.json
Copy-Item admin-panel/public/js/firebase-config.example.js admin-panel/public/js/firebase-config.js
```

استخدم القيم التي يوفرها Firebase Console داخل النسخ المحلية، أو مرّرها إلى Flutter عبر `--dart-define`. لا تعتمد المفاتيح العامة وحدها للتصريح، بل فعّل قواعد Firestore وStorage وقم بتقييد المفاتيح والهوية الصادرة عنها.

</details>
