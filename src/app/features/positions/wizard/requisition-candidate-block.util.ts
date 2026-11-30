import { FormGroup } from '@angular/forms';
import { CatalogCompany } from '../../../shared/models/catalog-company.model';

export type CompanyCandidateBlockPolicy = Pick<
  CatalogCompany,
  'hiredCandidateBlockEnabled' | 'hiredCandidateBlockDays' | 'nonHiredCandidateBlockEnabled'
>;

export function companyCandidateBlockTemplateDefaults(
  company: CompanyCandidateBlockPolicy,
): Record<string, unknown> {
  return {
    hiredCandidateBlockEnabled: company.hiredCandidateBlockEnabled ?? false,
    hiredCandidateBlockDays: company.hiredCandidateBlockDays ?? 0,
    nonHiredCandidateBlockEnabled: company.nonHiredCandidateBlockEnabled ?? false,
  };
}

export function mergeCompanyCandidateBlockCreateDefaults(
  preserved: Record<string, unknown>,
  company: CompanyCandidateBlockPolicy,
): Record<string, unknown> {
  const merged = { ...preserved };
  const defaults = companyCandidateBlockTemplateDefaults(company);
  for (const [key, value] of Object.entries(defaults)) {
    if (merged[key] === undefined) {
      merged[key] = value;
    }
  }
  return merged;
}

/** Apply company master switches (D1): disable and force off/zero when company master is off. */
export function applyCompanyCandidateBlockMasterPolicy(
  form: FormGroup,
  company: CompanyCandidateBlockPolicy,
): void {
  const hiringStep = form.get('hiring') as FormGroup | null;
  if (!hiringStep) {
    return;
  }

  const hiredMasterOn = company.hiredCandidateBlockEnabled === true;
  const nonHiredMasterOn = company.nonHiredCandidateBlockEnabled === true;

  const hiredEnabledCtrl = hiringStep.get('hiredCandidateBlockEnabled');
  const hiredDaysCtrl = hiringStep.get('hiredCandidateBlockDays');
  const nonHiredCtrl = hiringStep.get('nonHiredCandidateBlockEnabled');

  if (!hiredEnabledCtrl && !hiredDaysCtrl && !nonHiredCtrl) {
    return;
  }

  if (!hiredMasterOn) {
    hiredEnabledCtrl?.setValue(false, { emitEvent: false });
    hiredDaysCtrl?.setValue(0, { emitEvent: false });
    hiredEnabledCtrl?.disable({ emitEvent: false });
    hiredDaysCtrl?.disable({ emitEvent: false });
  } else {
    hiredEnabledCtrl?.enable({ emitEvent: false });
    hiredDaysCtrl?.enable({ emitEvent: false });
  }

  if (!nonHiredMasterOn) {
    nonHiredCtrl?.setValue(false, { emitEvent: false });
    nonHiredCtrl?.disable({ emitEvent: false });
  } else {
    nonHiredCtrl?.enable({ emitEvent: false });
  }
}