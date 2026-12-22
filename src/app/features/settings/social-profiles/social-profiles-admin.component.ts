import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { debounceTime, filter } from 'rxjs';
import { AppPermissions } from '../../../core/auth/app-permissions';
import {
  CATALOG_FORM_DIALOG_PANEL_CLASS,
  catalogDialogConfig,
} from '../../../core/dialog/catalog-dialog.constants';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { COMMON_CLEAR_FILTERS } from '../../../core/i18n/common-labels';
import { FEEDBACK_GENERIC_WARNING_TITLE } from '../../../core/i18n/feedback-labels';
import {
  SOCIAL_PROFILES_COL_ACTIVE,
  SOCIAL_PROFILES_COL_NAME,
  SOCIAL_PROFILES_COL_PLATFORM,
  SOCIAL_PROFILES_COL_TOKEN,
  SOCIAL_PROFILES_EMPTY,
  SOCIAL_PROFILES_ERRORS_DELETE,
  SOCIAL_PROFILES_ERRORS_LIST,
  SOCIAL_PROFILES_NEW_BUTTON,
  SOCIAL_PROFILES_PAGE_TITLE,
  SOCIAL_PROFILES_SEARCH,
  SOCIAL_PROFILES_SUCCESS_DELETED,
  SOCIAL_PROFILES_SUCCESS_SAVED,
  socialProfilesDeleteConfirm,
} from '../../../core/i18n/social-profiles-labels';
import { PermissionService } from '../../../core/services/permission.service';
import { SocialProfileApiService } from '../../../core/services/social-profile-api.service';
import { ShPaginatorComponent } from '../../../shared/components/paginator/sh-paginator.component';
import { TableRowActionsComponent } from '../../../shared/components/table-row-actions/table-row-actions.component';
import { SocialProfileItem } from '../../../shared/models/social-profile.model';
import {
  SocialProfileFormDialogComponent,
  SocialProfileFormDialogData,
} from './social-profile-form-dialog.component';

@Component({
  selector: 'sh-social-profiles-admin',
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
    TableRowActionsComponent,
  ],
  templateUrl: './social-profiles-admin.component.html',
  styleUrl: './social-profiles-admin.component.scss',
})
export class SocialProfilesAdminComponent implements OnInit {
  private readonly api = inject(SocialProfileApiService);
  private readonly permissions = inject(PermissionService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);

  loading = true;
  deletingId: number | null = null;
  private allItems: SocialProfileItem[] = [];
  data: SocialProfileItem[] = [];
  total = 0;
  pageIndex = 0;
  pageSize = 10;

  readonly columns = ['name', 'platform', 'token', 'isActive', 'actions'];
  readonly pageTitle = SOCIAL_PROFILES_PAGE_TITLE;
  readonly newButton = SOCIAL_PROFILES_NEW_BUTTON;
  readonly columnName = SOCIAL_PROFILES_COL_NAME;
  readonly columnPlatform = SOCIAL_PROFILES_COL_PLATFORM;
  readonly columnToken = SOCIAL_PROFILES_COL_TOKEN;
  readonly columnActive = SOCIAL_PROFILES_COL_ACTIVE;
  readonly emptyLabel = SOCIAL_PROFILES_EMPTY;
  readonly clearFiltersLabel = COMMON_CLEAR_FILTERS;
  readonly searchLabel = SOCIAL_PROFILES_SEARCH;
  readonly searchForm = this.fb.nonNullable.group({ search: [''] });

  ngOnInit(): void {
    this.load();
    this.searchForm.controls.search.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.pageIndex = 0;
      this.applyFilter();
    });
  }

  canCreate(): boolean {
    return this.permissions.hasAuthority(AppPermissions.SETTINGS_SOCIAL_PROFILE_CREATE);
  }

  canEdit(): boolean {
    return this.permissions.hasAuthority(AppPermissions.SETTINGS_SOCIAL_PROFILE_EDIT);
  }

  canDelete(): boolean {
    return this.permissions.hasAuthority(AppPermissions.SETTINGS_SOCIAL_PROFILE_DELETE);
  }

  load(): void {
    this.loading = true;
    this.api.list(0, 100).subscribe({
      next: ({ items }) => {
        this.allItems = items;
        this.applyFilter();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showApiError(err, { fallbackMessage: SOCIAL_PROFILES_ERRORS_LIST });
      },
    });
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

  openCreate(): void {
    if (!this.canCreate()) {
      return;
    }
    this.openDialog({});
  }

  openEdit(row: SocialProfileItem): void {
    if (!this.canEdit()) {
      return;
    }
    this.openDialog({ profileId: row.id });
  }

  deleteProfile(row: SocialProfileItem): void {
    if (!this.canDelete()) {
      return;
    }
    this.feedback
      .confirm({
        title: FEEDBACK_GENERIC_WARNING_TITLE,
        message: socialProfilesDeleteConfirm(row.name),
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
            this.feedback.showSuccess(SOCIAL_PROFILES_SUCCESS_DELETED);
            this.load();
          },
          error: (err) => {
            this.deletingId = null;
            this.feedback.showApiError(err, { fallbackMessage: SOCIAL_PROFILES_ERRORS_DELETE });
          },
        });
      });
  }

  private openDialog(data: SocialProfileFormDialogData): void {
    const ref = this.dialog.open<SocialProfileFormDialogComponent, SocialProfileFormDialogData, boolean>(
      SocialProfileFormDialogComponent,
      catalogDialogConfig('520px', {
        autoFocus: 'first-heading',
        panelClass: [CATALOG_FORM_DIALOG_PANEL_CLASS, 'sh-social-profile-form-dialog-panel'],
        data,
      }),
    );
    ref
      .afterClosed()
      .pipe(filter((saved): saved is boolean => saved === true))
      .subscribe(() => {
        this.feedback.showSuccess(SOCIAL_PROFILES_SUCCESS_SAVED);
        this.load();
      });
  }

  private applyFilter(): void {
    const q = this.searchForm.controls.search.value.trim().toLowerCase();
    const filtered = !q
      ? this.allItems
      : this.allItems.filter(
          (row) =>
            row.name?.toLowerCase().includes(q) ||
            (row.platformName ?? '').toLowerCase().includes(q) ||
            (row.platformCode ?? '').toLowerCase().includes(q),
        );
    this.total = filtered.length;
    const start = this.pageIndex * this.pageSize;
    this.data = filtered.slice(start, start + this.pageSize);
  }
}
