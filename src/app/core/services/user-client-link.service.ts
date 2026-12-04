import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClientService } from './api-client.service';

export interface UserClientItem {
  id: number;
  tradeName?: string | null;
  legalName?: string | null;
  code?: string | null;
}

export interface UserClientAssignment {
  userId: number;
  restricted: boolean;
  clients: UserClientItem[];
}

export interface UserClientOverview {
  userId: number;
  username: string;
  name: string;
  lastName: string;
  restricted: boolean;
  clients: UserClientItem[];
}

@Injectable({ providedIn: 'root' })
export class UserClientLinkService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiClientService);

  list(search?: string): Observable<UserClientOverview[]> {
    const params: Record<string, string> = {};
    const term = search?.trim();
    if (term) {
      params['search'] = term;
    }
    return this.http.get<UserClientOverview[]>(this.api.apiUrl('/api/v1/user-client-links'), {
      headers: this.api.buildHeaders(),
      params,
    });
  }

  getForUser(userId: number): Observable<UserClientAssignment> {
    return this.http.get<UserClientAssignment>(this.api.apiUrl(`/api/v1/user-client-links/users/${userId}`), {
      headers: this.api.buildHeaders(),
    });
  }

  replace(userId: number, clientIds: number[]): Observable<UserClientAssignment> {
    return this.http.put<UserClientAssignment>(
      this.api.apiUrl(`/api/v1/user-client-links/users/${userId}`),
      { clientIds },
      { headers: this.api.buildHeaders() },
    );
  }
}
