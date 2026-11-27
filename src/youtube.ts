// 유튜브 링크에서 영상 ID를 뽑고, 공식 oEmbed로 제목/채널/썸네일을 가져와요.
export function parseVideoId(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    if (host === 'youtube.com' || host === 'music.youtube.com') {
      if (u.pathname === '/watch') return u.searchParams.get('v');
      const m = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]{11})/);
      if (m) return m[2];
    }
  } catch { /* 잘못된 주소 */ }
  return null;
}

export interface VideoInfo { title: string; channel: string; thumbnail: string }

export async function fetchVideoInfo(videoId: string): Promise<VideoInfo> {
  const watch = `https://www.youtube.com/watch?v=${videoId}`;
  const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`);
  if (!res.ok) throw new Error('영상 정보를 가져오지 못했어요');
  const j = await res.json();
  return {
    title: j.title,
    channel: j.author_name,
    thumbnail: j.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
