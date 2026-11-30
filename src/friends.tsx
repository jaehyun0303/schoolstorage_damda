// 친구: 아이디로 찾아서 요청 → 상대가 수락하면 친구. 친구에게 모임 초대도 보낼 수 있어요.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { collection, deleteDoc, doc, getDoc, onSnapshot, query, setDoc, where, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { normId, type User } from './auth';
import type { Room } from './types';

export interface Friend { uid: string; nick: string; loginId: string }
export interface FriendRequest { id: string; from: string; fromNick: string; fromId: string; to: string; toNick: string; toId: string; at: number }
export interface RoomInvite { id: string; roomId: string; roomName: string; code: string; fromNick: string; at: number }

interface Ctx {
  friends: Friend[];
  incoming: FriendRequest[];
  outgoing: FriendRequest[];
  invites: RoomInvite[];
  pendingCount: number;
  sendRequest: (loginId: string) => Promise<string>;
  accept: (r: FriendRequest) => Promise<void>;
  dismissRequest: (r: FriendRequest) => Promise<void>;
  removeFriend: (f: Friend) => Promise<void>;
  inviteToRoom: (f: Friend, room: Room) => Promise<void>;
  dismissInvite: (i: RoomInvite) => Promise<void>;
}
const C = createContext<Ctx>(null as unknown as Ctx);
export const useFriends = () => useContext(C);

const rid = (from: string, to: string) => `${from}_${to}`;

export function FriendsProvider({ user, children }: { user: User; children: ReactNode }) {
  const me = user.id;
  const nick = user.nick || '친구';
  const [friends, setFriends] = useState<Friend[]>([]);
  const [incoming, setIncoming] = useState<FriendRequest[]>([]);
  const [outgoing, setOutgoing] = useState<FriendRequest[]>([]);
  const [invites, setInvites] = useState<RoomInvite[]>([]);

  useEffect(() => {
    const log = (e: unknown) => console.error(e);
    const off = [
      onSnapshot(collection(db, 'users', me, 'friends'), s => setFriends(s.docs.map(d => ({ ...(d.data() as Friend), uid: d.id })).sort((a, b) => a.nick.localeCompare(b.nick))), log),
      onSnapshot(query(collection(db, 'friendRequests'), where('to', '==', me)), s => setIncoming(s.docs.map(d => ({ ...(d.data() as FriendRequest), id: d.id })).sort((a, b) => b.at - a.at)), log),
      onSnapshot(query(collection(db, 'friendRequests'), where('from', '==', me)), s => setOutgoing(s.docs.map(d => ({ ...(d.data() as FriendRequest), id: d.id })).sort((a, b) => b.at - a.at)), log),
      onSnapshot(collection(db, 'users', me, 'roomInvites'), s => setInvites(s.docs.map(d => ({ ...(d.data() as RoomInvite), id: d.id })).sort((a, b) => b.at - a.at)), log),
    ];
    return () => off.forEach(f => f());
  }, [me]);

  const acceptReq = async (r: FriendRequest) => {
    const b = writeBatch(db);
    b.set(doc(db, 'users', me, 'friends', r.from), { nick: r.fromNick, loginId: r.fromId });
    b.set(doc(db, 'users', r.from, 'friends', me), { nick, loginId: user.loginId });
    b.delete(doc(db, 'friendRequests', r.id));
    await b.commit();
  };

  const value: Ctx = {
    friends, incoming, outgoing, invites,
    pendingCount: incoming.length + invites.length,
    sendRequest: async raw => {
      const id = normId(raw);
      if (!id) throw new Error('친구의 아이디를 입력해 주세요');
      if (id === user.loginId) throw new Error('내 아이디예요');
      const snap = await getDoc(doc(db, 'usernames', id));
      if (!snap.exists()) throw new Error('그 아이디의 사용자를 찾지 못했어요');
      const t = snap.data() as { uid: string; nick?: string };
      const tNick = t.nick || id;
      if (friends.some(f => f.uid === t.uid)) throw new Error(`${tNick}님과는 이미 친구예요`);
      const theirs = incoming.find(r => r.from === t.uid);
      if (theirs) { await acceptReq(theirs); return `${tNick}님이 먼저 요청해서 바로 친구가 됐어요!`; }
      if (outgoing.some(r => r.to === t.uid)) throw new Error('이미 요청을 보냈어요. 수락을 기다려 주세요');
      await setDoc(doc(db, 'friendRequests', rid(me, t.uid)), { from: me, fromNick: nick, fromId: user.loginId, to: t.uid, toNick: tNick, toId: id, at: Date.now() });
      return `${tNick}님에게 친구 요청을 보냈어요`;
    },
    accept: acceptReq,
    dismissRequest: r => deleteDoc(doc(db, 'friendRequests', r.id)),
    removeFriend: async f => {
      const b = writeBatch(db);
      b.delete(doc(db, 'users', me, 'friends', f.uid));
      b.delete(doc(db, 'users', f.uid, 'friends', me));
      await b.commit();
    },
    inviteToRoom: (f, room) => setDoc(doc(db, 'users', f.uid, 'roomInvites', room.id), { roomId: room.id, roomName: room.name, code: room.code, fromNick: nick, at: Date.now() }),
    dismissInvite: i => deleteDoc(doc(db, 'users', me, 'roomInvites', i.id)),
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
