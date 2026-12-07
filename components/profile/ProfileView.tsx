import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";
import { isProviderUser, type CurrentUser, type ProviderCurrentUser } from "@/domain/user/types";
import type { ProviderProfile } from "@/domain/provider/types";
import { formatDate } from "@/lib/date/date-utils";
import type { PaymentAccountConnection } from "@/domain/payment-account/types";
import { t } from "@/infrastructure/i18n/translations";
import type { MercadoPagoCallbackResult } from "@/app/profile/mercado-pago-result";
import type { CalendarCallbackResult } from "@/app/profile/calendar-result";
import CalendarConnectionFeedback from "./CalendarConnectionFeedback";
import GoogleCalendarConnectionCard from "./GoogleCalendarConnectionCard";
import MercadoPagoConnectionCard from "./MercadoPagoConnectionCard";
import ProviderProfileDetails from "./ProviderProfileDetails";

interface ProfileViewProps {
  user: CurrentUser;
  calendarResult?: CalendarCallbackResult | null;
  paymentAccountConnection: PaymentAccountConnection | null;
  mercadoPagoResult?: MercadoPagoCallbackResult | null;
  publicProfile?: ProviderProfile | null;
}

function ProviderIdentity({ user }: { readonly user: ProviderCurrentUser }) {
  const verified = user.identityVerificationStatus === "approved" && user.identityVerifiedOn;
  return (
    <div className="space-y-1">
      <p className="text-body font-medium text-foreground">{user.category.name}</p>
      {verified ? (
        <p data-testid="profile-identity-verified" className="inline-flex items-center gap-1.5 text-body font-medium text-badge-success-fg">
          <ShieldCheck aria-hidden="true" className="size-4" />
          {t.profile.identityVerifiedOn(formatDate(user.identityVerifiedOn as string))}
        </p>
      ) : (
        <p className="text-body text-muted-foreground">{t.profile.identityNotVerified}</p>
      )}
    </div>
  );
}

export default function ProfileView({
  user,
  calendarResult,
  paymentAccountConnection,
  mercadoPagoResult,
  publicProfile,
}: ProfileViewProps) {
  const providerDetails = isProviderUser(user) ? user : null;
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  return (
    <main className="min-w-0 w-full flex-1 bg-brand-neutral/40 px-4 py-8 font-sans text-brand-primary sm:px-8 sm:py-10 lg:px-10">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="space-y-2">
          <h1 className="font-heading text-3xl font-bold">{t.profile.title}</h1>
          <p className="text-body text-muted-foreground">{t.profile.description}</p>
        </header>

        <CalendarConnectionFeedback
          result={calendarResult}
          status={user.calendarConnectionStatus}
        />

        <Card>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar
                src={user.profilePhoto?.url}
                alt={`${t.profile.photoAlt} ${fullName}`}
                name={fullName}
                size="lg"
                initials={initials}
              />
              <div className="min-w-0">
                <h2 className="break-words font-heading text-xl font-semibold">{fullName}</h2>
                <p className="break-all text-body text-muted-foreground">{user.email}</p>
                {providerDetails && <div className="mt-2"><ProviderIdentity user={providerDetails} /></div>}
              </div>
            </div>
            {publicProfile && <ProviderProfileDetails profile={publicProfile} />}
          </CardContent>
        </Card>

        {user.role === "consumer" && (
          <section aria-labelledby="profile-address-title" className="space-y-4">
            <h2 id="profile-address-title" className="font-heading text-xl font-semibold">
              {t.profile.addressTitle}
            </h2>
            <Card>
              <CardContent>
                {user.address ? (
                  <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <dt className="text-small font-medium text-muted-foreground">
                        {t.profile.streetLabel}
                      </dt>
                      <dd className="break-words text-body">{user.address.street}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-small font-medium text-muted-foreground">
                        {t.profile.streetNumberLabel}
                      </dt>
                      <dd className="break-words text-body">{user.address.streetNumber}</dd>
                    </div>
                    {user.address.floor && (
                      <div className="space-y-1">
                        <dt className="text-small font-medium text-muted-foreground">
                          {t.profile.floorLabel}
                        </dt>
                        <dd className="break-words text-body">{user.address.floor}</dd>
                      </div>
                    )}
                    {user.address.unit && (
                      <div className="space-y-1">
                        <dt className="text-small font-medium text-muted-foreground">
                          {t.profile.unitLabel}
                        </dt>
                        <dd className="break-words text-body">{user.address.unit}</dd>
                      </div>
                    )}
                  </dl>
                ) : (
                  <p className="text-body text-muted-foreground">{t.profile.addressMissing}</p>
                )}
              </CardContent>
            </Card>
          </section>
        )}

        <section aria-labelledby="profile-integrations-title" className="space-y-4">
          <h2 id="profile-integrations-title" className="font-heading text-xl font-semibold">
            {t.profile.integrationsTitle}
          </h2>
          {user.role === "provider" && (
            <MercadoPagoConnectionCard
              connection={paymentAccountConnection}
              callbackResult={mercadoPagoResult}
            />
          )}
          <GoogleCalendarConnectionCard status={user.calendarConnectionStatus} />
        </section>

      </div>
    </main>
  );
}
