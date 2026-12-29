const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

// Send return reminder notifications
exports.sendReturnReminder = functions.pubsub.schedule('every 1 hours').onRun(async (context) => {
    try {
        const now = new Date();
        const oneDayFromNow = new Date(now.getTime() + (24 * 60 * 60 * 1000));
        
        // Get all active borrows that are due within 24 hours
        const borrowsSnapshot = await admin.firestore()
            .collection('borrows')
            .where('status', '==', 'approved')
            .where('dueDate', '<=', oneDayFromNow)
            .get();
        
        for (const doc of borrowsSnapshot.docs) {
            const borrow = doc.data();
            
            // Get user and book details
            const [userDoc, bookDoc] = await Promise.all([
                admin.firestore().collection('users').doc(borrow.userId).get(),
                admin.firestore().collection('books').doc(borrow.bookId).get()
            ]);
            
            if (!userDoc.exists || !bookDoc.exists) continue;
            
            const user = userDoc.data();
            const book = bookDoc.data();
            
            // Send notification to borrower
            if (user.fcmToken) {
                const message = {
                    token: user.fcmToken,
                    notification: {
                        title: 'Book Return Reminder',
                        body: `Please return "${book.title}" by ${borrow.dueDate.toDate().toLocaleDateString()}`
                    }
                };
                
                await admin.messaging().send(message);
            }
            
            // Send notification to all admins
            const adminsSnapshot = await admin.firestore()
                .collection('users')
                .where('isAdmin', '==', true)
                .get();
            
            for (const adminDoc of adminsSnapshot.docs) {
                const admin = adminDoc.data();
                if (admin.fcmToken) {
                    const message = {
                        token: admin.fcmToken,
                        notification: {
                            title: 'Book Return Reminder',
                            body: `${user.first_name} ${user.last_name} needs to return "${book.title}" by ${borrow.dueDate.toDate().toLocaleDateString()}`
                        }
                    };
                    
                    await admin.messaging().send(message);
                }
            }
        }
        
        return null;
    } catch (error) {
        console.error('Error sending return reminders:', error);
        return null;
    }
});

// Handle FCM token updates
exports.onUserUpdate = functions.firestore
    .document('users/{userId}')
    .onUpdate(async (change, context) => {
        const newData = change.after.data();
        const previousData = change.before.data();
        
        // Check if FCM token has changed
        if (newData.fcmToken !== previousData.fcmToken) {
            try {
                // Update user's FCM token in Firestore
                await admin.firestore()
                    .collection('users')
                    .doc(context.params.userId)
                    .update({
                        fcmToken: newData.fcmToken
                    });
            } catch (error) {
                console.error('Error updating FCM token:', error);
            }
        }
        
        return null;
    }); 