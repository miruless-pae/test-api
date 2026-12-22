import api from './api';
import type { Brand } from '../types/brand.types';

export const brandsService = {
  async list() {
    const response = await api.get<Brand[]>('/brands');
    return response.data;
  },

  async create(data: { name: string; industry?: string }) {
    const response = await api.post<Brand>('/brands', data);
    return response.data;
  },

  async get(brandId: string) {
    const response = await api.get<Brand>(`/brands/${brandId}`);
    return response.data;
  },
};
