import { useEffect, useState } from 'react';
import School from './components/School';
import Phone from './components/Phone';

// 화면 폭이 넓으면 학교 디벗(가로) 화면, 좁으면 집 폰 화면.
export default function App() {
  const [wide, setWide] = useState(() => window.innerWidth >= 900);
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 900);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return wide ? <School /> : <Phone />;
}
