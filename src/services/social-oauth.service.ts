import api from './api';
import type { Platform, SocialOauthStart } from '../types/social.types';

export const socialOauthService = {
  async startConnect(platform: Platform, brandId: string) {
    const response = await api.get<SocialOauthStart>(
      `/social/oauth/${platform}/connect`,
      { params: { brandId } },
    );
    return response.data;
  },

  async providers() {
    const response = await api.get<{ platforms: Platform[] }>(
      '/social/oauth/providers',
    );
    return response.data.platforms;
  },
};
