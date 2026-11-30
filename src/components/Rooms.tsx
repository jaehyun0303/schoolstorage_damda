import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useAuth } from '../auth';
import { useFriends } from '../friends';
import {
  addComment, addRoomVideo, deleteComment, inviteLink, normCode, removeRoomVideo, toggleReaction, toggleWatched,
  useComments, useRoomVideos, useRooms,
} from '../rooms';
import { ago } from '../store';
import { EMOJIS, type Room, type RoomVideo } from '../types';
import { AddModal } from './AddModal';
import { Thumb } from './Thumb';
import { Close, Plus } from './icons';
import { ghostBtn, iconBtn, modal, overlay, primaryBtn, textField } from './ui';

const errMsg = (e: unknown) => ((e as { code?: string }).code === 'permission-denied' ? '권한이 없어요 (Firestore 규칙을 최신으로 게시했는지 확인해 주세요)' : (e as Error).message || '문제가 생겼어요');

function Dialog({ title, onClose, children, w = 440 }: { title: string; onClose: () => void; children: React.ReactNode; w?: number }) {
  return (
    <div style={overlay} onClick={onClose}>
      <div role="dialog" aria-label={title} onClick={e => e.stopPropagation()} style={{ ...modal, maxWidth: w, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} aria-label="닫기" style={iconBtn}><Close /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CreateRoomDialog({ onClose }: { onClose: () => void }) {
  const { createRoom, setActiveId } = useRooms();
  const [name, setName] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const go = async () => {
    if (!name.trim()) return;
    setBusy(true); setErr('');
    try { setActiveId(await createRoom(name.trim())); onClose(); } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <Dialog title="새 모임 만들기" onClose={onClose}>
      <label htmlFor="rn" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#3C4745', marginBottom: 8 }}>모임 이름</label>
      <input id="rn" autoFocus value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && go()} placeholder="예: 우리반 게임 모임" maxLength={30} style={textField} />
      {err && <p role="alert" className="err" style={{ marginTop: 12 }}>{err}</p>}
      <button onClick={go} disabled={!name.trim() || busy} style={{ ...primaryBtn, width: '100%', height: 52, marginTop: 20, opacity: !name.trim() || busy ? 0.5 : 1 }}>만들기</button>
    </Dialog>
  );
}

// 코드 입력 또는 초대 링크로 들어왔을 때 공통으로 쓰는 참여 창
export function JoinDialog({ initialCode = '', onClose }: { initialCode?: string; onClose: () => void }) {
  const { preview, join, setActiveId } = useRooms();
  const [code, setCode] = useState(initialCode);
  const [found, setFound] = useState<{ roomId: string; name: string } | null | 'none'>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const c = normCode(code);
  useEffect(() => {
    setFound(null);
    if (c.length < 6) return;
    let alive = true;
    preview(c).then(p => { if (alive) setFound(p ?? 'none'); }, e => { if (alive) { setErr(errMsg(e)); setFound('none'); } });
    return () => { alive = false; };
  }, [c]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => {
    setBusy(true); setErr('');
    try { setActiveId(await join(c)); onClose(); } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <Dialog title="모임에 참여하기" onClose={onClose}>
      <label htmlFor="jc" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#3C4745', marginBottom: 8 }}>초대 코드</label>
      <input id="jc" autoFocus value={code} onChange={e => setCode(e.target.value)} placeholder="6자리 코드" autoCapitalize="characters" style={{ ...textField, letterSpacing: 4, fontWeight: 700, fontSize: 20, textTransform: 'uppercase' }} />
      <div role="status" style={{ minHeight: 44, marginTop: 14 }}>
        {found && found !== 'none' && <div style={{ padding: '12px 14px', borderRadius: 12, background: '#E3F1EE', color: '#0B5A54', fontWeight: 700 }}>‘{found.name}’ 모임이에요</div>}
        {found === 'none' && !err && <div style={{ color: '#B4412F', fontSize: 14 }}>이 코드의 모임을 찾지 못했어요</div>}
      </div>
      {err && <p role="alert" className="err">{err}</p>}
      <button onClick={go} disabled={!found || found === 'none' || busy} style={{ ...primaryBtn, width: '100%', height: 52, marginTop: 8, opacity: !found || found === 'none' || busy ? 0.5 : 1 }}>참여하기</button>
    </Dialog>
  );
}

export function InviteDialog({ room, onClose }: { room: Room; onClose: () => void }) {
  const link = inviteLink(room.code);
  const [qr, setQr] = useState(''); const [copied, setCopied] = useState('');
  useEffect(() => { QRCode.toDataURL(link, { margin: 1, width: 280, color: { dark: '#0B3B38', light: '#ffffff' } }).then(setQr, () => {}); }, [link]);
  const copy = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1800); } catch { window.prompt('복사해서 보내 주세요', text); }
  };
  const canShare = typeof navigator.share === 'function';
  const { friends, inviteToRoom } = useFriends();
  const [sent, setSent] = useState<Record<string, boolean>>({});
  return (
    <Dialog title="친구 초대하기" onClose={onClose}>
      <p style={{ margin: '0 0 14px', color: '#55605E', fontSize: 14 }}>‘{room.name}’ 모임에 친구를 불러요. 아래 세 가지 중 편한 방법을 쓰세요.</p>
      <div style={{ textAlign: 'center', padding: 16, borderRadius: 16, background: '#F6F5F1' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#55605E' }}>초대 코드</div>
        <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: 8, color: '#0B5A54', margin: '6px 0 10px' }}>{room.code}</div>
        <button onClick={() => copy(room.code, '코드')} style={{ ...ghostBtn, height: 40, fontSize: 14 }}>{copied === '코드' ? '복사했어요 ✓' : '코드 복사'}</button>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
        <button onClick={() => copy(link, '링크')} style={{ ...primaryBtn, flex: 1 }}>{copied === '링크' ? '복사했어요 ✓' : '초대 링크 복사'}</button>
        {canShare && <button onClick={() => navigator.share({ title: '담다 모임 초대', text: `‘${room.name}’ 모임에 놀러 와!`, url: link }).catch(() => {})} style={ghostBtn}>공유</button>}
      </div>
      {friends.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#3C4745', marginBottom: 8 }}>친구에게 바로 보내기</div>
          {friends.filter(f => !room.memberIds.includes(f.uid)).map(f => (
            <div key={f.uid} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0' }}>
              <span style={{ flex: 1 }}>{f.nick} <span style={{ color: '#55605E', fontSize: 13 }}>@{f.loginId}</span></span>
              <button disabled={sent[f.uid]} onClick={() => inviteToRoom(f, room).then(() => setSent(p => ({ ...p, [f.uid]: true })), e => alert(errMsg(e)))} style={{ ...ghostBtn, height: 38, padding: '0 14px', fontSize: 14 }}>{sent[f.uid] ? '보냄 ✓' : '초대'}</button>
            </div>
          ))}
        </div>
      )}
      {qr && <div style={{ textAlign: 'center', marginTop: 16 }}><img src={qr} alt={`${room.name} 초대 QR 코드`} width={200} height={200} style={{ borderRadius: 12, border: '1px solid #E5E3DC' }} /><div style={{ fontSize: 12, color: '#55605E', marginTop: 6 }}>QR을 카메라로 비추면 바로 참여해요</div></div>}
    </Dialog>
  );
}

