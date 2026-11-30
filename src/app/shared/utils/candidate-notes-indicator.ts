export type CandidateNotesIconTone = 'empty' | 'globalOnly' | 'forPosition';

export function candidateNotesIconTone(
  hasNotes?: boolean | null,
  hasNotesForPosition?: boolean | null,
): CandidateNotesIconTone {
  if (hasNotesForPosition === true) {
    return 'forPosition';
  }
  if (hasNotes === true) {
    return 'globalOnly';
  }
  return 'empty';
}

export function candidateNotesIconClass(tone: CandidateNotesIconTone): string {
  switch (tone) {
    case 'forPosition':
      return 'candidate-notes-icon--position';
    case 'globalOnly':
      return 'candidate-notes-icon--global';
    default:
      return 'candidate-notes-icon--empty';
  }
}