import { SearchField } from "@/components/ui/search-field";
import { t } from "@/infrastructure/i18n/translations";

interface ProposalSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  isProvider: boolean;
}

export function ProposalSearchField({ value, onChange, isProvider }: ProposalSearchFieldProps) {
  const copy = t.serviceProposals.jobs;
  return (
    <SearchField
      value={value}
      onChange={onChange}
      label={copy.searchLabel}
      placeholder={copy.searchPlaceholder(isProvider)}
      clearLabel={copy.clearSearch}
      className="lg:max-w-sm"
    />
  );
}