// 초대 링크(?join=코드)로 들어온 사람에게 한 번 물어보는 창
export function JoinFromLink() {
  const [code, setCode] = useState(() => { try { return sessionStorage.getItem('damda.join') || ''; } catch { return ''; } });
  if (!code) return null;
  const done = () => { try { sessionStorage.removeItem('damda.join'); } catch { /* 무시 */ } setCode(''); };
  return <JoinDialog initialCode={code} onClose={done} />;
}

const Pill = ({ children, on }: { children: React.ReactNode; on?: boolean }) => (
  <span style={{ height: 26, padding: '0 10px', borderRadius: 13, background: on ? '#E3F1EE' : '#F0EEE7', color: on ? '#0B5A54' : '#3C4745', fontSize: 12, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 4 }}>{children}</span>
);

export function RoomView({ room }: { room: Room }) {
  const { user } = useAuth();
  const { leave, remove } = useRooms();
  const { videos, loading } = useRoomVideos(room.id);
  const [addOpen, setAddOpen] = useState(false); const [inviteOpen, setInviteOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const me = user!;
  const isOwner = room.ownerId === me.id;
  const members = Object.entries(room.memberNicks);
  const cur = videos.find(v => v.id === openId);

  const exit = async () => {
    try {
      if (isOwner) { if (confirm(`‘${room.name}’ 모임을 삭제할까요? 모두에게서 사라져요.`)) await remove(room); }
      else if (confirm('이 모임에서 나갈까요?')) await leave(room);
    } catch (e) { alert(errMsg(e)); }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>{room.name}</h1>
          <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {members.map(([id, n]) => <Pill key={id} on={id === me.id}>{n}{id === room.ownerId ? ' 👑' : ''}</Pill>)}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setInviteOpen(true)} style={{ ...ghostBtn, height: 44, padding: '0 16px' }}>초대</button>
          <button onClick={() => setAddOpen(true)} style={{ ...primaryBtn, height: 44, padding: '0 16px 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}><Plus />영상 담기</button>
        </div>
      </div>

      {loading ? <p style={{ color: '#55605E', marginTop: 40, textAlign: 'center' }}>불러오는 중…</p>
        : videos.length === 0 ? (
          <div style={{ marginTop: 48, textAlign: 'center', color: '#55605E', lineHeight: 1.7 }}>
            아직 담긴 영상이 없어요.<br />첫 영상을 담고 친구를 초대해 보세요.
          </div>
        ) : (
          <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: 18 }}>
            {videos.map(v => {
              const watched = Object.keys(v.watchedBy).length;
              const counts = EMOJIS.map(e => [e, Object.values(v.reactions).filter(x => x === e).length] as const).filter(([, n]) => n > 0);
              return (
                <button key={v.id} onClick={() => setOpenId(v.id)} style={{ textAlign: 'left', border: '1px solid #E5E3DC', borderRadius: 18, background: '#fff', padding: 0, overflow: 'hidden', display: 'block' }}>
                  <Thumb src={v.thumbnail} id={v.videoId} height={140} />
                  <div style={{ padding: '12px 14px 14px' }}>
                    <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4, height: 42, overflow: 'hidden' }}>{v.title}</div>
                    <div style={{ marginTop: 6, fontSize: 13, color: '#0B5A54', fontWeight: 500 }}>{v.addedByNick} · {ago(v.savedAt)}</div>
                    {v.memo && <div style={{ marginTop: 6, fontSize: 13, color: '#3C4745', background: '#F6F5F1', borderRadius: 10, padding: '6px 10px' }}>“{v.memo}”</div>}
                    <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 26 }}>
                      <span style={{ display: 'flex', gap: 6, fontSize: 13 }}>{counts.map(([e, n]) => <span key={e}>{e}{n}</span>)}</span>
                      <Pill on={!!v.watchedBy[me.id]}>{v.watchedBy[me.id] ? '✓ 봤어요' : `${watched}/${members.length} 봄`}</Pill>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

      <div style={{ marginTop: 32, textAlign: 'center' }}>
        <button onClick={exit} style={{ border: 0, background: 'none', color: '#8A4A3F', fontSize: 13, minHeight: 44 }}>{isOwner ? '모임 삭제' : '모임 나가기'}</button>
      </div>

      {addOpen && <AddModal mode="room" onClose={() => setAddOpen(false)} onAdd={v => addRoomVideo(room.id, v, me.id, me.nick || '친구').catch(e => alert(errMsg(e)))} />}
      {inviteOpen && <InviteDialog room={room} onClose={() => setInviteOpen(false)} />}
      {cur && <RoomVideoDetail room={room} v={cur} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function RoomVideoDetail({ room, v, onClose }: { room: Room; v: RoomVideo; onClose: () => void }) {
  const { user } = useAuth();
  const me = user!;
  const comments = useComments(room.id, v.id);
  const [text, setText] = useState('');
  const mine = v.addedBy === me.id;
  const watchers = Object.keys(v.watchedBy).map(id => room.memberNicks[id]).filter(Boolean);
  const run = (p: Promise<unknown>) => p.catch(e => alert(errMsg(e)));
  const send = () => { const t = text.trim(); if (!t) return; setText(''); run(addComment(room.id, v.id, me.id, me.nick || '친구', t)); };

  return (
    <div style={overlay} onClick={onClose}>
      <div role="dialog" aria-label="영상 보기" onClick={e => e.stopPropagation()} style={{ ...modal, maxWidth: 680, padding: 20 }}>
        <div style={{ borderRadius: 14, overflow: 'hidden' }}><Thumb src={v.thumbnail} id={v.videoId} height={260} size={60} /></div>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginTop: 14 }}>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, lineHeight: 1.35 }}>{v.title}</h2>
            <div style={{ marginTop: 4, fontSize: 14, color: '#55605E' }}>{[v.channel, `${v.addedByNick}님이 ${ago(v.savedAt)} 담음`].filter(Boolean).join(' · ')}</div>
            {v.memo && <div style={{ marginTop: 8, fontSize: 14, background: '#F6F5F1', borderRadius: 10, padding: '8px 12px' }}>“{v.memo}”</div>}
          </div>
          <button onClick={onClose} aria-label="닫기" style={iconBtn}><Close /></button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
          {EMOJIS.map(e => {
            const n = Object.values(v.reactions).filter(x => x === e).length;
            const on = v.reactions[me.id] === e;
            return <button key={e} aria-pressed={on} onClick={() => run(toggleReaction(room.id, v, me.id, e))} style={{ height: 44, padding: '0 14px', borderRadius: 22, border: '1.5px solid', borderColor: on ? '#0F766E' : '#D6D3C8', background: on ? '#E3F1EE' : '#fff', fontSize: 16 }}>{e}{n > 0 && <span style={{ fontSize: 13, marginLeft: 6, color: '#3C4745' }}>{n}</span>}</button>;
          })}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <a href={v.url} target="_blank" rel="noopener noreferrer" style={{ ...primaryBtn, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>원본 링크 열기</a>
          <button aria-pressed={!!v.watchedBy[me.id]} onClick={() => run(toggleWatched(room.id, v, me.id))} style={{ ...ghostBtn, borderColor: v.watchedBy[me.id] ? '#0F766E' : '#D6D3C8', background: v.watchedBy[me.id] ? '#E3F1EE' : '#fff', color: v.watchedBy[me.id] ? '#0B5A54' : '#3C4745', fontWeight: 700 }}>{v.watchedBy[me.id] ? '✓ 봤어요' : '봤어요'}</button>
        </div>
        <div style={{ marginTop: 8, fontSize: 13, color: '#55605E' }}>{watchers.length ? `본 사람: ${watchers.join(', ')}` : '아직 아무도 안 봤어요'}</div>

        <div style={{ marginTop: 16, borderTop: '1px solid #E5E3DC', paddingTop: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#3C4745', marginBottom: 8 }}>댓글 {comments.length}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 180, overflow: 'auto' }}>
            {comments.map(c => (
              <div key={c.id} style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{c.nick}</span>
                <span style={{ fontSize: 14, flex: 1, wordBreak: 'break-word' }}>{c.text}</span>
                {c.uid === me.id && <button aria-label="댓글 삭제" onClick={() => run(deleteComment(room.id, v.id, c.id))} style={{ border: 0, background: 'none', color: '#8A8F8D', fontSize: 12, minHeight: 32 }}>삭제</button>}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input aria-label="댓글" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="한마디 남기기" maxLength={200} style={{ ...textField, flex: 1, minWidth: 0, height: 46 }} />
            <button onClick={send} style={{ ...primaryBtn, height: 46 }}>등록</button>
          </div>
        </div>
        {mine && <button onClick={() => { if (confirm('이 영상을 모임에서 삭제할까요?')) { run(removeRoomVideo(room.id, v.id)); onClose(); } }} style={{ ...ghostBtn, width: '100%', marginTop: 14 }}>내가 담은 영상 삭제</button>}
      </div>
    </div>
  );
}
