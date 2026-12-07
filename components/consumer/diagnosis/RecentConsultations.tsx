import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { AiConversationContact } from "@/domain/messaging/types";
import { ROUTES } from "@/lib/routes";
import { t } from "@/infrastructure/i18n/translations";

const SHOWN_CONSULTATIONS = 3;

interface RecentConsultationsProps {
  consultations: readonly AiConversationContact[];
}

export function RecentConsultations({ consultations }: RecentConsultationsProps) {
  const hero = t.consumerDiagnosis.hero;

  return (
    <nav
      aria-labelledby="recent-consultations-title"
      className="min-w-0 space-y-3 border-t border-brand-line pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
    >
      <h2 id="recent-consultations-title" className="text-subtitle font-bold">
        {hero.recentTitle}
      </h2>
      <ul className="space-y-1">
        {consultations.slice(0, SHOWN_CONSULTATIONS).map((consultation) => (
          <li key={consultation.id}>
            <Link
              href={`${ROUTES.consumer.aiMessages}?id=${consultation.id}`}
              className="flex min-h-12 flex-col justify-center rounded-lg px-3 py-2 hover:bg-brand-neutral/50 focus-visible:outline-2 focus-visible:outline-brand-secondary"
            >
              <span className="line-clamp-2 text-body font-medium text-brand-primary">{consultation.title}</span>
              <span className="text-sm text-muted-foreground">{consultation.lastMessageAt}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={ROUTES.consumer.aiMessages}
        className="inline-flex min-h-10 items-center gap-1 px-3 text-body font-medium text-brand-secondary hover:underline focus-visible:outline-2 focus-visible:outline-brand-secondary"
      >
        {hero.viewAllConsultations}
        <ChevronRight aria-hidden="true" className="size-4" />
      </Link>
    </nav>
  );
}
