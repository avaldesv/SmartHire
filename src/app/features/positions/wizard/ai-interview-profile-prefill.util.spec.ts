import {
  emptyAiInterviewPrefillSnapshot,
  isAiInterviewPrefillFieldCustom,
  isAiInterviewPrefillFieldEmpty,
  resolveLanguageIdForProfile,
  snapshotFromCompanyProfile,
} from './ai-interview-profile-prefill.util';
import { CompanyAiInterviewProfileItem } from '../../../shared/models/company-ai-interview-profile.model';
import { WizardFieldOption } from '../../../shared/models/requisition-wizard.model';

describe('ai-interview-profile-prefill.util', () => {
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
    const options: WizardFieldOption[] = [
      { id: 10, label: 'English', code: 'EN' },
      { id: 22, label: 'Español', code: 'ES' },
    ];
    expect(resolveLanguageIdForProfile('ES', options)).toBe(22);
    expect(resolveLanguageIdForProfile('es', options)).toBe(22);
    expect(resolveLanguageIdForProfile('FR', options)).toBeNull();
  });

  /**
   * Prefill snapshot carries name/voice/image from the tenant profile; role is never part of it.
   */
  it('builds snapshot from company profile without inventing role', () => {
    const profile: CompanyAiInterviewProfileItem = {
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
    const options: WizardFieldOption[] = [{ id: 22, label: 'Español', code: 'ES' }];
    const snapshot = snapshotFromCompanyProfile(profile, options);

    expect(snapshot.aiInterviewInterviewerName).toBe('Guillermo');
    expect(snapshot.aiInterviewLanguageId).toBe(22);
    expect(snapshot.aiInterviewVoice).toBe('alloy');
    expect(snapshot.aiInterviewProfileImage?.storageKey).toContain('defaul-recruiter-man');
    expect(snapshot.aiInterviewProfileImage?.pendingLocal).toBe(false);
  });
});
