import { getAuthService } from "@/infrastructure/auth";
import ConsumerMessagesClient from "@/components/consumer/messages/ConsumerMessagesClient";
import { getConsumerConversations } from "@/application/messaging/get-conversations";
import { ApiConversationQueryRepository } from "@/infrastructure/repositories/messaging/api-conversation-query-repository";
import { preloadConversation } from "@/components/messaging/preloaded-conversation";
import {
  getConversationDetail,
  getJobRequestForConversation,
  getServiceProposalsAction,
} from "@/app/consumidor/mensajes/actions";

interface PageProps {
  searchParams: Promise<{ provider_id?: string; name?: string; surname?: string }>;
}

export default async function ConsumerMessagesPage({ searchParams }: PageProps) {
  const session = await getAuthService().getSession();
  const params = await searchParams;

  const conversationRepo = new ApiConversationQueryRepository();
  const contacts = await getConsumerConversations(conversationRepo);


  if (params.provider_id) {
    const existingContact = contacts.find(c => c.providerId === params.provider_id);
    if (!existingContact) {
      contacts.unshift({
        id: `pending-${params.provider_id}`,
        providerId: params.provider_id,
        providerName: params.name || "Carlos",
        providerSurname: params.surname || "Méndez",
        lastMessage: "",
        lastMessageAt: "",
        pending: true,
      });
    }
  }

  const selectedContact = contacts.find((contact) => contact.providerId === params.provider_id);
  const preloadedConversation = selectedContact?.pending
    ? undefined
    : preloadConversation(selectedContact?.id, {
        getConversationDetail,
        getJobRequest: getJobRequestForConversation,
        getServiceProposals: getServiceProposalsAction,
      });

  return (
    <ConsumerMessagesClient
      session={session}
      contacts={contacts}
      myUserId={session?.user?.id ?? "consumer-001"}
      preloadedConversation={preloadedConversation}
    />
  );
}