"use client";

import { Paperclip, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { t } from "@/infrastructure/i18n/translations";
import { ImagePreviewModal } from "@/components/messaging/media/ImagePreviewModal";
import { DiagnosisTextInput } from "./DiagnosisTextInput";
import { DiagnosisImageUploader } from "./DiagnosisImageUploader";
import { useInitialDiagnosis } from "./useInitialDiagnosis";
import { AssistantMark } from "./AssistantMark";
import { cn } from "@/lib/utils";

const HERO_IMAGE = "/illustrations/hero-home-ai-diagnosis.png";

interface DiagnosisHeroProps {
  className?: string;
}

export default function DiagnosisHero({ className }: DiagnosisHeroProps) {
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

  return (
    <section
      aria-label={t.consumerDiagnosis.hero.ariaLabel}
      className={cn(
        "relative rounded-lg overflow-hidden",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={HERO_IMAGE}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-brand-primary/50" />

      <div className="relative h-full p-4 sm:p-6 lg:p-8 flex flex-col justify-center max-w-3xl gap-4">
        <div className="flex items-center gap-2.5 text-white">
          <AssistantMark className="size-8 bg-brand-neutral/90" />
          <span className="text-body font-semibold">
            {t.consumerDiagnosis.hero.badge}
          </span>
        </div>
        <h1 className="text-title md:text-3xl font-bold tracking-tight text-white drop-shadow">
          {t.consumerDiagnosis.hero.title}
        </h1>

        <form onSubmit={handleSubmit}>
          <Label htmlFor="diagnosis-message" className="sr-only">
            {t.consumerDiagnosis.hero.label}
          </Label>
          <div className="flex flex-col gap-2 rounded-lg bg-white/15 backdrop-blur-md border border-white/30 p-2">
            <DiagnosisImageUploader
              attachments={attachments}
              fileInputRef={fileInputRef}
              onFileChange={handleFileChange}
              onRemoveAttachment={handleRemoveAttachment}
              onPreviewImage={setPreviewImage}
              disabled={isSubmitting}
            />
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting || attachments.length >= 5}
                aria-label={t.aiDiagnosis.attachImages}
                className="text-white hover:text-white/80 hover:bg-white/10 flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <Paperclip className="w-5 h-5" />
              </Button>
              <DiagnosisTextInput
                value={message}
                onChange={setMessage}
                disabled={isSubmitting}
              />
              <Button
                variant="brand"
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-5 py-3 h-auto whitespace-nowrap font-semibold rounded-md disabled:opacity-100"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                    {t.consumerDiagnosis.hero.submitting}
                  </>
                ) : (
                  t.consumerDiagnosis.hero.buttonText
                )}
              </Button>
            </div>
          </div>
          {error && (
            <div className="mt-2 text-red-300 text-sm font-medium">
              {error}
            </div>
          )}
          <p className="mt-3 text-body text-white/85">{t.consumerDiagnosis.hero.infoText}</p>
        </form>
      </div>
      <ImagePreviewModal
        open={previewImage !== null}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage?.url ?? ""}
        altText={previewImage ? `${t.messaging.previewTitle} ${previewImage.name}` : ""}
      />
    </section>
  );
}
