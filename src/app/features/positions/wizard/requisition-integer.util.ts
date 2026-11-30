import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Integer fields that must be whole numbers ≥ 1 when set. */
export const REQUISITION_POSITIVE_INTEGER_FIELD_KEYS = new Set(['positionsCount']);

/** Integer fields that must be whole numbers ≥ 0 when set; empty serializes as 0. */
export const REQUISITION_NON_NEGATIVE_INTEGER_FIELD_KEYS = new Set(['hiredCandidateBlockDays']);

export function isRequisitionPositiveIntegerField(fieldKey: string): boolean {
  return REQUISITION_POSITIVE_INTEGER_FIELD_KEYS.has(fieldKey);
}

export function isRequisitionNonNegativeIntegerField(fieldKey: string): boolean {
  return REQUISITION_NON_NEGATIVE_INTEGER_FIELD_KEYS.has(fieldKey);
}

export function integerValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const num = typeof value === 'number' ? value : Number(String(value).trim());
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      return { integer: true };
    }
    return null;
  };
}

export function toNonNegativeIntegerOrZero(value: unknown): number {
  if (value === null || value === undefined || value === '') {
    return 0;
  }
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num)) {
    return 0;
  }
  return Math.max(0, Math.trunc(num));
}

export function toPositiveIntegerOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    return null;
  }
  return Math.trunc(num);
}
