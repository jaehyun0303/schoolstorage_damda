import { useEffect, useState } from 'react';
import { useAuth } from './auth';
import { StoreProvider } from './store';
import School from './components/School';
import Phone from './components/Phone';
import { Login, Signup } from './components/AuthScreens';

// 화면 폭이 넓으면 학교 디벗(가로) 화면, 좁으면 집 폰 화면.
export default function App() {
  const { user, ready } = useAuth();
  const [wide, setWide] = useState(() => window.innerWidth >= 900);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 900);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  useEffect(() => { if (user) setMode('login'); }, [user]); // 로그아웃하면 로그인 화면부터
  if (!ready) return null;
  if (!user) return mode === 'login' ? <Login onSignup={() => setMode('signup')} /> : <Signup onLogin={() => setMode('login')} />;
  return <StoreProvider key={user.id} uid={user.id}>{wide ? <School /> : <Phone />}</StoreProvider>;
}
