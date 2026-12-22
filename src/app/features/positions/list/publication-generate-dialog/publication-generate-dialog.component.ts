import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PageEvent } from '@angular/material/paginator';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { FeedbackDialogService } from '../../../../core/feedback/feedback-dialog.service';
import { FEEDBACK_GENERIC_INFO_TITLE } from '../../../../core/i18n/feedback-labels';
import {
  PUBGEN_BACK,
  PUBGEN_NEXT,
  PUBGEN_TAB_CHANNEL,
  PUBGEN_TAB_PAGES,
  PUBGEN_TAB_PREVIEW,
  PUBGEN_CHANNEL_EMAIL_HINT,
  PUBGEN_CHANNEL_EMAIL_NAME,
  PUBGEN_CHANNEL_FACEBOOK_HINT,
  PUBGEN_CHANNEL_WHATSAPP_HINT,
  PUBGEN_CHANNELS_ERROR,
  PUBGEN_CHANNELS_SUBTITLE,
  PUBGEN_CLOSE,
  PUBGEN_COMPOSE_SUBTITLE,
  PUBGEN_CONTACT_SECTION,
  PUBGEN_DIALOG_TITLE,
  PUBGEN_DIAL_CODES_ERROR,
  PUBGEN_DOWNLOAD,
  PUBGEN_EMAIL_ERROR,
  PUBGEN_EMAIL_LOADING,
  PUBGEN_EMAIL_SECTION,
  PUBGEN_EMAIL_SUCCESS_ASK,
  PUBGEN_ERROR_GENERATE,
  PUBGEN_FACEBOOK_PAGES_EMPTY,
  PUBGEN_PAGES_COL_PAGE,
  PUBGEN_PAGES_COL_PROFILE,
  PUBGEN_PAGES_SELECT_ALL_ARIA,
  PUBGEN_FACEBOOK_PAGES_ERROR,
  PUBGEN_FACEBOOK_PAGES_SUBTITLE,
  PUBGEN_FACEBOOK_PUBLISH,
  PUBGEN_FACEBOOK_SECTION,
  PUBGEN_FIELD_CAPTION,
  PUBGEN_FIELD_EMAIL,
  PUBGEN_FIELD_FORMAT,
  PUBGEN_FIELD_PHONE,
  PUBGEN_FIELD_SHARE_EMAIL,
  PUBGEN_FACEBOOK_VARIABLES_HINT,
  PUBGEN_FACEBOOK_VARIABLES_LABEL,
  PUBGEN_FIELD_TEMPLATES,
  PUBGEN_FIELD_TEMPLATE,
  PUBGEN_TABS_ARIA,
  pubgenEmailSubject,
  PUBGEN_FORMAT_JPG,
  PUBGEN_FORMAT_PDF,
  PUBGEN_NO_TEMPLATE_PLATFORM,
  pubgenFacebookCaptionDefault,
  PUBGEN_PREVIEW_EMPTY,
  PUBGEN_PREVIEW_LOADING,
  PUBGEN_PREVIEW_MISSING_CONTACT,
  PUBGEN_PREVIEW_PDF_ARIA,
  PUBGEN_PREVIEW_TITLE,
  PUBGEN_SEND_EMAIL,
  PUBGEN_SHARE_ERROR,
  PUBGEN_SHARE_JPG_HINT,
  PUBGEN_SHARE_LOADING,
  PUBGEN_SHARE_SEND_ANOTHER,
  PUBGEN_SHARE_SUCCESS_ASK,
  PUBGEN_SHARE_SUCCESS_TITLE,
  PUBGEN_SHARE_WHATSAPP,
  PUBGEN_TEMPLATES_CHECK_ERROR,
  PUBGEN_WHATSAPP_SECTION,
} from '../../../../core/i18n/publication-generate-labels';
import { PublicationFacebookPublishService } from '../../../../core/services/publication-facebook-publish.service';
import {
  FacebookPageItem,
  PublicationChannelItem,
  PublicationDocumentFormat,
  PublicationGenerateApiService,
} from '../../../../core/services/publication-generate-api.service';
import {
  CountryDialCodeOption,
  ReferenceDataService,
} from '../../../../core/services/reference-data.service';
import {
  ShModalActionsDirective,
  ShModalFormComponent,
} from '../../../../shared/components/modal-form/sh-modal-form.component';
import { ShPhoneFieldsComponent } from '../../../../shared/components/phone-fields/sh-phone-fields.component';
import { sanitizeJobDescriptionChatMessage } from '../../wizard/job-description-ai-field/sanitize-job-description-chat';
import { PublicationNoTemplateDialogComponent } from '../publication-no-template-dialog.component';
import { ShFilterableSelectComponent } from '../../../../shared/components/filterable-select/sh-filterable-select.component';
import { ShPaginatorComponent } from '../../../../shared/components/paginator/sh-paginator.component';

