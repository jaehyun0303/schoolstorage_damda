// 저장소 계층: Firestore. users/{내 uid}/videos 에 저장하고, 집과 학교 기기가 실시간으로 같은 목록을 봐요.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { collection, deleteDoc, doc, onSnapshot, query, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { NewVideo, Video } from './types';

interface Store {
  videos: Video[];
  loading: boolean;
  add: (v: NewVideo) => void;
  update: (id: string, patch: Partial<Video>) => void;
  remove: (id: string) => void;
}
const Ctx = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(Ctx);

// Firestore는 undefined 값을 못 받아서 걷어내요.
const clean = <T extends object>(o: T) => JSON.parse(JSON.stringify(o)) as T;

export function StoreProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const col = collection(db, 'users', uid, 'videos');
  // 메모/요약 노트는 글자를 칠 때마다 저장하지 않고 잠깐 모아서 저장해요.
  const pending = useRef<Record<string, Partial<Video>>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => onSnapshot(query(col), snap => {
    const list = snap.docs.map(d => ({ ...(d.data() as Video), id: d.id }));
    // 아직 저장 전인 내 입력은 서버 값 위에 덮어서 보여줘요.
    setVideos(list.map(v => ({ ...v, ...pending.current[v.id] })).sort((a, b) => b.savedAt - a.savedAt));
    setLoading(false); setError('');
  }, e => {
    console.error(e);
    setLoading(false);
    setError(e.code === 'permission-denied' ? '저장소 권한이 없어요 (Firestore 규칙을 확인해 주세요)' : '목록을 불러오지 못했어요. 인터넷을 확인해 주세요');
  }), [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const store: Store = {
    videos, loading,
    add: v => {
      const id = crypto.randomUUID();
      setDoc(doc(col, id), clean({ summary: '', ...v, savedAt: Date.now() })).catch(e => { console.error(e); setError('저장하지 못했어요'); });
    },
    update: (id, patch) => {
      setVideos(p => p.map(x => (x.id === id ? { ...x, ...patch } : x)));
      pending.current[id] = { ...pending.current[id], ...patch };
      clearTimeout(timers.current[id]);
      timers.current[id] = setTimeout(() => {
        const data = pending.current[id]; delete pending.current[id];
        updateDoc(doc(col, id), clean(data)).catch(e => { console.error(e); setError('저장하지 못했어요'); });
      }, 600);
    },
    remove: id => {
      delete pending.current[id]; clearTimeout(timers.current[id]);
      deleteDoc(doc(col, id)).catch(e => { console.error(e); setError('삭제하지 못했어요'); });
    },
  };
  useEffect(() => () => { // 화면을 떠날 때 못 보낸 입력 저장
    Object.entries(pending.current).forEach(([id, data]) => { clearTimeout(timers.current[id]); updateDoc(doc(col, id), clean(data)).catch(() => {}); });
  }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Ctx.Provider value={store}>
      {error && <div role="alert" style={{ position: 'fixed', left: 0, right: 0, top: 0, zIndex: 50, background: '#B4412F', color: '#fff', textAlign: 'center', fontSize: 14, fontWeight: 500, padding: '10px 16px' }}>{error}</div>}
      {children}
    </Ctx.Provider>
  );
}

export function ago(t: number): string {
  const d = Math.floor((Date.now() - t) / 86400000);
  if (d < 1) return '오늘';
  if (d === 1) return '어제';
  if (d < 7) return `${d}일 전`;
  return `${Math.floor(d / 7)}주 전`;
}
