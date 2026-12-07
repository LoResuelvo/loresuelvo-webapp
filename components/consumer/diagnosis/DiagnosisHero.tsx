"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import type { AiConversationContact } from "@/domain/messaging/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { t } from "@/infrastructure/i18n/translations";
import { ImagePreviewModal } from "@/components/messaging/media/ImagePreviewModal";
import { DiagnosisTextInput } from "./DiagnosisTextInput";
import { DiagnosisImageUploader } from "./DiagnosisImageUploader";
import { RecentConsultations } from "./RecentConsultations";
import { useInitialDiagnosis } from "./useInitialDiagnosis";
import { AssistantMark } from "./AssistantMark";
import { cn } from "@/lib/utils";

const MAX_ATTACHMENTS = 5;

interface DiagnosisHeroProps {
  className?: string;
  recentConsultations?: readonly AiConversationContact[];
}

export default function DiagnosisHero({ className, recentConsultations = [] }: DiagnosisHeroProps) {
  const hero = t.consumerDiagnosis.hero;
  const {
    message,
    setMessage,
    isSubmitting,
    attachments,
    error,
    previewImage,
    setPreviewImage,
    fileInputRef,
    handleFileChange,
    handleRemoveAttachment,
    handleSubmit,
  } = useInitialDiagnosis();
  const hasRecent = recentConsultations.length > 0;

  return (
    <section
      aria-label={hero.ariaLabel}
      className={cn(
        "grid gap-6 rounded-xl border border-brand-line bg-white p-5 shadow-sm sm:p-6",
        hasRecent && "lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8",
        className
      )}
    >
      <div className="min-w-0 space-y-5 lg:space-y-4">
        <div className="flex items-start gap-3">
          <AssistantMark className="size-11" />
          <div className="min-w-0 space-y-1">
            <p className="text-body font-semibold text-brand-secondary">{hero.badge}</p>
            <h1 className="text-title font-bold tracking-tight md:text-3xl">{hero.title}</h1>
            <p className="text-body text-muted-foreground">{hero.infoText}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-3">
          <Label htmlFor="diagnosis-message" className="sr-only">
            {hero.label}
          </Label>
          <DiagnosisTextInput value={message} onChange={setMessage} disabled={isSubmitting} />
          <DiagnosisImageUploader
            attachments={attachments}
            fileInputRef={fileInputRef}
            onFileChange={handleFileChange}
            onRemoveAttachment={handleRemoveAttachment}
            onPreviewImage={setPreviewImage}
            disabled={isSubmitting}
          />
          {error && (
            <p role="alert" className="text-body font-medium text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting || attachments.length >= MAX_ATTACHMENTS}
              className="h-12 gap-2 px-4 text-body"
            >
              <ImagePlus aria-hidden="true" className="size-5" />
              {hero.attachPhotos}
            </Button>
            <Button
              variant="brand"
              type="submit"
              disabled={isSubmitting}
              className="h-12 px-8 text-body font-semibold disabled:opacity-100"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                  {hero.submitting}
                </>
              ) : (
                hero.buttonText
              )}
            </Button>
          </div>
        </form>
      </div>

      {hasRecent && <RecentConsultations consultations={recentConsultations} />}

      <ImagePreviewModal
        open={previewImage !== null}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage?.url ?? ""}
        altText={previewImage ? `${t.messaging.previewTitle} ${previewImage.name}` : ""}
      />
    </section>
  );
}
