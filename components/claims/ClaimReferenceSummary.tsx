import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import type { ClaimReferenceOption } from "@/domain/claim/types";
import { t } from "@/infrastructure/i18n/translations";
import { describeClaimJob } from "./claim-job";

export interface ClaimReferenceSummaryProps {
  option: ClaimReferenceOption;
  canChangeReference?: boolean;
  disabled?: boolean;
  onChangeReference?: () => void;
  changeReferenceButtonRef?: Ref<HTMLButtonElement>;
}

export function ClaimReferenceSummary({
  option,
  canChangeReference = false,
  disabled = false,
  onChangeReference,
  changeReferenceButtonRef,
}: ClaimReferenceSummaryProps) {
  const job = describeClaimJob([option], option.reference);
  const showJobTitle = Boolean(option.context.person) && option.context.title !== job.detail;

  return (
    <div
      data-testid="claim-reference-context"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-line px-4 py-3"
    >
      <div className="min-w-0 space-y-0.5">
        <p className="break-words font-semibold text-foreground">{job.title}</p>
        {job.detail && <p className="text-body-sm text-muted-foreground first-letter:uppercase">{job.detail}</p>}
        {showJobTitle && (
          <p className="line-clamp-2 break-words text-body-sm text-muted-foreground">{option.context.title}</p>
        )}
      </div>
      {canChangeReference && onChangeReference && (
        <Button
          ref={changeReferenceButtonRef}
          type="button"
          variant="outline"
          onClick={onChangeReference}
          disabled={disabled}
        >
          {t.claims.changeReference}
        </Button>
      )}
    </div>
  );
}
