"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import type { ProviderProfile } from "@/domain/provider/types";
import { Button } from "@/components/ui/button";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";
import WorkRequestModal from "@/components/consumer/search/work-request/WorkRequestModal";

interface ProviderProfileContactProps {
  provider: ProviderProfile;
  className?: string;
}

export default function ProviderProfileContact({ provider, className }: ProviderProfileContactProps) {
  const [isRequestOpen, setIsRequestOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="brand"
        onClick={() => setIsRequestOpen(true)}
        className={cn("h-12 px-6 text-base font-semibold", className)}
      >
        <MessageCircle className="mr-2 size-5" aria-hidden="true" />
        {t.consumerUx.providerProfile.requestButton}
      </Button>
      {isRequestOpen ? (
        <WorkRequestModal provider={provider} onClose={() => setIsRequestOpen(false)} />
      ) : null}
    </>
  );
}
