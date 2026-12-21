import { ApiPageResponse } from './catalog-position.model';

export interface SocialProfileItem {
  id: number;
  companyId: number;
  platformId: number;
  platformCode: string | null;
  platformName: string | null;
  name: string;
  tokenMasked: string;
  isActive: boolean;
}

export type SocialProfileListResponse = ApiPageResponse<SocialProfileItem>;

export interface CreateSocialProfileRequest {
  platformId: number;
  name: string;
  accessToken: string;
}

export interface UpdateSocialProfileRequest {
  name: string;
  accessToken?: string;
  isActive: boolean;
}
