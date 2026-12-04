"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ConversionPeriod } from "@/domain/provider/conversion";
import {
  FutureConversionDateError,
  conversionQueryForDays,
  conversionQueryForPeriod,
  type ConversionQuery,
} from "@/domain/provider/conversion-query";
import { t } from "@/infrastructure/i18n/translations";
import { Button } from "@/components/ui/button";
import { StatisticsDateFields } from "../statistics/StatisticsDateFields";
import { StatisticsInfoTip } from "../statistics/StatisticsInfoTip";
import { statisticsDay } from "../statistics/statistics-format";

interface ConversionFiltersProps {
  readonly period: ConversionPeriod;
  readonly pending: boolean;
  readonly onApply: (query: ConversionQuery) => void;
  readonly title?: string;
}

function useConversionFilterState(period: ConversionPeriod) {
  const initialFrom = statisticsDay(period.from);
  const initialThrough = statisticsDay(new Date(Date.parse(period.to) - 1).toISOString());
  const [from, setFrom] = useState(initialFrom);
  const [through, setThrough] = useState(initialThrough);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFrom(initialFrom);
    setThrough(initialThrough);
  }, [initialFrom, initialThrough]);

  return { from, setFrom, through, setThrough, error, setError, initialFrom, initialThrough };
}

function FilterInputs({
  from,
  through,
  onFromChange,
  onThroughChange,
}: {
  readonly from: string;
  readonly through: string;
  readonly onFromChange: (val: string) => void;
  readonly onThroughChange: (val: string) => void;
}) {
  const labels = t.providerConversion;
  return (
    <>
      <StatisticsDateFields from={from} through={through} onFromChange={onFromChange} onThroughChange={onThroughChange} helpId="conversion-filter-help" />
      <div className="flex h-8 items-center gap-1">
        <Button type="submit" variant="brand" aria-label={labels.applyFilters} className="px-4">
          {labels.apply}
        </Button>
        <StatisticsInfoTip id="conversion-filter-help" text={labels.filterHelp} align="end" />
      </div>
    </>
  );
}

export function ConversionFilters({
  period,
  pending,
  onApply,
  title = t.providerConversion.filtersTitle,
}: ConversionFiltersProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const { from, setFrom, through, setThrough, error, setError, initialFrom, initialThrough } =
    useConversionFilterState(period);
  const labels = t.providerConversion;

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
    <form
      onSubmit={handleSubmit}
      aria-busy={!ready || pending}
      aria-label={title}
      className="space-y-2"
    >
      <fieldset disabled={!ready || pending} className="flex flex-wrap items-end gap-x-3 gap-y-2">
        <legend className="sr-only">{title}</legend>
        <FilterInputs
          from={from}
          through={through}
          onFromChange={setFrom}
          onThroughChange={setThrough}
        />
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-badge-danger-fg">
          {error}
        </p>
      )}
    </form>
  );
}
