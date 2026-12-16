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

/** Canonical global template key for the male default recruiter image (typo in S3). */
const DEFAULT_MAN_IMAGE_KEY_CANONICAL =
  'company/ai-interview-default-profiles/defaul-recruiter-man.jpeg';
/** Alternate spelling used when the object was uploaded as default-recruiter-man.jpeg. */
const DEFAULT_MAN_IMAGE_KEY_ALT =
  'company/ai-interview-default-profiles/default-recruiter-man.jpeg';

/**
 * Collapse known male default-template key spellings so edit hydrate (fileName/key
 * alternate) still compares equal to the company profile snapshot.
 */
export function normalizeDefaultAiProfileImageStorageKey(
  storageKey: string | null | undefined,
): string | null {
  const key = storageKey?.trim() || null;
  if (!key) {
    return null;
  }
  if (key === DEFAULT_MAN_IMAGE_KEY_CANONICAL || key === DEFAULT_MAN_IMAGE_KEY_ALT) {
    return DEFAULT_MAN_IMAGE_KEY_CANONICAL;
  }
  if (key.endsWith('/defaul-recruiter-man.jpeg') || key.endsWith('/default-recruiter-man.jpeg')) {
    return DEFAULT_MAN_IMAGE_KEY_CANONICAL;
  }
  return key;
}

function normalizeImageValue(
  value: unknown,
): WizardAiInterviewProfileImageValue | null {
  if (value == null || typeof value !== 'object') {
    return null;
  }
  const image = value as WizardAiInterviewProfileImageValue;
  return {
    storageKey: normalizeDefaultAiProfileImageStorageKey(image.storageKey) ?? null,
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

/**
 * RF D9 on gender switch (especially edit hydrate): reapply when the control still
 * matches the last applied default OR the previous gender's company-profile default.
 * Hydrated positions never ran a setValue for those fields, so lastApplied stays null
 * and a plain "custom vs lastApplied" check would incorrectly skip Guillermo/Susana.
 */
export function shouldApplyAiInterviewPrefillOnGenderChange(
  fieldKey: AiInterviewPrefillFieldKey,
  current: unknown,
  lastApplied: AiInterviewPrefillSnapshot,
  previousGenderSnapshot: AiInterviewPrefillSnapshot | null,
): boolean {
  if (!isAiInterviewPrefillFieldCustom(fieldKey, current, lastApplied)) {
    return true;
  }
  if (
    previousGenderSnapshot &&
    aiInterviewPrefillValuesEqual(fieldKey, current, previousGenderSnapshot[fieldKey])
  ) {
    return true;
  }
  return false;
}

/**
 * Infer which tenant gender-profile the form still reflects (name and/or image).
 * Used when lastSelectedVoiceGender was wrongly set to the principal (male) on edit
 * hydrate while the position still has Susana / woman image.
 */
export function inferGenderFromMatchingProfileDefaults(
  currentValues: Pick<
    AiInterviewPrefillSnapshot,
    'aiInterviewInterviewerName' | 'aiInterviewProfileImage' | 'aiInterviewVoice'
  >,
  profiles: CompanyAiInterviewProfileItem[],
  languageOptions: WizardFieldOption[],
): AiInterviewProfileGender | null {
  let nameGender: AiInterviewProfileGender | null = null;
  let imageGender: AiInterviewProfileGender | null = null;
  let voiceGender: AiInterviewProfileGender | null = null;

  for (const profile of profiles) {
    const snapshot = snapshotFromCompanyProfile(profile, languageOptions);
    if (
      !isAiInterviewPrefillFieldEmpty(
        'aiInterviewInterviewerName',
        currentValues.aiInterviewInterviewerName,
      ) &&
      aiInterviewPrefillValuesEqual(
        'aiInterviewInterviewerName',
        currentValues.aiInterviewInterviewerName,
        snapshot.aiInterviewInterviewerName,
      )
    ) {
      nameGender = profile.gender;
    }
    if (
      !isAiInterviewPrefillFieldEmpty(
        'aiInterviewProfileImage',
        currentValues.aiInterviewProfileImage,
      ) &&
      aiInterviewPrefillValuesEqual(
        'aiInterviewProfileImage',
        currentValues.aiInterviewProfileImage,
        snapshot.aiInterviewProfileImage,
      )
    ) {
      imageGender = profile.gender;
    }
    if (
      !isAiInterviewPrefillFieldEmpty('aiInterviewVoice', currentValues.aiInterviewVoice) &&
      aiInterviewPrefillValuesEqual(
        'aiInterviewVoice',
        currentValues.aiInterviewVoice,
        snapshot.aiInterviewVoice,
      )
    ) {
      voiceGender = profile.gender;
    }
  }

  // Prefer name/image agreement (what the user sees) over voice-code match.
  if (nameGender && imageGender && nameGender === imageGender) {
    return nameGender;
  }
  if (nameGender) {
    return nameGender;
  }
  if (imageGender) {
    return imageGender;
  }
  return voiceGender;
}

/**
 * After edit hydrate / initial prefill: record lastApplied for any control that still
 * equals a company profile default (by current voice gender, else principal).
 */
export function seedLastAppliedFromMatchingProfile(
  currentValues: AiInterviewPrefillSnapshot,
  profiles: CompanyAiInterviewProfileItem[],
  languageOptions: WizardFieldOption[],
  preferredGender: AiInterviewProfileGender | null,
): AiInterviewPrefillSnapshot {
  const seeded = emptyAiInterviewPrefillSnapshot();
  const preferred =
    (preferredGender
      ? findAiInterviewProfileByGender(profiles, preferredGender)
      : null) ?? findPrincipalAiInterviewProfile(profiles);
  const candidates: CompanyAiInterviewProfileItem[] = [];
  if (preferred) {
    candidates.push(preferred);
  }
  for (const profile of profiles) {
    if (!candidates.some((c) => c.id === profile.id)) {
      candidates.push(profile);
    }
  }
  for (const fieldKey of AI_INTERVIEW_PREFILL_FIELD_KEYS) {
    const current = currentValues[fieldKey];
    if (isAiInterviewPrefillFieldEmpty(fieldKey, current)) {
      continue;
    }
    for (const profile of candidates) {
      const snapshot = snapshotFromCompanyProfile(profile, languageOptions);
      if (!aiInterviewPrefillValuesEqual(fieldKey, current, snapshot[fieldKey])) {
        continue;
      }
      switch (fieldKey) {
        case 'aiInterviewInterviewerName':
          seeded.aiInterviewInterviewerName = snapshot.aiInterviewInterviewerName;
          break;
        case 'aiInterviewLanguageId':
          seeded.aiInterviewLanguageId = snapshot.aiInterviewLanguageId;
          break;
        case 'aiInterviewVoice':
          seeded.aiInterviewVoice = snapshot.aiInterviewVoice;
          break;
        case 'aiInterviewProfileImage':
          seeded.aiInterviewProfileImage = snapshot.aiInterviewProfileImage;
          break;
      }
      break;
    }
  }
  return seeded;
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