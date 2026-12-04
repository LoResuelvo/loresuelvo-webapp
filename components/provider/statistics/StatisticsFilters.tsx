"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { StatisticsGranularity, StatisticsPeriod } from "@/domain/provider/statistics-period";
import { FutureStatisticsDateError, statisticsQueryForDays, statisticsQueryForPeriod, type StatisticsQuery } from "@/domain/provider/statistics-query";
import { t } from "@/infrastructure/i18n/translations";
import { Button } from "@/components/ui/button";
import { StatisticsDateFields } from "./StatisticsDateFields";
import { StatisticsInfoTip } from "./StatisticsInfoTip";
import { statisticsDay } from "./statistics-format";

export function StatisticsFilters({ period, pending, onApply, comparison, title }: { period: StatisticsPeriod; pending: boolean; onApply: (query: StatisticsQuery) => void; comparison?: boolean; title: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const initialFrom = statisticsDay(period.from);
  const initialThrough = statisticsDay(new Date(Date.parse(period.to) - 1).toISOString());
  const [from, setFrom] = useState(initialFrom);
  const [through, setThrough] = useState(initialThrough);
  const [granularity, setGranularity] = useState<StatisticsGranularity>(period.granularity);
  const [comparePrevious, setComparePrevious] = useState(comparison ?? false);
  const [error, setError] = useState<string | null>(null);
  const labels = t.providerActivity;

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const query = from === initialFrom && through === initialThrough
        ? { ...statisticsQueryForPeriod(period), granularity }
        : statisticsQueryForDays(from, through, granularity);
      setError(null);
      onApply({ ...query, ...(comparison !== undefined ? { comparePrevious } : {}) });
    } catch (error: unknown) {
      setError(error instanceof FutureStatisticsDateError ? labels.futureDate : labels.invalidRange);
    }
  }

  return (
    <form onSubmit={apply} aria-busy={!ready || pending} aria-label={title} className="space-y-2">
      <fieldset disabled={!ready || pending} className="flex flex-wrap items-end gap-x-3 gap-y-2">
        <legend className="sr-only">{title}</legend>
        <StatisticsDateFields from={from} through={through} onFromChange={setFrom} onThroughChange={setThrough} helpId="statistics-filter-help" required />
        <label className="space-y-1">
          <span className="block text-xs font-medium text-muted-foreground">{labels.granularity}</span>
          <select value={granularity} onChange={event => setGranularity(event.target.value as StatisticsGranularity)} className="block h-8 rounded-lg border border-input bg-white px-2 text-sm focus-visible:outline-2 focus-visible:outline-brand-secondary">
            {(["day", "week", "month"] as const).map(value => <option key={value} value={value}>{labels[value]}</option>)}
          </select>
        </label>
        {comparison !== undefined && <label className="flex h-8 items-center gap-2 text-sm"><input type="checkbox" checked={comparePrevious} onChange={event => setComparePrevious(event.target.checked)} className="accent-brand-secondary" />{labels.compare}</label>}
        <div className="flex h-8 items-center gap-1">
          <Button type="submit" variant="brand" aria-label={labels.applyFilters} className="px-4">{labels.apply}</Button>
          <StatisticsInfoTip id="statistics-filter-help" text={labels.filterHelp} align="end" />
        </div>
      </fieldset>
      {error && <p role="alert" className="text-sm text-badge-danger-fg">{error}</p>}
    </form>
  );
}
