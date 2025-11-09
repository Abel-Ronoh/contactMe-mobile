// services/backgroundService.ts
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKGROUND_FETCH_TASK = 'background-message-check';

export function registerBackgroundFetch() {
  return BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
    minimumInterval: 15 * 60, // 15 minutes
    stopOnTerminate: false,
    startOnBoot: true,
  });
}

TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
  try {
    const lastCheck = await AsyncStorage.getItem('lastMessageCheck') || new Date(0).toISOString();
    
    const q = query(
      collection(db, 'messages'),
      where('timestamp', '>', Timestamp.fromDate(new Date(lastCheck)))
    );
    
    const snapshot = await getDocs(q);
    
    if (snapshot.docs.length > 0) {
      // New messages found!
      await AsyncStorage.setItem('lastMessageCheck', new Date().toISOString());
      
      // You can show local notifications here
      return BackgroundFetch.BackgroundFetchResult.NewData;
    }
    
    return BackgroundFetch.BackgroundFetchResult.NoData;
  } catch (error) {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});