export interface PublicationGenerateDialogData {
  positionId: number;
  contactEmail: string;
  contactPhone: string;
  positionName?: string | null;
  jobDescription?: string | null;
}

const DEFAULT_DIAL_CODE = '+52';
const DEV_DEFAULT_SHARE_EMAIL = 'smarthirebtech@gmail.com';

@Component({
  selector: 'sh-publication-generate-dialog',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    ShFilterableSelectComponent,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    ShModalFormComponent,
    ShModalActionsDirective,
    ShPhoneFieldsComponent,
    ShPaginatorComponent,
  ],
  templateUrl: './publication-generate-dialog.component.html',
  styleUrl: './publication-generate-dialog.component.scss',
})
export class PublicationGenerateDialogComponent implements OnInit, OnDestroy {
  private readonly dialogRef = inject(MatDialogRef<PublicationGenerateDialogComponent>);
  readonly data = inject<PublicationGenerateDialogData>(MAT_DIALOG_DATA);
  private readonly api = inject(PublicationGenerateApiService);
  private readonly referenceData = inject(ReferenceDataService);
  private readonly dialog = inject(MatDialog);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly facebookPublish = inject(PublicationFacebookPublishService);
  private readonly fb = inject(FormBuilder);
  private readonly sanitizer = inject(DomSanitizer);

  readonly dialogTitle = PUBGEN_DIALOG_TITLE;
  readonly contactSectionLabel = PUBGEN_CONTACT_SECTION;
  readonly fieldEmail = PUBGEN_FIELD_EMAIL;
  readonly fieldPhone = PUBGEN_FIELD_PHONE;
  readonly fieldFormat = PUBGEN_FIELD_FORMAT;
  readonly fieldTemplate = PUBGEN_FIELD_TEMPLATE;
  readonly fieldTemplates = PUBGEN_FIELD_TEMPLATES;
  readonly tabsAriaLabel = PUBGEN_TABS_ARIA;
  readonly fieldCaption = PUBGEN_FIELD_CAPTION;
  readonly facebookVariablesLabel = PUBGEN_FACEBOOK_VARIABLES_LABEL;
  readonly facebookVariablesHint = PUBGEN_FACEBOOK_VARIABLES_HINT;
  readonly facebookCaptionVariables = ['url', 'puesto', 'correo', 'telefono', 'marca'] as const;
  readonly closeLabel = PUBGEN_CLOSE;
  readonly backLabel = PUBGEN_BACK;
  readonly nextLabel = PUBGEN_NEXT;
  readonly tabChannelLabel = PUBGEN_TAB_CHANNEL;
  readonly tabPreviewLabel = PUBGEN_TAB_PREVIEW;
  readonly tabPagesLabel = PUBGEN_TAB_PAGES;
  readonly downloadLabel = PUBGEN_DOWNLOAD;
  readonly previewTitle = PUBGEN_PREVIEW_TITLE;
  readonly previewPdfAria = PUBGEN_PREVIEW_PDF_ARIA;
  readonly previewEmptyLabel = PUBGEN_PREVIEW_EMPTY;
  readonly previewMissingContactLabel = PUBGEN_PREVIEW_MISSING_CONTACT;
  readonly previewLoadingLabel = PUBGEN_PREVIEW_LOADING;
  readonly whatsappSectionLabel = PUBGEN_WHATSAPP_SECTION;
  readonly emailSectionLabel = PUBGEN_EMAIL_SECTION;
  readonly facebookSectionLabel = PUBGEN_FACEBOOK_SECTION;
  readonly fieldShareEmail = PUBGEN_FIELD_SHARE_EMAIL;
  readonly shareWhatsAppLabel = PUBGEN_SHARE_WHATSAPP;
  readonly sendEmailLabel = PUBGEN_SEND_EMAIL;
  readonly shareJpgHint = PUBGEN_SHARE_JPG_HINT;
  readonly shareLoadingLabel = PUBGEN_SHARE_LOADING;
  readonly emailLoadingLabel = PUBGEN_EMAIL_LOADING;
  readonly facebookPagesEmpty = PUBGEN_FACEBOOK_PAGES_EMPTY;
  readonly pagesColProfile = PUBGEN_PAGES_COL_PROFILE;
  readonly pagesColPage = PUBGEN_PAGES_COL_PAGE;
  readonly pagesSelectAllAria = PUBGEN_PAGES_SELECT_ALL_ARIA;
  readonly facebookPublishLabel = PUBGEN_FACEBOOK_PUBLISH;

