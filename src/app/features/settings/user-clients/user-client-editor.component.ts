import { Component, DestroyRef, Input, OnChanges, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { CatalogClientService } from '../../../core/services/catalog-client.service';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { UserClientItem, UserClientLinkService } from '../../../core/services/user-client-link.service';
import { CatalogClient } from '../../../shared/models/catalog-client.model';
import { PermissionService } from '../../../core/services/permission.service';
import { AppPermissions } from '../../../core/auth/app-permissions';
import { ShFilterableSelectComponent } from '../../../shared/components/filterable-select/sh-filterable-select.component';
import { formatUserClientLabel } from './user-client-label';

@Component({
  selector: 'sh-user-client-editor',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, ShFilterableSelectComponent],
  templateUrl: './user-client-editor.component.html',
  styleUrl: './user-client-editor.component.scss',
})
export class UserClientEditorComponent implements OnChanges {
  @Input() userId: number | null = null;

  private readonly fb = inject(FormBuilder);
  private readonly clientsApi = inject(CatalogClientService);
  private readonly linksApi = inject(UserClientLinkService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly permissions = inject(PermissionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly clientFilter$ = new Subject<string>();

  readonly canEdit = this.permissions.hasAuthority(AppPermissions.SETTINGS_USER_CLIENT_EDIT);
  readonly clientOptionLabel = (client: CatalogClient): string => formatUserClientLabel(client);
  readonly form = this.fb.nonNullable.group({
    clientIds: this.fb.nonNullable.control<number[]>([]),
  });

  /** Clients returned by the current catalog search. */
  private searchResults: CatalogClient[] = [];
  /** Selected clients kept in the list even when the search does not return them. */
  private pinned = new Map<number, CatalogClient>();

  clientOptions: CatalogClient[] = [];
  loading = false;
  saving = false;

  constructor() {
    this.clientFilter$
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((term) => {
          const trimmed = term.trim();
          return this.clientsApi.searchByCompanyArea(trimmed, trimmed ? 40 : 200).pipe(
            catchError(() => of([] as CatalogClient[])),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => {
        this.searchResults = items;
        this.rebuildOptions();
      });
  }

  ngOnChanges(): void {
    this.pinned.clear();
    this.searchResults = [];
    this.clientOptions = [];
    this.form.controls.clientIds.setValue([], { emitEvent: false });
    this.loadAssignment();
    this.clientFilter$.next('');
  }

  onClientFilter(term: string): void {
    this.clientFilter$.next(term);
  }

  pinCurrentSelection(): void {
    const selected = new Set(this.form.controls.clientIds.value);
    const known = new Map<number, CatalogClient>();
    for (const client of this.clientOptions) {
      known.set(client.id, client);
    }
    const next = new Map<number, CatalogClient>();
    for (const id of selected) {
      const client = known.get(id) ?? this.pinned.get(id);
      if (client) {
        next.set(id, client);
      }
    }
    this.pinned = next;
  }

  save(): void {
    if (!this.canEdit || this.userId == null || this.saving) {
      return;
    }
    this.saving = true;
    this.linksApi.replace(this.userId, this.form.controls.clientIds.value).subscribe({
      next: (assignment) => {
        this.saving = false;
        this.rememberItems(assignment.clients);
        this.feedback.showSuccess('Vínculos guardados');
      },
      error: (err) => {
        this.saving = false;
        this.feedback.showApiError(err, { fallbackMessage: 'No se pudieron guardar los vínculos' });
      },
    });
  }

  private loadAssignment(): void {
    if (this.userId == null) {
      return;
    }
    this.loading = true;
    this.linksApi.getForUser(this.userId).subscribe({
      next: (assignment) => {
        this.form.controls.clientIds.setValue(
          assignment.clients.map((client) => client.id),
          { emitEvent: false },
        );
        this.rememberItems(assignment.clients);
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showApiError(err, { fallbackMessage: 'No se pudieron cargar los vínculos' });
      },
    });
  }

  private rememberItems(items: UserClientItem[]): void {
    const selected = new Set(items.map((item) => item.id));
    for (const id of [...this.pinned.keys()]) {
      if (!selected.has(id)) {
        this.pinned.delete(id);
      }
    }
    for (const item of items) {
      const current = this.pinned.get(item.id);
      this.pinned.set(item.id, {
        id: item.id,
        code: item.code?.trim() || current?.code || '',
        tradeName: item.tradeName ?? current?.tradeName,
        legalName: item.legalName ?? current?.legalName,
        isActive: true,
      });
    }
    this.rebuildOptions();
  }

  private rebuildOptions(): void {
    const byId = new Map<number, CatalogClient>();
    for (const client of this.pinned.values()) {
      byId.set(client.id, client);
    }
    for (const client of this.searchResults) {
      const current = byId.get(client.id);
      byId.set(client.id, current ? { ...current, ...client, code: client.code || current.code } : client);
    }
    this.clientOptions = [...byId.values()];
  }
}
