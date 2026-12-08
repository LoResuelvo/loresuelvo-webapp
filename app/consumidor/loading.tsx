import ConsumerPageLoading from "@/components/consumer/ConsumerPageLoading";
import { getAuthService } from "@/infrastructure/auth";

export default async function ConsumerLoading() {
  const session = await getAuthService().getSession();
  return <ConsumerPageLoading session={session && { user: session.user }} />;
}
