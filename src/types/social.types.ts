export type Platform = 'facebook' | 'instagram' | 'threads';
export type PostType = 'post' | 'story' | 'reel';
export type SocialAccountStatus = 'connected' | 'expired' | 'disconnected';

export interface SocialAccount {
  id: string;
  brandId: string;
  platform: Platform;
  accountName: string;
  accountId: string;
  status: SocialAccountStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface SocialOauthStart {
  url: string;
  state: string;
}

export interface UploadIntent {
  method: 'PUT';
  uploadUrl: string;
  headers: Record<string, string>;
  storageKey: string;
  expiresAt: string;
}

export interface MediaAsset {
  id: string;
  storageKey: string;
  url?: string | null;
  mimeType: string;
  size: number;
  type: 'image' | 'video';
}

export interface PostSchedule {
  id: string;
  brandId: string;
  socialAccountId: string;
  title: string;
  caption?: string;
  postType: PostType;
  scheduledAt: string;
  status: string;
}
