import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { t } from "@/infrastructure/i18n/translations";
import { formatAmountInput, parseAmountInput } from "@/lib/proposals/amount-input";

export interface ProposalPricingSectionProps {
  amount: string;
  onChangeAmount: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export function ProposalPricingSection({
  amount,
  onChangeAmount,
  error,
  disabled = false,
}: ProposalPricingSectionProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="amount">{t.messaging.serviceProposal.amountLabel}</Label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
        <Input
          id="amount"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={t.messaging.serviceProposal.amountPlaceholder}
          value={formatAmountInput(amount)}
          onChange={(e) => onChangeAmount(parseAmountInput(e.target.value))}
          className={`pl-8 tabular-nums ${error ? "border-destructive focus-visible:ring-destructive" : ""}`}
          disabled={disabled}
        />
      </div>
      {error && (
        <p className="text-sm text-destructive font-medium animate-in fade-in duration-200">
          {error}
        </p>
      )}
    </div>
  );
}
