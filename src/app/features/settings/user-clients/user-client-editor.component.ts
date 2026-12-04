import { Component, Input, OnChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { CatalogClientService } from '../../../core/services/catalog-client.service';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { UserClientLinkService } from '../../../core/services/user-client-link.service';
import { CatalogClient } from '../../../shared/models/catalog-client.model';
import { PermissionService } from '../../../core/services/permission.service';
import { AppPermissions } from '../../../core/auth/app-permissions';

@Component({
  selector: 'sh-user-client-editor',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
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

  readonly canEdit = this.permissions.hasAuthority(AppPermissions.SETTINGS_USER_CLIENT_EDIT);
  readonly form = this.fb.nonNullable.group({
    clientIds: this.fb.nonNullable.control<number[]>([]),
  });

  clients: CatalogClient[] = [];
  loading = false;
  saving = false;

  ngOnChanges(): void {
    this.load();
  }

  clientLabel(client: CatalogClient): string {
    return client.tradeName?.trim() || client.legalName?.trim() || client.code;
  }

  save(): void {
    if (!this.canEdit || this.userId == null || this.saving) {
      return;
    }
    this.saving = true;
    this.linksApi.replace(this.userId, this.form.controls.clientIds.value).subscribe({
      next: () => {
        this.saving = false;
        this.feedback.showSuccess('Vínculos guardados');
      },
      error: (err) => {
        this.saving = false;
        this.feedback.showApiError(err, { fallbackMessage: 'No se pudieron guardar los vínculos' });
      },
    });
  }

  private load(): void {
    if (this.userId == null) {
      return;
    }
    this.loading = true;
    this.clientsApi.list(0, 200).subscribe({
      next: (page) => {
        this.clients = page.items;
      },
      error: () => {
        this.clients = [];
      },
    });
    this.linksApi.getForUser(this.userId).subscribe({
      next: (assignment) => {
        this.form.controls.clientIds.setValue(assignment.clients.map((client) => client.id));
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showApiError(err, { fallbackMessage: 'No se pudieron cargar los vínculos' });
      },
    });
  }
}
