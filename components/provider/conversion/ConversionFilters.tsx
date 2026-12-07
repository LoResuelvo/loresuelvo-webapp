"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ConversionPeriod } from "@/domain/provider/conversion";
import {
  FutureConversionDateError,
  conversionQueryForDays,
  conversionQueryForPeriod,
  type ConversionQuery,
} from "@/domain/provider/conversion-query";
import { matchingStatisticsPreset, statisticsPresetDays, type StatisticsPreset } from "@/domain/provider/statistics-query";
import { t } from "@/infrastructure/i18n/translations";
import { Button } from "@/components/ui/button";
import { StatisticsDateFields } from "../statistics/StatisticsDateFields";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { StatisticsPresetButtons, statisticsFilterButton } from "../statistics/StatisticsPresetButtons";
import { statisticsDay } from "../statistics/statistics-format";

const CUSTOM_RANGE_ID = "conversion-custom-range";

interface ConversionFiltersProps {
  readonly period: ConversionPeriod;
  readonly pending: boolean;
  readonly onApply: (query: ConversionQuery) => void;
  readonly title?: string;
}

function useConversionFilterState(period: ConversionPeriod) {
  const initialFrom = statisticsDay(period.from);
  const initialThrough = statisticsDay(new Date(Date.parse(period.to) - 1).toISOString());
  const activePreset = matchingStatisticsPreset(initialFrom, initialThrough);
  const [custom, setCustom] = useState(activePreset === null);
  const [from, setFrom] = useState(initialFrom);
  const [through, setThrough] = useState(initialThrough);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFrom(initialFrom);
    setThrough(initialThrough);
  }, [initialFrom, initialThrough]);

  return { activePreset, custom, setCustom, from, setFrom, through, setThrough, error, setError, initialFrom, initialThrough };
}

export function ConversionFilters({
  period,
  pending,
  onApply,
  title = t.providerConversion.filtersTitle,
}: ConversionFiltersProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const { activePreset, custom, setCustom, from, setFrom, through, setThrough, error, setError, initialFrom, initialThrough } =
    useConversionFilterState(period);
  const labels = t.providerConversion;

  function choosePreset(preset: StatisticsPreset) {
    const days = statisticsPresetDays(preset);
    setError(null);
    setCustom(false);
    onApply(conversionQueryForDays(days.fromDay, days.throughDay));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const query =
        from === initialFrom && through === initialThrough
          ? conversionQueryForPeriod(period)
          : conversionQueryForDays(from, through);
      setError(null);
      onApply(query);
    } catch (err: unknown) {
      setError(err instanceof FutureConversionDateError ? labels.futureDate : labels.invalidRange);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={!ready || pending} aria-label={title} className="space-y-3">
      <fieldset disabled={!ready || pending} className="space-y-3">
        <legend className="sr-only">{title}</legend>
        <StatisticsPresetButtons activePreset={activePreset} custom={custom} customRangeId={CUSTOM_RANGE_ID} onPreset={choosePreset} onCustom={() => setCustom(true)} />
        {custom && (
          <div id={CUSTOM_RANGE_ID} className="flex flex-wrap items-end gap-x-3 gap-y-2 rounded-lg border border-brand-line bg-white p-3">
            <StatisticsDateFields from={from} through={through} onFromChange={setFrom} onThroughChange={setThrough} helpId="conversion-filter-help" />
            <div className="flex h-11 items-center gap-1">
              <Button type="submit" variant="brand" aria-label={labels.applyFilters} className={statisticsFilterButton}>
                {labels.apply}
              </Button>
              <StatisticsInfoTip id="conversion-filter-help" text={labels.filterHelp} align="end" />
            </div>
          </div>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-badge-danger-fg">
          {error}
        </p>
      )}
    </form>
  );
}
