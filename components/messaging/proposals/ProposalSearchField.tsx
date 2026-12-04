import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { t } from "@/infrastructure/i18n/translations";

interface ProposalSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  isProvider: boolean;
}

export function ProposalSearchField({ value, onChange, isProvider }: ProposalSearchFieldProps) {
  const copy = t.serviceProposals.jobs;
  return (
    <div className="relative w-full lg:max-w-sm">
      <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={copy.searchLabel}
        placeholder={copy.searchPlaceholder(isProvider)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 bg-white pl-9 pr-9 text-body [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={copy.clearSearch}
          className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );
}
