import type { AddForm } from '../useAddForm';
import { Thumb } from './Thumb';

export function PreviewStatus({ f }: { f: AddForm }) {
  const msg = f.state === 'loading' ? '영상 정보를 불러오는 중…'
    : f.state === 'bad' ? '유튜브 링크가 맞는지 확인해 주세요'
    : f.state === 'fail' ? '정보를 자동으로 못 가져왔어요. 제목을 직접 적어 주세요' : '';
  return msg ? <div role="status" style={{ marginTop: 8, fontSize: 13, color: f.state === 'loading' ? '#55605E' : '#B4412F' }}>{msg}</div> : null;
}

export function ManualTitle({ f }: { f: AddForm }) {
  if (f.state !== 'fail') return null;
  return <input aria-label="영상 제목" value={f.manualTitle} onChange={e => f.setManualTitle(e.target.value)} placeholder="영상 제목"
    style={{ width: '100%', height: 48, marginTop: 10, borderRadius: 12, border: '1.5px solid #D6D3C8', padding: '0 14px', fontSize: 15, outline: 'none' }} />;
}

export { Thumb };
