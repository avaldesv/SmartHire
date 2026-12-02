import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import {
  CandidateBlockOverrideResponse,
  CandidateChangeLogItem,
  CandidateChangeLogPage,
  CandidateDetail,
  CandidateCvDownloadUrlResponse,
  CandidateListItem,
  CandidateListResponse,
  CandidateNoteItem,
  CandidateNotePage,
  CreateCandidateNotePayload,
  CreateCandidateRequest,
  CreateCandidateResponse,
  UpdateCandidateNotePayload,
  UpdateCandidateRequest,
  UpdateCandidateResponse,
} from '../../shared/models/candidate.model';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class CandidateApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiClientService);

  list(
    page = 0,
    size = 20,
    search?: string,
    isActive?: boolean | null,
  ): Observable<{ items: CandidateListItem[]; total: number }> {
    const term = search?.trim();
    const body = {
      search: term || null,
      isActive: isActive ?? null,
      filters: [],
      ordersBy: ['createAt:desc'] as string[],
    };
    return this.http
      .post<CandidateListResponse>(this.api.apiUrl('/api/v1/candidates/list'), body, {
        headers: this.api.buildHeaders(page, size),
      })
      .pipe(
        map((res) => ({
          items: (res.data ?? []).map((item) => ({
            ...item,
            phone: item.phone ?? '—',
            city: item.city ?? '—',
            source: item.source ?? '—',
          })),
          total: res.pagination?.total ?? 0,
        })),
      );
  }

  getById(id: number): Observable<CandidateDetail> {
    return this.http.get<CandidateDetail>(this.api.apiUrl(`/api/v1/candidates/${id}`), {
      headers: this.api.buildHeaders(),
    });
  }

  getCvDownloadUrl(candidateId: number): Observable<CandidateCvDownloadUrlResponse> {
    return this.http.get<CandidateCvDownloadUrlResponse>(
      this.api.apiUrl(`/api/v1/candidates/${candidateId}/cv/download-url`),
      { headers: this.api.buildHeaders() },
    );
  }

  /**
   * Opens the S3 signed URL in a new tab (no CORS fetch). The API embeds
   * Content-Disposition so the browser saves with the original file name.
   */
  downloadCv(candidateId: number): Observable<CandidateCvDownloadUrlResponse> {
    return this.getCvDownloadUrl(candidateId).pipe(
      tap((res) => {
        if (!res.downloadUrl) {
          throw new Error('CV download URL missing');
        }
        window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
      }),
    );
  }

  setBlockOverride(id: number, blocked: boolean): Observable<CandidateBlockOverrideResponse> {
    return this.http.put<CandidateBlockOverrideResponse>(
      this.api.apiUrl(`/api/v1/candidates/${id}/block-override`),
      { blocked },
      { headers: this.api.buildHeaders() },
    );
  }

  listNotes(
    candidateId: number,
    page = 0,
    size = 10,
    contextPositionId?: number | null,
  ): Observable<{ items: CandidateNoteItem[]; total: number }> {
    const body = {
      filters: [] as string[],
      ordersBy: ['createAt:desc'] as string[],
      contextPositionId: contextPositionId ?? null,
    };
    return this.http
      .post<CandidateNotePage>(this.api.apiUrl(`/api/v1/candidates/${candidateId}/notes/list`), body, {
        headers: this.api.buildHeaders(page, size),
      })
      .pipe(map((res) => ({ items: res.data ?? [], total: res.pagination?.total ?? 0 })));
  }

  createNote(candidateId: number, request: CreateCandidateNotePayload): Observable<CandidateNoteItem> {
    const formData = new FormData();
    formData.append('noteText', request.noteText);
    if (request.positionId != null) {
      formData.append('positionId', String(request.positionId));
    }
    if (request.file) {
      formData.append('file', request.file, request.file.name);
    }
    return this.http.post<CandidateNoteItem>(this.api.apiUrl(`/api/v1/candidates/${candidateId}/notes`), formData, {
      headers: this.api.buildMultipartHeaders(),
    });
  }

  updateNote(
    candidateId: number,
    noteId: number,
    request: UpdateCandidateNotePayload,
  ): Observable<CandidateNoteItem> {
    const formData = new FormData();
    formData.append('noteText', request.noteText);
    formData.append('removeAttachment', request.removeAttachment === true ? 'true' : 'false');
    if (request.file) {
      formData.append('file', request.file, request.file.name);
    }
    return this.http.put<CandidateNoteItem>(
      this.api.apiUrl(`/api/v1/candidates/${candidateId}/notes/${noteId}`),
      formData,
      { headers: this.api.buildMultipartHeaders() },
    );
  }

  deleteNote(candidateId: number, noteId: number): Observable<void> {
    return this.http.delete<void>(this.api.apiUrl(`/api/v1/candidates/${candidateId}/notes/${noteId}`), {
      headers: this.api.buildHeaders(),
    });
  }

  listChangeLog(
    candidateId: number,
    page = 0,
    size = 10,
  ): Observable<{ items: CandidateChangeLogItem[]; total: number }> {
    const body = { filters: [] as string[], ordersBy: ['createAt:desc'] as string[] };
    return this.http
      .post<CandidateChangeLogPage>(this.api.apiUrl(`/api/v1/candidates/${candidateId}/change-log/list`), body, {
        headers: this.api.buildHeaders(page, size),
      })
      .pipe(map((res) => ({ items: res.data ?? [], total: res.pagination?.total ?? 0 })));
  }

  create(request: CreateCandidateRequest): Observable<CreateCandidateResponse> {
    return this.http.post<CreateCandidateResponse>(this.api.apiUrl('/api/v1/candidates'), request, {
      headers: this.api.buildHeaders(),
    });
  }

  update(id: number, request: UpdateCandidateRequest): Observable<UpdateCandidateResponse> {
    return this.http.put<UpdateCandidateResponse>(this.api.apiUrl(`/api/v1/candidates/${id}`), request, {
      headers: this.api.buildHeaders(),
    });
  }
}
