import { ApiPageResponse } from './catalog-position.model';

export type AiInterviewProfileGender = 'MALE' | 'FEMALE';

export interface CompanyAiInterviewProfileItem {
  id: number;
  companyId: number;
  gender: AiInterviewProfileGender;
  interviewerName: string;
  languageCode: string;
  voiceCode: string;
  principalProfile: boolean;
  imageStorageKey: string | null;
  imageExtension: string | null;
  imageFileName: string | null;
  imagePreviewUrl: string | null;
  isActive: boolean;
}

export type CompanyAiInterviewProfileListResponse = ApiPageResponse<CompanyAiInterviewProfileItem>;

export interface ListCompanyAiInterviewProfilesRequest {
  isActive?: boolean | null;
  filters?: string[];
  ordersBy?: string[];
}

export interface CreateCompanyAiInterviewProfileRequest {
  gender: AiInterviewProfileGender;
  interviewerName: string;
  languageCode: string;
  voiceCode: string;
  principalProfile: boolean;
}

export interface UpdateCompanyAiInterviewProfileRequest {
  interviewerName: string;
  languageCode: string;
  voiceCode: string;
  principalProfile: boolean;
  isActive?: boolean | null;
}

export interface DefaultAiInterviewImagePreview {
  gender: AiInterviewProfileGender;
  imageStorageKey: string;
  imageFileName: string;
  imagePreviewUrl: string | null;
}