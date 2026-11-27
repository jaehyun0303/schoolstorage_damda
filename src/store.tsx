// 저장소 계층. 지금은 이 기기(localStorage)에 저장해요.
// 6단계에서 이 파일만 Firebase(Firestore)로 바꾸면 집↔학교 동기화가 돼요.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { NewVideo, Video } from './types';

const keyOf = (uid: string) => `damda.videos.v1.${uid}`;

function load(uid: string): Video[] {
  try { return JSON.parse(localStorage.getItem(keyOf(uid)) || '[]'); } catch { return []; }
}

interface Store {
  videos: Video[];
  add: (v: NewVideo) => void;
  update: (id: string, patch: Partial<Video>) => void;
  remove: (id: string) => void;
}
const Ctx = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const [videos, setVideos] = useState<Video[]>(() => load(uid));
  useEffect(() => {
    try { localStorage.setItem(keyOf(uid), JSON.stringify(videos)); } catch { /* 저장 불가 */ }
  }, [uid, videos]);
  const store: Store = {
    videos,
    add: v => setVideos(p => [{ summary: '', ...v, id: crypto.randomUUID(), savedAt: Date.now() }, ...p]),
    update: (id, patch) => setVideos(p => p.map(x => (x.id === id ? { ...x, ...patch } : x))),
    remove: id => setVideos(p => p.filter(x => x.id !== id)),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function ago(t: number): string {
  const d = Math.floor((Date.now() - t) / 86400000);
  if (d < 1) return '오늘';
  if (d === 1) return '어제';
  if (d < 7) return `${d}일 전`;
  return `${Math.floor(d / 7)}주 전`;
}
