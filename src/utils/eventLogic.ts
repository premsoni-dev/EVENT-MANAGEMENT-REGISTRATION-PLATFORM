import type {
  PavilionEvent,
  Registration,
  RegistrationStatus,
  TicketTier,
} from '../types/event';

// Blueprint-synced constraints (matches firebase-blueprint.json & firestore.rules)
export const LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  SLUG_PATTERN: /^[a-z0-9-]+$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  TICKET_CODE_PATTERN: /^PAV-[A-Z0-9]{6}$/,
  ORG_NAME_MIN: 2,
  ORG_NAME_MAX: 100,
  ORG_SLUG_MIN: 2,
  ORG_SLUG_MAX: 80,
  ORG_TAGLINE_MAX: 160,
  ORG_DESC_MAX: 1200,
  EVENT_TITLE_MIN: 3,
  EVENT_TITLE_MAX: 140,
  EVENT_SLUG_MIN: 3,
  EVENT_SLUG_MAX: 100,
  EVENT_TAGLINE_MAX: 220,
  EVENT_DESC_MIN: 10,
  EVENT_DESC_MAX: 4000,
  REG_NAME_MIN: 2,
  REG_NAME_MAX: 100,
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  REG_NOTES_MAX: 500,
  MAX_QUANTITY_PER_ORDER: 5,
} as const;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function createSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${random}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function generateTicketCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `PAV-${code}`;
}

export function formatCurrencyCents(cents: number): string {
  if (cents <= 0) return 'Free';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatEventDateRange(startIso: string, endIso: string, timezone: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime())) return startIso;

  const dateFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeFmt = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  if (Number.isNaN(end.getTime()) || sameDay) {
    return `${dateFmt.format(start)} · ${timeFmt.format(start)} – ${timeFmt.format(end)} ${timezone}`;
  }
  return `${dateFmt.format(start)} – ${dateFmt.format(end)} · ${timezone}`;
}

export function getRemainingCapacity(event: Pick<PavilionEvent, 'capacity' | 'registeredCount'>): number {
  return Math.max(0, event.capacity - event.registeredCount);
}

export function calculateOrderTotalCents(tier: Pick<TicketTier, 'priceCents'>, quantity: number): number {
  const safeQty = Math.max(1, Math.min(LIMITS.MAX_QUANTITY_PER_ORDER, Math.floor(quantity)));
  return Math.max(0, Math.round(tier.priceCents * safeQty));
}

export interface ValidationErrors {
  [field: string]: string;
}

export function validateOrganizationInput(input: {
  name: string;
  slug: string;
  contactEmail: string;
  tagline: string;
  description: string;
  website: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};
  const name = input.name.trim();
  const slug = input.slug.trim();
  const email = input.contactEmail.trim();

  if (name.length < LIMITS.ORG_NAME_MIN || name.length > LIMITS.ORG_NAME_MAX) {
    errors.name = `Organization name must be ${LIMITS.ORG_NAME_MIN}–${LIMITS.ORG_NAME_MAX} characters.`;
  }
  if (!LIMITS.SLUG_PATTERN.test(slug) || slug.length < LIMITS.ORG_SLUG_MIN || slug.length > LIMITS.ORG_SLUG_MAX) {
    errors.slug = 'URL handle must contain lowercase letters, numbers, and hyphens only (2–80 chars).';
  }
  if (!LIMITS.EMAIL_PATTERN.test(email) || email.length < LIMITS.EMAIL_MIN || email.length > LIMITS.EMAIL_MAX) {
    errors.contactEmail = 'Enter a valid contact email address.';
  }
  if (input.tagline.trim().length > LIMITS.ORG_TAGLINE_MAX) {
    errors.tagline = `Tagline must be at most ${LIMITS.ORG_TAGLINE_MAX} characters.`;
  }
  if (input.description.trim().length > LIMITS.ORG_DESC_MAX) {
    errors.description = `Description must be at most ${LIMITS.ORG_DESC_MAX} characters.`;
  }
  return errors;
}

