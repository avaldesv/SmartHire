import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClientService } from './api-client.service';

export type PublicationDocumentFormat = 'JPG' | 'PDF';

export interface GeneratePublicationRequest {
  templateId: number;
  format: PublicationDocumentFormat;
  contactEmail: string;
  contactPhone: string;
}

export interface SharePublicationWhatsAppRequest {
  templateId: number;
  phone: string;
  contactEmail: string;
  contactPhone: string;
  descripcion?: string;
}

export interface SharePublicationWhatsAppResponse {
  success: boolean;
  channel: string;
  destination: string;
}

export interface SharePublicationEmailRequest {
  templateId: number;
  toEmail: string;
  format: PublicationDocumentFormat;
  contactEmail: string;
  contactPhone: string;
  subject?: string;
}

export interface SharePublicationEmailResponse {
  success: boolean;
  channel: string;
  destination: string;
}

export interface PublicationChannelItem {
  platformId: number;
  code: string;
  name: string;
}

export interface PublicationChannelsResponse {
  channels: PublicationChannelItem[];
}

export interface PublicationGenerateTemplateItem {
  id: number;
  name: string;
  isDefault: boolean;
}

export interface PublicationGenerateTemplatesResponse {
  templates: PublicationGenerateTemplateItem[];
}

export interface FacebookPageItem {
  profileId: number;
  profileName: string;
  pageId: string;
  pageName: string;
}

export interface FacebookPagesResponse {
  pages: FacebookPageItem[];
}

export interface SharePublicationFacebookTarget {
  profileId: number;
  pageId: string;
}

export interface SharePublicationFacebookRequest {
  templateId: number;
  caption: string;
  contactEmail: string;
  contactPhone: string;
  targets: SharePublicationFacebookTarget[];
}

export interface SharePublicationFacebookResultItem {
  profileId: number;
  pageId: string;
  success: boolean;
  externalPostId: string | null;
  error: string | null;
}

export interface SharePublicationFacebookResponse {
  success: boolean;
  channel: string;
  results: SharePublicationFacebookResultItem[];
}

@Injectable({ providedIn: 'root' })
export class PublicationGenerateApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiClientService);

  listChannels(positionId: number): Observable<PublicationChannelsResponse> {
    return this.http.get<PublicationChannelsResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/publications/channels`),
      { headers: this.api.buildHeaders() },
    );
  }

  listGenerateTemplates(
    positionId: number,
    platformId: number,
  ): Observable<PublicationGenerateTemplatesResponse> {
    return this.http.get<PublicationGenerateTemplatesResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/publications/templates`),
      {
        headers: this.api.buildHeaders(0, 100),
        params: { platformId: String(platformId) },
      },
    );
  }

  generate(positionId: number, request: GeneratePublicationRequest): Observable<Blob> {
    return this.http.post(
      this.api.apiUrl(`/api/v1/positions/${positionId}/publications/generate`),
      request,
      {
        headers: this.api.buildHeaders(),
        responseType: 'blob',
      },
    );
  }

  shareWhatsApp(
    positionId: number,
    request: SharePublicationWhatsAppRequest,
  ): Observable<SharePublicationWhatsAppResponse> {
    return this.http.post<SharePublicationWhatsAppResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/publications/share-whatsapp`),
      request,
      { headers: this.api.buildHeaders() },
    );
  }

  sendEmail(
    positionId: number,
    request: SharePublicationEmailRequest,
  ): Observable<SharePublicationEmailResponse> {
    return this.http.post<SharePublicationEmailResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/publications/send-email`),
      request,
      { headers: this.api.buildHeaders() },
    );
  }

  listFacebookPages(positionId: number): Observable<FacebookPagesResponse> {
    return this.http.post<FacebookPagesResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/publications/facebook/pages`),
      {},
      { headers: this.api.buildHeaders() },
    );
  }

  shareFacebook(
    positionId: number,
    request: SharePublicationFacebookRequest,
  ): Observable<SharePublicationFacebookResponse> {
    return this.http.post<SharePublicationFacebookResponse>(
      this.api.apiUrl(`/api/v1/positions/${positionId}/publications/share-facebook`),
      request,
      { headers: this.api.buildHeaders() },
    );
  }
}
