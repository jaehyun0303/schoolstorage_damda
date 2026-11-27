const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
export const Play = ({ s = 22, c = '#0F766E' }: { s?: number; c?: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={c} aria-hidden="true"><path d="M9 6.5v11l9-5.5z" /></svg>
);
export const Close = () => <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2.2" {...base} style={{ color: '#3C4745' }}><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const Plus = () => <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2.2" {...base} style={{ color: '#fff' }}><path d="M12 5v14M5 12h14" /></svg>;
export const Search = () => <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2" {...base} style={{ color: '#55605E' }}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>;
export const Home = ({ s = 20, c = '#0F766E' }: { s?: number; c?: string }) => <svg width={s} height={s} viewBox="0 0 24 24" strokeWidth="1.8" {...base} style={{ color: c }}><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>;
export const Desk = ({ c = '#fff' }: { c?: string }) => <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.8" {...base} style={{ color: c }}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>;
export const Check = () => <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth="2.4" {...base} style={{ color: '#0B5A54' }}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
export const Back = () => <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="2" {...base} style={{ color: '#16201F' }}><path d="M15 6l-6 6 6 6" /></svg>;
export const Logo = () => <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="2" {...base} style={{ color: '#fff' }}><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" /><path d="M10.5 8.5l3.5 2-3.5 2z" /></svg>;
