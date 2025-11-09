import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration with fallbacks
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyAXpNqctbrnJgX6OWD6UZEKSLBybm3TKIs",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "portfolio-e007e.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "portfolio-e007e",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "portfolio-e007e.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "640369799863",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:640369799863:web:9a302cc3a7f29f4a609332"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore (simplified for Expo Go)
export const db = getFirestore(app);

export default app;