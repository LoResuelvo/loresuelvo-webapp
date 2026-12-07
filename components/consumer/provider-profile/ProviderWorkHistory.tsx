"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { ProviderProfileWorkOrder } from "@/domain/provider/types";
import { t } from "@/infrastructure/i18n/translations";
import { ProviderWorkOrderItem } from "./ProviderWorkOrderItem";

const INITIALLY_SHOWN = 5;

interface ProviderWorkHistoryProps {
  workOrders: readonly ProviderProfileWorkOrder[];
}

export function ProviderWorkHistory({ workOrders }: ProviderWorkHistoryProps) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? workOrders : workOrders.slice(0, INITIALLY_SHOWN);
  const hiddenCount = workOrders.length - visible.length;

  return (
    <>
      <ul className="mt-1 min-w-0 divide-y divide-border" role="list">
        {visible.map((workOrder) => (
          <ProviderWorkOrderItem key={workOrder.id} workOrder={workOrder} />
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-border bg-white px-5 text-base font-semibold text-brand-secondary hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
        >
          {t.consumerUx.providerProfile.showMoreJobs(hiddenCount)}
          <ChevronDown className="size-5" aria-hidden="true" />
        </button>
      )}
    </>
  );
}
