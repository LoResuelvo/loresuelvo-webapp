import { Provider } from "@/domain/provider/types";
import { Avatar } from "@/components/ui/avatar";
import { t } from "@/infrastructure/i18n/translations";
import { cn } from "@/lib/utils";

interface ProviderMiniProfileProps {
  provider: Provider;
  className?: string;
}

export function ProviderMiniProfile({ provider, className }: ProviderMiniProfileProps) {
  const initials = provider.name ? provider.name.charAt(0).toUpperCase() : "";

  return (
    <div className={cn("bg-brand-neutral/50 p-3 rounded-md border border-border flex items-center gap-3", className)}>
      <Avatar
        src={provider.profilePhotoUrl}
        alt={`${t.consumerSearch.providerCard.photoAlt} ${provider.name}`}
        size="sm"
        initials={initials}
        name={`${provider.name} ${provider.surname}`}
      />
      <div>
        <h5 className="font-bold text-brand-primary text-body">
          {provider.name} {provider.surname}
        </h5>
        <p className="text-small text-muted-foreground font-medium">
          {provider.categoryName}
        </p>
      </div>
    </div>
  );
}
