"use client";

import { Button } from "@/components/ui/button";
import type { BookingTerms, PaymentPricing } from "@/domain/payment/types";
import {
  createBookingDepositCheckoutAction,
  type CreateBookingDepositCheckoutResult,
} from "@/app/consumidor/pagos/actions";
import { t } from "@/infrastructure/i18n/translations";
import { ShieldCheck } from "lucide-react";
import { BookingPriceBreakdown } from "./BookingPriceBreakdown";
import {
  useBookingDepositCheckout,
  type PaymentStorage,
} from "./useBookingDepositCheckout";

export interface BookingDepositPaymentProps {
  serviceProposalId: number;
  pricing: PaymentPricing;
  createCheckout?: (serviceProposalId: number) => Promise<CreateBookingDepositCheckoutResult>;
  storage?: PaymentStorage;
  redirect?: (url: string) => void;
  bookingTerms?: BookingTerms;
  counterpartName?: string;
}

export function BookingDepositPayment({
  serviceProposalId,
  pricing,
  createCheckout = createBookingDepositCheckoutAction,
  storage,
  redirect,
  bookingTerms,
  counterpartName,
}: BookingDepositPaymentProps) {
  const { isSubmitting, errorMessage, handlePayment } = useBookingDepositCheckout({
    serviceProposalId,
    createCheckout,
    storage,
    redirect,
  });

  return (
    <section className="space-y-4 border-t border-border pt-5" aria-labelledby="booking-deposit-title">
      <div>
        <h3 id="booking-deposit-title" className="text-lg font-semibold text-foreground">
          {t.payments.checkout.title}
        </h3>
        <p className="mt-1 text-body text-muted-foreground">
          {t.payments.checkout.description}
        </p>
      </div>

      <BookingPriceBreakdown pricing={pricing} bookingTerms={bookingTerms} counterpartName={counterpartName} />

      {errorMessage && (
        <p role="alert" className="text-sm text-brand-danger bg-badge-danger-bg border border-destructive/25 rounded-lg p-3">
          {errorMessage}
        </p>
      )}

      <div className="space-y-2.5 pt-1">
        <Button
          type="button"
          variant="brand"
          size="action"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          onClick={handlePayment}
          className="shadow-2xs hover:shadow-xs transition-all cursor-pointer font-semibold"
        >
          {isSubmitting
            ? t.payments.checkout.submittingButton
            : t.payments.checkout.submitButton}
        </Button>

        <div className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground font-medium">
          <ShieldCheck className="w-4 h-4 text-brand-secondary shrink-0" />
          <span>{t.payments.checkout.securePaymentNote}</span>
        </div>
      </div>
    </section>
  );
}