  readonly formatOptions: { value: PublicationDocumentFormat; label: string }[] = [
    { value: 'JPG', label: PUBGEN_FORMAT_JPG },
    { value: 'PDF', label: PUBGEN_FORMAT_PDF },
  ];

  step: 'channels' | 'compose' | 'pages' = 'channels';
  loadingChannels = true;
  channels: PublicationChannelItem[] = [];
  selectedChannel: PublicationChannelItem | null = null;
  templateOptions: { value: number; label: string }[] = [];
  templates: { id: number; name: string; isDefault: boolean }[] = [];

  generating = false;
  sharing = false;
  sendingEmail = false;
  loadingPages = false;
  facebookPages: FacebookPageItem[] = [];
  selectedPageKeys = new Set<string>();
  pagesPageIndex = 0;
  pagesPageSize = 10;
  previewImageSrc: string | null = null;
  previewPdfUrl: SafeResourceUrl | null = null;
  isPdf = false;

  private currentBlob: Blob | null = null;
  private objectUrl: string | null = null;
  private generateSub: Subscription | null = null;
  private shareSub: Subscription | null = null;
  private emailSub: Subscription | null = null;
  private contactSub: Subscription | null = null;
  private templateSub: Subscription | null = null;
  private captionCaret: { start: number; end: number } | null = null;

  @ViewChild('captionInput') private captionInput?: ElementRef<HTMLTextAreaElement>;

  readonly configForm = this.fb.nonNullable.group({
    contactEmail: [this.data.contactEmail, [Validators.required, Validators.email]],
    contactPhone: [this.data.contactPhone, Validators.required],
    templateId: [0, Validators.required],
    caption: [''],
  });

  readonly formatForm = this.fb.nonNullable.group({
    format: ['JPG' as PublicationDocumentFormat, Validators.required],
  });

  readonly shareForm = this.fb.nonNullable.group({
    countryPrefix: [DEFAULT_DIAL_CODE, Validators.required],
    phoneNumber: [''],
    email: [DEV_DEFAULT_SHARE_EMAIL, [Validators.email]],
  });

  get currentTitle(): string {
    return this.selectedChannel
      ? `${this.dialogTitle} · ${this.channelLabel(this.selectedChannel)}`
      : this.dialogTitle;
  }

  get currentSubtitle(): string {
    if (this.step === 'channels') {
      return PUBGEN_CHANNELS_SUBTITLE;
    }
    if (this.step === 'pages') {
      return PUBGEN_FACEBOOK_PAGES_SUBTITLE;
    }
    return PUBGEN_COMPOSE_SUBTITLE;
  }

  get allPagesSelected(): boolean {
    return this.facebookPages.length > 0 && this.selectedPageKeys.size === this.facebookPages.length;
  }

  get somePagesSelected(): boolean {
    return this.selectedPageKeys.size > 0 && !this.allPagesSelected;
  }

  get pagedFacebookPages(): FacebookPageItem[] {
    const start = this.pagesPageIndex * this.pagesPageSize;
    return this.facebookPages.slice(start, start + this.pagesPageSize);
  }

  onPagesPage(event: PageEvent): void {
    this.pagesPageIndex = event.pageIndex;
    this.pagesPageSize = event.pageSize;
  }

