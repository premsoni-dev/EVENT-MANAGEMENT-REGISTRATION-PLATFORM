export type AccentColor = 'cobalt' | 'emerald' | 'charcoal' | 'amber';
export type EventCategory = 'Conference' | 'Workshop' | 'Meetup' | 'Summit' | 'Salon';
export type EventStatus = 'draft' | 'published' | 'archived';
export type EventTheme = 'editorial' | 'midnight' | 'cobalt' | 'botanical';
export type LocationType = 'in-person' | 'online' | 'hybrid';
export type RegistrationStatus = 'confirmed' | 'checked_in' | 'cancelled';

export interface Organization {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  website: string;
  accentColor: AccentColor;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrganizationPrivateSettings {
  ownerId: string;
  contactEmail: string;
  updatedAt?: unknown;
}

export interface TicketTier {
  id: string;
  name: string;
  priceCents: number;
  capacity: number;
  description: string;
}

export interface EventSpeaker {
  name: string;
  role: string;
  company: string;
}

export interface AgendaItem {
  time: string;
  title: string;
  speaker: string;
}

export interface CustomRegistrationField {
  id: string;
  label: string;
  type: 'text' | 'select';
  required: boolean;
  options: string[];
}

export interface PavilionEvent {
  id: string;
  orgId: string;
  orgName: string;
  ownerId: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: EventCategory;
  status: EventStatus;
  theme: EventTheme;
  startDate: string;
  endDate: string;
  timezone: string;
  locationType: LocationType;
  venueName: string;
  city: string;
  streamUrl: string;
  coverImage: string;
  capacity: number;
  registeredCount: number;
  lastRegistrationId: string;
  tiers: TicketTier[];
  speakers: EventSpeaker[];
  agenda: AgendaItem[];
  customFields: CustomRegistrationField[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Registration {
  id: string;
  eventId: string;
  orgId: string;
  ownerId: string;
  attendeeUserId: string;
  ticketCode: string;
  fullName: string;
  email: string;
  organization: string;
  role: string;
  tierId: string;
  tierName: string;
  quantity: number;
  totalCents: number;
  notes: string;
  answers: Record<string, string>;
  status: RegistrationStatus;
  checkedInAt: string;
  createdAtIso?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LocalTicketReceipt {
  registration: Registration;
  eventTitle: string;
  eventSlug: string;
  startDate: string;
  endDate: string;
  timezone: string;
  venueName: string;
  city: string;
  locationType: LocationType;
  orgName: string;
}
