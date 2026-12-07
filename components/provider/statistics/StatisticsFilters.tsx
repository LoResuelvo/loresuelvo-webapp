"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { StatisticsGranularity, StatisticsPeriod } from "@/domain/provider/statistics-period";
import {
  FutureStatisticsDateError,
  matchingStatisticsPreset,
  statisticsQueryForDays,
  statisticsQueryForPeriod,
  statisticsQueryForPreset,
  type StatisticsPreset,
  type StatisticsQuery,
} from "@/domain/provider/statistics-query";
import { t } from "@/infrastructure/i18n/translations";
import { Button } from "@/components/ui/button";
import { StatisticsDateFields } from "./StatisticsDateFields";
import { StatisticsPresetButtons, statisticsFilterButton } from "./StatisticsPresetButtons";
import { StatisticsInfoTip } from "./StatisticsInfoTip";
import { statisticsDay } from "./statistics-format";

const CUSTOM_RANGE_ID = "statistics-custom-range";

export function StatisticsFilters({ period, pending, onApply, comparison, title }: { period: StatisticsPeriod; pending: boolean; onApply: (query: StatisticsQuery) => void; comparison?: boolean; title: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const initialFrom = statisticsDay(period.from);
  const initialThrough = statisticsDay(new Date(Date.parse(period.to) - 1).toISOString());
  const activePreset = matchingStatisticsPreset(initialFrom, initialThrough);
  const [custom, setCustom] = useState(activePreset === null);
  const [from, setFrom] = useState(initialFrom);
  const [through, setThrough] = useState(initialThrough);
  const [granularity, setGranularity] = useState<StatisticsGranularity>(period.granularity);
  const [comparePrevious, setComparePrevious] = useState(comparison ?? false);
  const [error, setError] = useState<string | null>(null);
  const labels = t.providerActivity;
  const comparisonFlag = (value: boolean) => (comparison !== undefined ? { comparePrevious: value } : {});

  function choosePreset(preset: StatisticsPreset) {
    setError(null);
    setCustom(false);
    onApply({ ...statisticsQueryForPreset(preset), ...comparisonFlag(comparePrevious) });
  }

  function toggleComparison(value: boolean) {
    setComparePrevious(value);
    if (!custom) onApply({ ...statisticsQueryForPeriod(period), ...comparisonFlag(value) });
  }

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const query = from === initialFrom && through === initialThrough
        ? { ...statisticsQueryForPeriod(period), granularity }
        : statisticsQueryForDays(from, through, granularity);
      setError(null);
      onApply({ ...query, ...comparisonFlag(comparePrevious) });
    } catch (error: unknown) {
      setError(error instanceof FutureStatisticsDateError ? labels.futureDate : labels.invalidRange);
    }
  }

  return (
    <form onSubmit={apply} aria-busy={!ready || pending} aria-label={title} className="space-y-3">
      <fieldset disabled={!ready || pending} className="space-y-3">
        <legend className="sr-only">{title}</legend>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <StatisticsPresetButtons activePreset={activePreset} custom={custom} customRangeId={CUSTOM_RANGE_ID} onPreset={choosePreset} onCustom={() => setCustom(true)} />
          {comparison !== undefined && (
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
              <input type="checkbox" checked={comparePrevious} onChange={event => toggleComparison(event.target.checked)} className="size-5 accent-brand-secondary" />
              {labels.compare}
            </label>
          )}
        </div>
        {custom && (
          <div id={CUSTOM_RANGE_ID} className="flex flex-wrap items-end gap-x-3 gap-y-2 rounded-lg border border-brand-line bg-white p-3">
            <StatisticsDateFields from={from} through={through} onFromChange={setFrom} onThroughChange={setThrough} helpId="statistics-filter-help" required />
            <label className="space-y-1">
              <span className="block text-sm font-medium text-foreground">{labels.granularity}</span>
              <select value={granularity} onChange={event => setGranularity(event.target.value as StatisticsGranularity)} className="block h-11 min-w-32 rounded-lg border border-input bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-brand-secondary">
                {(["day", "week", "month"] as const).map(value => <option key={value} value={value}>{labels[value]}</option>)}
              </select>
            </label>
            <div className="flex h-11 items-center gap-1">
              <Button type="submit" variant="brand" aria-label={labels.applyFilters} className={statisticsFilterButton}>{labels.apply}</Button>
              <StatisticsInfoTip id="statistics-filter-help" text={labels.filterHelp} align="end" />
            </div>
          </div>
        )}
      </fieldset>
      {error && <p role="alert" className="text-sm text-badge-danger-fg">{error}</p>}
    </form>
  );
}
