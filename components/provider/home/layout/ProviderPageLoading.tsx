import PageContentSkeleton from "@/components/shared/PageContentSkeleton";
import ProviderHeader from "./ProviderHeader";
import ProviderSidebar from "./ProviderSidebar";

export default function ProviderPageLoading() {
  return (
    <div className="min-h-screen bg-brand-neutral/30 flex flex-col md:flex-row text-brand-primary">
      <ProviderSidebar />
      <div className="min-w-0 flex-1 flex flex-col">
        <ProviderHeader session={null} />
        <PageContentSkeleton />
      </div>
    </div>
  );
}
