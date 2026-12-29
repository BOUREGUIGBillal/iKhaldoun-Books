import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;

class StudentProfileScreen extends StatefulWidget {
  const StudentProfileScreen({Key? key}) : super(key: key);

  @override
  _StudentProfileScreenState createState() => _StudentProfileScreenState();
}

class _StudentProfileScreenState extends State<StudentProfileScreen> {
  Map<String, dynamic>? studentData;
  String? documentId;
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    fetchStudentData();
  }

  @override
  void dispose() {
    // Cancel any ongoing work if needed
    super.dispose();
  }

  // Fetch student data from Firestore
  Future<void> fetchStudentData() async {
    try {
      final uid = FirebaseAuth.instance.currentUser?.uid;
      if (uid == null) throw Exception("User not logged in");

      final querySnapshot =
          await FirebaseFirestore.instance
              .collection('users')
              .where('uid', isEqualTo: uid)
              .limit(1)
              .get();

      if (!mounted) return;

      if (querySnapshot.docs.isEmpty) {
        throw Exception("User data not found in Firestore.");
      }

      setState(() {
        studentData = querySnapshot.docs.first.data();
        documentId = querySnapshot.docs.first.id;
        isLoading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() => isLoading = false);
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Error fetching data: $e')));
    }
  }

  // Upload image to Cloudinary and store URL in Firestore
  Future<void> uploadProfileImage() async {
    try {
      final picker = ImagePicker();
      final pickedImage = await picker.pickImage(source: ImageSource.gallery);

      if (pickedImage == null) return;

      File imageFile = File(pickedImage.path);

      String cloudName = 'dtmvgsy6u'; // Replace with your Cloudinary cloud name
      String uploadPreset = 'flutter_unsigned'; // Replace with your preset

      final url = Uri.parse(
        'https://api.cloudinary.com/v1_1/$cloudName/image/upload',
      );

      var request =
          http.MultipartRequest('POST', url)
            ..fields['upload_preset'] = uploadPreset
            ..files.add(
              await http.MultipartFile.fromPath('file', imageFile.path),
            );

      var response = await request.send();

      if (response.statusCode == 200) {
        var responseData = await response.stream.bytesToString();
        var data = json.decode(responseData);
        String imageUrl = data['secure_url'];

        if (!mounted) return;

        if (documentId != null) {
          await FirebaseFirestore.instance
              .collection('users')
              .doc(documentId)
              .set({'imageUrl': imageUrl}, SetOptions(merge: true));

          if (!mounted) return;
          setState(() {
            studentData!['imageUrl'] = imageUrl;
          });

          if (!mounted) return;
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Profile picture updated successfully'),
            ),
          );
        } else {
          throw Exception('Document ID is null');
        }
      } else {
        throw Exception('Image upload to Cloudinary failed');
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Error: $e')));
    }
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    if (studentData == null) {
      return const Scaffold(
        body: Center(child: Text('No student data found!')),
      );
    }

    final data = studentData!;

    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5),
      appBar: AppBar(
        title: const Text('Student Profile'),
        centerTitle: true,
        backgroundColor: Colors.teal,
        elevation: 2,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            _buildProfileHeader(
              "${data['first_name'] ?? ''} ${data['last_name'] ?? ''}".trim(),
              data['imageUrl'],
            ),
            const SizedBox(height: 20),
            _buildInfoCard(data),
          ],
        ),
      ),
    );
  }

  // Profile picture section
  Widget _buildProfileHeader(String name, String? imageUrl) {
    return Column(
      children: [
        CircleAvatar(
          radius: 45,
          backgroundImage:
              imageUrl != null
                  ? NetworkImage(imageUrl)
                  : const AssetImage('images/profile_placeholder.png')
                      as ImageProvider,
        ),
        const SizedBox(height: 10),
        Text(
          name.isNotEmpty ? name : 'Student',
          style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 10),
        ElevatedButton(
          onPressed: uploadProfileImage,
          child: const Text('Change Profile Picture'),
        ),
      ],
    );
  }

  // Student info card
  Widget _buildInfoCard(Map<String, dynamic> data) {
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      elevation: 4,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            _buildInfoRow("Email", data['personal_email'] ?? 'N/A'),
            _buildInfoRow("Reg. Number", data['registration_number'] ?? 'N/A'),
            _buildInfoRow("First Name", data['first_name'] ?? 'N/A'),
            _buildInfoRow("Last Name", data['last_name'] ?? 'N/A'),
            _buildInfoRow("Department", data['department'] ?? 'N/A'),
            _buildInfoRow("Level", data['level'] ?? 'N/A'),
            _buildInfoRow("Major", data['major'] ?? 'N/A'),
            _buildInfoRow("Role", data['role'] ?? 'Student'),
          ],
        ),
      ),
    );
  }

  // Display info row
  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 140,
            child: Text(
              "$label:",
              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
            ),
          ),
          Expanded(child: Text(value, style: const TextStyle(fontSize: 16))),
        ],
      ),
    );
  }
}