export function validateEventInput(input: {
  title: string;
  slug: string;
  description: string;
  startDate: string;
  endDate: string;
  capacity: number;
  locationType: string;
  venueName: string;
  streamUrl: string;
  tiers: TicketTier[];
}): ValidationErrors {
  const errors: ValidationErrors = {};
  const title = input.title.trim();
  const slug = input.slug.trim();
  const desc = input.description.trim();

  if (title.length < LIMITS.EVENT_TITLE_MIN || title.length > LIMITS.EVENT_TITLE_MAX) {
    errors.title = `Title must be ${LIMITS.EVENT_TITLE_MIN}–${LIMITS.EVENT_TITLE_MAX} characters.`;
  }
  if (!LIMITS.SLUG_PATTERN.test(slug) || slug.length < LIMITS.EVENT_SLUG_MIN || slug.length > LIMITS.EVENT_SLUG_MAX) {
    errors.slug = 'Event slug must use lowercase letters, numbers, and hyphens (3–100 chars).';
  }
  if (desc.length < LIMITS.EVENT_DESC_MIN || desc.length > LIMITS.EVENT_DESC_MAX) {
    errors.description = `Description must be ${LIMITS.EVENT_DESC_MIN}–${LIMITS.EVENT_DESC_MAX} characters.`;
  }
  if (!input.startDate || !input.endDate) {
    errors.startDate = 'Start and end date/time are required.';
  } else if (new Date(input.endDate).getTime() <= new Date(input.startDate).getTime()) {
    errors.endDate = 'End time must be after the start time.';
  }
  if (!Number.isInteger(input.capacity) || input.capacity < 1 || input.capacity > 50000) {
    errors.capacity = 'Capacity must be a whole number between 1 and 50,000.';
  }
  if ((input.locationType === 'in-person' || input.locationType === 'hybrid') && !input.venueName.trim()) {
    errors.venueName = 'Venue name is required for in-person or hybrid events.';
  }
  if ((input.locationType === 'online' || input.locationType === 'hybrid') && !input.streamUrl.trim()) {
    errors.streamUrl = 'Stream link is required for online or hybrid events.';
  }
  if (!input.tiers || input.tiers.length === 0) {
    errors.tiers = 'At least one ticket tier is required.';
  }
  return errors;
}

export function validateRegistrationInput(
  input: {
    fullName: string;
    email: string;
    quantity: number;
    notes: string;
    answers: Record<string, string>;
  },
  event: Pick<PavilionEvent, 'capacity' | 'registeredCount' | 'customFields' | 'status'>,
): ValidationErrors {
  const errors: ValidationErrors = {};
  const fullName = input.fullName.trim();
  const email = input.email.trim();
  const remaining = getRemainingCapacity(event);

  if (event.status !== 'published') {
    errors.form = 'Registrations are currently closed for this event.';
  }
  if (fullName.length < LIMITS.REG_NAME_MIN || fullName.length > LIMITS.REG_NAME_MAX) {
    errors.fullName = `Full name must be ${LIMITS.REG_NAME_MIN}–${LIMITS.REG_NAME_MAX} characters.`;
  }
  if (!LIMITS.EMAIL_PATTERN.test(email) || email.length < LIMITS.EMAIL_MIN || email.length > LIMITS.EMAIL_MAX) {
    errors.email = 'Enter a valid email address for your ticket pass.';
  }
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > LIMITS.MAX_QUANTITY_PER_ORDER) {
    errors.quantity = `Select between 1 and ${LIMITS.MAX_QUANTITY_PER_ORDER} tickets.`;
  } else if (input.quantity > remaining) {
    errors.quantity = remaining === 0 ? 'This event has reached full capacity.' : `Only ${remaining} spot(s) remaining.`;
  }
  if (input.notes.length > LIMITS.REG_NOTES_MAX) {
    errors.notes = `Notes must be at most ${LIMITS.REG_NOTES_MAX} characters.`;
  }

  for (const field of event.customFields) {
    if (field.required && !(input.answers[field.id] ?? '').trim()) {
      errors[`custom_${field.id}`] = `${field.label} is required.`;
    }
  }

  return errors;
}

