import {
  aiInterviewPrefillValuesEqual,
  emptyAiInterviewPrefillSnapshot,
  inferGenderFromMatchingProfileDefaults,
  isAiInterviewPrefillFieldCustom,
  isAiInterviewPrefillFieldEmpty,
  normalizeDefaultAiProfileImageStorageKey,
  resolveLanguageIdForProfile,
  seedLastAppliedFromMatchingProfile,
  shouldApplyAiInterviewPrefillOnGenderChange,
  snapshotFromCompanyProfile,
} from './ai-interview-profile-prefill.util';
import { CompanyAiInterviewProfileItem } from '../../../shared/models/company-ai-interview-profile.model';
import {
  WizardAiInterviewProfileImageValue,
  WizardFieldOption,
} from '../../../shared/models/requisition-wizard.model';

describe('ai-interview-profile-prefill.util', () => {
  const maleProfile: CompanyAiInterviewProfileItem = {
    id: 1,
    companyId: 1,
    gender: 'MALE',
    interviewerName: 'Guillermo',
    languageCode: 'ES',
    voiceCode: 'alloy',
    principalProfile: true,
    imageStorageKey: 'company/ai-interview-default-profiles/defaul-recruiter-man.jpeg',
    imageExtension: 'jpeg',
    imageFileName: 'defaul-recruiter-man.jpeg',
    imagePreviewUrl: 'https://example.com/man.jpeg',
    isActive: true,
  };

  const femaleProfile: CompanyAiInterviewProfileItem = {
    id: 2,
    companyId: 1,
    gender: 'FEMALE',
    interviewerName: 'Susana',
    languageCode: 'ES',
    voiceCode: 'marlin',
    principalProfile: false,
    imageStorageKey: 'company/ai-interview-default-profiles/default-recruiter-woman.jpeg',
    imageExtension: 'jpeg',
    imageFileName: 'default-recruiter-woman.jpeg',
    imagePreviewUrl: 'https://example.com/woman.jpeg',
    isActive: true,
  };

  const languageOptions: WizardFieldOption[] = [
    { id: 10, label: 'English', code: 'EN' },
    { id: 22, label: 'Español', code: 'ES' },
  ];

  /**
   * RF D9: empty interviewer name is eligible for tenant-profile prefill.
   */
  it('treats blank interviewer name as empty (prefillable)', () => {
    expect(isAiInterviewPrefillFieldEmpty('aiInterviewInterviewerName', '')).toBe(true);
    expect(isAiInterviewPrefillFieldEmpty('aiInterviewInterviewerName', '  ')).toBe(true);
    expect(isAiInterviewPrefillFieldEmpty('aiInterviewInterviewerName', 'Laura')).toBe(false);
  });

  /**
   * RF D9: a value different from the last applied default is custom and must not be overwritten
   * when the voice gender changes.
   */
  it('marks interviewer name as custom when it differs from lastApplied default', () => {
    const lastApplied = emptyAiInterviewPrefillSnapshot();
    lastApplied.aiInterviewInterviewerName = 'Guillermo';

    expect(
      isAiInterviewPrefillFieldCustom('aiInterviewInterviewerName', 'Guillermo', lastApplied),
    ).toBe(false);
    expect(
      isAiInterviewPrefillFieldCustom('aiInterviewInterviewerName', 'Laura', lastApplied),
    ).toBe(true);
  });

  /**
   * Plan T4B: profile stores language_code; wizard maps it to catalog_language id by code.
   */
  it('resolves languageId from profile languageCode against language options', () => {
    expect(resolveLanguageIdForProfile('ES', languageOptions)).toBe(22);
    expect(resolveLanguageIdForProfile('es', languageOptions)).toBe(22);
    expect(resolveLanguageIdForProfile('FR', languageOptions)).toBeNull();
  });

  /**
   * Prefill snapshot carries name/voice/image from the tenant profile; role is never part of it.
   */
  it('builds snapshot from company profile without inventing role', () => {
    const snapshot = snapshotFromCompanyProfile(maleProfile, languageOptions);

    expect(snapshot.aiInterviewInterviewerName).toBe('Guillermo');
    expect(snapshot.aiInterviewLanguageId).toBe(22);
    expect(snapshot.aiInterviewVoice).toBe('alloy');
    expect(snapshot.aiInterviewProfileImage?.storageKey).toContain('defaul-recruiter-man');
    expect(snapshot.aiInterviewProfileImage?.pendingLocal).toBe(false);
  });

  /**
   * Edit hydrate often persists the alternate default-recruiter-man.jpeg spelling in fileName/key.
   */
  it('treats defaul- and default- man template keys as equal', () => {
    expect(
      normalizeDefaultAiProfileImageStorageKey(
        'company/ai-interview-default-profiles/default-recruiter-man.jpeg',
      ),
    ).toBe('company/ai-interview-default-profiles/defaul-recruiter-man.jpeg');

    const fromPosition: WizardAiInterviewProfileImageValue = {
      storageKey: 'company/ai-interview-default-profiles/default-recruiter-man.jpeg',
      extension: 'jpeg',
      fileName: 'default-recruiter-man.jpeg',
      previewUrl: 'https://cdn/default-recruiter-man.jpeg',
      pendingLocal: false,
    };
    const fromProfile = snapshotFromCompanyProfile(maleProfile, languageOptions).aiInterviewProfileImage;
    expect(
      aiInterviewPrefillValuesEqual('aiInterviewProfileImage', fromPosition, fromProfile),
    ).toBe(true);
  });

  /**
   * Bug: edit hydrate leaves lastApplied empty; gender switch must still reapply when the
   * control still matches the previous gender company default (Guillermo / male image).
   */
  it('reapplies on gender change when value matches previous gender profile even if lastApplied empty', () => {
    const lastApplied = emptyAiInterviewPrefillSnapshot();
    const previous = snapshotFromCompanyProfile(maleProfile, languageOptions);

    expect(
      shouldApplyAiInterviewPrefillOnGenderChange(
        'aiInterviewInterviewerName',
        'Guillermo',
        lastApplied,
        previous,
      ),
    ).toBe(true);
    expect(
      shouldApplyAiInterviewPrefillOnGenderChange(
        'aiInterviewInterviewerName',
        'Laura',
        lastApplied,
        previous,
      ),
    ).toBe(false);

    const maleImage = previous.aiInterviewProfileImage;
    expect(
      shouldApplyAiInterviewPrefillOnGenderChange(
        'aiInterviewProfileImage',
        {
          storageKey: 'company/ai-interview-default-profiles/default-recruiter-man.jpeg',
          extension: 'jpeg',
          fileName: 'default-recruiter-man.jpeg',
          previewUrl: 'https://cdn/man',
          pendingLocal: false,
        },
        lastApplied,
        previous,
      ),
    ).toBe(true);
    expect(maleImage?.storageKey).toContain('defaul-recruiter-man');
  });

  it('seeds lastApplied from matching male profile after edit hydrate', () => {
    const current = {
      aiInterviewInterviewerName: 'Guillermo',
      aiInterviewLanguageId: 22,
      aiInterviewVoice: 'alloy',
      aiInterviewProfileImage: {
        storageKey: 'company/ai-interview-default-profiles/default-recruiter-man.jpeg',
        extension: 'jpeg',
        fileName: 'default-recruiter-man.jpeg',
        previewUrl: 'https://cdn/man',
        pendingLocal: false,
      },
    };
    const seeded = seedLastAppliedFromMatchingProfile(
      current,
      [maleProfile, femaleProfile],
      languageOptions,
      'MALE',
    );
    expect(seeded.aiInterviewInterviewerName).toBe('Guillermo');
    expect(seeded.aiInterviewProfileImage?.storageKey).toContain('defaul-recruiter-man');
    expect(seeded.aiInterviewVoice).toBe('alloy');
  });

  /**
   * Round-trip: saved as Susana/woman, reopen edit, pick Ballad (hombre). Principal prefill
   * may leave lastSelectedVoiceGender=MALE; infer FEMALE from name/image so switch still runs.
   */
  it('infers FEMALE from Susana + woman image defaults', () => {
    const gender = inferGenderFromMatchingProfileDefaults(
      {
        aiInterviewInterviewerName: 'Susana',
        aiInterviewVoice: 'coral',
        aiInterviewProfileImage: {
          storageKey: 'company/ai-interview-default-profiles/default-recruiter-woman.jpeg',
          extension: 'jpeg',
          fileName: 'default-recruiter-woman.jpeg',
          previewUrl: 'https://cdn/woman',
          pendingLocal: false,
        },
      },
      [maleProfile, femaleProfile],
      languageOptions,
    );
    expect(gender).toBe('FEMALE');
  });

  it('infers MALE from Guillermo + man image defaults', () => {
    const gender = inferGenderFromMatchingProfileDefaults(
      {
        aiInterviewInterviewerName: 'Guillermo',
        aiInterviewVoice: 'ballad',
        aiInterviewProfileImage: {
          storageKey: 'company/ai-interview-default-profiles/defaul-recruiter-man.jpeg',
          extension: 'jpeg',
          fileName: 'defaul-recruiter-man.jpeg',
          previewUrl: 'https://cdn/man',
          pendingLocal: false,
        },
      },
      [maleProfile, femaleProfile],
      languageOptions,
    );
    expect(gender).toBe('MALE');
  });
});
