import { PerformancePage } from "@/components/provider/statistics/PerformancePage";
import { ConversionLoading } from "@/components/provider/conversion/ConversionClient";

export default function ProviderConversionLoading() {
  return (
    <PerformancePage session={null} active="conversion">
      <ConversionLoading />
    </PerformancePage>
  );
}