  ngOnInit(): void {
    this.syncDialogSize();
    this.loadDialCodes();
    this.api.listChannels(this.data.positionId).subscribe({
      next: (res) => {
        this.channels = res.channels ?? [];
        this.loadingChannels = false;
      },
      error: (err) => {
        this.loadingChannels = false;
        this.feedback.showApiError(err, { fallbackMessage: PUBGEN_CHANNELS_ERROR });
      },
    });
    this.contactSub = this.configForm.controls.contactPhone.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.tryGenerate());
    this.templateSub = this.configForm.controls.templateId.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.tryGenerate());
  }

  ngOnDestroy(): void {
    this.generateSub?.unsubscribe();
    this.shareSub?.unsubscribe();
    this.emailSub?.unsubscribe();
    this.contactSub?.unsubscribe();
    this.templateSub?.unsubscribe();
    this.revokeObjectUrl();
  }

  get hasAnnouncementContact(): boolean {
    const email = this.configForm.controls.contactEmail.value.trim();
    const phone = this.configForm.controls.contactPhone.value.trim();
    return email.length > 0 && phone.length > 0;
  }

  get previewEmptyMessage(): string {
    return this.hasAnnouncementContact ? this.previewEmptyLabel : this.previewMissingContactLabel;
  }

  get canShareWhatsApp(): boolean {
    return (
      !!this.buildSharePhone() &&
      this.formatForm.controls.format.value === 'JPG' &&
      !this.generating &&
      !this.sharing &&
      !this.sendingEmail &&
      !!this.previewImageSrc &&
      this.hasTemplate()
    );
  }

  get canSendEmail(): boolean {
    const email = (this.shareForm.controls.email.value ?? '').trim();
    return (
      !!email &&
      this.shareForm.controls.email.valid &&
      !this.generating &&
      !this.sharing &&
      !this.sendingEmail &&
      (!!this.previewImageSrc || !!this.previewPdfUrl) &&
      this.hasTemplate()
    );
  }

  get canOpenFacebookPages(): boolean {
    return (
      !!this.configForm.controls.caption.value.trim() &&
      this.formatForm.controls.format.value === 'JPG' &&
      !this.generating &&
      !!this.previewImageSrc &&
      this.hasTemplate()
    );
  }

  get canPublishFacebook(): boolean {
    return this.selectedPageKeys.size > 0 && !this.loadingPages;
  }

  get selectorLabel(): string {
    return this.selectedChannel?.code === 'FACEBOOK' ? this.fieldTemplates : this.fieldTemplate;
  }

  rememberCaptionSelection(event: Event): void {
    const el = event.target as HTMLTextAreaElement | null;
    if (!el || el.tagName !== 'TEXTAREA') {
      return;
    }
    this.captionCaret = { start: el.selectionStart ?? 0, end: el.selectionEnd ?? 0 };
  }

  insertCaptionVariable(token: string): void {
    const control = this.configForm.controls.caption;
    const current = control.value ?? '';
    const el = this.captionInput?.nativeElement;
    const live =
      el && document.activeElement === el
        ? { start: el.selectionStart ?? 0, end: el.selectionEnd ?? 0 }
        : this.captionCaret;
    let start = live?.start ?? current.length;
    let end = live?.end ?? current.length;
    start = Math.max(0, Math.min(start, current.length));
    end = Math.max(start, Math.min(end, current.length));
    const before = current.slice(0, start);
    const after = current.slice(end);
    const needsSpace = before.length > 0 && !/[\s]$/.test(before);
    const insert = `${needsSpace ? ' ' : ''}{{${token}}}`;
    control.setValue(`${before}${insert}${after}`);
    const pos = before.length + insert.length;
    this.captionCaret = { start: pos, end: pos };
    queueMicrotask(() => {
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  }

  channelLabel(channel: PublicationChannelItem): string {
    return channel.code === 'EMAIL' ? PUBGEN_CHANNEL_EMAIL_NAME : channel.name;
  }

  channelHint(code: string): string {
    if (code === 'EMAIL') {
      return PUBGEN_CHANNEL_EMAIL_HINT;
    }
    if (code === 'WHATSAPP') {
      return PUBGEN_CHANNEL_WHATSAPP_HINT;
    }
    if (code === 'FACEBOOK') {
      return PUBGEN_CHANNEL_FACEBOOK_HINT;
    }
    return '';
  }

  channelIcon(code: string): string {
    if (code === 'EMAIL') {
      return 'email';
    }
    if (code === 'WHATSAPP') {
      return 'chat';
    }
    if (code === 'FACEBOOK') {
      return 'facebook';
    }
    return 'public';
  }

  selectChannel(channel: PublicationChannelItem): void {
    this.selectedChannel = channel;
    this.clearPreview();
    this.api.listGenerateTemplates(this.data.positionId, channel.platformId).subscribe({
      next: ({ templates }) => {
        this.templates = templates ?? [];
        this.templateOptions = this.templates.map((item) => ({ value: item.id, label: item.name }));
        if (!this.templateOptions.length) {
          this.feedback.showInfo(FEEDBACK_GENERIC_INFO_TITLE, PUBGEN_NO_TEMPLATE_PLATFORM);
          this.dialog
            .open(PublicationNoTemplateDialogComponent, { width: '480px', maxWidth: '95vw' })
            .afterClosed()
            .subscribe((result) => {
              if (result === 'goto-templates') {
                this.dialogRef.close();
              }
            });
          return;
        }
        const preferred =
          this.templates.find((item) => item.isDefault)?.id ?? this.templateOptions[0].value;
        this.configForm.controls.templateId.setValue(preferred, { emitEvent: false });
        if (channel.code === 'FACEBOOK' || channel.code === 'WHATSAPP') {
          this.formatForm.controls.format.setValue('JPG', { emitEvent: false });
        }
        if (channel.code === 'FACEBOOK' && !this.configForm.controls.caption.value.trim()) {
          this.configForm.controls.caption.setValue(this.defaultFacebookCaption());
        }
      },
      error: (err) => {
        this.feedback.showApiError(err, { fallbackMessage: PUBGEN_TEMPLATES_CHECK_ERROR });
      },
    });
  }

  get canLeaveChannels(): boolean {
    return !!this.selectedChannel && this.templateOptions.length > 0 && !this.loadingChannels;
  }

  canOpenTab(step: 'channels' | 'compose' | 'pages'): boolean {
    if (step === 'channels') {
      return true;
    }
    if (step === 'compose') {
      return this.canLeaveChannels;
    }
    return this.selectedChannel?.code === 'FACEBOOK' && this.canOpenFacebookPages;
  }

  goToTab(step: 'channels' | 'compose' | 'pages'): void {
    if (!this.canOpenTab(step) || this.step === step) {
      return;
    }
    if (step === 'pages') {
      this.openFacebookPages();
      return;
    }
    this.step = step;
    if (step === 'compose') {
      this.tryGenerate();
    }
  }

  tabsNext(): void {
    if (this.step === 'channels' && this.canLeaveChannels) {
      this.goToTab('compose');
      return;
    }
    if (this.step === 'compose' && this.selectedChannel?.code === 'FACEBOOK') {
      this.openFacebookPages();
    }
  }

  tabsBack(): void {
    if (this.step === 'pages') {
      this.step = 'compose';
      return;
    }
    if (this.step === 'compose') {
      this.step = 'channels';
    }
  }

  onFormatChange(): void {
    this.tryGenerate();
  }

  download(): void {
    if (!this.currentBlob) {
      return;
    }
    const extension = this.formatForm.controls.format.value === 'PDF' ? 'pdf' : 'jpg';
    const url = URL.createObjectURL(this.currentBlob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `publicacion-${this.data.positionId}.${extension}`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  shareWhatsApp(): void {
    if (!this.canShareWhatsApp) {
      if (this.formatForm.controls.format.value !== 'JPG') {
        this.feedback.showInfo(FEEDBACK_GENERIC_INFO_TITLE, PUBGEN_SHARE_JPG_HINT);
      }
      return;
    }
    const phone = this.buildSharePhone();
    if (!phone || !this.hasTemplate()) {
      return;
    }
    this.sharing = true;
    this.shareSub?.unsubscribe();
    this.shareSub = this.api
      .shareWhatsApp(this.data.positionId, {
        templateId: this.configForm.controls.templateId.value,
        phone,
        contactEmail: this.configForm.controls.contactEmail.value,
        contactPhone: this.configForm.controls.contactPhone.value,
        descripcion: `publicacion-${this.data.positionId}.jpg`,
      })
      .subscribe({
        next: () => {
          this.sharing = false;
          this.feedback
            .showSuccessChoice({
              title: PUBGEN_SHARE_SUCCESS_TITLE,
              message: PUBGEN_SHARE_SUCCESS_ASK,
              confirmLabel: PUBGEN_SHARE_SEND_ANOTHER,
              cancelLabel: PUBGEN_CLOSE,
            })
            .subscribe((sendAnother) => {
              if (!sendAnother) {
                this.dialogRef.close();
              }
            });
        },
        error: (err) => {
          this.sharing = false;
          this.feedback.showApiError(err, { fallbackMessage: PUBGEN_SHARE_ERROR });
        },
      });
  }

  sendEmail(): void {
    if (!this.canSendEmail) {
      this.shareForm.controls.email.markAsTouched();
      return;
    }
    if (!this.hasTemplate()) {
      return;
    }
    this.sendingEmail = true;
    this.emailSub?.unsubscribe();
    this.emailSub = this.api
      .sendEmail(this.data.positionId, {
        templateId: this.configForm.controls.templateId.value,
        toEmail: this.shareForm.controls.email.value.trim(),
        format: this.formatForm.controls.format.value,
        contactEmail: this.configForm.controls.contactEmail.value,
        contactPhone: this.configForm.controls.contactPhone.value,
        subject: pubgenEmailSubject(this.data.positionId),
      })
      .subscribe({
        next: () => {
          this.sendingEmail = false;
          this.feedback
            .showSuccessChoice({
              title: PUBGEN_SHARE_SUCCESS_TITLE,
              message: PUBGEN_EMAIL_SUCCESS_ASK,
              confirmLabel: PUBGEN_SHARE_SEND_ANOTHER,
              cancelLabel: PUBGEN_CLOSE,
            })
            .subscribe((sendAnother) => {
              if (!sendAnother) {
                this.dialogRef.close();
              }
            });
        },
        error: (err) => {
          this.sendingEmail = false;
          this.feedback.showApiError(err, { fallbackMessage: PUBGEN_EMAIL_ERROR });
        },
      });
  }

  openFacebookPages(): void {
    if (!this.canOpenFacebookPages) {
      return;
    }
    this.loadingPages = true;
    this.api.listFacebookPages(this.data.positionId).subscribe({
      next: (res) => {
        this.facebookPages = res.pages ?? [];
        this.pagesPageIndex = 0;
        this.selectedPageKeys = new Set(
          this.facebookPages.map((page) => this.pageKey(page)),
        );
        this.loadingPages = false;
        this.step = 'pages';
        this.syncDialogSize();
      },
      error: (err) => {
        this.loadingPages = false;
        this.feedback.showApiError(err, { fallbackMessage: PUBGEN_FACEBOOK_PAGES_ERROR });
      },
    });
  }

  toggleAllPages(): void {
    if (this.allPagesSelected) {
      this.selectedPageKeys = new Set();
      return;
    }
    this.selectedPageKeys = new Set(this.facebookPages.map((page) => this.pageKey(page)));
  }

  togglePage(page: FacebookPageItem, checked: boolean): void {
    const key = this.pageKey(page);
    const next = new Set(this.selectedPageKeys);
    if (checked) {
      next.add(key);
    } else {
      next.delete(key);
    }
    this.selectedPageKeys = next;
  }

  isPageSelected(page: FacebookPageItem): boolean {
    return this.selectedPageKeys.has(this.pageKey(page));
  }

  publishFacebook(): void {
    if (!this.canPublishFacebook || !this.hasTemplate()) {
      return;
    }
    const targets = this.facebookPages
      .filter((page) => this.selectedPageKeys.has(this.pageKey(page)))
      .map((page) => ({ profileId: page.profileId, pageId: page.pageId }));
    const started = this.facebookPublish.publish(this.data.positionId, {
      templateId: this.configForm.controls.templateId.value,
      caption: this.configForm.controls.caption.value.trim(),
      contactEmail: this.configForm.controls.contactEmail.value,
      contactPhone: this.configForm.controls.contactPhone.value,
      targets,
    });
    if (started) {
      this.dialogRef.close();
    }
  }

  private syncDialogSize(): void {
    this.dialogRef.updateSize('1080px', 'min(780px, 92vh)');
  }

  close(): void {
    this.dialogRef.close();
  }

  private defaultFacebookCaption(): string {
    const fromPosition = this.toCaptionText(this.data.jobDescription);
    if (fromPosition) {
      return fromPosition;
    }
    const positionName = (this.data.positionName ?? '').trim() || `#${this.data.positionId}`;
    return pubgenFacebookCaptionDefault(positionName);
  }

  private toCaptionText(raw: string | null | undefined): string {
    const decoded = sanitizeJobDescriptionChatMessage(raw ?? '');
    if (!decoded) {
      return '';
    }
    if (!/[<>]/.test(decoded)) {
      return decoded;
    }
    return decoded
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  private hasTemplate(): boolean {
    return (this.configForm.controls.templateId.value ?? 0) > 0;
  }

  private pageKey(page: FacebookPageItem): string {
    return `${page.profileId}:${page.pageId}`;
  }

  private buildSharePhone(): string {
    const prefix = (this.shareForm.controls.countryPrefix.value ?? '').replace(/\D+/g, '');
    const number = (this.shareForm.controls.phoneNumber.value ?? '').replace(/\D+/g, '');
    const combined = `${prefix}${number}`;
    return combined.length >= 8 ? combined : '';
  }

  private tryGenerate(): void {
    if (this.step !== 'compose' || this.configForm.invalid || !this.hasTemplate()) {
      return;
    }
    this.generate();
  }

  private generate(): void {
    this.generateSub?.unsubscribe();
    this.generating = true;
    this.previewImageSrc = null;
    this.previewPdfUrl = null;
    const format = this.formatForm.controls.format.value;
    this.generateSub = this.api
      .generate(this.data.positionId, {
        templateId: this.configForm.controls.templateId.value,
        format,
        contactEmail: this.configForm.controls.contactEmail.value,
        contactPhone: this.configForm.controls.contactPhone.value,
      })
      .subscribe({
        next: (blob) => {
          this.setPreview(blob, format);
          this.generating = false;
        },
        error: (err) => {
          this.generating = false;
          this.feedback.showApiError(err, { fallbackMessage: PUBGEN_ERROR_GENERATE });
        },
      });
  }

  private loadDialCodes(): void {
    this.referenceData.getUserTenantContext().subscribe({
      next: (ctx) => {
        this.referenceData.listCountryDialCodes(ctx.countryId).subscribe({
          next: (options) => this.applyDialCodes(options, ctx.countryId),
          error: (err) => this.feedback.showApiError(err, { fallbackMessage: PUBGEN_DIAL_CODES_ERROR }),
        });
      },
      error: () => {
        this.referenceData.listCountryDialCodes().subscribe({
          next: (options) => this.applyDialCodes(options, null),
          error: (err) => this.feedback.showApiError(err, { fallbackMessage: PUBGEN_DIAL_CODES_ERROR }),
        });
      },
    });
  }

  private applyDialCodes(options: CountryDialCodeOption[], preferredCountryId: number | null): void {
    if (!options.length) {
      this.shareForm.controls.countryPrefix.setValue(DEFAULT_DIAL_CODE);
      return;
    }
    const preferred =
      (preferredCountryId != null
        ? options.find((o) => o.countryId === preferredCountryId)?.dialCode
        : null) ??
      options.find((o) => o.dialCode === DEFAULT_DIAL_CODE)?.dialCode ??
      options[0].dialCode;
    this.shareForm.controls.countryPrefix.setValue(preferred);
  }

  private clearPreview(): void {
    this.generateSub?.unsubscribe();
    this.generating = false;
    this.revokeObjectUrl();
    this.currentBlob = null;
    this.previewImageSrc = null;
    this.previewPdfUrl = null;
  }

  private setPreview(blob: Blob, format: PublicationDocumentFormat): void {
    this.revokeObjectUrl();
    this.currentBlob = blob;
    this.objectUrl = URL.createObjectURL(blob);
    this.isPdf = format === 'PDF';
    if (this.isPdf) {
      this.previewPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.objectUrl);
      this.previewImageSrc = null;
    } else {
      this.previewImageSrc = this.objectUrl;
      this.previewPdfUrl = null;
    }
  }

  private revokeObjectUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }
}
