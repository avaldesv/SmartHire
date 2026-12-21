import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  CompanySocialPlatformsResponse,
  SocialPlatformItem,
  SocialPlatformListResponse,
} from '../../shared/models/social-platform.model';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class SocialPlatformApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiClientService);

  list(options?: {
    isActive?: boolean | null;
    requiresCredentials?: boolean | null;
    publishEnabled?: boolean | null;
  }): Observable<SocialPlatformItem[]> {
    const body = {
      isActive: options?.isActive ?? true,
      requiresCredentials: options?.requiresCredentials ?? null,
      publishEnabled: options?.publishEnabled ?? null,
      search: null,
      filters: [],
      ordersBy: ['name:asc'],
    };
    return this.http
      .post<SocialPlatformListResponse>(this.api.apiUrl('/api/v1/social-platforms/list'), body, {
        headers: this.api.buildHeaders(0, 50),
      })
      .pipe(map((res) => res.data ?? []));
  }

  getCompanyPlatforms(companyId: number): Observable<CompanySocialPlatformsResponse> {
    return this.http.get<CompanySocialPlatformsResponse>(
      this.api.apiUrl(`/api/v1/companies/${companyId}/social-platforms`),
      { headers: this.api.buildHeaders() },
    );
  }

  upsertCompanyPlatforms(
    companyId: number,
    enabledPlatformIds: number[],
  ): Observable<CompanySocialPlatformsResponse> {
    return this.http.put<CompanySocialPlatformsResponse>(
      this.api.apiUrl(`/api/v1/companies/${companyId}/social-platforms`),
      { enabledPlatformIds },
      { headers: this.api.buildHeaders() },
    );
  }
}
