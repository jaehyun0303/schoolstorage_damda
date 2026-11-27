import type { NewVideo } from '../types';
import { useAddForm } from '../useAddForm';
import { FolderChips } from './FolderChips';
import { ManualTitle, PreviewStatus } from './Preview';
import { Thumb } from './Thumb';
import { Close } from './icons';
import { iconBtn, modal, overlay, textField } from './ui';

// 링크 추가 창. 내 보관함(폴더 선택)과 모임(한마디 입력) 둘 다에 써요.
export function AddModal({ onClose, onAdd, mode = 'mine' }: { onClose: () => void; onAdd?: (v: NewVideo) => void | Promise<unknown>; mode?: 'mine' | 'room' }) {
  const f = useAddForm(onClose, onAdd);
  return (
    <div style={overlay} onClick={onClose}>
      <div role="dialog" aria-label="링크 추가" onClick={e => e.stopPropagation()} style={{ ...modal, maxWidth: 500, padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{mode === 'room' ? '모임에 영상 담기' : '영상 링크 추가'}</h2>
          <button onClick={onClose} aria-label="닫기" style={iconBtn}><Close /></button>
        </div>
        <label htmlFor="lk" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#3C4745', marginBottom: 8 }}>유튜브 링크</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input id="lk" autoFocus value={f.url} onChange={e => f.setUrl(e.target.value)} placeholder="https://youtu.be/..." style={{ ...textField, flex: 1, minWidth: 0, borderColor: '#0F766E' }} />
          <button onClick={f.paste} style={{ flex: 'none', height: 50, padding: '0 16px', borderRadius: 12, border: 0, background: '#E3F1EE', color: '#0B5A54', fontSize: 14, fontWeight: 700 }}>붙여넣기</button>
        </div>
        <PreviewStatus f={f} />
        <div style={{ marginTop: 16, display: 'flex', gap: 14, padding: 12, borderRadius: 14, background: '#F6F5F1' }}>
          <div style={{ width: 120, flex: 'none', borderRadius: 10, overflow: 'hidden' }}><Thumb src={f.info?.thumbnail} id={f.videoId ?? 'x'} height={68} size={36} /></div>
          <div style={{ minWidth: 0, alignSelf: 'center' }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{f.info?.title ?? '영상 제목이 자동으로 채워져요'}</div>
            <div style={{ marginTop: 4, fontSize: 13, color: '#55605E' }}>{f.info?.channel ?? '채널 이름'}</div>
          </div>
        </div>
        <ManualTitle f={f} />
        {mode === 'mine' ? (
          <>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#3C4745', margin: '20px 0 8px' }}>저장할 폴더</div>
            <FolderChips value={f.folder} onPick={f.setFolder} />
          </>
        ) : (
          <>
            <label htmlFor="hm" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#3C4745', margin: '20px 0 8px' }}>친구들에게 한마디 (선택)</label>
            <input id="hm" value={f.memo} onChange={e => f.setMemo(e.target.value)} placeholder="이거 진짜 웃겨 ㅋㅋ" maxLength={80} style={textField} />
          </>
        )}
        <button onClick={f.save} disabled={!f.canSave} style={{ width: '100%', height: 52, marginTop: 24, borderRadius: 14, border: 0, background: '#0F766E', color: '#fff', fontSize: 16, fontWeight: 700, opacity: f.canSave ? 1 : 0.45, cursor: f.canSave ? 'pointer' : 'not-allowed' }}>
          {mode === 'room' ? '모임에 담기' : '보관함에 저장'}
        </button>
      </div>
    </div>
  );
}
