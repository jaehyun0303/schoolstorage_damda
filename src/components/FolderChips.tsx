import { FOLDERS, type Folder } from '../types';
export function FolderChips({ value, onPick, padX = 18, nowrap }: { value: Folder; onPick: (f: Folder) => void; padX?: number; nowrap?: boolean }) {
  return (
    <div style={{ display: 'flex', flexWrap: nowrap ? 'nowrap' : 'wrap', gap: 8 }}>
      {FOLDERS.map(n => {
        const on = value === n;
        return (
          <button key={n} onClick={() => onPick(n)} aria-pressed={on}
            style={{ height: 44, padding: `0 ${padX}px`, borderRadius: 22, border: '1.5px solid', fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap',
              background: on ? '#E3F1EE' : '#fff', borderColor: on ? '#0F766E' : '#D6D3C8', color: on ? '#0B5A54' : '#3C4745' }}>{n}</button>
        );
      })}
    </div>
  );
}
