"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import { ParticipantClaimForm, type ParticipantClaimFormProps } from "./ParticipantClaimForm";
import { ParticipantClaimsList, type ParticipantClaimsListProps } from "./ParticipantClaimsList";
import { ParticipantClaimDetailDialog, type ParticipantClaimDetailDialogProps } from "./ParticipantClaimDetailDialog";

export interface ParticipantClaimsWorkspaceProps extends ParticipantClaimFormProps {
  onListClaims: ParticipantClaimsListProps["onListClaims"];
  initialClaims?: ParticipantClaimsListProps["initialClaims"];
  onGetClaim: ParticipantClaimDetailDialogProps["onGetClaim"];
  requestedReference?: string;
  initialClaimId?: number;
}

export function ParticipantClaimsWorkspace({
  references,
  initialReference,
  requestedReference,
  initialClaimId,
  referencesError,
  onCreateClaim,
  onListClaims,
  initialClaims,
  onGetClaim,
}: ParticipantClaimsWorkspaceProps) {
  const [isFormOpen, setIsFormOpen] = useState(Boolean(requestedReference));
  const [listRevision, setListRevision] = useState(0);
  const [selectedClaimId, setSelectedClaimId] = useState<number | null>(initialClaimId ?? null);
  const detailOpenerRef = useRef<HTMLButtonElement | null>(null);
  const formHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const openFormButtonRef = useRef<HTMLButtonElement | null>(null);
  const pendingFocus = useRef<"form" | "list" | null>(null);
  const hasRequestedReference = Boolean(requestedReference);
  const hasAvailableInitialReference = references.some((option) => option.value === initialReference);
  const referenceContextUnavailable = Boolean(
    hasRequestedReference && !referencesError && !hasAvailableInitialReference,
  );

  useEffect(() => {
    setIsFormOpen(Boolean(requestedReference));
  }, [requestedReference]);

  useEffect(() => {
    const target = pendingFocus.current;
    pendingFocus.current = null;
    if (target === "form") formHeadingRef.current?.focus();
    if (target === "list") openFormButtonRef.current?.focus();
  }, [isFormOpen]);

  async function createClaimAndRefreshList(
    ...args: Parameters<ParticipantClaimFormProps["onCreateClaim"]>
  ) {
    const result = await onCreateClaim(...args);
    if (result.ok) setListRevision((revision) => revision + 1);
    return result;
  }

  function openClaimDetail(claimId: number, opener: HTMLButtonElement) {
    detailOpenerRef.current = opener;
    setSelectedClaimId(claimId);
  }

  function openClaimForm() {
    pendingFocus.current = "form";
    setIsFormOpen(true);
  }

  function backToClaimsList() {
    pendingFocus.current = "list";
    setIsFormOpen(false);
  }

  function returnFocusToOpener(event: Event) {
    event.preventDefault();
    const opener = detailOpenerRef.current;
    if (opener?.isConnected) opener.focus();
    detailOpenerRef.current = null;
  }

  const formPanel = (
    <section
      id="claim-form-panel"
      aria-labelledby="claim-form-heading"
      hidden={!isFormOpen}
      className="w-full max-w-[640px] space-y-4"
    >
      <div className="space-y-2">
        <Button
          type="button"
          variant="ghost"
          data-testid="claim-form-back"
          onClick={backToClaimsList}
          className="-ml-3"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {t.claims.backToList}
        </Button>
        <h2
          id="claim-form-heading"
          ref={formHeadingRef}
          tabIndex={-1}
          className="text-lg font-bold text-brand-primary"
        >
          {t.claims.formTitle}
        </h2>
      </div>
      <ParticipantClaimForm
        key={requestedReference ?? "new-claim"}
        references={references}
        initialReference={initialReference}
        referenceContextUnavailable={referenceContextUnavailable}
        referencesError={referencesError}
        onCreateClaim={createClaimAndRefreshList}
      />
    </section>
  );

  const openFormButton = (
    <Button
      ref={openFormButtonRef}
      type="button"
      variant="brand"
      data-testid="claim-form-toggle"
      onClick={openClaimForm}
      className="h-11 px-5 text-body font-semibold"
    >
      {t.claims.openForm}
    </Button>
  );

  return (
    <>
      <div hidden={isFormOpen}>
        <ParticipantClaimsList
          key={listRevision}
          references={references}
          action={openFormButton}
          onListClaims={onListClaims}
          initialClaims={listRevision === 0 ? initialClaims : undefined}
          onOpenClaim={openClaimDetail}
        />
      </div>
      {formPanel}
      <ParticipantClaimDetailDialog
        claimId={selectedClaimId}
        references={references}
        onClose={() => setSelectedClaimId(null)}
        onCloseAutoFocus={returnFocusToOpener}
        onGetClaim={onGetClaim}
      />
    </>
  );
}
