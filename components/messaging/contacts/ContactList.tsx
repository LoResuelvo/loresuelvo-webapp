"use client";

import { useState } from "react";
import ContactItem from "./ContactItem";
import { SearchField } from "@/components/ui/search-field";
import { t } from "@/infrastructure/i18n/translations";
import { matchesSearchQuery } from "@/lib/text/text-utils";
import { ConversationContact } from "@/domain/messaging/types";

interface ContactListProps {
  contacts: ConversationContact[];
  selectedProviderId: string | null;
  onContactClick: (providerId: string) => void;
}

export default function ContactList({ contacts, selectedProviderId, onContactClick }: ContactListProps) {
  const [query, setQuery] = useState("");
  const copy = t.messaging.contactSearch;
  const visibleContacts = contacts.filter((contact) =>
    matchesSearchQuery([contact.providerName, contact.providerSurname], query)
  );

  return (
    <div className="flex flex-col h-full" role="region" aria-label={t.messaging.title}>
      <div className="p-4 border-b border-border flex-shrink-0 space-y-3">
        <h2 className="text-subtitle font-bold text-brand-primary">{t.messaging.title}</h2>
        {contacts.length > 0 && (
          <SearchField
            value={query}
            onChange={setQuery}
            label={copy.label}
            placeholder={copy.placeholder}
            clearLabel={copy.clear}
          />
        )}
      </div>
      <div
        role="list"
        aria-label="Lista de conversaciones"
        className="flex-1 overflow-y-auto"
      >
        {contacts.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-muted-foreground">{t.messaging.emptyConversations}</p>
          </div>
        )}
        {contacts.length > 0 && visibleContacts.length === 0 && (
          <p role="status" className="p-8 text-center text-body text-muted-foreground">
            {copy.noResults(query.trim())}
          </p>
        )}
        {visibleContacts.map((contact) => (
          <ContactItem
            key={contact.id}
            id={contact.id}
            providerId={contact.providerId}
            providerName={contact.providerName}
            providerSurname={contact.providerSurname}
            lastMessage={contact.lastMessage}
            lastMessageAt={contact.lastMessageAt}
            pending={contact.pending}
            isSelected={selectedProviderId === contact.providerId}
            onClick={onContactClick}
            profilePhotoUrl={contact.profilePhotoUrl}
          />
        ))}
      </div>
    </div>
  );
}
