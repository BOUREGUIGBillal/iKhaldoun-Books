import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'screens/welcome_screen.dart';
import 'screens/home_screen.dart';
import 'firebase_options.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized(); // ✅ تهيئة Flutter قبل تشغيل التطبيق
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Library App',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primarySwatch: Colors.teal, // 🎨 تخصيص الألوان الرئيسية
      ),
      home: AuthWrapper(), // ✅ تحديد الصفحة الرئيسية بناءً على حالة المستخدم
    );
  }
}

// ✅ تحديد الصفحة الرئيسية تلقائيًا بناءً على حالة تسجيل الدخول
class AuthWrapper extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(
            child: CircularProgressIndicator(),
          ); // 🔄 شاشة تحميل
        }
        if (snapshot.hasData) {
          return const HomeScreen(); // ✅ إذا كان المستخدم مسجل الدخول، انتقل إلى `HomeScreen`
        }
        return const WelcomeScreen(); // ❌ إذا لم يكن مسجلًا، انتقل إلى `WelcomeScreen`
      },
    );
  }
}
