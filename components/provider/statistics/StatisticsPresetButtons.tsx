import { STATISTICS_PRESETS, type StatisticsPreset } from "@/domain/provider/statistics-query";
import { t } from "@/infrastructure/i18n/translations";
import { Button } from "@/components/ui/button";

export const statisticsFilterButton = "h-11 px-4 text-base";

interface StatisticsPresetButtonsProps {
  readonly activePreset: StatisticsPreset | null;
  readonly custom: boolean;
  readonly customRangeId: string;
  readonly onPreset: (preset: StatisticsPreset) => void;
  readonly onCustom: () => void;
}

export function StatisticsPresetButtons({ activePreset, custom, customRangeId, onPreset, onCustom }: StatisticsPresetButtonsProps) {
  const labels = t.providerActivity;
  return (
    <div role="group" aria-label={labels.periodChoice} className="flex flex-wrap gap-2">
      {STATISTICS_PRESETS.map(preset => {
        const selected = !custom && activePreset === preset;
        return <Button key={preset} type="button" variant={selected ? "brand" : "outline"} aria-pressed={selected} onClick={() => onPreset(preset)} className={statisticsFilterButton}>{labels.presets[preset]}</Button>;
      })}
      <Button type="button" variant={custom ? "brand" : "outline"} aria-pressed={custom} aria-expanded={custom} aria-controls={customRangeId} onClick={onCustom} className={statisticsFilterButton}>{labels.customRange}</Button>
    </div>
  );
}
