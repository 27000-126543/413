import { create } from 'zustand';
import type { Video, VideoStatus } from '@/types';
import { MOCK_VIDEOS } from '@/mocks/data';

interface VideoState {
  videos: Video[];
  loading: boolean;
  fetchVideos: () => Promise<void>;
  getVideoById: (id: string) => Video | undefined;
  updateStatus: (id: string, status: VideoStatus) => void;
  toggleTop: (id: string) => void;
  togglePin: (id: string) => void;
  addVideo: (videoData: Partial<Video>) => Video;
  deleteVideo: (id: string) => void;
}

export const useVideoStore = create<VideoState>((set, get) => ({
  videos: [],
  loading: false,

  fetchVideos: async () => {
    set({ loading: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ videos: [...MOCK_VIDEOS], loading: false });
  },

  getVideoById: (id) => {
    return get().videos.find((v) => v.id === id);
  },

  updateStatus: (id, status) => {
    set((state) => ({
      videos: state.videos.map((v) =>
        v.id === id ? { ...v, status } : v
      ),
    }));
  },

  toggleTop: (id) => {
    set((state) => ({
      videos: state.videos.map((v) =>
        v.id === id ? { ...v, isTop: !v.isTop } : v
      ),
    }));
  },

  togglePin: (id) => {
    set((state) => ({
      videos: state.videos.map((v) =>
        v.id === id ? { ...v, isPinned: !v.isPinned } : v
      ),
    }));
  },

  addVideo: (videoData) => {
    const newVideo: Video = {
      id: `v${Date.now()}`,
      title: videoData.title ?? '未命名视频',
      description: videoData.description ?? '',
      coverUrl: videoData.coverUrl ?? `https://picsum.photos/seed/${Date.now()}/640/360`,
      videoUrl: videoData.videoUrl ?? `/videos/v${Date.now()}.mp4`,
      duration: videoData.duration ?? 0,
      creatorId: videoData.creatorId ?? 'u001',
      creatorName: videoData.creatorName,
      channelId: videoData.channelId ?? 'c001',
      channelName: videoData.channelName,
      tags: videoData.tags ?? [],
      status: videoData.status ?? 'uploading',
      isPinned: videoData.isPinned ?? false,
      isTop: videoData.isTop ?? false,
      resolution: videoData.resolution ?? [],
      fingerprint: videoData.fingerprint ?? `fp-${Date.now()}`,
      views: 0,
      likes: 0,
      shares: 0,
      createdAt: new Date().toISOString(),
      ...videoData,
    } as Video;
    set((state) => ({ videos: [newVideo, ...state.videos] }));
    return newVideo;
  },

  deleteVideo: (id) => {
    set((state) => ({
      videos: state.videos.filter((v) => v.id !== id),
    }));
  },
}));
