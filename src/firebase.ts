import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// 웹 앱 설정값은 비밀번호가 아니라 공개돼도 괜찮아요. (보안은 Firestore 규칙이 책임져요)
const app = initializeApp({
  apiKey: 'AIzaSyDJ7y06BGauVICwEeKX5TzpF7rReexOG4g',
  authDomain: 'damdastorage.firebaseapp.com',
  projectId: 'damdastorage',
  storageBucket: 'damdastorage.firebasestorage.app',
  messagingSenderId: '535160361026',
  appId: '1:535160361026:web:bdbe5e481b986b7e211ddb',
});

export const auth = getAuth(app);
export const db = getFirestore(app);
