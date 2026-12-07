import type { IdentityVerificationStatus } from "@/domain/identity-verification/types";

export interface CurrentUserProfilePhoto {
  originalName: string;
  url: string;
}

export interface ConsumerAddress {
  street: string;
  streetNumber: string;
  floor?: string;
  unit?: string;
}

export type CalendarConnectionStatus =
  | "disconnected"
  | "connected"
  | "action_required";

export interface CurrentUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "consumer" | "provider";
  profilePhoto?: CurrentUserProfilePhoto | null;
  calendarConnectionStatus: CalendarConnectionStatus;
  address?: ConsumerAddress | null;
}

export interface ConsumerCurrentUser extends CurrentUser {
  role: "consumer";
}

export interface ProviderCurrentUser extends CurrentUser {
  role: "provider";
  category: {
    id: number;
    name: string;
  };
  identityVerificationStatus: IdentityVerificationStatus;
  identityVerifiedOn: string | null;
}

export function isProviderUser(user: CurrentUser): user is ProviderCurrentUser {
  return user.role === "provider" && "category" in user;
}
