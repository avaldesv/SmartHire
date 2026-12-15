import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreatePositionRequest,
  CreatePositionResponse,
  DirectCancelPositionResponse,
  DuplicatePositionResponse,
  ExecutePositionCancellationResponse,
  PositionCancellationImpact,
  PositionCancellationRequest,
  PositionDetail,
  PositionDashboardKpis,
  PositionEventItem,
  PositionEventListResponse,
  PositionListItem,
  PositionListResponse,
  ReassignPositionRequest,
  ReassignPositionResponse,
  RejectPositionCancellationResponse,
  RequestPositionCancellationResponse,
  UpdatePositionRequest,
  UpdatePositionResponse,
  UploadCancellationEvidenceResponse,
  UploadAiInterviewProfileImageResponse,
} from '../../shared/models/position.model';
import {
  EvaluatestBatteryResponse,
  EvaluatestInviteResponse,
  UpdateEvaluatestBatteryRequest,
} from '../../shared/models/evaluatest-battery.model';
import { EvaluatestResultsResponse } from '../../shared/models/evaluatest-results.model';
import { ApiClientService } from './api-client.service';
import { TenantContextService } from './tenant-context.service';

export interface PositionListFilters {
  status?: string | null;
  search?: string | null;
  createdFrom?: string | null;
  createdTo?: string | null;
  countryId?: number | null;
  recruiter?: string | null;
  client?: string | null;
  requisitionTypeId?: number | null;
  coverageTypeId?: number | null;
  brandId?: number | null;
  workplaceId?: number | null;
  shiftId?: number | null;
  contractTypeId?: number | null;
  educationLevelId?: number | null;
  responsibilityLevelId?: number | null;
  clientPosition?: string | null;
  createdByIds?: number[] | null;
  careResponsibleUserId?: number | null;
  careResponsibleAts?: string | null;
  stateId?: number | null;
  generalCategoryId?: number | null;
  questionnaireId?: number | null;
  /** CONTAINS by name when countryId is null / Todos */
  brandName?: string | null;
  workplaceName?: string | null;
  contractTypeName?: string | null;
  educationLevelName?: string | null;
  responsibilityLevelName?: string | null;
  coverageTypeName?: string | null;
  requisitionTypeName?: string | null;
  stateName?: string | null;
  generalCategoryName?: string | null;
  shiftName?: string | null;
}

