import type { BookingTerms, PaymentPricing } from "@/domain/payment/types";
import { Money, type Currency } from "@/domain/shared/Money";
import { t } from "@/infrastructure/i18n/translations";

export interface BookingPriceBreakdownProps {
  pricing: PaymentPricing;
  bookingTerms?: BookingTerms;
  counterpartName?: string;
}

export function BookingPriceBreakdown({ pricing, bookingTerms, counterpartName }: BookingPriceBreakdownProps) {
  const copy = t.payments.checkout;
  const currency = (pricing.currency as Currency) ?? "ARS";
  const format = (cents: number) => Money.format(Money.create(cents, currency));
  const remainingBalanceCents = bookingTerms
    ? bookingTerms.remainingServiceBalanceCents ??
      (bookingTerms.remainingAmountDueCents - bookingTerms.remainingPlatformFeeCents)
    : 0;

  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-white">
      <div className="space-y-2 p-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{copy.nowTitle}</p>
        <dl className="space-y-2 text-body">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">{copy.depositLabel}</dt>
            <dd className="font-medium text-foreground tabular-nums">{format(pricing.depositCents ?? 0)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">{copy.feeLabel}</dt>
            <dd className="font-medium text-foreground tabular-nums">{format(pricing.platformFeeDueNowCents ?? 0)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-border pt-2">
            <dt className="font-semibold text-foreground">{copy.totalLabel}</dt>
            <dd className="text-subtitle font-bold text-brand-primary tabular-nums">{format(pricing.amountDueNowCents)}</dd>
          </div>
        </dl>
      </div>

      {remainingBalanceCents > 0 && (
        <div className="space-y-1 p-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{copy.laterTitle}</p>
          <dl className="flex items-center justify-between gap-4 text-body">
            <dt className="text-muted-foreground">{copy.remainingBalanceLabel}</dt>
            <dd className="font-medium text-foreground tabular-nums">{format(remainingBalanceCents)}</dd>
          </dl>
          <p className="text-sm text-muted-foreground">{copy.remainingBalanceHelp(counterpartName)}</p>
        </div>
      )}
    </div>
  );
}
