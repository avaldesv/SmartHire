import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { ShPaginatorComponent } from '../../../shared/components/paginator/sh-paginator.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { COMMON_CLEAR_FILTERS } from '../../../core/i18n/common-labels';
import { FEEDBACK_GENERIC_WARNING_TITLE } from '../../../core/i18n/feedback-labels';
import { debounceTime, filter, forkJoin } from 'rxjs';
import { AppPermissions } from '../../../core/auth/app-permissions';
import {
  PUBTEMPLATES_COL_ACTIVE,
  PUBTEMPLATES_COL_DEFAULT,
  PUBTEMPLATES_COL_PLATFORM,
  PUBTEMPLATES_COL_NAME,
  PUBTEMPLATES_DUPLICATE_BUTTON,
  PUBTEMPLATES_EMPTY,
  PUBTEMPLATES_ERRORS_DELETE,
  PUBTEMPLATES_ERRORS_DUPLICATE,
  PUBTEMPLATES_ERRORS_LIST,
  PUBTEMPLATES_NEW_BUTTON,
  PUBTEMPLATES_PAGE_TITLE,
  PUBTEMPLATES_SUCCESS_DELETED,
  PUBTEMPLATES_SUCCESS_DUPLICATED,
  PUBTEMPLATES_SUCCESS_SAVED,
  publicationTemplatesDeleteConfirm,
} from '../../../core/i18n/publication-templates-labels';
import { PermissionService } from '../../../core/services/permission.service';
import { PublicationTemplateApiService } from '../../../core/services/publication-template-api.service';
import { SocialPlatformApiService } from '../../../core/services/social-platform-api.service';
import { TableRowActionsComponent } from '../../../shared/components/table-row-actions/table-row-actions.component';
import { PublicationTemplateItem } from '../../../shared/models/publication-template.model';
import {
  PublicationTemplateFormDialogComponent,
  PublicationTemplateFormDialogData,
} from './publication-template-form-dialog.component';

