// 모임(친구와 같이 쓰는 영상 보관함) 데이터 계층: Firestore
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDoc, onSnapshot, orderBy, query,
  setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import type { NewVideo, Room, RoomComment, RoomVideo } from './types';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 헷갈리는 글자(0,O,1,I) 제외
const genCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => ALPHA[b % ALPHA.length]).join('');
export const normCode = (s: string) => s.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
export const inviteLink = (code: string) => `${location.origin}/?join=${code}`;

interface RoomsCtx {
  rooms: Room[];
  loading: boolean;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  friendsOpen: boolean;
  openFriends: () => void;
  createRoom: (name: string) => Promise<string>;
  preview: (code: string) => Promise<{ roomId: string; name: string } | null>;
  join: (code: string) => Promise<string>;
  leave: (room: Room) => Promise<void>;
  remove: (room: Room) => Promise<void>;
}
const Ctx = createContext<RoomsCtx>(null as unknown as RoomsCtx);
export const useRooms = () => useContext(Ctx);

export function RoomsProvider({ uid, nick, children }: { uid: string; nick: string; children: ReactNode }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveRaw] = useState<string | null>(null);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const setActiveId = (id: string | null) => { setActiveRaw(id); setFriendsOpen(false); };
  const openFriends = () => { setActiveRaw(null); setFriendsOpen(true); };

  useEffect(() => onSnapshot(query(collection(db, 'rooms'), where('memberIds', 'array-contains', uid)), snap => {
    setRooms(snap.docs.map(d => ({ ...(d.data() as Room), id: d.id })).sort((a, b) => a.createdAt - b.createdAt));
    setLoading(false);
  }, e => { console.error(e); setLoading(false); }), [uid]);

  const preview: RoomsCtx['preview'] = async code => {
    const c = normCode(code);
    if (c.length < 4) return null;
    const s = await getDoc(doc(db, 'inviteCodes', c));
    return s.exists() ? (s.data() as { roomId: string; name: string }) : null;
  };

  const value: RoomsCtx = {
    rooms, loading, activeId, setActiveId, friendsOpen, openFriends, preview,
    createRoom: async name => {
      const roomId = doc(collection(db, 'rooms')).id;
      let last: unknown;
      for (let i = 0; i < 4; i++) { // 코드가 겹치면 다시 시도
        const code = genCode();
        const b = writeBatch(db);
        b.set(doc(db, 'rooms', roomId), { name, ownerId: uid, memberIds: [uid], memberNicks: { [uid]: nick }, code, createdAt: Date.now() });
        b.set(doc(db, 'inviteCodes', code), { roomId, name });
        try { await b.commit(); return roomId; } catch (e) { last = e; }
      }
      throw last;
    },
    join: async code => {
      const p = await preview(code);
      if (!p) throw new Error('코드를 찾을 수 없어요');
      if (!rooms.some(r => r.id === p.roomId)) {
        await updateDoc(doc(db, 'rooms', p.roomId), { memberIds: arrayUnion(uid), [`memberNicks.${uid}`]: nick });
      }
      return p.roomId;
    },
    leave: async room => {
      await updateDoc(doc(db, 'rooms', room.id), { memberIds: arrayRemove(uid), [`memberNicks.${uid}`]: deleteField() });
      setActiveId(null);
    },
    remove: async room => {
      const b = writeBatch(db);
      b.delete(doc(db, 'inviteCodes', room.code));
      b.delete(doc(db, 'rooms', room.id));
      await b.commit();
      setActiveId(null);
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// ---- 모임 안의 영상 ----
export function useRoomVideos(roomId: string) {
  const [videos, setVideos] = useState<RoomVideo[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    return onSnapshot(query(collection(db, 'rooms', roomId, 'videos')), snap => {
      setVideos(snap.docs.map(d => { const x = d.data() as RoomVideo; return { ...x, id: d.id, reactions: x.reactions ?? {}, watchedBy: x.watchedBy ?? {}, memo: x.memo ?? '' }; }).sort((a, b) => b.savedAt - a.savedAt));
      setLoading(false);
    }, e => { console.error(e); setLoading(false); });
  }, [roomId]);
  return { videos, loading };
}

export const addRoomVideo = (roomId: string, v: NewVideo, uid: string, nick: string) => {
  const ref = doc(collection(db, 'rooms', roomId, 'videos'));
  return setDoc(ref, {
    videoId: v.videoId, url: v.url, title: v.title, channel: v.channel, thumbnail: v.thumbnail, memo: v.memo,
    savedAt: Date.now(), addedBy: uid, addedByNick: nick, reactions: {}, watchedBy: {},
  });
};
export const removeRoomVideo = (roomId: string, vid: string) => deleteDoc(doc(db, 'rooms', roomId, 'videos', vid));

export const toggleReaction = (roomId: string, v: RoomVideo, uid: string, emoji: string) =>
  updateDoc(doc(db, 'rooms', roomId, 'videos', v.id), { [`reactions.${uid}`]: v.reactions[uid] === emoji ? deleteField() : emoji });
export const toggleWatched = (roomId: string, v: RoomVideo, uid: string) =>
  updateDoc(doc(db, 'rooms', roomId, 'videos', v.id), { [`watchedBy.${uid}`]: v.watchedBy[uid] ? deleteField() : true });

export function useComments(roomId: string, vid: string) {
  const [list, setList] = useState<RoomComment[]>([]);
  useEffect(() => onSnapshot(query(collection(db, 'rooms', roomId, 'videos', vid, 'comments'), orderBy('at')),
    snap => setList(snap.docs.map(d => ({ ...(d.data() as RoomComment), id: d.id }))), e => console.error(e)), [roomId, vid]);
  return list;
}
export const addComment = (roomId: string, vid: string, uid: string, nick: string, text: string) =>
  setDoc(doc(collection(db, 'rooms', roomId, 'videos', vid, 'comments')), { uid, nick, text, at: Date.now() });
export const deleteComment = (roomId: string, vid: string, cid: string) =>
  deleteDoc(doc(db, 'rooms', roomId, 'videos', vid, 'comments', cid));
