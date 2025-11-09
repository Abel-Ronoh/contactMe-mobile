import { collection, query, orderBy, getDocs, where, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import * as Notifications from 'expo-notifications';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function fetchExistingMessages(): Promise<any[]> {
  try {
    console.log('📂 Fetching existing messages from Firestore...');
    
    const q = query(
      collection(db, 'messages'),
      orderBy('timestamp', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const messages = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    console.log(`✅ Found ${messages.length} existing messages`);
    return messages;
  } catch (error: any) {
    console.error('❌ Error fetching existing messages:', error.message);
    return [];
  }
}

export async function fetchNewMessages(lastCheck: Date): Promise<any[]> {
  try {
    console.log('🆕 Checking for new messages since:', lastCheck);
    
    const q = query(
      collection(db, 'messages'),
      where('timestamp', '>', Timestamp.fromDate(lastCheck)),
      orderBy('timestamp', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const newMessages = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    console.log(`🆕 Found ${newMessages.length} new messages`);
    return newMessages;
  } catch (error: any) {
    console.error('❌ Error fetching new messages:', error.message);
    return [];
  }
}

export async function scheduleLocalNotification(title: string, body: string, data: any = {}) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null,
    });
    console.log('✅ Local notification scheduled:', title);
  } catch (error: any) {
    console.error('❌ Error scheduling local notification:', error.message);
  }
}