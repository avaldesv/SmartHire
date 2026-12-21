import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FeedbackDialogService } from '../feedback/feedback-dialog.service';
import { FEEDBACK_GENERIC_ERROR_TITLE, FEEDBACK_GENERIC_WARNING_TITLE } from '../i18n/feedback-labels';
import {
  PUBGEN_FACEBOOK_ERROR,
  PUBGEN_FACEBOOK_IN_PROGRESS,
  PUBGEN_FACEBOOK_PARTIAL,
  PUBGEN_FACEBOOK_SENT,
  PUBGEN_FACEBOOK_SUCCESS,
  PUBGEN_SNACK_CLOSE,
} from '../i18n/publication-generate-labels';
import {
  PublicationGenerateApiService,
  SharePublicationFacebookRequest,
} from './publication-generate-api.service';

@Injectable({ providedIn: 'root' })
export class PublicationFacebookPublishService {
  private readonly api = inject(PublicationGenerateApiService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly inFlight = new Set<number>();

  publish(positionId: number, request: SharePublicationFacebookRequest): boolean {
    if (this.inFlight.has(positionId)) {
      this.feedback.showWarning(FEEDBACK_GENERIC_WARNING_TITLE, PUBGEN_FACEBOOK_IN_PROGRESS);
      return false;
    }

    this.inFlight.add(positionId);
    this.snackBar.open(PUBGEN_FACEBOOK_SENT, PUBGEN_SNACK_CLOSE, {
      duration: 6000,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
    });

    this.api.shareFacebook(positionId, request).subscribe({
      next: (res) => {
        this.inFlight.delete(positionId);
        const failed = (res.results ?? []).filter((item) => !item.success).length;
        if (failed === 0) {
          this.feedback.showSuccess(PUBGEN_FACEBOOK_SUCCESS);
          return;
        }
        if (res.success) {
          this.feedback.showWarning(FEEDBACK_GENERIC_WARNING_TITLE, PUBGEN_FACEBOOK_PARTIAL);
          return;
        }
        this.feedback.showError(FEEDBACK_GENERIC_ERROR_TITLE, PUBGEN_FACEBOOK_ERROR);
      },
      error: (err) => {
        this.inFlight.delete(positionId);
        this.feedback.showApiError(err, { fallbackMessage: PUBGEN_FACEBOOK_ERROR });
      },
    });

    return true;
  }
}
