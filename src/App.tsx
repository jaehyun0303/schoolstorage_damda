import { useEffect, useState } from 'react';
import { useAuth } from './auth';
import { StoreProvider } from './store';
import { RoomsProvider } from './rooms';
import { FriendsProvider } from './friends';
import { JoinFromLink } from './components/Rooms';
import School from './components/School';
import Phone from './components/Phone';
import { Login, Signup } from './components/AuthScreens';

// 화면 폭이 넓으면 학교 디벗(가로) 화면, 좁으면 집 폰 화면.
// 초대 링크(?join=코드)로 들어오면 코드를 기억해 뒀다가, 로그인 뒤에 참여 창을 띄워요.
try {
  const j = new URLSearchParams(location.search).get('join');
  if (j) { sessionStorage.setItem('damda.join', j); history.replaceState(null, '', location.pathname); }
} catch { /* 무시 */ }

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
  return (
    <StoreProvider key={user.id} uid={user.id}>
      <RoomsProvider key={user.id} uid={user.id} nick={user.nick || '친구'}>
        <FriendsProvider user={user}>
          {wide ? <School /> : <Phone />}
          <JoinFromLink />
        </FriendsProvider>
      </RoomsProvider>
    </StoreProvider>
  );
}
