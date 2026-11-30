// 인증 계층: Firebase Auth. 같은 계정이면 집과 학교에서 같은 보관함이 열려요.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword, onAuthStateChanged,
  setPersistence, signInWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export interface User { id: string; nick: string; loginId: string } // id = Firebase uid, loginId = 로그인 아이디

export const ID_RULE = /^[a-z0-9]{4,}$/;
export const normId = (s: string) => s.trim().toLowerCase();

// 아이디 로그인은 Firebase에 없어서, 아이디 뒤에 가짜 메일 주소를 붙여 이메일/비밀번호로 처리해요. (화면에는 안 보여요)
const emailOf = (id: string) => `${id}@damda.invalid`;

function friendly(e: unknown): Error {
  const code = (e as { code?: string }).code ?? '';
  const map: Record<string, string> = {
    'auth/invalid-credential': '아이디 또는 비밀번호가 맞지 않아요',
    'auth/wrong-password': '아이디 또는 비밀번호가 맞지 않아요',
    'auth/user-not-found': '아이디 또는 비밀번호가 맞지 않아요',
    'auth/email-already-in-use': '이미 사용 중인 아이디예요',
    'auth/weak-password': '비밀번호가 너무 약해요 (8자 이상)',
    'auth/network-request-failed': '인터넷 연결을 확인해 주세요',
    'auth/too-many-requests': '시도가 너무 많아요. 잠시 뒤에 다시 해 주세요',
    'auth/operation-not-allowed': '로그인 방법(이메일/비밀번호)이 아직 켜지지 않았어요',
  };
  return new Error(map[code] ?? '문제가 생겼어요. 잠시 뒤에 다시 해 주세요');
}

const backend = {
  async isIdAvailable(id: string) {
    const snap = await getDoc(doc(db, 'usernames', id));
    return !snap.exists();
  },
  async signUp(id: string, nick: string, pw: string) {
    try {
      await setPersistence(auth, browserLocalPersistence);
      const cred = await createUserWithEmailAndPassword(auth, emailOf(id), pw);
      await updateProfile(cred.user, { displayName: nick });
      // 아이디 중복 확인용 기록 (아이디 → 내 uid)
      await setDoc(doc(db, 'usernames', id), { uid: cred.user.uid, nick });
    } catch (e) { throw friendly(e); }
  },
  async login(id: string, pw: string, keep: boolean) {
    try {
      await setPersistence(auth, keep ? browserLocalPersistence : browserSessionPersistence);
      await signInWithEmailAndPassword(auth, emailOf(id), pw);
    } catch (e) { throw friendly(e); }
  },
};

interface AuthCtx {
  user: User | null;
  ready: boolean;
  isIdAvailable: (id: string) => Promise<boolean>;
  signUp: (id: string, nick: string, pw: string) => Promise<void>;
  login: (id: string, pw: string, keep: boolean) => Promise<void>;
  logout: () => void;
}
const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);
export const useAuth = () => useContext(Ctx);

const toUser = (id: string, nick: string, email: string | null): User => ({ id, nick, loginId: (email ?? '').split('@')[0] });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const signingUp = useRef(false); // 가입 중에는 닉네임이 채워질 때까지 기다려요
  useEffect(() => onAuthStateChanged(auth, u => {
    if (signingUp.current) return;
    setUser(u ? toUser(u.uid, u.displayName ?? '', u.email) : null);
    setReady(true);
  }), []);
  const value: AuthCtx = {
    user, ready,
    isIdAvailable: backend.isIdAvailable,
    signUp: async (id, nick, pw) => {
      signingUp.current = true;
      try { await backend.signUp(id, nick, pw); }
      finally {
        signingUp.current = false;
        const u = auth.currentUser;
        setUser(u ? toUser(u.uid, u.displayName || nick, u.email) : null);
      }
    },
    login: backend.login,
    logout: () => { signOut(auth); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export type Strength = { level: 0 | 1 | 2 | 3; label: string };
export function strength(pw: string): Strength {
  if (!pw) return { level: 0, label: '' };
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(pw)).length;
  if (pw.length < 8 || kinds < 2) return { level: 1, label: '약함' };
  if (pw.length >= 12 && kinds >= 3) return { level: 3, label: '강함' };
  return { level: 2, label: '보통' };
}
