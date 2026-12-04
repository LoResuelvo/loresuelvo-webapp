import { t } from "@/infrastructure/i18n/translations";
import { StatisticsDateField } from "./StatisticsDateField";

interface StatisticsDateFieldsProps {
  readonly from: string;
  readonly through: string;
  readonly onFromChange: (value: string) => void;
  readonly onThroughChange: (value: string) => void;
  readonly helpId: string;
  readonly required?: boolean;
}

export function StatisticsDateFields({ from, through, onFromChange, onThroughChange, helpId, required }: StatisticsDateFieldsProps) {
  return (
    <>
      <StatisticsDateField label={t.providerActivity.from} value={from} onChange={onFromChange} helpId={helpId} required={required} />
      <StatisticsDateField label={t.providerActivity.through} value={through} onChange={onThroughChange} helpId={helpId} required={required} />
    </>
  );
}