@Injectable({ providedIn: 'root' })
export class PositionService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiClientService);
  private readonly tenantContext = inject(TenantContextService);

  list(
    page = 0,
    size = 20,
    statusOrFilters?: string | null | PositionListFilters,
    search?: string,
    createdFrom?: string | null,
    createdTo?: string | null,
    countryId?: number | null,
    recruiter?: string | null,
  ): Observable<{ items: PositionListItem[]; total: number }> {
    const filters: PositionListFilters =
      statusOrFilters && typeof statusOrFilters === 'object'
        ? statusOrFilters
        : {
            status: statusOrFilters as string | null | undefined,
            search,
            createdFrom,
            createdTo,
            countryId,
            recruiter,
          };

    const body = {
      status: filters.status ?? null,
      search: filters.search?.trim() || null,
      createdFrom: filters.createdFrom || null,
      createdTo: filters.createdTo || null,
      countryId: filters.countryId ?? null,
      recruiter: filters.recruiter?.trim() || null,
      client: filters.client?.trim() || null,
      requisitionTypeId: filters.requisitionTypeId ?? null,
      coverageTypeId: filters.coverageTypeId ?? null,
      brandId: filters.brandId ?? null,
      workplaceId: filters.workplaceId ?? null,
      shiftId: filters.shiftId ?? null,
      contractTypeId: filters.contractTypeId ?? null,
      educationLevelId: filters.educationLevelId ?? null,
      responsibilityLevelId: filters.responsibilityLevelId ?? null,
      clientPosition: filters.clientPosition?.trim() || null,
      createdByIds: filters.createdByIds?.length ? filters.createdByIds : [],
      careResponsibleUserId: filters.careResponsibleUserId ?? null,
      careResponsibleAts: filters.careResponsibleAts?.trim() || null,
      stateId: filters.stateId ?? null,
      generalCategoryId: filters.generalCategoryId ?? null,
      questionnaireId: filters.questionnaireId ?? null,
      brandName: filters.brandName?.trim() || null,
      workplaceName: filters.workplaceName?.trim() || null,
      contractTypeName: filters.contractTypeName?.trim() || null,
      educationLevelName: filters.educationLevelName?.trim() || null,
      responsibilityLevelName: filters.responsibilityLevelName?.trim() || null,
      coverageTypeName: filters.coverageTypeName?.trim() || null,
      requisitionTypeName: filters.requisitionTypeName?.trim() || null,
      stateName: filters.stateName?.trim() || null,
      generalCategoryName: filters.generalCategoryName?.trim() || null,
      shiftName: filters.shiftName?.trim() || null,
      filters: [],
      ordersBy: ['createAt:desc'] as string[],
    };
    return this.http
      .post<PositionListResponse>(this.api.apiUrl('/api/v1/positions/list'), body, {
        headers: this.api.buildHeaders(page, size),
      })
      .pipe(
        map((res) => ({
          items: (res.data ?? []).map((item) => ({
            ...item,
            brand: item.brand ?? '—',
            country: item.country ?? '—',
            state: item.state ?? '—',
            requisitionType: item.requisitionType ?? '—',
            coverageType: item.coverageType ?? '—',
            createdAt: item.createdAt,
          })),
          total: res.pagination?.total ?? 0,
        })),
      );
  }

  getDashboardKpis(): Observable<PositionDashboardKpis> {
    return this.http.get<PositionDashboardKpis>(this.api.apiUrl('/api/v1/positions/dashboard-kpis'), {
      headers: this.api.buildHeaders(),
    });
  }

  getById(id: number): Observable<PositionDetail> {
    return this.http.get<PositionDetail>(this.api.apiUrl(`/api/v1/positions/${id}`), {
      headers: this.api.buildHeaders(),
    });
  }

  create(request: CreatePositionRequest): Observable<CreatePositionResponse> {
    return this.http.post<CreatePositionResponse>(this.api.apiUrl('/api/v1/positions'), request, {
      headers: this.api.buildHeaders(),
    });
  }

  update(id: number, request: UpdatePositionRequest): Observable<UpdatePositionResponse> {
    return this.http.put<UpdatePositionResponse>(this.api.apiUrl(`/api/v1/positions/${id}`), request, {
      headers: this.api.buildHeaders(),
    });
  }

  duplicate(id: number, positionName: string): Observable<DuplicatePositionResponse> {
    return this.http.post<DuplicatePositionResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/duplicate`),
      { positionName },
      { headers: this.api.buildHeaders() },
    );
  }

  publishOnPortal(id: number): Observable<{ id: number; publishedOnPortal: boolean; publishedOnPortalAt: string | null }> {
    return this.http.post<{ id: number; publishedOnPortal: boolean; publishedOnPortalAt: string | null }>(
      this.api.apiUrl(`/api/v1/positions/${id}/publish-on-portal`),
      {},
      { headers: this.api.buildHeaders() },
    );
  }

  /**
   * Direct cancellation. Uses POST (not DELETE) so the JSON body is not dropped by proxies/clients.
   */
  delete(id: number, request: PositionCancellationRequest): Observable<DirectCancelPositionResponse> {
    return this.http.post<DirectCancelPositionResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/direct-cancellation`),
      request,
      { headers: this.api.buildHeaders() },
    );
  }

  getCancellationImpact(id: number): Observable<PositionCancellationImpact> {
    return this.http.get<PositionCancellationImpact>(
      this.api.apiUrl(`/api/v1/positions/${id}/cancellation-impact`),
      { headers: this.api.buildHeaders() },
    );
  }

  uploadCancellationEvidence(id: number, file: File): Observable<UploadCancellationEvidenceResponse> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<UploadCancellationEvidenceResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/cancellation-evidence`),
      formData,
      { headers: this.buildMultipartHeaders() },
    );
  }

  reassign(id: number, request: ReassignPositionRequest): Observable<ReassignPositionResponse> {
    return this.http.post<ReassignPositionResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/reassign`),
      request,
      { headers: this.api.buildHeaders() },
    );
  }

  listEvents(id: number, page = 0, size = 50): Observable<{ items: PositionEventItem[]; total: number }> {
    return this.http
      .get<PositionEventListResponse>(this.api.apiUrl(`/api/v1/positions/${id}/events`), {
        headers: this.api.buildHeaders(page, size),
      })
      .pipe(
        map((res) => ({
          items: res.data ?? [],
          total: res.pagination?.total ?? 0,
        })),
      );
  }

  requestCancellation(
    id: number,
    request: PositionCancellationRequest,
  ): Observable<RequestPositionCancellationResponse> {
    return this.http.post<RequestPositionCancellationResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/request-cancellation`),
      request,
      { headers: this.api.buildHeaders() },
    );
  }

  approveCancellation(id: number): Observable<{ id: number; status: string; companyId: number }> {
    return this.http.post<{ id: number; status: string; companyId: number }>(
      this.api.apiUrl(`/api/v1/positions/${id}/approve-cancellation`),
      {},
      { headers: this.api.buildHeaders() },
    );
  }

  rejectCancellation(id: number, reason?: string | null): Observable<RejectPositionCancellationResponse> {
    return this.http.post<RejectPositionCancellationResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/reject-cancellation`),
      { reason: reason ?? null },
      { headers: this.api.buildHeaders() },
    );
  }

  executeCancellation(id: number): Observable<ExecutePositionCancellationResponse> {
    return this.http.post<ExecutePositionCancellationResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/execute-cancellation`),
      {},
      { headers: this.api.buildHeaders() },
    );
  }

  getEvaluatestBattery(id: number): Observable<EvaluatestBatteryResponse> {
    return this.http.get<EvaluatestBatteryResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/evaluatest/battery`),
      { headers: this.api.buildHeaders() },
    );
  }

  updateEvaluatestBattery(
    id: number,
    request: UpdateEvaluatestBatteryRequest,
  ): Observable<EvaluatestBatteryResponse> {
    return this.http.put<EvaluatestBatteryResponse>(
      this.api.apiUrl(`/api/v1/positions/${id}/evaluatest/battery`),
      request,
      { headers: this.api.buildHeaders() },
    );
  }

  inviteEvaluatestCandidates(
    positionId: number,
    applicationIds: number[],
  ): Observable<EvaluatestInviteResponse> {
    return this.http.post<EvaluatestInviteResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/evaluatest/invitations`),
      { applicationIds },
      { headers: this.api.buildHeaders() },
    );
  }

  resendEvaluatestInvitations(
    positionId: number,
    applicationIds: number[],
  ): Observable<EvaluatestInviteResponse> {
    return this.http.post<EvaluatestInviteResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/evaluatest/invitations/resend`),
      { applicationIds },
      { headers: this.api.buildHeaders() },
    );
  }

  getEvaluatestResults(
    positionId: number,
    applicationId: number,
  ): Observable<EvaluatestResultsResponse> {
    return this.http.get<EvaluatestResultsResponse>(
      this.api.apiUrl(
        `/api/v1/positions/${positionId}/applications/${applicationId}/evaluatest/results`,
      ),
      { headers: this.api.buildHeaders() },
    );
  }

  downloadEvaluatestResultsPdf(
    positionId: number,
    applicationId: number,
  ): Observable<{ blob: Blob; filename: string }> {
    return this.http
      .get(
        this.api.apiUrl(
          `/api/v1/positions/${positionId}/applications/${applicationId}/evaluatest/results/pdf`,
        ),
        {
          headers: this.api.buildHeaders(),
          responseType: 'blob',
          observe: 'response',
        },
      )
      .pipe(
        map((response) => {
          const blob = response.body ?? new Blob();
          const disposition = response.headers.get('Content-Disposition') ?? '';
          const matched = /filename="?([^"]+)"?/i.exec(disposition);
          const contentType = response.headers.get('Content-Type') ?? blob.type ?? '';
          let filename =
            matched?.[1]?.trim() || `evaluatest-results-${applicationId}.docx`;
          if (!matched?.[1]) {
            if (contentType.includes('pdf')) {
              filename = `evaluatest-results-${applicationId}.pdf`;
            } else if (contentType.includes('msword') && !contentType.includes('openxmlformats')) {
              filename = `evaluatest-results-${applicationId}.doc`;
            } else {
              filename = `evaluatest-results-${applicationId}.docx`;
            }
          }
          return { blob, filename };
        }),
      );
  }

  uploadAiInterviewProfileImage(
    positionId: number,
    file: File,
  ): Observable<UploadAiInterviewProfileImageResponse> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<UploadAiInterviewProfileImageResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/ai-interview-profile-image`),
      formData,
      { headers: this.buildMultipartHeaders() },
    );
  }

  private buildMultipartHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('sh_token') ?? '';
    return new HttpHeaders({
      applicationId: environment.applicationId,
      companyId: String(this.tenantContext.getCompanyId()),
      authorization: token ? `Bearer ${token}` : '',
    });
  }
}
