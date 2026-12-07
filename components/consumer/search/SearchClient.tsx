"use client";

import { useState } from "react";
import Sidebar from "@/components/consumer/Sidebar";
import ConsumerHeader from "@/components/consumer/home/ConsumerHeader";
import { AuthSession } from "@/infrastructure/auth/types";
import { Category } from "@/domain/shared/types";
import { Provider } from "@/domain/provider/types";
import CategoryHeader from "./results/CategoryHeader";
import EmptyState from "./results/EmptyState";
import ProviderCard from "./results/ProviderCard";
import WorkRequestModal from "./work-request/WorkRequestModal";
import { t } from "@/infrastructure/i18n/translations";

interface SearchClientProps {
  session: AuthSession | null;
  providers: Provider[];
  selectedCategory: Category | null;
}

export default function SearchClient({
  session,
  providers,
  selectedCategory,
}: SearchClientProps) {
  const [contactingProvider, setContactingProvider] = useState<Provider | null>(null);

  return (
    <div className="min-h-screen bg-brand-neutral/30 flex font-sans text-brand-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ConsumerHeader session={session} />
        
        <main className="flex-1 p-4 sm:p-8 lg:p-10">
          <div className="max-w-3xl mx-auto">
            
            <CategoryHeader
              category={selectedCategory}
              summary={providers.length > 0 ? t.consumerSearch.header.resultsCount(providers.length) : undefined}
              summaryId="search-results-count"
            />

            {providers.length === 0 ? (
              <EmptyState variant={selectedCategory ? "no-results" : "no-category"} />
            ) : (
              <section aria-labelledby="search-results-count" className="flex flex-col gap-3">
                {providers.map((provider) => {
                  return (
                    <ProviderCard
                      key={provider.id}
                      provider={provider}
                      searchCategoryId={selectedCategory?.id ?? provider.categoryId}
                      onContact={(p) => setContactingProvider(p)}
                    />
                  );
                })}
              </section>
            )}

          </div>
        </main>
      </div>

      {contactingProvider && (
        <WorkRequestModal
          provider={contactingProvider}
          onClose={() => setContactingProvider(null)}
        />
      )}
    </div>
  );
}
