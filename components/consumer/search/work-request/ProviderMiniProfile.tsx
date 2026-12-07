import type { Provider as ProviderType } from "@/domain/provider/types";
import { Provider } from "@/domain/provider/Provider";
import { Avatar } from "@/components/ui/avatar";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";

interface ProviderMiniProfileProps {
  provider: ProviderType;
  className?: string;
}

export function ProviderMiniProfile({ provider, className }: ProviderMiniProfileProps) {
  const displayName = Provider.getDisplayName(provider);

  return (
    <div className={cn("bg-brand-neutral/50 p-3 rounded-md border border-border flex items-center gap-3", className)}>
      <Avatar
        src={provider.profilePhotoUrl}
        alt={`${t.consumerSearch.providerCard.photoAlt} ${displayName}`}
        size="md"
        initials={Provider.getInitials(provider)}
        name={displayName}
      />
      <div className="min-w-0">
        <p className="break-words text-base font-bold text-brand-primary">{displayName}</p>
        <p className="text-body text-muted-foreground">
          {provider.categoryName}
        </p>
      </div>
    </div>
  );
}
