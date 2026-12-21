import { ApiPageResponse } from './catalog-position.model';

export interface SocialPlatformItem {
  id: number;
  code: string;
  name: string;
  requiresCredentials: boolean;
  publishEnabled: boolean;
  isActive: boolean;
}

export type SocialPlatformListResponse = ApiPageResponse<SocialPlatformItem>;

export interface CompanySocialPlatformItem {
  platformId: number;
  code: string;
  name: string;
  enabled: boolean;
  publishEnabled: boolean;
}

export interface CompanySocialPlatformsResponse {
  companyId: number;
  platforms: CompanySocialPlatformItem[];
}
