import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  CreateSocialProfileRequest,
  SocialProfileItem,
  SocialProfileListResponse,
  UpdateSocialProfileRequest,
} from '../../shared/models/social-profile.model';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class SocialProfileApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiClientService);

  list(page = 0, size = 10): Observable<{ items: SocialProfileItem[]; total: number }> {
    const body = { platformId: null, isActive: null, search: null, filters: [], ordersBy: ['name:asc'] };
    return this.http
      .post<SocialProfileListResponse>(this.api.apiUrl('/api/v1/social-profiles/list'), body, {
        headers: this.api.buildHeaders(page, size),
      })
      .pipe(
        map((res) => ({
          items: res.data ?? [],
          total: res.pagination?.total ?? 0,
        })),
      );
  }

  getById(id: number): Observable<SocialProfileItem> {
    return this.http.get<SocialProfileItem>(this.api.apiUrl(`/api/v1/social-profiles/${id}`), {
      headers: this.api.buildHeaders(),
    });
  }

  create(request: CreateSocialProfileRequest): Observable<SocialProfileItem> {
    return this.http.post<SocialProfileItem>(this.api.apiUrl('/api/v1/social-profiles'), request, {
      headers: this.api.buildHeaders(),
    });
  }

  update(id: number, request: UpdateSocialProfileRequest): Observable<SocialProfileItem> {
    return this.http.put<SocialProfileItem>(this.api.apiUrl(`/api/v1/social-profiles/${id}`), request, {
      headers: this.api.buildHeaders(),
    });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.api.apiUrl(`/api/v1/social-profiles/${id}`), {
      headers: this.api.buildHeaders(),
    });
  }
}
