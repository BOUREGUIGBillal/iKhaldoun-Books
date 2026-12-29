import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'home_screen.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({Key? key}) : super(key: key);

  @override
  _RegisterScreenState createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _firstNameCtrl = TextEditingController();
  final _lastNameCtrl = TextEditingController();
  final _regNumberCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _majorCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();

  @override
  void dispose() {
    _firstNameCtrl.dispose();
    _lastNameCtrl.dispose();
    _regNumberCtrl.dispose();
    _emailCtrl.dispose();
    _majorCtrl.dispose();
    _passwordCtrl.dispose();
    super.dispose();
  }

  Future<void> _register() async {
    final firstName = _firstNameCtrl.text.trim();
    final lastName = _lastNameCtrl.text.trim();
    final regNumber = _regNumberCtrl.text.trim();
    final personalEmail = _emailCtrl.text.trim();
    final major = _majorCtrl.text.trim();
    final password = _passwordCtrl.text.trim();

    if ([
      firstName,
      lastName,
      regNumber,
      personalEmail,
      major,
      password,
    ].any((s) => s.isEmpty)) {
      _showError("Please fill in all fields.");
      return;
    }

    try {
      final userDoc =
          await FirebaseFirestore.instance
              .collection('users')
              .doc(regNumber)
              .get();

      if (!userDoc.exists) {
        _showError("Registration number not found in database.");
        return;
      }

      final data = userDoc.data()!;
      final storedFirst = (data['first_name'] as String).trim().toLowerCase();
      final storedLast = (data['last_name'] as String).trim().toLowerCase();

      if (storedFirst != firstName.toLowerCase() ||
          storedLast != lastName.toLowerCase()) {
        _showError("First name or last name does not match our records.");
        return;
      }

      final fakeEmail = "$regNumber@univ-tiaret.dz";

      final cred = await FirebaseAuth.instance.createUserWithEmailAndPassword(
        email: fakeEmail,
        password: password,
      );

      final uid = cred.user!.uid;

      await FirebaseFirestore.instance
          .collection('users')
          .doc(regNumber)
          .update({
            'email': fakeEmail,
            'personal_email': personalEmail,
            'major': major,
            'uid': uid,
            'password': password, // ⚠️ ملاحظة: تخزين الباسوورد هكذا غير آمن
          });

      Navigator.of(
        context,
      ).pushReplacement(MaterialPageRoute(builder: (_) => const HomeScreen()));
    } catch (e) {
      _showError("Registration failed: ${e.toString()}");
    }
  }

  void _showError(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.teal.shade50,
      appBar: AppBar(
        title: const Text('Student Registration'),
        backgroundColor: Colors.teal,
      ),
      body: GestureDetector(
        onTap: () => FocusScope.of(context).unfocus(),
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
          child: Column(
            children: [
              const Icon(Icons.person_add, size: 100, color: Colors.teal),
              const SizedBox(height: 20),
              _buildField(controller: _firstNameCtrl, label: 'First Name'),
              const SizedBox(height: 15),
              _buildField(controller: _lastNameCtrl, label: 'Last Name'),
              const SizedBox(height: 15),
              _buildField(
                controller: _regNumberCtrl,
                label: 'Registration Number',
              ),
              const SizedBox(height: 15),
              _buildField(
                controller: _emailCtrl,
                label: 'Personal Email',
                keyboard: TextInputType.emailAddress,
              ),
              const SizedBox(height: 15),
              _buildField(controller: _majorCtrl, label: 'Major'),
              const SizedBox(height: 15),
              TextField(
                controller: _passwordCtrl,
                obscureText: true,
                decoration: InputDecoration(
                  labelText: 'Password',
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  filled: true,
                  fillColor: Colors.white,
                ),
              ),
              const SizedBox(height: 30),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _register,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.teal,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  child: const Text('Register', style: TextStyle(fontSize: 16)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildField({
    required TextEditingController controller,
    required String label,
    TextInputType keyboard = TextInputType.text,
  }) {
    return TextField(
      controller: controller,
      keyboardType: keyboard,
      decoration: InputDecoration(
        labelText: label,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
        filled: true,
        fillColor: Colors.white,
      ),
    );
  }
}
