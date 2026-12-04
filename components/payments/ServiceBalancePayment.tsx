"use client";

import { Button } from "@/components/ui/button";
import { Money, type Currency } from "@/domain/shared/Money";
import { t } from "@/infrastructure/i18n/translations";
import { ShieldCheck } from "lucide-react";
import {
  useServiceBalanceCheckout,
  type UseServiceBalanceCheckoutOptions,
} from "./useServiceBalanceCheckout";

export interface ServiceBalancePaymentProps extends UseServiceBalanceCheckoutOptions {
  totalServiceAmountCents: number;
  currency?: Currency;
}

export function ServiceBalancePayment({
  workOrderId,
  totalServiceAmountCents,
  currency = "ARS",
  createCheckout,
  storage,
  redirect,
}: ServiceBalancePaymentProps) {
  const { isSubmitting, errorMessage, handlePayment } = useServiceBalanceCheckout({
    workOrderId,
    createCheckout,
    storage,
    redirect,
  });

  const total = Money.create(totalServiceAmountCents, currency);
  const serviceBalance = Money.percentage(total, 80);
  const platformFee = Money.percentage(total, 4);
  const totalDue = Money.add(serviceBalance, platformFee);
  const depositPaid = Money.subtract(total, serviceBalance);
  const rowClass = "flex items-center justify-between gap-4";

  return (
    <section className="space-y-4 border-t border-border pt-5" aria-labelledby="service-balance-title">
      <div>
        <h3 id="service-balance-title" className="text-base font-semibold text-foreground">{t.payments.balanceCheckout.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{t.payments.balanceCheckout.description}</p>
      </div>
      <div className="rounded-md border border-brand-line bg-brand-neutral/40 p-4">
        <dl className="space-y-2 text-sm tabular-nums">
          <div className={rowClass}><dt className="text-muted-foreground">{t.payments.balanceCheckout.serviceTotalLabel}</dt><dd className="font-medium text-foreground">{Money.format(total)}</dd></div>
          <div className={rowClass} data-testid="balance-deposit-paid"><dt className="text-muted-foreground">{t.payments.balanceCheckout.depositPaidLabel}</dt><dd className="font-medium text-muted-foreground">− {Money.format(depositPaid)}</dd></div>
          <div className={`${rowClass} border-t border-brand-line pt-2`}><dt className="text-muted-foreground">{t.payments.balanceCheckout.serviceBalanceLabel}</dt><dd className="font-medium text-foreground">{Money.format(serviceBalance)}</dd></div>
          <div className={rowClass}><dt className="text-muted-foreground">{t.payments.balanceCheckout.platformFeeLabel}</dt><dd className="font-medium text-foreground">+ {Money.format(platformFee)}</dd></div>
          <div className={`${rowClass} border-t border-brand-line pt-2.5`}><dt className="font-semibold text-foreground">{t.payments.balanceCheckout.totalLabel}</dt><dd className="text-subtitle font-bold text-brand-primary">{Money.format(totalDue)}</dd></div>
        </dl>
      </div>
      {errorMessage && <p role="alert" className="text-sm text-brand-danger bg-badge-danger-bg border border-destructive/25 rounded-md p-3">{errorMessage}</p>}
      <div className="space-y-2.5 pt-1">
        <Button type="button" variant="brand" size="action" disabled={isSubmitting} aria-busy={isSubmitting} onClick={handlePayment} className="cursor-pointer font-semibold tabular-nums">
          {isSubmitting ? t.payments.balanceCheckout.submittingButton : t.payments.balanceCheckout.submitButton}
        </Button>
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground font-medium">
          <ShieldCheck className="w-4 h-4 text-brand-secondary shrink-0" />
          <span>{t.payments.balanceCheckout.securePaymentNote}</span>
        </div>
      </div>
    </section>
  );
}
