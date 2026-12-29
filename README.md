# iKhaldoun-Books

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-banner.svg">
  <img src="./assets/hero-banner.svg" alt="مكتبة ابن خلدون — iKhaldoun-Books" width="100%">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/ikhaldoun-signature-dark.svg">
  <img src="./assets/ikhaldoun-signature-light.svg" alt="IKHALDOUN tank-track signature" width="100%">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/barrage-dark.svg">
  <img src="./assets/barrage-light.svg" alt="IKHALDOUN animated brick barrage" width="100%">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/convoy-dark.svg">
  <img src="./assets/convoy-light.svg" alt="IKHALDOUN convoy animation" width="100%">
</picture>

**English** | [العربية](#arabic)

iKhaldoun-Books is a library management system consisting of a browser-based administration panel and a Flutter mobile application. Both clients use Firebase for authentication and data, while Firebase Cloud Functions handle scheduled reminders and user notification updates.

## Project overview

### Admin panel

The `admin-panel/` directory contains the web dashboard:

- Static HTML, CSS, and JavaScript under `admin-panel/public/`
- Firebase Authentication integration
- Cloud Firestore access for users, books, and borrow records
- Login, dashboard, users, books, and borrow-management pages
- Firebase Cloud Messaging configuration and `firebase-messaging-sw.js`
- Firebase Cloud Functions under `admin-panel/functions/`

The scheduled function in `admin-panel/functions/index.js` sends book-return reminders and processes FCM token updates.

### Mobile app

The `mobile-app/` directory is a Flutter application using:

- Firebase Core
- Firebase Authentication
- Cloud Firestore
- HTTP and image-picker integrations
- Android, iOS, web, Windows, macOS, and Linux project folders

The main application code is under `mobile-app/lib/`. Android Firebase configuration is read from `android/app/google-services.json`, and Flutter platform options are read from `lib/firebase_options.dart`.

## System diagram

```mermaid
flowchart LR
    Mobile["mobile-app<br/>Flutter + Firebase SDK"]
    Admin["admin-panel<br/>Web dashboard"]
    Functions["Firebase Functions<br/>Scheduled reminders"]
    Firebase["Firebase<br/>Auth + Firestore + FCM"]

    Mobile -->|Authenticate and read/write| Firebase
    Admin -->|Admin operations and FCM| Firebase
    Firebase -->|Firestore triggers| Functions
    Functions -->|Send notifications| Firebase
```

## Repository structure

```text
.
├── .gitignore                 # Ignore rules for secrets and generated/local files
├── README.md                  # This bilingual setup guide
├── admin-panel/
│   ├── public/
│   │   ├── html/              # Web dashboard pages
│   │   ├── js/                # Dashboard scripts and Firebase configuration
│   │   └── firebase-messaging-sw.js
│   └── functions/
│       └── index.js           # Scheduled reminders and FCM triggers
└── mobile-app/
    ├── lib/
    │   ├── firebase_options.example.dart
    │   └── firebase_options.dart  # Local, ignored configuration
    ├── android/app/
    │   ├── google-services.example.json
    │   └── google-services.json    # Local, ignored Android configuration
    └── pubspec.yaml
```

The `.gitignore` root rules keep real local Firebase configuration out of Git while allowing the `*.example.*` templates to remain tracked.

## Prerequisites

- Git
- Flutter SDK and the required platform tools
- Firebase project
- Firebase CLI
- Node.js for the admin panel and Firebase Functions

Optional for web preview:

```bash
firebase login
firebase use --add
```

<details>
<summary><strong>Local setup — click to expand</strong></summary>

## Local Firebase setup

### 1. Flutter Firebase options

Copy the tracked template to the ignored local file:

**Windows PowerShell**

```powershell
Copy-Item mobile-app/lib/firebase_options.example.dart mobile-app/lib/firebase_options.dart
Copy-Item mobile-app/android/app/google-services.example.json mobile-app/android/app/google-services.json
```

**macOS/Linux**

```bash
cp mobile-app/lib/firebase_options.example.dart mobile-app/lib/firebase_options.dart
cp mobile-app/android/app/google-services.example.json mobile-app/android/app/google-services.json
```

Update `mobile-app/lib/firebase_options.dart` with values supplied at build time through `String.fromEnvironment(...)`. The file uses names such as:

- `FIREBASE_WEB_API_KEY`
- `FIREBASE_WEB_APP_ID`
- `FIREBASE_ANDROID_API_KEY`
- `FIREBASE_ANDROID_APP_ID`
- `FIREBASE_IOS_API_KEY`
- `FIREBASE_IOS_APP_ID`
- `FIREBASE_MESSAGING_SENDER_ID`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_AUTH_DOMAIN`
- `FIREBASE_STORAGE_BUCKET`
- `FIREBASE_IOS_BUNDLE_ID`

Pass every required value to Flutter with `--dart-define`, for example:

```bash
cd mobile-app
flutter run \
  --dart-define=FIREBASE_WEB_API_KEY=YOUR_VALUE \
  --dart-define=FIREBASE_WEB_APP_ID=YOUR_VALUE \
  --dart-define=FIREBASE_MESSAGING_SENDER_ID=YOUR_VALUE \
  --dart-define=FIREBASE_PROJECT_ID=YOUR_VALUE \
  --dart-define=FIREBASE_AUTH_DOMAIN=YOUR_VALUE \
  --dart-define=FIREBASE_STORAGE_BUCKET=YOUR_VALUE
```

Add Android or iOS defines as needed, such as `FIREBASE_ANDROID_API_KEY`, `FIREBASE_ANDROID_APP_ID`, `FIREBASE_IOS_API_KEY`, and `FIREBASE_IOS_APP_ID`.

`String.fromEnvironment` values are compile-time defines, not environment variables read from `.env` by Dart at runtime. Do not commit the local `firebase_options.dart` file.

### 2. Android `google-services.json`

Copy `mobile-app/android/app/google-services.example.json` to `mobile-app/android/app/google-services.json`, then replace every placeholder with the Android app's values downloaded from Firebase Console.

Keep the local file private and ignored. It is also useful to keep the package name aligned with `android/app/src/main/kotlin/com/example/library_app/MainActivity.kt` and the Android Gradle application ID.

### 3. Admin web Firebase configuration

Copy the tracked template:

**Windows PowerShell**

```powershell
Copy-Item admin-panel/public/js/firebase-config.example.js admin-panel/public/js/firebase-config.js
```

**macOS/Linux**

```bash
cp admin-panel/public/js/firebase-config.example.js admin-panel/public/js/firebase-config.js
```

Before loading `firebase-config.js`, inject the real Firebase web configuration under `window.__FIREBASE_CONFIG__` from a local, non-tracked deployment script or local hosting configuration:

```html
<script>
  window.__FIREBASE_CONFIG__ = {
    apiKey: "YOUR_FIREBASE_WEB_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_FIREBASE_WEB_APP_ID"
  };
</script>
<script src="../js/firebase-config.js"></script>
```

Alternatively, replace the template placeholders in the local copy of `firebase-config.js`. Do not commit real values.

For Firebase Cloud Messaging, configure the real values locally in `admin-panel/public/firebase-messaging-sw.js` as well. The service worker does not have access to `window.__FIREBASE_CONFIG__`, so it must receive an equivalent local configuration. Use the Firebase web app config generated in Firebase Console and keep the service-worker file free of committed real credentials.

</details>

<details>
<summary><strong>Firebase .example templates — click to expand</strong></summary>

Use these tracked templates to recreate ignored local configuration files; never commit the real files.

| Tracked template | Ignored local file |
|---|---|
| `mobile-app/lib/firebase_options.example.dart` | `mobile-app/lib/firebase_options.dart` |
| `mobile-app/android/app/google-services.example.json` | `mobile-app/android/app/google-services.json` |
| `admin-panel/public/js/firebase-config.example.js` | `admin-panel/public/js/firebase-config.js` |

- Flutter values can be supplied with `--dart-define` and are consumed by `String.fromEnvironment(...)`.
- Android values come from the Firebase Console's Android app and belong in `google-services.json`.
- Browser values belong in `firebase-config.js` under `window.__FIREBASE_CONFIG__`.
- Apply matching web values locally to `admin-panel/public/firebase-messaging-sw.js`.

</details>

## Running locally

### Flutter

```bash
cd mobile-app
flutter pub get
flutter run
```

Add the `--dart-define` values shown above whenever they are required. The Android build can also use the ignored local `google-services.json`.

### Admin panel

Serve the static files from `admin-panel/public/`, for example:

```bash
cd admin-panel/public
python -m http.server 8080
```

Open `http://localhost:8080/html/login.html`. For Firebase Hosting, initialize or use an existing Firebase Hosting/Firebase CLI configuration and deploy with the appropriate `firebase` commands.

### Firebase Functions

If a Firebase Functions `package.json` is added or restored for this project:

```bash
cd admin-panel
npm install
firebase deploy --only functions
```

Never place Firebase service-account private keys or application-default credentials in `admin-panel/functions/` or any other repository directory.

## Security

- Firebase client configuration, including browser and mobile API-key values, identifies a Firebase app. It is not a substitute for server-side authorization.
- Configure least-privilege Firestore rules. The repository includes `mobile-app/firestore.rules`; make sure it is deliberately deployed and reviewed before opening access. Do not replace deny-by-default rules with unrestricted `allow read, write` rules.
- Configure Storage rules explicitly and grant only the required authenticated users access to each bucket path. Do not rely on Firebase API-key restrictions or hidden URLs as authorization.
- Restrict browser API keys to authorized domains and only enable the Firebase APIs they require.
- Restrict Android and iOS API keys to the expected package name or bundle ID and signing certificate/app configuration where supported.
- Use Firebase Authentication checks and role checks for admin operations. Do not grant administrative access based only on an email address or hidden dashboard URL.
- Do not commit service-account JSON, private keys, keystores, `.env` files, `google-services.json`, or `firebase_options.dart`.
- If a real secret or service credential is committed, revoke or rotate it immediately. Removing it from the latest commit is not enough; purge it from Git history with an appropriate history-rewrite tool and force-review every affected clone/repository.
- Firebase web/mobile API values should still be restricted and monitored even when they are not considered server secrets.

## Verification

Before committing or deploying:

```bash
git status
git check-ignore -v mobile-app/lib/firebase_options.dart
git check-ignore -v mobile-app/android/app/google-services.json
git check-ignore -v admin-panel/public/js/firebase-config.js
git grep -n "AIza"
```

The ignore commands should report matching rules for local secret files, and `git grep -n "AIza"` should return no real tracked API keys.

---

<a id="arabic"></a>
# iKhaldoun-Books — العربية

## نظرة عامة

مشروع iKhaldoun-Books هو نظام لإدارة مكتبة، ويتكون من:

- **لوحة إدارة ويب** ضمن `admin-panel/`، مبنية بصفحات HTML وCSS وJavaScript، وتستخدم Firebase Authentication وCloud Firestore وCloud Messaging.
- **تطبيق جوال Flutter** ضمن `mobile-app/`، ويستخدم Firebase Core وFirebase Authentication وCloud Firestore.
- **Firebase Functions** ضمن `admin-panel/functions/`، وتشغّل تذكيرات إرجاع الكتب وتتعامل مع تحديثات رموز FCM.

## بنية المستودع

- `.gitignore`: يستبعد إعدادات Firebase والملفات المحلية الحساسة.
- `admin-panel/public/`: واجهة لوحة الإدارة وملفات Firebase Web وملفات التنبيهات.
- `admin-panel/functions/`: منطق Firebase Functions والتذكيرات المجدولة.
- `mobile-app/lib/`: مصدر تطبيق Flutter وإعدادات Firebase.
- `mobile-app/android/app/`: إعدادات مشروع Android وملف `google-services.json` المحلي.

## إعداد Firebase المحلي

انسخ القوالب الآمنة إلى ملفاتها المحلية:

```powershell
Copy-Item mobile-app/lib/firebase_options.example.dart mobile-app/lib/firebase_options.dart
Copy-Item mobile-app/android/app/google-services.example.json mobile-app/android/app/google-services.json
Copy-Item admin-panel/public/js/firebase-config.example.js admin-panel/public/js/firebase-config.js
```

- ضع القيم الحقيقية في النسخ المحلية فقط، ولا تنقلها إلى القوالب أو Git.
- استخدم `String.fromEnvironment` في `firebase_options.dart` ومرّر القيم عبر `--dart-define` عند تشغيل أو بناء Flutter.
- انسخ إعدادات Android الحقيقية إلى `google-services.json`.
- عرّف إعداد Firebase للويب على `window.__FIREBASE_CONFIG__` قبل تحميل `firebase-config.js`.
- حدّث نسخة `firebase-messaging-sw.js` المحلية بقيم تطبيق الويب، أو غيّرها من ملف محرر غير متتبع، لأن Service Worker لا يستطيع قراءة `window.__FIREBASE_CONFIG__`.

## التشغيل

```bash
cd mobile-app
flutter pub get
flutter run
```

شغّل لوحة الإدارة من `admin-panel/public` بخادم ملفات ثابتة محلي، مثل:

```bash
cd admin-panel/public
python -m http.server 8080
```

## ملاحظات الأمان

لا تسمح لقواعد Firestore أو Storage إلا للمستخدمين المصرح لهم، ولا تعتمد على مفتاح Firebase API وحده للمصادقة أو التصريح. قيد مفاتيح الويب بالنطاقات المصرح بها، وقيّد مفاتيح المنصات بالحزم والتطبيقات الصحيحة. لا ترفع مفاتيح حسابات الخدمة أو المفاتيح الخاصة أو ملفات `google-services.json` أو إعدادات Firebase المحلية إلى Git. عند تسريب سر حقيقي، قم بتدويره فورًا وتنظيفه من تاريخ Git وجميع النسخ المتأثرة.
