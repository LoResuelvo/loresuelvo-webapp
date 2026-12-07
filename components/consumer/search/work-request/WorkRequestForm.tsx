"use client";

import { Provider } from "@/domain/provider/types";
import { ProviderMiniProfile } from "./ProviderMiniProfile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { t } from "@/infrastructure/i18n/translations";
import { ImageAttachmentSelector } from "./ImageAttachmentSelector";
import { CharacterCounter } from "./CharacterCounter";
import { useWorkRequestForm } from "./useWorkRequestForm";

interface WorkRequestFormProps {
  provider: Provider;
}

const MAX_TITLE_LENGTH = 100;
const MAX_DESC_LENGTH = 1000;

export function WorkRequestForm({ provider }: WorkRequestFormProps) {
  const {
    title,
    setTitle,
    description,
    setDescription,
    error,
    setError,
    isSubmitting,
    attachedFiles,
    setAttachedFiles,
    isUploading,
    handleSubmit,
  } = useWorkRequestForm(provider);

  return (
    <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5 overflow-y-auto">
      <ProviderMiniProfile provider={provider} />

      <p className="text-body text-muted-foreground">{t.consumerSearch.form.description}</p>

      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center">
          <Label htmlFor="title-input" className="text-base font-semibold text-brand-primary">
            {t.consumerSearch.form.titleLabel}
          </Label>
          <CharacterCounter current={title.length} max={MAX_TITLE_LENGTH} />
        </div>
        <Input
          id="title-input"
          type="text"
          value={title}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.consumerSearch.form.titlePlaceholder}
          className="px-4 py-2.5 h-auto bg-muted/60 hover:bg-muted focus:bg-white border-border focus-visible:border-brand-primary focus-visible:ring-1 focus-visible:ring-brand-primary text-brand-primary placeholder:text-muted-foreground/70 text-base md:text-base rounded-md"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center">
          <Label htmlFor="desc-input" className="text-base font-semibold text-brand-primary">
            {t.consumerSearch.form.descLabel}
          </Label>
          <CharacterCounter current={description.length} max={MAX_DESC_LENGTH} />
        </div>
        <Textarea
          id="desc-input"
          value={description}
          maxLength={MAX_DESC_LENGTH}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t.consumerSearch.form.descPlaceholder}
          rows={4}
          className="px-4 py-2.5 min-h-[100px] bg-muted/60 hover:bg-muted focus:bg-white border-border focus-visible:border-brand-primary focus-visible:ring-1 focus-visible:ring-brand-primary text-brand-primary placeholder:text-muted-foreground/70 text-base md:text-base rounded-md resize-none"
          required
        />
      </div>

      <ImageAttachmentSelector
        files={attachedFiles}
        onChange={setAttachedFiles}
        maxFiles={3}
        disabled={isSubmitting}
        onError={setError}
      />

      {isUploading && (
        <div className="text-body text-brand-primary font-semibold bg-brand-secondary/10 border border-brand-secondary/20 p-3 rounded-md flex items-center gap-2">
          <span className="animate-spin rounded-full h-4 w-4 border-2 border-brand-primary border-t-transparent" />
          {t.consumerSearch.form.uploadingImages}
        </div>
      )}

      {error && (
        <div className="text-body text-destructive font-semibold bg-badge-danger-bg border border-destructive/25 p-3 rounded-md">
          {error}
        </div>
      )}

      <Button
        variant="brand"
        size="action"
        type="submit"
        className="text-base"
        disabled={isSubmitting}
      >
        {isSubmitting ? t.consumerSearch.form.submitLoading : t.consumerSearch.form.submit}
      </Button>
    </form>
  );
}
