import { Component, OnInit, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { debounceTime } from 'rxjs';
import { catalogDialogConfig } from '../../../core/dialog/catalog-dialog.constants';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { AppPermissions } from '../../../core/auth/app-permissions';
import { PermissionService } from '../../../core/services/permission.service';
import { UserClientLinkService, UserClientOverview } from '../../../core/services/user-client-link.service';
import { UserClientEditorComponent } from './user-client-editor.component';
import { formatUserClientLabel } from './user-client-label';

@Component({
  selector: 'sh-user-clients-admin',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTableModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './user-clients-admin.component.html',
  styleUrl: './user-clients-admin.component.scss',
})
export class UserClientsAdminComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly linksApi = inject(UserClientLinkService);
  private readonly dialog = inject(MatDialog);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly permissions = inject(PermissionService);

  readonly canEdit = this.permissions.hasAuthority(AppPermissions.SETTINGS_USER_CLIENT_EDIT);
  readonly columns = ['username', 'name', 'clients', 'actions'];
  readonly searchForm = this.fb.nonNullable.group({ search: [''] });

  loading = true;
  rows: UserClientOverview[] = [];
  editing: UserClientOverview | null = null;

  ngOnInit(): void {
    this.searchForm.controls.search.valueChanges.pipe(debounceTime(300)).subscribe(() => this.load());
    this.load();
  }

  clientNames(row: UserClientOverview): string {
    if (!row.restricted || row.clients.length === 0) {
      return 'Sin restricción';
    }
    return row.clients.map((client) => formatUserClientLabel(client)).join(', ');
  }

  openEdit(row: UserClientOverview): void {
    this.editing = row;
    const ref = this.dialog.open(UserClientEditorDialog, {
      ...catalogDialogConfig('560px'),
      data: row,
    });
    ref.afterClosed().subscribe(() => {
      this.editing = null;
      this.load();
    });
  }

  private load(): void {
    this.loading = true;
    this.linksApi.list(this.searchForm.controls.search.value).subscribe({
      next: (rows) => {
        this.rows = rows;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showApiError(err, { fallbackMessage: 'No se pudieron cargar los vínculos' });
      },
    });
  }
}

@Component({
  selector: 'sh-user-client-editor-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, UserClientEditorComponent],
  template: `
    <h2 mat-dialog-title>Vínculo de {{ user.name }} {{ user.lastName }}</h2>
    <mat-dialog-content>
      <sh-user-client-editor [userId]="user.userId" />
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button type="button" mat-dialog-close>Cerrar</button>
    </mat-dialog-actions>
  `,
})
export class UserClientEditorDialog {
  readonly user = inject<UserClientOverview>(MAT_DIALOG_DATA);
}
