import PageContentSkeleton from "@/components/shared/PageContentSkeleton";
import ConsumerHeader from "@/components/consumer/home/ConsumerHeader";
import Sidebar from "./Sidebar";

export default function ConsumerPageLoading() {
  return (
    <div className="min-h-screen bg-brand-neutral/30 flex flex-col md:flex-row text-brand-primary">
      <Sidebar />
      <div className="min-w-0 flex-1 flex flex-col">
        <ConsumerHeader session={null} />
        <PageContentSkeleton />
      </div>
    </div>
  );
}
