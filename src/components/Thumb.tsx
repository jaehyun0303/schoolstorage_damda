import { Play } from './icons';
const TINTS = ['#CFE8E3', '#DAD8F3', '#F6DDC9', '#E8E3C8', '#F3D3D8', '#D5E4F5'];
export const tint = (id: string) => TINTS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

export function Thumb({ src, id, height, size = 48, dur }: { src?: string; id: string; height: number; size?: number; dur?: string }) {
  return (
    <div style={{ position: 'relative', height, display: 'flex', alignItems: 'center', justifyContent: 'center', background: tint(id), overflow: 'hidden' }}>
      {src && <img src={src} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
      <span style={{ position: 'relative', width: size, height: size, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Play s={size * 0.46} />
      </span>
      {dur && <span style={{ position: 'absolute', right: 10, bottom: 10, padding: '2px 8px', borderRadius: 6, background: '#16201F', color: '#fff', fontSize: 12, fontWeight: 500 }}>{dur}</span>}
    </div>
  );
}
