"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ProviderWorkRequest } from "@/domain/provider/types";
import RequestDetailModal from "./RequestDetailModal";
import { acceptJobRequest, listWorkRequestsAction } from "@/app/prestador/home/actions";
import { getConversationDetail } from "@/app/prestador/mensajes/actions";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";

import WorkRequestCard from "./WorkRequestCard";
import { useResourceUpdate } from "@/infrastructure/notifications/NotificationContext";
import { useCarouselNavigation } from "@/hooks/useCarouselNavigation";
import { CarouselControls } from "@/components/shared/CarouselControls";
import { CarouselDots } from "@/components/shared/CarouselDots";

interface WorkRequestsSectionProps {
  requests: ProviderWorkRequest[];
}

function withFreshDetails(current: ProviderWorkRequest[], fresh: ProviderWorkRequest[]): ProviderWorkRequest[] {
  const freshById = new Map(fresh.map((request) => [request.id, request]));
  return current.map((request) => freshById.get(request.id) ?? request);
}

export default function WorkRequestsSection({ requests: initialRequests }: WorkRequestsSectionProps) {
  const router = useRouter();
  const [requests, setRequests] = useState(initialRequests);
  const [selectedRequest, setSelectedRequest] = useState<ProviderWorkRequest | null>(null);
  const [, startTransition] = useTransition();
  const copy = t.providerHome.workRequestsSection;
  const total = requests.length;
  const { currentIndex, handlePrev, handleNext, goToIndex, hasNavigation } = useCarouselNavigation(total);
  const visibleIndex = Math.min(currentIndex, Math.max(total - 1, 0));

  useResourceUpdate("job_request", undefined, (_event, jobRequest) => {
    if (jobRequest) {
      setRequests((prev) => {
        const idStr = String(jobRequest.id);
        if (prev.some((r) => r.id === idStr)) return prev;
        const newRequest: ProviderWorkRequest = {
          id: idStr,
          conversationId: String(jobRequest.conversationId),
          clientName: `${jobRequest.requester.name} ${jobRequest.requester.surname}`.trim(),
          problemTitle: jobRequest.title,
          category: "",
          description: jobRequest.description,
          location: "",
          publishedAtLabel: t.providerHome.workRequestsSection.justReceivedLabel,
          unreadMessagesCount: 0,
          images: jobRequest.images.map((img) => ({
            id: String(img.id),
            url: img.url,
            originalName: img.originalName,
          })),
        };
        return [newRequest, ...prev];
      });
      listWorkRequestsAction()
        .then((fresh) => setRequests((current) => withFreshDetails(current, fresh)))
        .catch(() => undefined);
    }
  });

  const handleAccept = (requestId: string, conversationId: string) => {
    startTransition(async () => {
      await acceptJobRequest(requestId);
      const conversation = await getConversationDetail(conversationId);
      const consumerId = conversation.counterpart.id;
      router.push(`${ROUTES.provider.messages}?consumer_id=${consumerId}`);
    });
  };

  const handleReject = (requestId: string) => {
    setRequests(prev => prev.filter(r => r.id !== requestId));
    setSelectedRequest(null);
  };

  return (
    <>
      <section
        role="region"
        aria-labelledby="work-requests-title"
        aria-label={t.providerHome.workRequestsSection.ariaLabel}
        className="min-w-0 rounded-lg border border-brand-line bg-white p-4 sm:p-6"
      >
        <div className="mb-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="work-requests-title" className="min-w-0 text-xl font-bold text-brand-primary">
              {copy.title}
            </h2>
            {hasNavigation && (
              <CarouselControls
                currentIndex={visibleIndex}
                total={total}
                prevLabel={copy.previous}
                nextLabel={copy.next}
                onPrev={handlePrev}
                onNext={handleNext}
              />
            )}
          </div>
          <p className="mt-1 text-body leading-relaxed text-muted-foreground">{t.providerHome.overview.requestsDescription}</p>
        </div>

        {requests.length === 0 ? (
          <p className="rounded-lg border border-dashed border-brand-line px-4 py-6 text-center text-body leading-relaxed text-muted-foreground">
            {copy.emptyState}
          </p>
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-clip">
              <ul
                aria-label={copy.listLabel}
                className="flex items-stretch transition-transform duration-300 ease-out [&>li]:w-full [&>li]:shrink-0"
                style={{ transform: `translateX(-${visibleIndex * 100}%)` }}
              >
                {requests.map((request) => (
                  <WorkRequestCard
                    key={request.id}
                    request={request}
                    onViewDetails={() => setSelectedRequest(request)}
                  />
                ))}
              </ul>
            </div>
            {hasNavigation && (
              <CarouselDots
                currentIndex={visibleIndex}
                total={total}
                onSelect={goToIndex}
                dotLabel={copy.goToRequest}
                activeDotClass="bg-brand-secondary"
              />
            )}
          </div>
        )}
      </section>

      {selectedRequest && (
        <RequestDetailModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onAccept={(requestId) => handleAccept(requestId, selectedRequest.conversationId)}
          onReject={handleReject}
        />
      )}
    </>
  );
}
