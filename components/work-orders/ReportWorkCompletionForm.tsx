"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import { AlertCircle, Loader2 } from "lucide-react";
import { useReportCompletionForm } from "./useReportCompletionForm";
import { EvidenceGrid } from "./EvidenceGrid";
import { EvidenceDropzone } from "./EvidenceDropzone";
import { CompletionFormFields } from "./CompletionFormFields";

export interface ReportWorkCompletionFormProps {
  workOrderId: number;
  onCancel: () => void;
  onReported: () => void;
}

export function ReportWorkCompletionForm({
  workOrderId,
  onCancel,
  onReported,
}: ReportWorkCompletionFormProps) {
  const {
    description,
    setDescription,
    selectedImages,
    isSubmitting,
    isUploading,
    errorMessage,
    isSuccess,
    maxImages,
    isFormValid,
    fileInputRef,
    handleFileChange,
    handleRemoveImage,
    handleClose,
    handleSubmit,
  } = useReportCompletionForm({
    workOrderId,
    onSuccess: onReported,
    onClose: () => undefined,
  });

  useEffect(() => {
    if (isSuccess) handleClose();
  }, [isSuccess, handleClose]);

  const cancel = () => {
    handleClose();
    onCancel();
  };

  return (
    <div className="p-6 space-y-6" data-testid="report-work-completion-modal">
      <p className="text-sm text-muted-foreground">
        {t.workOrderCompletion.modalDescription}
      </p>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 p-3.5 bg-badge-danger-bg border border-destructive/25 rounded-md text-badge-danger-fg text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{errorMessage}</span>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-foreground">
            {t.workOrderCompletion.evidenceImagesLabel}
            <span className="text-destructive ml-1">*</span>
          </label>
          <span className="text-xs text-muted-foreground/70 font-medium">
            {t.workOrderCompletion.photoCount(selectedImages.length, maxImages)}
          </span>
        </div>

        <EvidenceGrid
          images={selectedImages}
          onRemove={handleRemoveImage}
          disabled={isSubmitting || isUploading}
        >
          <EvidenceDropzone
            fileInputRef={fileInputRef}
            onFileChange={handleFileChange}
            disabled={isSubmitting || isUploading}
            hidden={selectedImages.length >= maxImages}
          />
        </EvidenceGrid>

        <p className="text-xs text-muted-foreground">
          {t.workOrderCompletion.evidenceImagesHelp}
        </p>
      </div>

      <CompletionFormFields
        description={description}
        onChange={setDescription}
        disabled={isSubmitting || isUploading}
      />

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="ghost"
          onClick={cancel}
          disabled={isSubmitting || isUploading}
        >
          {t.workOrderCompletion.cancelButton}
        </Button>
        <Button
          type="button"
          variant="brand"
          onClick={handleSubmit}
          disabled={!isFormValid || isSubmitting || isUploading}
          className="min-w-[140px]"
        >
          {isSubmitting || isUploading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {t.workOrderCompletion.submittingButton}
            </span>
          ) : (
            t.workOrderCompletion.submitButton
          )}
        </Button>
      </div>
    </div>
  );
}
