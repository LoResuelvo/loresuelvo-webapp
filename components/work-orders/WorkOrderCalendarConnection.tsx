import type { WorkOrderCalendarConnectionState } from "./useWorkOrderCalendarConnection";
import WorkOrderCalendarLoading from "./WorkOrderCalendarLoading";
import WorkOrderCalendarLookupError from "./WorkOrderCalendarLookupError";
import InfoBanner from "@/components/messaging/InfoBanner";
import { t } from "@/infrastructure/i18n/translations";
import Link from "next/link";
import WorkOrderCalendarReauthorization from "./WorkOrderCalendarReauthorization";
import { CalendarDays } from "lucide-react";
import type { ReactNode } from "react";

export interface WorkOrderCalendarAuthorization {
  isAuthorizing: boolean;
  error: string | null;
  startAuthorization: () => Promise<boolean>;
}

interface WorkOrderCalendarConnectionProps {
  connection?: WorkOrderCalendarConnectionState;
  profileHref?: string;
  authorization?: WorkOrderCalendarAuthorization;
  showError?: boolean;
  /** "inline" renders a discreet footer note instead of a banner. */
  appearance?: "banner" | "inline";
}

function InlineCalendarNote({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export default function WorkOrderCalendarConnection({ connection, profileHref, authorization, showError = true, appearance = "banner" }: WorkOrderCalendarConnectionProps) {
  const Note = appearance === "inline" ? InlineCalendarNote : InfoBanner;
  if (connection?.state === "loading") {
    return appearance === "inline"
      ? <InlineCalendarNote>{t.profile.calendar.orderConnectionLoading}</InlineCalendarNote>
      : <WorkOrderCalendarLoading />;
  }
  if (connection?.state === "error") return showError ? <WorkOrderCalendarLookupError /> : null;
  if (connection?.state !== "ready") return null;
  const { status } = connection;

  if (status === "connected") {
    return <Note>{t.profile.calendar.orderConnectedStatus}</Note>;
  }

  if (status === "action_required") {
    return <WorkOrderCalendarReauthorization
      onReauthorize={authorization?.startAuthorization}
      isAuthorizing={authorization?.isAuthorizing}
      error={showError ? authorization?.error : null}
    />;
  }

  if (status === "disconnected" && profileHref) {
    return (
      <Note>
        {t.profile.calendar.orderDisconnectedInvitation}{" "}
        <Link href={profileHref} className="font-semibold underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2">
          {t.profile.title}
        </Link>.
      </Note>
    );
  }

  return null;
}
