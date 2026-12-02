import { ApiPageResponse } from './catalog-position.model';

export interface CandidateListItem {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  phonePrefix?: string | null;
  country: string;
  state: string;
  city: string | null;
  source: string | null;
  isActive: boolean;
  createdAt: string;
  /** True when the candidate cannot be preselected (manual block or company rules). */
  blocked?: boolean;
  /** True when the candidate has at least one recruiter note (tenant scope). */
  hasNotes?: boolean;
}

export interface CandidateNoteItem {
  id: number;
  createdAt: string;
  /** Present when API returns last update; UI prefers this over createdAt. */
  updatedAt?: string | null;
  userDisplayName: string | null;
  positionId: number | null;
  requisitionNo: string | null;
  noteText: string;
  attachmentFileName?: string | null;
  attachmentContentType?: string | null;
  attachmentSizeBytes?: number | null;
  attachmentDownloadUrl?: string | null;
}

export interface CandidateNotePage {
  data: CandidateNoteItem[];
  pagination: { page: number; pageSize: number; total: number };
}

export interface CreateCandidateNotePayload {
  noteText: string;
  positionId?: number | null;
  file?: File | null;
}

export interface UpdateCandidateNotePayload {
  noteText: string;
  file?: File | null;
  removeAttachment?: boolean;
}

export interface CandidateBlockOverrideResponse {
  id: number;
  blocked: boolean;
}

export interface CandidateChangeLogItem {
  id: number;
  createAt: string;
  userDisplayName: string | null;
  fieldKey: string;
  oldValue: string | null;
  newValue: string | null;
  oldDisplayValue?: string | null;
  newDisplayValue?: string | null;
}

export interface CandidateChangeLogPage {
  data: CandidateChangeLogItem[];
  pagination: { page: number; pageSize: number; total: number };
}

export interface CandidateDetail {
  id: number;
  companyId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  phonePrefix?: string | null;
  curp: string | null;
  rfc: string | null;
  nss: string | null;
  genderId: number | null;
  countryId: number | null;
  stateId: number | null;
  country: string;
  state: string;
  city: string | null;
  desiredSalary: number | null;
  source: string | null;
  experienceYears: number | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateCandidateRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  phonePrefix?: string | null;
  curp?: string | null;
  rfc?: string | null;
  nss?: string | null;
  genderId?: number | null;
  countryId?: number | null;
  stateId?: number | null;
  city?: string | null;
  desiredSalary?: number | null;
  source?: string | null;
  experienceYears?: number | null;
}

export interface CreateCandidateResponse {
  id: number;
  companyId: number;
}

export type UpdateCandidateRequest = CreateCandidateRequest & { isActive: boolean };
export type UpdateCandidateResponse = CreateCandidateResponse;

export type CandidateListResponse = ApiPageResponse<CandidateListItem>;

export interface CandidateCvDownloadUrlResponse {
  candidateId: number;
  fileName: string;
  contentType: string;
  downloadUrl: string;
}
