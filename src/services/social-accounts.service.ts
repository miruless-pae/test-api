import api from './api';
import type { SocialAccount } from '../types/social.types';

export const socialAccountsService = {
  async list(brandId: string) {
    const response = await api.get<SocialAccount[]>(
      `/brands/${brandId}/social-accounts`,
    );
    return response.data;
  },

  async disconnect(socialAccountId: string) {
    const response = await api.delete(`/social-accounts/${socialAccountId}`);
    return response.data;
  },
};
