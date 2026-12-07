"use client";

import { useId, useState } from "react";
import { es } from "date-fns/locale";
import { CalendarDays } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { t } from "@/infrastructure/i18n/translations";
import { displayStatisticsDay, parseStatisticsDay } from "./statistics-format";

interface StatisticsDateFieldProps {
  readonly label: string;
  /** aaaa-mm-dd when the typed text is a valid day; otherwise the raw text, so validation can reject it. */
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly helpId: string;
  readonly required?: boolean;
}

function toLocalDate(day: string): Date | undefined {
  const iso = parseStatisticsDay(day);
  if (!iso) return undefined;
  const [year, month, date] = iso.split("-").map(Number);
  return new Date(year, month - 1, date);
}

function fromLocalDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Day field shown as dd/mm/aaaa (typed or picked from a calendar) that reports aaaa-mm-dd. */
export function StatisticsDateField({ label, value, onChange, helpId, required }: StatisticsDateFieldProps) {
  const id = useId();
  const [text, setText] = useState(() => displayStatisticsDay(value));
  const [syncedValue, setSyncedValue] = useState(value);
  const [open, setOpen] = useState(false);
  if (value !== syncedValue) {
    setSyncedValue(value);
    if (parseStatisticsDay(text) !== value) setText(displayStatisticsDay(value));
  }
  const selected = toLocalDate(value);

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">{label}</label>
      <div className="relative">
        <Input
          id={id}
          value={text}
          required={required}
          inputMode="numeric"
          autoComplete="off"
          placeholder={t.providerActivity.datePlaceholder}
          aria-describedby={helpId}
          className="h-11 w-44 bg-white pr-11 text-base tabular-nums md:text-base"
          onChange={event => {
            const raw = event.target.value;
            setText(raw);
            onChange(parseStatisticsDay(raw) ?? raw);
          }}
          onBlur={() => {
            const iso = parseStatisticsDay(text);
            if (iso) setText(displayStatisticsDay(iso));
          }}
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={t.providerActivity.openCalendar}
              className="absolute right-1 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-secondary disabled:opacity-50"
            >
              <CalendarDays aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              locale={es}
              selected={selected}
              defaultMonth={selected}
              disabled={{ after: new Date() }}
              onSelect={date => {
                if (!date) return;
                const day = fromLocalDate(date);
                setText(displayStatisticsDay(day));
                onChange(day);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
