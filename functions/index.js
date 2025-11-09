const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.sendMessageNotification = functions.firestore
  .document('messages/{messageId}')
  .onCreate(async (snapshot, context) => {
    const messageData = snapshot.data();
    
    console.log('New message received:', messageData);

    // Get all Expo push tokens
    const tokensSnapshot = await admin.firestore().collection('expoPushTokens').get();
    const tokens = tokensSnapshot.docs.map(doc => doc.data().token);

    if (tokens.length === 0) {
      console.log('No devices registered for notifications');
      return null;
    }

    const notification = {
      title: '📩 New Portfolio Message',
      body: `From: ${messageData.name}`,
      data: {
        type: 'new_message',
        messageId: context.params.messageId,
        name: messageData.name,
        email: messageData.email,
        subject: messageData.subject || 'No subject',
        message: messageData.message,
        timestamp: new Date().toISOString(),
        priority: 'high'
      }
    };

    // Send to all registered devices
    const messages = tokens.map(token => ({
      to: token,
      sound: 'default',
      title: notification.title,
      body: notification.body,
      data: notification.data,
      priority: 'high'
    }));

    try {
      // Send notifications using Expo's push service
      const responses = await Promise.all(
        messages.map(message => 
          admin.firestore().collection('expoPushMessages').add({
            ...message,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          })
        )
      );
      
      console.log(`Notifications sent to ${tokens.length} devices`);
      
      // Also send via FCM for better reliability
      await admin.messaging().sendEachForMulticast({
        tokens: tokens,
        notification: {
          title: notification.title,
          body: notification.body,
        },
        data: notification.data,
        android: {
          priority: 'high',
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      });
      
    } catch (error) {
      console.error('Error sending notifications:', error);
    }

    return null;
  });

// Optional: Clean up old tokens
exports.cleanupOldTokens = functions.pubsub.schedule('every 24 hours').onRun(async (context) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 30); // Remove tokens older than 30 days

  const oldTokens = await admin.firestore()
    .collection('expoPushTokens')
    .where('createdAt', '<', cutoffDate)
    .get();

  const batch = admin.firestore().batch();
  oldTokens.docs.forEach(doc => {
    batch.delete(doc.ref);
  });

  await batch.commit();
  console.log(`Cleaned up ${oldTokens.size} old tokens`);
});