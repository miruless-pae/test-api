import api from './api';
import type { PostSchedule, PostType } from '../types/social.types';

export const schedulesService = {
  async create(
    brandId: string,
    data: {
      socialAccountId: string;
      title: string;
      caption?: string;
      postType: PostType;
      scheduledAt: string; // ISO
      mediaAssetIds: string[];
    },
  ) {
    const response = await api.post<PostSchedule>(
      `/brands/${brandId}/post-schedules`,
      data,
    );
    return response.data;
  },

  async list(brandId: string) {
    const response = await api.get<{ items: PostSchedule[] }>(
      `/brands/${brandId}/post-schedules`,
    );
    return response.data.items ?? [];
  },
};
