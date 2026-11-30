import { useState } from 'react';
import { useFriends, type Friend } from '../friends';
import { useRooms } from '../rooms';
import { Close } from './icons';
import { ghostBtn, iconBtn, modal, overlay, primaryBtn, textField } from './ui';

const errMsg = (e: unknown) => ((e as { code?: string }).code === 'permission-denied' ? '권한이 없어요 (Firestore 규칙을 최신으로 게시했는지 확인해 주세요)' : (e as Error).message || '문제가 생겼어요');
const Avatar = ({ n }: { n: string }) => <span style={{ width: 40, height: 40, borderRadius: 14, background: '#CFE8E3', color: '#0B5A54', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{(n || '?').slice(0, 1)}</span>;
const Row = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: '1px solid #E5E3DC', borderRadius: 16, padding: '10px 14px' }}>{children}</div>;
const Sec = ({ t, n }: { t: string; n?: number }) => <h2 style={{ margin: '26px 0 10px', fontSize: 14, fontWeight: 700, color: '#3C4745' }}>{t}{n ? ` ${n}` : ''}</h2>;

export function AddFriendDialog({ onClose }: { onClose: () => void }) {
  const { sendRequest } = useFriends();
  const [id, setId] = useState(''); const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const go = async () => {
    setBusy(true); setMsg(null);
    try { setMsg({ ok: true, t: await sendRequest(id) }); setId(''); } catch (e) { setMsg({ ok: false, t: errMsg(e) }); }
    setBusy(false);
  };
  return (
    <div style={overlay} onClick={onClose}>
      <div role="dialog" aria-label="친구 추가" onClick={e => e.stopPropagation()} style={{ ...modal, maxWidth: 440, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>친구 추가</h2>
          <button onClick={onClose} aria-label="닫기" style={iconBtn}><Close /></button>
        </div>
        <label htmlFor="fid" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#3C4745', marginBottom: 8 }}>친구의 아이디</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input id="fid" autoFocus value={id} onChange={e => setId(e.target.value)} onKeyDown={e => e.key === 'Enter' && go()} placeholder="로그인 아이디" autoCapitalize="none" style={{ ...textField, flex: 1, minWidth: 0 }} />
          <button onClick={go} disabled={!id.trim() || busy} style={{ ...primaryBtn, height: 50, opacity: !id.trim() || busy ? 0.5 : 1 }}>요청</button>
        </div>
        <div role="status" style={{ minHeight: 24, marginTop: 12, fontSize: 14, fontWeight: 500, color: msg?.ok ? '#067647' : '#B4412F' }}>{msg?.t}</div>
      </div>
    </div>
  );
}

export function FriendsView() {
  const { friends, incoming, outgoing, invites, accept, dismissRequest, removeFriend, dismissInvite } = useFriends();
  const { join, setActiveId } = useRooms();
  const [addOpen, setAddOpen] = useState(false);
  const run = (p: Promise<unknown>) => p.catch(e => alert(errMsg(e)));
  const goRoom = async (i: (typeof invites)[number]) => {
    try { const id = await join(i.code); await dismissInvite(i); setActiveId(id); } catch (e) { alert(errMsg(e)); }
  };
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>친구</h1>
        <button onClick={() => setAddOpen(true)} style={{ ...primaryBtn, height: 44 }}>＋ 친구 추가</button>
      </div>

      {invites.length > 0 && <>
        <Sec t="모임 초대" n={invites.length} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {invites.map(i => (
            <Row key={i.id}>
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 700 }}>{i.roomName}</div><div style={{ fontSize: 13, color: '#55605E' }}>{i.fromNick}님이 초대했어요</div></div>
              <button onClick={() => goRoom(i)} style={{ ...primaryBtn, height: 40, padding: '0 14px' }}>참여</button>
              <button onClick={() => run(dismissInvite(i))} style={{ ...ghostBtn, height: 40, padding: '0 14px' }}>거절</button>
            </Row>
          ))}
        </div>
      </>}

      {incoming.length > 0 && <>
        <Sec t="받은 친구 요청" n={incoming.length} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {incoming.map(r => (
            <Row key={r.id}>
              <Avatar n={r.fromNick} />
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 700 }}>{r.fromNick}</div><div style={{ fontSize: 13, color: '#55605E' }}>@{r.fromId}</div></div>
              <button onClick={() => run(accept(r))} style={{ ...primaryBtn, height: 40, padding: '0 14px' }}>수락</button>
              <button onClick={() => run(dismissRequest(r))} style={{ ...ghostBtn, height: 40, padding: '0 14px' }}>거절</button>
            </Row>
          ))}
        </div>
      </>}

      <Sec t="내 친구" n={friends.length} />
      {friends.length === 0 ? <p style={{ color: '#55605E', lineHeight: 1.7 }}>아직 친구가 없어요.<br />‘친구 추가’에서 친구의 아이디를 입력해 요청을 보내 보세요.</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {friends.map((f: Friend) => (
            <Row key={f.uid}>
              <Avatar n={f.nick} />
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 700 }}>{f.nick}</div><div style={{ fontSize: 13, color: '#55605E' }}>@{f.loginId}</div></div>
              <button onClick={() => { if (confirm(`${f.nick}님을 친구에서 삭제할까요?`)) run(removeFriend(f)); }} style={{ border: 0, background: 'none', color: '#8A4A3F', fontSize: 13, minHeight: 44, padding: '0 6px' }}>삭제</button>
            </Row>
          ))}
        </div>
      )}

      {outgoing.length > 0 && <>
        <Sec t="보낸 요청" n={outgoing.length} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {outgoing.map(r => (
            <Row key={r.id}>
              <Avatar n={r.toNick} />
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 700 }}>{r.toNick}</div><div style={{ fontSize: 13, color: '#55605E' }}>수락을 기다리는 중</div></div>
              <button onClick={() => run(dismissRequest(r))} style={{ ...ghostBtn, height: 40, padding: '0 14px' }}>취소</button>
            </Row>
          ))}
        </div>
      </>}
      {addOpen && <AddFriendDialog onClose={() => setAddOpen(false)} />}
    </div>
  );
}
