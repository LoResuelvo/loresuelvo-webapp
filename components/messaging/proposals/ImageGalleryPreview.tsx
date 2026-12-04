"use client";

import { useState } from "react";
import Image from "next/image";
import { MessageImage } from "@/domain/messaging/types";
import { ImagePreviewModal } from "@/components/messaging/media/ImagePreviewModal";
import { t } from "@/infrastructure/i18n/translations";

interface ImageGalleryPreviewProps {
  images?: MessageImage[];
  label: string;
}

export function ImageGalleryPreview({ images, label }: ImageGalleryPreviewProps) {
  const [previewImage, setPreviewImage] = useState<{ url: string; name: string } | null>(null);

  if (!images || images.length === 0) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-caption font-medium text-muted-foreground">
        {label}
      </h4>
      <div className="flex gap-3 flex-wrap">
        {images.map((img) => (
          <button
            key={img.id}
            type="button"
            aria-label={`${t.messaging.enlargeImage} ${img.originalName}`}
            onClick={() => setPreviewImage({ url: img.url, name: img.originalName })}
            className="relative h-32 w-32 sm:h-36 sm:w-36 cursor-zoom-in overflow-hidden rounded-md border border-brand-line bg-muted/60 transition-shadow hover:ring-2 hover:ring-brand-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          >
            <Image
              src={img.url}
              alt={img.originalName}
              fill
              unoptimized
              className="object-cover"
            />
          </button>
        ))}
      </div>

      <ImagePreviewModal
        open={previewImage !== null}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage?.url ?? ""}
        altText={previewImage ? `${t.messaging.previewTitle} ${previewImage.name}` : ""}
      />
    </div>
  );
}