export interface DashboardMetrics {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  totalTicketsSold: number;
  checkedInTickets: number;
  checkInRatePercent: number;
  totalRevenueCents: number;
  remainingCapacity: number;
}

export function computeDashboardMetrics(
  events: PavilionEvent[],
  registrations: Registration[],
): DashboardMetrics {
  const activeRegs = registrations.filter((r) => r.status !== 'cancelled');
  const totalTicketsSold = activeRegs.reduce((sum, r) => sum + r.quantity, 0);
  const checkedInTickets = activeRegs
    .filter((r) => r.status === 'checked_in')
    .reduce((sum, r) => sum + r.quantity, 0);
  const totalRevenueCents = activeRegs.reduce((sum, r) => sum + r.totalCents, 0);
  const totalCapacity = events
    .filter((e) => e.status !== 'archived')
    .reduce((sum, e) => sum + e.capacity, 0);
  const totalRegisteredAcrossEvents = events
    .filter((e) => e.status !== 'archived')
    .reduce((sum, e) => sum + e.registeredCount, 0);

  return {
    totalEvents: events.length,
    publishedEvents: events.filter((e) => e.status === 'published').length,
    totalRegistrations: activeRegs.length,
    totalTicketsSold,
    checkedInTickets,
    checkInRatePercent: totalTicketsSold === 0 ? 0 : Math.round((checkedInTickets / totalTicketsSold) * 100),
    totalRevenueCents,
    remainingCapacity: Math.max(0, totalCapacity - totalRegisteredAcrossEvents),
  };
}

export function filterRegistrations(
  registrations: Registration[],
  options: {
    eventId: string;
    status: 'all' | RegistrationStatus;
    query: string;
  },
): Registration[] {
  const q = options.query.trim().toLowerCase();
  return registrations.filter((reg) => {
    if (options.eventId !== 'all' && reg.eventId !== options.eventId) return false;
    if (options.status !== 'all' && reg.status !== options.status) return false;
    if (!q) return true;
    return (
      reg.fullName.toLowerCase().includes(q) ||
      reg.email.toLowerCase().includes(q) ||
      reg.ticketCode.toLowerCase().includes(q) ||
      reg.organization.toLowerCase().includes(q)
    );
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function registrationsToCsv(registrations: Registration[], eventTitles: Record<string, string>): string {
  const headers = [
    'Ticket Code',
    'Event',
    'Full Name',
    'Email',
    'Organization',
    'Role',
    'Tier',
    'Quantity',
    'Total',
    'Status',
    'Checked In At',
    'Notes',
  ];
  const rows = registrations.map((r) => [
    r.ticketCode,
    eventTitles[r.eventId] ?? r.eventId,
    r.fullName,
    r.email,
    r.organization,
    r.role,
    r.tierName,
    r.quantity,
    formatCurrencyCents(r.totalCents),
    r.status,
    r.checkedInAt || '',
    r.notes,
  ]);
  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

function toIcsTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '20261215T090000Z';
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function buildEventIcs(params: {
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  ticketCode: string;
}): string {
  const uid = `${params.ticketCode}@pavilion.events`;
  const cleanDesc = params.description.replace(/\r?\n/g, '\\n').slice(0, 500);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pavilion//Event Registration//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsTimestamp(new Date().toISOString())}`,
    `DTSTART:${toIcsTimestamp(params.startDate)}`,
    `DTEND:${toIcsTimestamp(params.endDate)}`,
    `SUMMARY:${params.title}`,
    `LOCATION:${params.location}`,
    `DESCRIPTION:Ticket ${params.ticketCode} — ${cleanDesc}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
