import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SETTINGS_NAV_ITEMS, SettingsNavItem } from '../../../core/i18n/nav-labels';
import {
  EXAM_MODALITY_CODE_AI_INTERVIEW,
  ExamModalityApiService,
} from '../../../core/services/exam-modality-api.service';
import { PermissionService } from '../../../core/services/permission.service';
import { TenantContextService } from '../../../core/services/tenant-context.service';

@Component({
  selector: 'sh-settings-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './settings-layout.component.html',
  styleUrl: './settings-layout.component.scss',
})
export class SettingsLayoutComponent implements OnInit {
  private readonly permissions = inject(PermissionService);
  private readonly examModalityApi = inject(ExamModalityApiService);
  private readonly tenantContext = inject(TenantContextService);

  private readonly aiInterviewModalityEnabled = signal<boolean | null>(null);

  readonly navItems = computed(() => SETTINGS_NAV_ITEMS.filter((item) => this.isNavItemVisible(item)));

  ngOnInit(): void {
    if (this.permissions.isGlobalAdmin()) {
      this.aiInterviewModalityEnabled.set(true);
      return;
    }
    const companyId = this.tenantContext.getCompanyId();
    this.examModalityApi.getByCompany(companyId).subscribe({
      next: (response) => {
        const enabled = response.items.some(
          (item) => item.code === EXAM_MODALITY_CODE_AI_INTERVIEW && item.isEnabled === true,
        );
        this.aiInterviewModalityEnabled.set(enabled);
      },
      error: () => this.aiInterviewModalityEnabled.set(false),
    });
  }

  private isNavItemVisible(item: SettingsNavItem): boolean {
    if (item.path === 'ai-interview-profiles') {
      if (this.permissions.isGlobalAdmin()) {
        return true;
      }
      if (!this.permissions.hasAuthority(item.authority)) {
        return false;
      }
      return this.aiInterviewModalityEnabled() === true;
    }
    return this.permissions.hasAuthority(item.authority);
  }
}