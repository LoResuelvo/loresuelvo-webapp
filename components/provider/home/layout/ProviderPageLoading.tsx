import type { AuthSession } from "@/infrastructure/auth/types";
import PageContentSkeleton from "@/components/shared/PageContentSkeleton";
import ProviderHeader from "./ProviderHeader";
import ProviderSidebar from "./ProviderSidebar";

interface ProviderPageLoadingProps {
  session: AuthSession | null;
}

export default function ProviderPageLoading({ session }: ProviderPageLoadingProps) {
  return (
    <div className="min-h-screen bg-brand-neutral/30 flex flex-col md:flex-row text-brand-primary">
      <ProviderSidebar />
      <div className="min-w-0 flex-1 flex flex-col">
        <ProviderHeader session={session} />
        <PageContentSkeleton />
      </div>
    </div>
  );
}
