"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { t } from "@/infrastructure/i18n/translations";
import { ROUTES } from "@/lib/routes";
import { consumeMercadoPagoConnectionOrigin } from "@/lib/mercado-pago-profile-origin";
import { parseMercadoPagoCallbackResult } from "@/app/profile/mercado-pago-result";
import { MercadoPagoSuccess } from "./MercadoPagoSuccess";
import { MercadoPagoError } from "./MercadoPagoError";

function LoadingState() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-neutral px-4">
      <div className="flex flex-col items-center">
        <Loader2 className="h-10 w-10 animate-spin text-brand-primary mb-4" />
        <p className="text-muted-foreground text-sm">{t.onboarding.mercadoPago.connecting}</p>
      </div>
    </div>
  );
}

function MercadoPagoCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const result = parseMercadoPagoCallbackResult(searchParams.get("result"));
  const [showOnboardingResult, setShowOnboardingResult] = useState(false);
  const originCheckCompleted = useRef(false);

  useEffect(() => {
    if (originCheckCompleted.current) return;
    originCheckCompleted.current = true;

    const returnToProfile = consumeMercadoPagoConnectionOrigin();

    if (!result) {
      router.replace(ROUTES.provider.home);
      return;
    }

    if (returnToProfile) {
      router.replace(`${ROUTES.provider.profile}?mercado_pago_result=${result}`);
      return;
    }

    setShowOnboardingResult(true);
  }, [result, router]);

  if (!showOnboardingResult || !result) return <LoadingState />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-neutral px-4">

      <div className="w-full max-w-[440px] rounded-xl border border-brand-line bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          {result === "success" ? (
            <MercadoPagoSuccess onContinue={() => router.push(ROUTES.provider.home)} />
          ) : (
            <MercadoPagoError
              onRetry={() => router.push(ROUTES.onboarding)}
              onContinue={() => router.push(ROUTES.provider.home)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function MercadoPagoCallbackPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <MercadoPagoCallbackContent />
    </Suspense>
  );
}
