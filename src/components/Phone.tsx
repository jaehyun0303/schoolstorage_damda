import { useState } from 'react';
import { ago, useStore } from '../store';
import { useAuth } from '../auth';
import { useAddForm } from '../useAddForm';
import { FolderChips } from './FolderChips';
import { ManualTitle, PreviewStatus } from './Preview';
import { Thumb } from './Thumb';
import { Back, Home } from './icons';

export default function Phone() {
  const { videos } = useStore();
  const { user, logout } = useAuth();
  const [page, setPage] = useState<'add' | 'list'>('add');
  const [toast, setToast] = useState(false);
  const f = useAddForm(() => { setToast(true); setTimeout(() => setToast(false), 2500); });

  const head = (title: string, back?: () => void) => (
    <header style={{ height: 64, flex: 'none', display: 'flex', alignItems: 'center', gap: 8, margin: '0 -8px' }}>
      <button aria-label="뒤로" onClick={back} style={{ width: 44, height: 44, border: 0, background: 'transparent', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', visibility: back ? 'visible' : 'hidden' }}><Back /></button>
      <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, flex: 1 }}>{title}</h1>
      <span style={{ height: 30, padding: '0 12px', borderRadius: 15, background: '#E3F1EE', color: '#0B5A54', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginRight: 8 }}><Home s={14} c="#0B5A54" />집</span>
    </header>
  );
  const wrap = { minHeight: '100dvh', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column', padding: '0 20px 24px' } as const;
  const label = { fontSize: 13, fontWeight: 700, color: '#3C4745' } as const;

  if (page === 'list') return (
    <div style={wrap}>
      {head('저장한 영상', () => setPage('add'))}
      {videos.length === 0 && <p style={{ color: '#55605E', textAlign: 'center', marginTop: 40 }}>아직 저장한 영상이 없어요.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {videos.map(v => (
          <div key={v.id} style={{ display: 'flex', gap: 12, background: '#fff', border: '1px solid #E5E3DC', borderRadius: 16, padding: 10 }}>
            <div style={{ width: 110, flex: 'none', borderRadius: 10, overflow: 'hidden' }}><Thumb src={v.thumbnail} id={v.videoId} height={62} size={28} /></div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.35, maxHeight: 38, overflow: 'hidden' }}>{v.title}</div>
              <div style={{ marginTop: 4, fontSize: 12, color: '#55605E' }}>{v.folder} · {ago(v.savedAt)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={wrap}>
      {head('영상 추가', videos.length ? () => setPage('list') : undefined)}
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
      <input id="m" value={f.memo} onChange={e => f.setMemo(e.target.value)} placeholder="학교에서 볼 때 참고할 내용" style={{ height: 52, borderRadius: 14, border: '1.5px solid #D6D3C8', padding: '0 14px', fontSize: 15, outline: 'none', background: '#fff' }} />
      <div style={{ marginTop: 16, padding: '12px 14px', borderRadius: 14, background: '#F0F6F4', color: '#0B5A54', fontSize: 13, fontWeight: 500, lineHeight: 1.4 }}>저장하면 학교 디벗 보관함에도 바로 나타나요</div>
      <div style={{ flex: 1, minHeight: 16 }} />
      {toast && <div role="status" style={{ textAlign: 'center', color: '#0B5A54', fontWeight: 700, fontSize: 14, marginBottom: 10 }}>저장했어요 ✓</div>}
      <button onClick={f.save} disabled={!f.canSave} style={{ height: 56, borderRadius: 16, border: 0, background: '#0F766E', color: '#fff', fontSize: 16, fontWeight: 700, opacity: f.canSave ? 1 : 0.45 }}>보관함에 저장</button>
      <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4, fontSize: 13, color: '#55605E' }}>
        {user?.nick} 님 · <button onClick={logout} style={{ border: 0, background: 'none', color: '#0B5A54', fontSize: 13, minHeight: 44, padding: '0 6px' }}>로그아웃</button>
      </div>
    </div>
  );
}