@Component({
  selector: 'sh-publication-templates-admin',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    ShPaginatorComponent,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatTooltipModule,
    TableRowActionsComponent,
  ],
  templateUrl: './publication-templates-admin.component.html',
  styleUrl: './publication-templates-admin.component.scss',
})
export class PublicationTemplatesAdminComponent implements OnInit {
  private readonly api = inject(PublicationTemplateApiService);
  private readonly permissions = inject(PermissionService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly socialPlatformApi = inject(SocialPlatformApiService);

  loading = true;
  deletingId: number | null = null;
  duplicatingId: number | null = null;
  private allItems: PublicationTemplateItem[] = [];
  data: PublicationTemplateItem[] = [];
  total = 0;
  pageIndex = 0;
  pageSize = 10;

  readonly columns = ['name', 'platform', 'isDefault', 'isActive', 'actions'];
  private platformNames = new Map<number, string>();

  readonly pageTitle = PUBTEMPLATES_PAGE_TITLE;
  readonly newButton = PUBTEMPLATES_NEW_BUTTON;
  readonly columnName = PUBTEMPLATES_COL_NAME;
  readonly columnPlatform = PUBTEMPLATES_COL_PLATFORM;
  readonly columnDefault = PUBTEMPLATES_COL_DEFAULT;
  readonly columnActive = PUBTEMPLATES_COL_ACTIVE;
  readonly emptyLabel = PUBTEMPLATES_EMPTY;
  readonly duplicateLabel = PUBTEMPLATES_DUPLICATE_BUTTON;
  readonly clearFiltersLabel = COMMON_CLEAR_FILTERS;
  readonly searchLabel = $localize`:@@pubtemplates.search:Buscar plantilla`;

  readonly searchForm = this.fb.nonNullable.group({ search: [''] });

  ngOnInit(): void {
    this.load();
    this.searchForm.controls.search.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.pageIndex = 0;
      this.applyFilter();
    });
  }

  canCreate(): boolean {
    return this.permissions.hasAuthority(AppPermissions.SETTINGS_PUBLICATION_CREATE);
  }

  canEdit(): boolean {
    return this.permissions.hasAuthority(AppPermissions.SETTINGS_PUBLICATION_EDIT);
  }

  canDelete(): boolean {
    return this.permissions.hasAuthority(AppPermissions.SETTINGS_PUBLICATION_DELETE);
  }

  load(): void {
    this.loading = true;
    forkJoin({
      templates: this.api.list(0, 100),
      platforms: this.socialPlatformApi.list({ isActive: true }),
    }).subscribe({
      next: ({ templates, platforms }) => {
        this.platformNames = new Map(platforms.map((item) => [item.id, item.name]));
        this.allItems = templates.items;
        this.applyFilter();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showApiError(err, { fallbackMessage: PUBTEMPLATES_ERRORS_LIST });
      },
    });
  }

  private applyFilter(): void {
    const q = this.searchForm.controls.search.value.trim().toLowerCase();
    const filtered = !q
      ? this.allItems
      : this.allItems.filter(
          (r) =>
            r.name?.toLowerCase().includes(q) ||
            this.platformName(r.platformId).toLowerCase().includes(q),
        );
    this.total = filtered.length;
    const start = this.pageIndex * this.pageSize;
    this.data = filtered.slice(start, start + this.pageSize);
  }

  onPage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.applyFilter();
  }

  clearFilters(): void {
    this.searchForm.controls.search.setValue('');
    this.pageIndex = 0;
    this.applyFilter();
  }

  platformName(platformId: number | null): string {
    if (platformId == null) {
      return '—';
    }
    return this.platformNames.get(platformId) ?? String(platformId);
  }

  openCreate(): void {
    if (!this.canCreate()) {
      return;
    }
    this.openDialog({});
  }

  openEdit(row: PublicationTemplateItem): void {
    if (!this.canEdit()) {
      return;
    }
    this.openDialog({ templateId: row.id });
  }

  private openDialog(data: PublicationTemplateFormDialogData): void {
    const ref = this.dialog.open<PublicationTemplateFormDialogComponent, PublicationTemplateFormDialogData, boolean>(
      PublicationTemplateFormDialogComponent,
      {
        width: '1176px',
        maxWidth: '98vw',
        maxHeight: '95vh',
        height: '95vh',
        autoFocus: 'first-heading',
        data,
      },
    );
    ref
      .afterClosed()
      .pipe(filter((saved): saved is boolean => saved === true))
      .subscribe(() => {
        this.feedback.showSuccess(PUBTEMPLATES_SUCCESS_SAVED);
        this.load();
      });
  }

  duplicateTemplate(row: PublicationTemplateItem): void {
    if (!this.canCreate() || this.duplicatingId != null) {
      return;
    }
    this.duplicatingId = row.id;
    this.api.duplicate(row.id).subscribe({
      next: () => {
        this.duplicatingId = null;
        this.feedback.showSuccess(PUBTEMPLATES_SUCCESS_DUPLICATED);
        this.load();
      },
      error: (err) => {
        this.duplicatingId = null;
        this.feedback.showApiError(err, { fallbackMessage: PUBTEMPLATES_ERRORS_DUPLICATE });
      },
    });
  }

  deleteTemplate(row: PublicationTemplateItem): void {
    if (!this.canDelete()) {
      return;
    }
    this.feedback
      .confirm({
        title: FEEDBACK_GENERIC_WARNING_TITLE,
        message: publicationTemplatesDeleteConfirm(row.name),
        confirmWarn: true,
      })
      .subscribe((ok) => {
        if (!ok) {
          return;
        }
        this.deletingId = row.id;
        this.api.delete(row.id).subscribe({
          next: () => {
            this.deletingId = null;
            this.feedback.showSuccess(PUBTEMPLATES_SUCCESS_DELETED);
            this.load();
          },
          error: (err) => {
            this.deletingId = null;
            this.feedback.showApiError(err, { fallbackMessage: PUBTEMPLATES_ERRORS_DELETE });
          },
        });
      });
  }
}
