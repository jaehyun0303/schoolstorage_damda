import { useMemo, useState } from 'react';
import { FOLDERS, type Folder, type Video } from '../types';
import { ago, useStore } from '../store';
import { useAuth } from '../auth';
import { useRooms } from '../rooms';
import { useFriends } from '../friends';
import { FriendsView } from './Friends';
import { AddModal } from './AddModal';
import { CreateRoomDialog, JoinDialog, RoomView } from './Rooms';
import { iconBtn, modal, overlay } from './ui';
import { Thumb } from './Thumb';
import { Check, Close, Desk, Home, Logo, Plus, Search } from './icons';

const line = '#E5E3DC';

export default function School() {
  const { videos, remove, update } = useStore();
  const { user, logout } = useAuth();
  const [folder, setFolder] = useState<'전체' | Folder>('전체');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const { rooms, activeId, setActiveId, friendsOpen, openFriends } = useRooms();
  const { pendingCount } = useFriends();
  const [dlg, setDlg] = useState<null | 'create' | 'join'>(null);
  const room = rooms.find(r => r.id === activeId);

  const shown = useMemo(() => videos.filter(v =>
    (folder === '전체' || v.folder === folder) &&
    (!q.trim() || (v.title + v.channel + v.memo + v.summary).toLowerCase().includes(q.trim().toLowerCase()))), [videos, folder, q]);
  const cur = videos.find(v => v.id === openId);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F6F5F1' }}>
      <aside style={{ width: 264, flex: 'none', background: '#fff', borderRight: `1px solid ${line}`, padding: '24px 16px', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 8px 24px' }}>
          <div style={{ width: 42, height: 42, borderRadius: 13, background: '#0F766E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Logo /></div>
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.4 }}>담다</span>
        </div>
        <div style={{ padding: '0 8px 8px', fontSize: 12, fontWeight: 700, color: '#55605E', letterSpacing: 0.3 }}>폴더</div>
        {(['전체', ...FOLDERS] as const).map(n => {
          const on = !room && !friendsOpen && folder === n;
          const count = n === '전체' ? videos.length : videos.filter(v => v.folder === n).length;
          return (
            <button key={n} onClick={() => { setFolder(n); setActiveId(null); }} style={{ width: '100%', height: 46, border: 0, borderRadius: 12, padding: '0 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 15, marginBottom: 2,
              background: on ? '#E3F1EE' : 'transparent', color: on ? '#0B5A54' : '#16201F', fontWeight: on ? 700 : 500 }}>
              <span>{n}</span><span style={{ fontSize: 13, color: '#55605E' }}>{count}</span>
            </button>
          );
        })}
        <button onClick={openFriends} style={{ width: '100%', height: 46, border: 0, borderRadius: 12, padding: '0 12px', marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 15, background: friendsOpen ? '#E3F1EE' : 'transparent', color: friendsOpen ? '#0B5A54' : '#16201F', fontWeight: friendsOpen ? 700 : 500 }}>
          <span>친구</span>
          {pendingCount > 0 && <span aria-label={`새 알림 ${pendingCount}개`} style={{ minWidth: 22, height: 22, borderRadius: 11, background: '#D9480F', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px' }}>{pendingCount}</span>}
        </button>
        <div style={{ padding: '10px 8px 8px', fontSize: 12, fontWeight: 700, color: '#55605E', letterSpacing: 0.3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>모임</span>
          <span style={{ display: 'flex', gap: 2 }}>
            <button onClick={() => setDlg('join')} style={{ border: 0, background: 'none', color: '#0B5A54', fontSize: 12, fontWeight: 700, minHeight: 32, padding: '0 6px' }}>코드 입력</button>
            <button onClick={() => setDlg('create')} aria-label="새 모임 만들기" style={{ border: 0, background: '#E3F1EE', color: '#0B5A54', fontSize: 14, fontWeight: 700, borderRadius: 8, width: 32, height: 32 }}>＋</button>
          </span>
        </div>
        <div style={{ overflow: 'auto', minHeight: 0 }}>
          {rooms.length === 0 && <div style={{ padding: '4px 12px', fontSize: 13, color: '#55605E', lineHeight: 1.5 }}>친구와 같이 쓰는 모임을 만들어 보세요.</div>}
          {rooms.map(r => {
            const on = r.id === activeId;
            return (
              <button key={r.id} onClick={() => setActiveId(r.id)} style={{ width: '100%', height: 46, border: 0, borderRadius: 12, padding: '0 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 15, marginBottom: 2, background: on ? '#E3F1EE' : 'transparent', color: on ? '#0B5A54' : '#16201F', fontWeight: on ? 700 : 500 }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</span>
                <span style={{ fontSize: 13, color: '#55605E', flex: 'none', marginLeft: 8 }}>{r.memberIds.length}명</span>
              </button>
            );
          })}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 14px', fontSize: 14 }}>
          <span style={{ fontWeight: 700 }}>{user?.nick}</span>
          <button onClick={logout} style={{ border: 0, background: 'none', color: '#55605E', fontSize: 13, minHeight: 44, padding: '0 4px' }}>로그아웃</button>
        </div>
        <div style={{ background: '#F0F6F4', borderRadius: 16, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0B5A54', marginBottom: 12 }}>집 ↔ 학교 자동 동기화</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Home /></div>
            <div style={{ flex: 1, height: 0, borderTop: '2px dashed #7FB8B1' }} />
            <div style={{ width: 40, height: 40, borderRadius: 12, background: '#0F766E', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Desk /></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: '#55605E' }}><span>집</span><span style={{ color: '#0B5A54', fontWeight: 700 }}>지금 여기 (학교)</span></div>
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 0, padding: '28px 32px 40px' }}>
        {friendsOpen ? <FriendsView /> : room ? <RoomView key={room.id} room={room} /> : <>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <label htmlFor="s" className="sr-only">영상 검색</label>
          <div style={{ flex: 1, height: 48, borderRadius: 14, background: '#fff', border: '1px solid #E1DFD6', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px' }}>
            <Search />
            <input id="s" value={q} onChange={e => setQ(e.target.value)} placeholder="저장한 영상 검색" style={{ flex: 1, border: 0, outline: 'none', background: 'transparent', fontSize: 15, minWidth: 0 }} />
          </div>
          <button onClick={() => setAddOpen(true)} style={{ height: 48, padding: '0 20px 0 14px', borderRadius: 14, border: 0, background: '#0F766E', color: '#fff', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><Plus />링크 추가</button>
        </div>

        <div style={{ marginTop: 22, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>{folder === '전체' ? '전체 영상' : folder}</h1>
            <div style={{ marginTop: 4, fontSize: 14, color: '#55605E' }}>저장한 영상 {videos.length}개</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 18, background: '#E3F1EE', color: '#0B5A54', fontSize: 13, fontWeight: 700 }}><Check />학교 디벗에서 보는 중</div>
        </div>

        {shown.length === 0 ? (
          <div style={{ marginTop: 60, textAlign: 'center', color: '#55605E', fontSize: 15, lineHeight: 1.7 }}>
            {videos.length === 0 ? <>아직 저장한 영상이 없어요.<br />오른쪽 위 ‘링크 추가’로 담아 보세요.</> : '찾는 영상이 없어요.'}
          </div>
        ) : (
          <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 20 }}>
            {shown.map(v => (
              <button key={v.id} onClick={() => setOpenId(v.id)} style={{ textAlign: 'left', border: `1px solid ${line}`, borderRadius: 18, background: '#fff', padding: 0, overflow: 'hidden', display: 'block' }}>
                <Thumb src={v.thumbnail} id={v.videoId} height={150} dur={v.duration} />
                <div style={{ padding: '14px 16px 16px' }}>
                  <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4, height: 42, overflow: 'hidden' }}>{v.title}</div>
                  <div style={{ marginTop: 6, fontSize: 13, color: '#55605E' }}>{v.channel || ' '}</div>
                  <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ height: 26, padding: '0 10px', borderRadius: 13, background: '#F0EEE7', color: '#3C4745', fontSize: 12, fontWeight: 500, display: 'flex', alignItems: 'center' }}>{v.folder}</span>
                    <span style={{ fontSize: 12, color: '#55605E' }}>{ago(v.savedAt)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
        </>}
      </main>

      {cur && <Detail v={cur} onClose={() => setOpenId(null)} onDelete={() => { if (confirm('보관함에서 삭제할까요?')) { remove(cur.id); setOpenId(null); } }} onChange={p => update(cur.id, p)} />}
      {addOpen && <AddModal onClose={() => setAddOpen(false)} />}
      {dlg === 'create' && <CreateRoomDialog onClose={() => setDlg(null)} />}
      {dlg === 'join' && <JoinDialog onClose={() => setDlg(null)} />}
    </div>
  );
}

function Detail({ v, onClose, onDelete, onChange }: { v: Video; onClose: () => void; onDelete: () => void; onChange: (p: Partial<Video>) => void }) {
  const field = { width: '100%', borderRadius: 12, border: '1.5px solid #D6D3C8', padding: '0 14px', fontSize: 14, outline: 'none' } as const;
  return (
    <div style={overlay} onClick={onClose}>
      <div role="dialog" aria-label="영상 보기" onClick={e => e.stopPropagation()} style={{ ...modal, width: 760, padding: 20 }}>
        <div style={{ borderRadius: 14, overflow: 'hidden' }}><Thumb src={v.thumbnail} id={v.videoId} height={320} size={68} dur={v.duration} /></div>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginTop: 16 }}>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, lineHeight: 1.35 }}>{v.title}</h2>
            <div style={{ marginTop: 4, fontSize: 14, color: '#55605E' }}>{[v.channel, v.folder, `${ago(v.savedAt)} 저장`].filter(Boolean).join(' · ')}</div>
          </div>
          <button onClick={onClose} aria-label="닫기" style={iconBtn}><Close /></button>
        </div>
        <label htmlFor="memo" className="sr-only">메모</label>
        <input id="memo" value={v.memo} onChange={e => onChange({ memo: e.target.value })} placeholder="메모를 남겨 보세요 (선택)" style={{ ...field, height: 46, marginTop: 14 }} />
        <label htmlFor="sum" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#3C4745', margin: '14px 0 6px' }}>요약 노트</label>
        <textarea id="sum" value={v.summary} onChange={e => onChange({ summary: e.target.value })} placeholder="영상 내용을 내 말로 정리해 두면, 영상이 안 열리는 곳에서도 볼 수 있어요" rows={4} style={{ ...field, padding: '12px 14px', lineHeight: 1.5, resize: 'vertical' }} />
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <a href={v.url} target="_blank" rel="noopener noreferrer" style={{ flex: 1, height: 48, borderRadius: 12, background: '#0F766E', color: '#fff', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>원본 링크 열기</a>
          <button onClick={onDelete} style={{ height: 48, padding: '0 20px', borderRadius: 12, border: '1.5px solid #D6D3C8', background: '#fff', color: '#3C4745', fontSize: 15, fontWeight: 500 }}>보관함에서 삭제</button>
        </div>
      </div>
    </div>
  );
}
