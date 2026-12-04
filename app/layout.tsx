import { Bricolage_Grotesque, Manrope } from "next/font/google";
import { connection } from "next/server";
import type { Metadata } from "next";
import { Auth0Provider } from "@auth0/nextjs-auth0/client";
import { getAuthService } from "@/infrastructure/auth";
import { WebSocketProvider } from "@/infrastructure/websocket";
import { NotificationProvider } from "@/infrastructure/notifications/NotificationContext";
import { NotificationToasts } from "@/components/notifications/NotificationToasts";
import { ClockProvider } from "@/infrastructure/clock/ClockContext";
import { TimeProviderWidget } from "@/components/dev/TimeProviderWidget";
import { getCurrentUserAction } from "@/app/api/me/actions";
import { getApiUrl } from "@/infrastructure/config/server-env";
import { showsDevelopmentTools } from "@/infrastructure/config/runtime-env";
import { t } from "@/infrastructure/i18n/translations";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-body",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: t.header.brandName,
  description: t.header.metaDescription,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const session = await getAuthService().getSession();
  let rawRole = session?.user?.role;

  if (!rawRole && session?.user) {
    try {
      const currentUser = await getCurrentUserAction();
      rawRole = currentUser.role;
    } catch {
      // Fallback
    }
  }

  const role = typeof rawRole === "string" ? rawRole : undefined;

  const apiUrl = getApiUrl();
  const wsUrl = apiUrl.replace(/^http/, "ws") + "/ws";
  const isDevOrTest = showsDevelopmentTools();

  return (
    <html lang="es-AR" className={`${manrope.variable} ${bricolage.variable}`}>
      <body className="font-sans antialiased">
        <Auth0Provider>
          <ClockProvider>
            <WebSocketProvider wsUrl={wsUrl} role={role} enabled={!!role}>
              <NotificationProvider role={role}>
                {children}
                <NotificationToasts role={role} />
              </NotificationProvider>
              {isDevOrTest && <TimeProviderWidget />}
            </WebSocketProvider>
          </ClockProvider>
        </Auth0Provider>
      </body>
    </html>
  );
}
