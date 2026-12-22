import api from './api';
import type { MediaAsset } from '../types/social.types';

export const mediaService = {
  async register(
    brandId: string,
    data: {
      storageKey: string;
      filename: string;
      mimeType: string;
      size: number;
      type?: 'image' | 'video';
      width?: number;
      height?: number;
      duration?: number;
    },
  ) {
    const response = await api.post<MediaAsset>(
      `/brands/${brandId}/media`,
      data,
    );
    return response.data;
  },

  async list(brandId: string) {
    const response = await api.get<MediaAsset[]>(`/brands/${brandId}/media`);
    return response.data;
  },
};
