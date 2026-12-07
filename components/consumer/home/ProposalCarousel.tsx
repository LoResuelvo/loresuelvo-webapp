"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ServiceProposalSummary } from "@/domain/messaging/types";
import { ProposalCard } from "@/components/messaging/proposals/ProposalCard";
import ServiceProposalDetailModal from "@/components/messaging/proposals/ServiceProposalDetailModal";
import { useCarouselNavigation } from "@/hooks/useCarouselNavigation";
import { cn } from "@/lib/utils";
import { t } from "@/infrastructure/i18n/translations";

export interface CarouselConfig {
  title: string;
  subtitle?: string;
  titleId: string;
  actionLabel?: string;
  emptyMessage: string;
  emptyHint?: string;
  prevLabel: string;
  nextLabel: string;
  activeDotClass?: string;
}

export interface ProposalCarouselProps {
  config: CarouselConfig;
  proposals: ServiceProposalSummary[];
  onViewConversation: (proposal: ServiceProposalSummary) => void;
  className?: string;
}

export function ProposalCarousel({
  config,
  proposals,
  onViewConversation,
  className,
}: ProposalCarouselProps) {
  const [selectedProposal, setSelectedProposal] = useState<ServiceProposalSummary | null>(null);
  const total = proposals.length;
  const { currentIndex, handlePrev, handleNext, goToIndex, hasNavigation } = useCarouselNavigation(total);

  const {
    title,
    subtitle,
    titleId,
    actionLabel,
    emptyMessage,
    emptyHint,
    prevLabel,
    nextLabel,
    activeDotClass = "bg-brand-primary",
  } = config;

  return (
    <>
      <section aria-labelledby={titleId} role="region" className={cn("w-full", className)}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 id={titleId} className="text-xl font-bold text-brand-primary">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-muted-foreground mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          {hasNavigation && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                className="size-10 rounded-full border border-border bg-white flex items-center justify-center text-muted-foreground hover:bg-muted/60 hover:text-brand-primary transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary cursor-pointer"
                aria-label={prevLabel}
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <span className="min-w-[34px] px-1 text-center text-small font-semibold tabular-nums text-muted-foreground">
                {currentIndex + 1}/{total}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="size-10 rounded-full border border-border bg-white flex items-center justify-center text-muted-foreground hover:bg-muted/60 hover:text-brand-primary transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary cursor-pointer"
                aria-label={nextLabel}
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {total === 0 ? (
          <div className="space-y-1 rounded-md border border-dashed border-border bg-white p-6 text-center">
            <p className="text-body font-medium text-muted-foreground">{emptyMessage}</p>
            {emptyHint && <p className="text-sm text-muted-foreground">{emptyHint}</p>}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-md">
              <div
                className="flex transition-transform duration-300 ease-out items-stretch"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {proposals.map((proposal) => (
                  <div key={proposal.id} className="w-full flex-shrink-0 overflow-hidden h-full">
                    <ProposalCard
                      proposal={proposal}
                      isProvider={false}
                      className="h-full"
                      actionLabel={actionLabel}
                      onClick={() => setSelectedProposal(proposal)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {hasNavigation && (
              <div className="flex justify-center items-center gap-1.5 pt-1">
                {proposals.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    aria-label={t.serviceProposals.consumerHome.goToCard(idx + 1)}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                      currentIndex === idx ? cn("w-5", activeDotClass) : "w-1.5 bg-brand-neutral-strong hover:bg-brand-primary"
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {selectedProposal && (
        <ServiceProposalDetailModal
          proposal={selectedProposal}
          onClose={() => setSelectedProposal(null)}
          onViewConversation={() => {
            const prop = selectedProposal;
            setSelectedProposal(null);
            onViewConversation(prop);
          }}
        />
      )}
    </>
  );
}

export default ProposalCarousel;
