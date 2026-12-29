import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:url_launcher/url_launcher.dart';

class BookDetailScreen extends StatelessWidget {
  final String bookId;

  const BookDetailScreen({super.key, required this.bookId});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Book Details'),
        backgroundColor: Colors.teal,
      ),
      body: FutureBuilder<DocumentSnapshot>(
        future:
            FirebaseFirestore.instance.collection('books').doc(bookId).get(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }

          if (!snapshot.hasData || !snapshot.data!.exists) {
            return const Center(child: Text('Book not found'));
          }

          var book = snapshot.data!;
          bool isAvailableForBorrow = book['isAvailableForBorrow'] ?? false;
          String? pdfLink = book['pdfLink'];

          return SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  book['title'],
                  style: const TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.bold,
                    color: Colors.teal,
                  ),
                ),
                const SizedBox(height: 8),

                Card(
                  elevation: 4,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        InfoRow(
                          icon: Icons.person,
                          label: 'Author',
                          value: book['author'],
                        ),
                        const SizedBox(height: 8),
                        InfoRow(
                          icon: Icons.calendar_today,
                          label: 'Published Year',
                          value: book['publishedYear'].toString(),
                        ),
                        const SizedBox(height: 8),
                        InfoRow(
                          icon: Icons.info,
                          label: 'Status',
                          value:
                              isAvailableForBorrow
                                  ? 'Available for Borrowing'
                                  : 'Not Available for Borrowing',
                          valueColor:
                              isAvailableForBorrow ? Colors.green : Colors.red,
                        ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 24),
                const Text(
                  'Description',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                Text(book['description'], style: const TextStyle(fontSize: 16)),

                const SizedBox(height: 32),

                // PDF Download button
                if (pdfLink != null)
                  Center(
                    child: ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 24,
                          vertical: 12,
                        ),
                        backgroundColor: Colors.teal,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(8),
                        ),
                      ),
                      onPressed: () async {
                        final url = Uri.parse(pdfLink);
                        if (await canLaunchUrl(url)) {
                          await launchUrl(
                            url,
                            mode: LaunchMode.externalApplication,
                          );
                        } else {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Cannot open PDF link'),
                            ),
                          );
                        }
                      },
                      icon: const Icon(Icons.picture_as_pdf),
                      label: const Text(
                        'Download PDF',
                        style: TextStyle(fontSize: 16),
                      ),
                    ),
                  ),

                const SizedBox(height: 16),

                // Borrow Book button
                if (isAvailableForBorrow)
                  Center(
                    child: ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 24,
                          vertical: 12,
                        ),
                        backgroundColor: Colors.orange,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(8),
                        ),
                      ),
                      onPressed: () async {
                        final user = FirebaseAuth.instance.currentUser;
                        if (user == null) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text(
                                'You must be logged in to borrow books',
                              ),
                            ),
                          );
                          return;
                        }

                        final email = user.email ?? '';
                        final registrationNumber = email.split('@').first;

                        final userDoc =
                            await FirebaseFirestore.instance
                                .collection('users')
                                .doc(registrationNumber)
                                .get();

                        if (!userDoc.exists) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('User data not found'),
                            ),
                          );
                          return;
                        }

                        // التحقق من وجود استعارة سابقة لنفس الكتاب ولم تُرجع بعد
                        final existingBorrow =
                            await FirebaseFirestore.instance
                                .collection('borrowings')
                                .where(
                                  'studentId',
                                  isEqualTo: registrationNumber,
                                )
                                .where('bookId', isEqualTo: bookId)
                                .where('returnDate', isEqualTo: null)
                                .get();

                        if (existingBorrow.docs.isNotEmpty) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text(
                                'You have already borrowed this book',
                              ),
                            ),
                          );
                          return;
                        }

                        // إذا لم توجد استعارة، أضف الطلب
                        final firstName = userDoc['first_name'];
                        final lastName = userDoc['last_name'];
                        final studentName = '$firstName $lastName';

                        await FirebaseFirestore.instance
                            .collection('borrowings')
                            .add({
                              'studentId': registrationNumber,
                              'studentName': studentName,
                              'bookId': bookId,
                              'bookTitle': book['title'],
                              'borrowDate': Timestamp.now(),
                              'dueDate': null,
                              'returnDate': null,
                              'status': 'pending',
                              'penalty': 0,
                            });

                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Borrow request sent successfully'),
                          ),
                        );
                      },

                      icon: const Icon(Icons.book),
                      label: const Text(
                        'Borrow Book',
                        style: TextStyle(fontSize: 16),
                      ),
                    ),
                  ),
              ],
            ),
          );
        },
      ),
    );
  }
}

class InfoRow extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color? valueColor;

  const InfoRow({
    super.key,
    required this.icon,
    required this.label,
    required this.value,
    this.valueColor,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 20, color: Colors.grey[700]),
        const SizedBox(width: 8),
        Text('$label: ', style: const TextStyle(fontWeight: FontWeight.bold)),
        Expanded(
          child: Text(
            value,
            style: TextStyle(color: valueColor ?? Colors.black87),
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ],
    );
  }
}
