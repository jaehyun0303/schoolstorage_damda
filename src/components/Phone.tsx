import { useEffect, useState } from 'react';
import { ago, useStore } from '../store';
import { useAuth } from '../auth';
import { useRooms } from '../rooms';
import { useFriends } from '../friends';
import { FriendsView } from './Friends';
import { useAddForm } from '../useAddForm';
import { CreateRoomDialog, JoinDialog, RoomView } from './Rooms';
import { FolderChips } from './FolderChips';
import { ManualTitle, PreviewStatus } from './Preview';
import { Thumb } from './Thumb';
import { Home } from './icons';

type Tab = 'add' | 'list' | 'rooms' | 'friends';

export default function Phone() {
  const { videos } = useStore();
  const { user, logout } = useAuth();
  const { rooms, activeId, setActiveId, friendsOpen, openFriends } = useRooms();
  const { pendingCount } = useFriends();
  const [tab, setTab] = useState<Tab>('add');
  const [toast, setToast] = useState(false);
  const [dlg, setDlg] = useState<null | 'create' | 'join'>(null);
  const f = useAddForm(() => { setToast(true); setTimeout(() => setToast(false), 2500); });
  const room = rooms.find(r => r.id === activeId);
  useEffect(() => { if (activeId) setTab('rooms'); }, [activeId]);
  useEffect(() => { if (friendsOpen) setTab('friends'); }, [friendsOpen]); // 초대 링크로 참여하면 모임 탭으로

  const head = (title: string) => (
    <header style={{ height: 64, flex: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
      <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, flex: 1 }}>{title}</h1>
      <span style={{ height: 30, padding: '0 12px', borderRadius: 15, background: '#E3F1EE', color: '#0B5A54', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}><Home s={14} c="#0B5A54" />집</span>
    </header>
  );
  const wrap = { minHeight: '100dvh', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column', padding: '0 20px 92px' } as const;
  const label = { fontSize: 13, fontWeight: 700, color: '#3C4745' } as const;

  const nav = (
    <nav aria-label="메뉴" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, background: '#fff', borderTop: '1px solid #E5E3DC', display: 'flex', justifyContent: 'center', zIndex: 5 }}>
      <div style={{ display: 'flex', width: '100%', maxWidth: 480 }}>
        {([['add', '저장'], ['list', '내 목록'], ['rooms', '모임'], ['friends', '친구']] as const).map(([k, n]) => (
          <button key={k} onClick={() => { setTab(k); if (k === 'rooms') setActiveId(null); if (k === 'friends') openFriends(); }} aria-current={tab === k} style={{ flex: 1, height: 60, border: 0, background: 'none', fontSize: 14, fontWeight: tab === k ? 700 : 500, color: tab === k ? '#0F766E' : '#55605E', borderTop: tab === k ? '3px solid #0F766E' : '3px solid transparent' }}>{n}{k === 'friends' && pendingCount > 0 && <span aria-label={`새 알림 ${pendingCount}개`} style={{ marginLeft: 4, background: '#D9480F', color: '#fff', fontSize: 11, borderRadius: 9, padding: '1px 6px' }}>{pendingCount}</span>}</button>
        ))}
      </div>
    </nav>
  );

  let body;
  if (tab === 'friends') {
    body = <><div style={{ height: 24 }} /><FriendsView /></>;
  } else if (tab === 'list') {
    body = (
      <>
        {head('내 영상')}
        {videos.length === 0 && <p style={{ color: '#55605E', textAlign: 'center', marginTop: 40 }}>아직 저장한 영상이 없어요.</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {videos.map(v => (
            <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', gap: 12, background: '#fff', border: '1px solid #E5E3DC', borderRadius: 16, padding: 10, color: 'inherit' }}>
              <div style={{ width: 110, flex: 'none', borderRadius: 10, overflow: 'hidden' }}><Thumb src={v.thumbnail} id={v.videoId} height={62} size={28} /></div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.35, maxHeight: 38, overflow: 'hidden' }}>{v.title}</div>
                <div style={{ marginTop: 4, fontSize: 12, color: '#55605E' }}>{v.folder} · {ago(v.savedAt)}</div>
              </div>
            </a>
          ))}
        </div>
      </>
    );
  } else if (tab === 'rooms') {
    body = room ? (
      <>
        <button onClick={() => setActiveId(null)} style={{ alignSelf: 'flex-start', border: 0, background: 'none', color: '#55605E', fontSize: 14, minHeight: 56 }}>‹ 모임 목록</button>
        <RoomView key={room.id} room={room} />
      </>
    ) : (
      <>
        {head('모임')}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button onClick={() => setDlg('create')} style={{ flex: 1, height: 48, borderRadius: 14, border: 0, background: '#0F766E', color: '#fff', fontSize: 15, fontWeight: 700 }}>＋ 새 모임</button>
          <button onClick={() => setDlg('join')} style={{ flex: 1, height: 48, borderRadius: 14, border: '1.5px solid #D6D3C8', background: '#fff', color: '#3C4745', fontSize: 15, fontWeight: 500 }}>코드로 참여</button>
        </div>
        {rooms.length === 0 && <p style={{ color: '#55605E', textAlign: 'center', marginTop: 30, lineHeight: 1.7 }}>친구와 같이 영상을 모으는<br />모임을 만들어 보세요.</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {rooms.map(r => (
            <button key={r.id} onClick={() => setActiveId(r.id)} style={{ textAlign: 'left', background: '#fff', border: '1px solid #E5E3DC', borderRadius: 16, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 16, fontWeight: 700 }}>{r.name}</span>
              <span style={{ fontSize: 13, color: '#55605E' }}>{r.memberIds.length}명 ›</span>
            </button>
          ))}
        </div>
      </>
    );
  } else {
    body = (
      <>
        {head('영상 추가')}
        <label htmlFor="u" style={{ ...label, marginBottom: 8 }}>유튜브 링크</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input id="u" value={f.url} onChange={e => f.setUrl(e.target.value)} inputMode="url" placeholder="https://youtu.be/..." style={{ flex: 1, minWidth: 0, height: 52, borderRadius: 14, border: '1.5px solid #0F766E', padding: '0 14px', fontSize: 15, outline: 'none', background: '#fff' }} />
          <button onClick={f.paste} style={{ flex: 'none', height: 52, padding: '0 16px', borderRadius: 14, border: 0, background: '#E3F1EE', color: '#0B5A54', fontSize: 14, fontWeight: 700 }}>붙여넣기</button>
        </div>
        <PreviewStatus f={f} />
        <div style={{ marginTop: 16, background: '#fff', border: '1px solid #E5E3DC', borderRadius: 18, overflow: 'hidden' }}>
          <Thumb src={f.info?.thumbnail} id={f.videoId ?? 'x'} height={150} />
          <div style={{ padding: '12px 16px 14px' }}>
            <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4 }}>{f.info?.title ?? '영상 제목이 자동으로 채워져요'}</div>
            <div style={{ marginTop: 2, fontSize: 13, color: '#55605E' }}>{f.info?.channel ?? '채널 이름'}</div>
          </div>
        </div>
        <ManualTitle f={f} />
        <div style={{ ...label, margin: '16px 0 8px' }}>저장할 폴더</div>
        <FolderChips value={f.folder} onPick={f.setFolder} padX={14} />
        <label htmlFor="m" style={{ ...label, margin: '16px 0 8px' }}>메모 (선택)</label>
        <input id="m" value={f.memo} onChange={e => f.setMemo(e.target.value)} placeholder="나중에 볼 때 참고할 내용" style={{ height: 52, borderRadius: 14, border: '1.5px solid #D6D3C8', padding: '0 14px', fontSize: 15, outline: 'none', background: '#fff' }} />
        <div style={{ flex: 1, minHeight: 16 }} />
        {toast && <div role="status" style={{ textAlign: 'center', color: '#0B5A54', fontWeight: 700, fontSize: 14, margin: '10px 0' }}>저장했어요 ✓</div>}
        <button onClick={f.save} disabled={!f.canSave} style={{ height: 56, borderRadius: 16, border: 0, background: '#0F766E', color: '#fff', fontSize: 16, fontWeight: 700, opacity: f.canSave ? 1 : 0.45 }}>보관함에 저장</button>
        <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4, fontSize: 13, color: '#55605E' }}>
          {user?.nick} 님 · <button onClick={logout} style={{ border: 0, background: 'none', color: '#0B5A54', fontSize: 13, minHeight: 44, padding: '0 6px' }}>로그아웃</button>
        </div>
      </>
    );
  }

  return (
    <div style={wrap}>
      {body}
      {nav}
      {dlg === 'create' && <CreateRoomDialog onClose={() => setDlg(null)} />}
      {dlg === 'join' && <JoinDialog onClose={() => setDlg(null)} />}
    </div>
  );
}
