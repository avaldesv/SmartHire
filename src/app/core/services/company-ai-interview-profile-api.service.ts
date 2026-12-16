import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  CompanyAiInterviewProfileItem,
  CompanyAiInterviewProfileListResponse,
  CreateCompanyAiInterviewProfileRequest,
  DefaultAiInterviewImagePreview,
  ListCompanyAiInterviewProfilesRequest,
  UpdateCompanyAiInterviewProfileRequest,
} from '../../shared/models/company-ai-interview-profile.model';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class CompanyAiInterviewProfileApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiClientService);

  listDefaultImagePreviews(): Observable<DefaultAiInterviewImagePreview[]> {
    return this.http.get<DefaultAiInterviewImagePreview[]>(
      this.api.apiUrl('/api/v1/company-ai-interview-profiles/default-image-previews'),
      { headers: this.api.buildHeaders() },
    );
  }

  list(
    page = 0,
    size = 10,
    request: ListCompanyAiInterviewProfilesRequest = {},
  ): Observable<{ items: CompanyAiInterviewProfileItem[]; total: number }> {
    const body: ListCompanyAiInterviewProfilesRequest = {
      filters: request.filters ?? [],
      ordersBy: request.ordersBy ?? ['gender:asc'],
      ...(request.isActive != null ? { isActive: request.isActive } : {}),
    };
    return this.http
      .post<CompanyAiInterviewProfileListResponse>(
        this.api.apiUrl('/api/v1/company-ai-interview-profiles/list'),
        body,
        { headers: this.api.buildHeaders(page, size) },
      )
      .pipe(
        map((res) => ({
          items: res.data ?? [],
          total: res.pagination?.total ?? 0,
        })),
      );
  }

  getById(id: number): Observable<CompanyAiInterviewProfileItem> {
    return this.http.get<CompanyAiInterviewProfileItem>(
      this.api.apiUrl(`/api/v1/company-ai-interview-profiles/${id}`),
      { headers: this.api.buildHeaders() },
    );
  }

  create(request: CreateCompanyAiInterviewProfileRequest): Observable<CompanyAiInterviewProfileItem> {
    return this.http.post<CompanyAiInterviewProfileItem>(
      this.api.apiUrl('/api/v1/company-ai-interview-profiles'),
      request,
      { headers: this.api.buildHeaders() },
    );
  }

  createBoth(): Observable<CompanyAiInterviewProfileItem[]> {
    return this.http.post<CompanyAiInterviewProfileItem[]>(
      this.api.apiUrl('/api/v1/company-ai-interview-profiles/create-both'),
      null,
      { headers: this.api.buildHeaders() },
    );
  }

  update(id: number, request: UpdateCompanyAiInterviewProfileRequest): Observable<CompanyAiInterviewProfileItem> {
    return this.http.put<CompanyAiInterviewProfileItem>(
      this.api.apiUrl(`/api/v1/company-ai-interview-profiles/${id}`),
      request,
      { headers: this.api.buildHeaders() },
    );
  }

  uploadImage(id: number, file: File): Observable<CompanyAiInterviewProfileItem> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<CompanyAiInterviewProfileItem>(
      this.api.apiUrl(`/api/v1/company-ai-interview-profiles/${id}/image`),
      formData,
      { headers: this.api.buildMultipartHeaders() },
    );
  }
}