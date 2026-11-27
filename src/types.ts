export const FOLDERS = ['공부', '게임', '음악', '나중에 보기'] as const;
export type Folder = (typeof FOLDERS)[number];

export interface Video {
  id: string;
  videoId: string;
  url: string;
  title: string;
  channel: string;
  thumbnail: string;
  duration?: string; // 재생 시간(선택). 나중에 YouTube Data API로 채울 수 있어요.
  folder: Folder;
  memo: string;
  summary: string; // 내가 직접 적는 요약 노트
  savedAt: number;
}

export type NewVideo = Omit<Video, 'id' | 'savedAt' | 'summary'> & { summary?: string };
