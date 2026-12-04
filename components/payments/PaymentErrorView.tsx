"use client";

import Link from "next/link";
import { AlertTriangle, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";
import { StatusBadge, type StatusVariant } from "./StatusBadge";

export interface PaymentErrorViewProps {
  title: string;
  description: string;
  variant?: StatusVariant;
  icon?: LucideIcon;
  isServiceBalance?: boolean;
  canRetryVerification?: boolean;
  canRetryPayment?: boolean;
  isUnauthorized?: boolean;
  onRetryVerification?: () => void;
}

export function PaymentErrorView({
  title,
  description,
  variant = "warning",
  icon = AlertTriangle,
  isServiceBalance = false,
  canRetryVerification = false,
  canRetryPayment = false,
  isUnauthorized = false,
  onRetryVerification,
}: PaymentErrorViewProps) {
  const backLabel = isServiceBalance
    ? canRetryPayment
      ? t.payments.result.balance.backToWorkOrder
      : t.payments.result.balance.backToServices
    : canRetryPayment
      ? t.payments.result.backToProposal
      : t.payments.result.backToProposals;

  return (
    <>
      <StatusBadge variant={variant} icon={icon} />
      <div className="space-y-2.5 max-w-sm sm:max-w-md">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-snug">
          {title}
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="flex w-full flex-col gap-3 pt-2 sm:flex-row sm:justify-center sm:items-center">
        {canRetryVerification && onRetryVerification && (
          <Button
            type="button"
            variant="brand"
            className="w-full sm:w-auto sm:flex-1 h-11 rounded-xl font-semibold shadow-sm"
            onClick={onRetryVerification}
          >
            {t.payments.result.checkAgain}
          </Button>
        )}
        {isUnauthorized && (
          <Button
            asChild
            variant="brand"
            className="w-full sm:w-auto sm:flex-1 h-11 rounded-xl font-semibold shadow-sm"
          >
            <Link href={ROUTES.auth.login}>{t.payments.result.login}</Link>
          </Button>
        )}
        <Button
          asChild
          variant={canRetryPayment ? "brand" : "brandSecondary"}
          className="w-full sm:w-auto sm:flex-1 h-11 rounded-xl font-semibold shadow-sm"
        >
          <Link href={ROUTES.consumer.services}>
            {backLabel}
          </Link>
        </Button>
      </div>
    </>
  );
}
