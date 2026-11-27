import { useEffect, useState } from 'react';
import { FOLDERS, type Folder, type NewVideo } from './types';
import { fetchVideoInfo, parseVideoId, type VideoInfo } from './youtube';
import { useStore } from './store';

export function useAddForm(onSaved: () => void, adder?: (v: NewVideo) => void | Promise<unknown>) {
  const store = useStore();
  const add = adder ?? store.add;
  const [url, setUrl] = useState('');
  const [folder, setFolder] = useState<Folder>(FOLDERS[0]);
  const [memo, setMemo] = useState('');
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [manualTitle, setManualTitle] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'bad' | 'fail'>('idle');
  const videoId = parseVideoId(url);

  useEffect(() => {
    setInfo(null);
    if (!url.trim()) return setState('idle');
    if (!videoId) return setState('bad');
    setState('loading');
    let alive = true;
    fetchVideoInfo(videoId).then(
      i => { if (alive) { setInfo(i); setState('ok'); } },
      () => { if (alive) setState('fail'); },
    );
    return () => { alive = false; };
  }, [url, videoId]);

  const paste = async () => {
    try { setUrl(await navigator.clipboard.readText()); } catch { /* 권한 없으면 직접 붙여넣기 */ }
  };
  const title = info?.title ?? manualTitle.trim();
  const canSave = !!videoId && !!title && state !== 'loading';
  const save = () => {
    if (!canSave || !videoId) return;
    add({
      videoId, url: `https://www.youtube.com/watch?v=${videoId}`, title,
      channel: info?.channel ?? '', thumbnail: info?.thumbnail ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      folder, memo,
    });
    setUrl(''); setMemo(''); setManualTitle(''); setInfo(null); setState('idle');
    onSaved();
  };
  return { url, setUrl, folder, setFolder, memo, setMemo, info, state, manualTitle, setManualTitle, paste, save, canSave, videoId };
}
export type AddForm = ReturnType<typeof useAddForm>;
