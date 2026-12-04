import { ReactNode } from "react";
import { Info as InfoIcon, AlertTriangle } from "lucide-react";

type InfoBannerTone = "info" | "warning";

interface InfoBannerProps {
  children: ReactNode;
  tone?: InfoBannerTone;
}

const TONE_STYLES: Record<InfoBannerTone, { container: string; text: string; icon: string }> = {
  info: {
    container: "bg-brand-neutral border-brand-line",
    text: "text-foreground",
    icon: "text-muted-foreground",
  },
  warning: {
    container: "bg-brand-accent-soft border-brand-accent",
    text: "text-brand-accent-fg",
    icon: "text-brand-accent-fg",
  },
};

export default function InfoBanner({ children, tone = "info" }: InfoBannerProps) {
  const styles = TONE_STYLES[tone];
  const Icon = tone === "warning" ? AlertTriangle : InfoIcon;

  return (
    <div
      role="status"
      className={`${styles.container} border rounded-md px-4 py-3 flex items-start gap-3`}
    >
      <Icon className={`w-5 h-5 ${styles.icon} flex-shrink-0 mt-0.5`} aria-hidden="true" />
      <p className={`${styles.text} text-body`}>{children}</p>
    </div>
  );
}
