// 인증 계층. 지금은 이 기기(localStorage)에서만 동작하는 임시 구현이에요.
// 6단계에서 이 파일 안의 `backend`만 Firebase Auth + Firestore로 바꾸면 집↔학교 같은 계정이 돼요.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface User { id: string; nick: string }

export const ID_RULE = /^[a-z0-9]{4,}$/;
export const normId = (s: string) => s.trim().toLowerCase();

interface Backend {
  isIdAvailable(id: string): Promise<boolean>;
  signUp(id: string, nick: string, pw: string): Promise<User>;
  login(id: string, pw: string): Promise<User>;
}

const USERS = 'damda.users.v1';
const SESSION = 'damda.session.v1';
type Rec = { nick: string; hash: string };
const readUsers = (): Record<string, Rec> => { try { return JSON.parse(localStorage.getItem(USERS) || '{}'); } catch { return {}; } };
async function sha(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('damda:' + s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

const backend: Backend = {
  async isIdAvailable(id) { return !readUsers()[id]; },
  async signUp(id, nick, pw) {
    const u = readUsers();
    if (u[id]) throw new Error('이미 사용 중인 아이디예요');
    u[id] = { nick, hash: await sha(pw) };
    localStorage.setItem(USERS, JSON.stringify(u));
    return { id, nick };
  },
  async login(id, pw) {
    const r = readUsers()[id];
    if (!r || r.hash !== (await sha(pw))) throw new Error('아이디 또는 비밀번호가 맞지 않아요');
    return { id, nick: r.nick };
  },
};

interface AuthCtx {
  user: User | null;
  ready: boolean;
  isIdAvailable: Backend['isIdAvailable'];
  signUp: (id: string, nick: string, pw: string) => Promise<void>;
  login: (id: string, pw: string, keep: boolean) => Promise<void>;
  logout: () => void;
}
const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);
export const useAuth = () => useContext(Ctx);

function readSession(): User | null {
  for (const s of [localStorage, sessionStorage]) {
    try { const v = s.getItem(SESSION); if (v) return JSON.parse(v); } catch { /* 무시 */ }
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { setUser(readSession()); setReady(true); }, []);

  const start = (u: User, keep: boolean) => {
    try { (keep ? localStorage : sessionStorage).setItem(SESSION, JSON.stringify(u)); } catch { /* 무시 */ }
    setUser(u);
  };
  const value: AuthCtx = {
    user, ready,
    isIdAvailable: backend.isIdAvailable,
    signUp: async (id, nick, pw) => start(await backend.signUp(id, nick, pw), true),
    login: async (id, pw, keep) => start(await backend.login(id, pw), keep),
    logout: () => {
      try { localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION); } catch { /* 무시 */ }
      setUser(null);
    },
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
