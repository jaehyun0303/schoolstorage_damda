import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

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

// 개발/테스트용: VITE_EMULATOR=1 로 실행하면 내 컴퓨터의 에뮬레이터에 연결해요 (진짜 데이터는 안 건드려요)
if (import.meta.env.VITE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
