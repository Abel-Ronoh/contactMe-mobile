import { db } from './firebase';
import { collection, getDocs } from 'firebase/firestore';

export async function testFirestoreConnection() {
  try {
    console.log('🧪 Testing Firestore connection...');
    const querySnapshot = await getDocs(collection(db, 'messages'));
    console.log(`✅ Firestore connected! Found ${querySnapshot.docs.length} messages`);
    
    querySnapshot.docs.forEach(doc => {
      console.log('📄 Document:', doc.id, doc.data());
    });
    
    return true;
  } catch (error) {
    console.error('❌ Firestore connection failed:', error.message);
    console.error('Full error:', error);
    return false;
  }
}