import {
  AiInterviewProfileGender,
  CompanyAiInterviewProfileItem,
} from '../../../shared/models/company-ai-interview-profile.model';
import {
  WizardAiInterviewProfileImageValue,
  WizardFieldOption,
} from '../../../shared/models/requisition-wizard.model';

export const AI_INTERVIEW_PREFILL_FIELD_KEYS = [
  'aiInterviewInterviewerName',
  'aiInterviewLanguageId',
  'aiInterviewVoice',
  'aiInterviewProfileImage',
] as const;

export type AiInterviewPrefillFieldKey = (typeof AI_INTERVIEW_PREFILL_FIELD_KEYS)[number];

export interface AiInterviewPrefillSnapshot {
  aiInterviewInterviewerName: string | null;
  aiInterviewLanguageId: number | null;
  aiInterviewVoice: string | null;
  aiInterviewProfileImage: WizardAiInterviewProfileImageValue | null;
}

export function emptyAiInterviewPrefillSnapshot(): AiInterviewPrefillSnapshot {
  return {
    aiInterviewInterviewerName: null,
    aiInterviewLanguageId: null,
    aiInterviewVoice: null,
    aiInterviewProfileImage: null,
  };
}

export function resolveLanguageIdForProfile(
  languageCode: string | null | undefined,
  options: WizardFieldOption[],
): number | null {
  const code = languageCode?.trim();
  if (!code) {
    return null;
  }
  const lower = code.toLowerCase();
  const match = options.find((opt) => (opt.code ?? '').trim().toLowerCase() === lower);
  return match?.id ?? null;
}

export function buildProfileImageValue(
  profile: CompanyAiInterviewProfileItem,
): WizardAiInterviewProfileImageValue | null {
  const storageKey = profile.imageStorageKey?.trim();
  const extension = profile.imageExtension?.trim();
  if (!storageKey || !extension) {
    return null;
  }
  return {
    storageKey,
    extension,
    fileName: profile.imageFileName?.trim() || null,
    previewUrl: profile.imagePreviewUrl?.trim() || null,
    pendingLocal: false,
  };
}

export function snapshotFromCompanyProfile(
  profile: CompanyAiInterviewProfileItem,
  languageOptions: WizardFieldOption[],
): AiInterviewPrefillSnapshot {
  return {
    aiInterviewInterviewerName: profile.interviewerName?.trim() || null,
    aiInterviewLanguageId: resolveLanguageIdForProfile(profile.languageCode, languageOptions),
    aiInterviewVoice: profile.voiceCode?.trim() || null,
    aiInterviewProfileImage: buildProfileImageValue(profile),
  };
}

export function findPrincipalAiInterviewProfile(
  profiles: CompanyAiInterviewProfileItem[],
): CompanyAiInterviewProfileItem | null {
  return (
    profiles.find((p) => p.principalProfile === true && p.isActive !== false) ??
    profiles.find((p) => p.principalProfile === true) ??
    null
  );
}

export function findAiInterviewProfileByGender(
  profiles: CompanyAiInterviewProfileItem[],
  gender: AiInterviewProfileGender,
): CompanyAiInterviewProfileItem | null {
  return (
    profiles.find((p) => p.gender === gender && p.isActive !== false) ??
    profiles.find((p) => p.gender === gender) ??
    null
  );
}

export function normalizeAiInterviewVoiceGender(
  gender: string | null | undefined,
): AiInterviewProfileGender | null {
  const normalized = gender?.trim().toUpperCase();
  if (normalized === 'MALE' || normalized === 'FEMALE') {
    return normalized;
  }
  return null;
}

export function isAiInterviewPrefillFieldEmpty(
  fieldKey: AiInterviewPrefillFieldKey,
  value: unknown,
): boolean {
  switch (fieldKey) {
    case 'aiInterviewInterviewerName':
      return value == null || String(value).trim() === '';
    case 'aiInterviewLanguageId':
    case 'aiInterviewVoice':
      return value == null || value === '';
    case 'aiInterviewProfileImage': {
      if (value == null) {
        return true;
      }
      const image = value as WizardAiInterviewProfileImageValue;
      if (image.pendingLocal) {
        return false;
      }
      return !image.storageKey?.trim() && !image.previewUrl?.trim();
    }
    default:
      return true;
  }
}

function normalizeInterviewerName(value: unknown): string | null {
  if (value == null) {
    return null;
  }
  const text = String(value).trim();
  return text === '' ? null : text;
}

function normalizeIdValue(value: unknown): number | null {
  if (value == null || value === '') {
    return null;
  }
  const id = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(id) && id > 0 ? id : null;
}

function normalizeVoiceCode(value: unknown): string | null {
  if (value == null || value === '') {
    return null;
  }
  const text = String(value).trim();
  return text === '' ? null : text;
}

function normalizeImageValue(
  value: unknown,
): WizardAiInterviewProfileImageValue | null {
  if (value == null || typeof value !== 'object') {
    return null;
  }
  const image = value as WizardAiInterviewProfileImageValue;
  return {
    storageKey: image.storageKey?.trim() || null,
    extension: image.extension?.trim() || null,
    fileName: image.fileName?.trim() || null,
    previewUrl: image.previewUrl?.trim() || null,
    pendingLocal: !!image.pendingLocal,
  };
}

export function aiInterviewPrefillValuesEqual(
  fieldKey: AiInterviewPrefillFieldKey,
  current: unknown,
  expected: unknown,
): boolean {
  switch (fieldKey) {
    case 'aiInterviewInterviewerName':
      return normalizeInterviewerName(current) === normalizeInterviewerName(expected);
    case 'aiInterviewLanguageId':
      return normalizeIdValue(current) === normalizeIdValue(expected);
    case 'aiInterviewVoice':
      return normalizeVoiceCode(current) === normalizeVoiceCode(expected);
    case 'aiInterviewProfileImage': {
      const left = normalizeImageValue(current);
      const right = normalizeImageValue(expected);
      if (!left && !right) {
        return true;
      }
      if (!left || !right) {
        return false;
      }
      if (left.pendingLocal || right.pendingLocal) {
        return false;
      }
      return (
        (left.storageKey ?? '') === (right.storageKey ?? '') &&
        (left.extension ?? '') === (right.extension ?? '')
      );
    }
    default:
      return false;
  }
}

export function isAiInterviewPrefillFieldCustom(
  fieldKey: AiInterviewPrefillFieldKey,
  current: unknown,
  lastApplied: AiInterviewPrefillSnapshot,
): boolean {
  return !aiInterviewPrefillValuesEqual(fieldKey, current, lastApplied[fieldKey]);
}

export function voiceOptionMatchesCode(
  options: WizardFieldOption[],
  voiceCode: string | null,
): WizardFieldOption | null {
  if (!voiceCode?.trim()) {
    return null;
  }
  const code = voiceCode.trim().toLowerCase();
  return (
    options.find((opt) => (opt.code ?? '').trim().toLowerCase() === code) ??
    options.find((opt) => String(opt.id).trim().toLowerCase() === code) ??
    null
  );
}