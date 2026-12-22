import axios from 'axios';
import api from './api';
import type { UploadIntent } from '../types/social.types';

export const storageService = {
  async createUploadIntent(
    brandId: string,
    file: { filename: string; mimeType: string; size: number; purpose?: 'media' | 'thumbnail' },
  ) {
    const response = await api.post<UploadIntent>(
      `/brands/${brandId}/storage/upload-intent`,
      file,
    );
    return response.data;
  },

  // PUT langsung ke bucket. Catatan: fetch/axios akan ditolak jika CORS bucket
  // tidak mengizinkan origin FE ini.
  async upload(intent: UploadIntent, file: File) {
    if (intent.method !== 'PUT') {
      throw new Error(`Metode upload ${intent.method} belum didukung.`);
    }
    await axios.put(intent.uploadUrl, file, {
      headers: intent.headers,
    });
  },
};
