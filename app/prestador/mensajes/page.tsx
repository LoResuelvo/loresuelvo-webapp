import { getAuthService } from "@/infrastructure/auth";
import ProviderMessagesClient from "@/components/provider/messages/ProviderMessagesClient";
import { getProviderConversations } from "@/application/messaging/get-conversations";
import { ApiConversationQueryRepository } from "@/infrastructure/repositories/messaging/api-conversation-query-repository";
import { preloadConversation } from "@/components/messaging/preloaded-conversation";
import {
  getConversationDetail,
  getJobRequestForConversation,
  getServiceProposalsAction,
} from "@/app/prestador/mensajes/actions";

interface PageProps {
  searchParams: Promise<{ consumer_id?: string }>;
}

export default async function ProviderMessagesPage({ searchParams }: PageProps) {
  const session = await getAuthService().getSession();
  const { consumer_id: selectedConsumerId } = await searchParams;
  const conversationRepo = new ApiConversationQueryRepository();
  const contacts = await getProviderConversations(conversationRepo);
  const selectedContact = contacts.find((contact) => contact.consumerId === selectedConsumerId);
  const preloadedConversation = preloadConversation(selectedContact?.id, {
    getConversationDetail,
    getJobRequest: getJobRequestForConversation,
    getServiceProposals: getServiceProposalsAction,
  });

  return (
    <ProviderMessagesClient
      session={session}
      contacts={contacts}
      myUserId={session?.user?.id ?? "provider-001"}
      preloadedConversation={preloadedConversation}
    />
  );
}
