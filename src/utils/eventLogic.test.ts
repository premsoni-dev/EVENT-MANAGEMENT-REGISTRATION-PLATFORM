import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEventIcs,
  calculateOrderTotalCents,
  computeDashboardMetrics,
  filterRegistrations,
  formatCurrencyCents,
  generateTicketCode,
  getRemainingCapacity,
  LIMITS,
  registrationsToCsv,
  slugify,
  validateEventInput,
  validateOrganizationInput,
  validateRegistrationInput,
} from './eventLogic';
import type { PavilionEvent, Registration } from '../types/event';

const baseEvent: PavilionEvent = {
  id: 'evt_1',
  orgId: 'org_1',
  orgName: 'Northstar Guild',
  ownerId: 'user_1',
  slug: 'nordic-systems-forum',
  title: 'Nordic Systems Forum',
  tagline: 'Architecture and product craft.',
  description: 'A full-day gathering for systems designers and staff engineers.',
  category: 'Conference',
  status: 'published',
  theme: 'editorial',
  startDate: '2026-12-18T09:00',
  endDate: '2026-12-18T17:30',
  timezone: 'PST',
  locationType: 'in-person',
  venueName: 'Atrium Hall',
  city: 'San Francisco, CA',
  streamUrl: '',
  coverImage: '/src/assets/images/event_design_conference_1796795124746.jpg',
  capacity: 100,
  registeredCount: 82,
  lastRegistrationId: '',
  tiers: [{ id: 't1', name: 'General', priceCents: 4900, capacity: 100, description: 'Full day access' }],
  speakers: [],
  agenda: [],
  customFields: [{ id: 'diet', label: 'Dietary preference', type: 'text', required: true, options: [] }],
};

test('slugify and ticket code generation conform to blueprint regexes', () => {
  assert.equal(slugify('Northstar Design & Systems! 2026'), 'northstar-design-systems-2026');
  const code = generateTicketCode();
  assert.match(code, LIMITS.TICKET_CODE_PATTERN);
});

test('capacity and order pricing calculations stay bounded', () => {
  assert.equal(getRemainingCapacity(baseEvent), 18);
  assert.equal(getRemainingCapacity({ capacity: 10, registeredCount: 15 }), 0);
  assert.equal(calculateOrderTotalCents({ priceCents: 4900 }, 2), 9800);
  assert.equal(calculateOrderTotalCents({ priceCents: 4900 }, 99), 4900 * 5);
  assert.equal(formatCurrencyCents(0), 'Free');
  assert.equal(formatCurrencyCents(4900), '$49');
});

test('validateOrganizationInput catches invalid slug and email', () => {
  const errors = validateOrganizationInput({
    name: 'A',
    slug: 'Bad Slug!',
    contactEmail: 'not-an-email',
    tagline: 'ok',
    description: 'ok',
    website: '',
  });
  assert.ok(errors.name);
  assert.ok(errors.slug);
  assert.ok(errors.contactEmail);
});

test('validateEventInput enforces date order and venue for in-person events', () => {
  const errors = validateEventInput({
    title: 'Design Day',
    slug: 'design-day',
    description: 'More than ten characters of description.',
    startDate: '2026-12-20T14:00',
    endDate: '2026-12-20T12:00',
    capacity: 50,
    locationType: 'in-person',
    venueName: '',
    streamUrl: '',
    tiers: baseEvent.tiers,
  });
  assert.ok(errors.endDate);
  assert.ok(errors.venueName);
});

test('validateRegistrationInput rejects closed events, capacity overflow, and missing required custom fields', () => {
  const overflowErrors = validateRegistrationInput(
    {
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      quantity: 3,
      notes: '',
      answers: {},
    },
    { ...baseEvent, registeredCount: 99 },
  );
  assert.ok(overflowErrors.quantity);
  assert.ok(overflowErrors.custom_diet);

  const closedErrors = validateRegistrationInput(
    {
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      quantity: 1,
      notes: '',
      answers: { diet: 'None' },
    },
    { ...baseEvent, status: 'draft' },
  );
  assert.ok(closedErrors.form);
});

test('computeDashboardMetrics aggregates registrations, check-ins, and revenue excluding cancelled', () => {
  const regs: Registration[] = [
    {
      id: 'r1',
      eventId: 'evt_1',
      orgId: 'org_1',
      ownerId: 'user_1',
      attendeeUserId: '',
      ticketCode: 'PAV-ABC123',
      fullName: 'Linus Park',
      email: 'linus@example.com',
      organization: 'Acme',
      role: 'Engineer',
      tierId: 't1',
      tierName: 'General',
      quantity: 2,
      totalCents: 9800,
      notes: '',
      answers: {},
      status: 'checked_in',
      checkedInAt: '2026-12-18T09:05:00Z',
    },
    {
      id: 'r2',
      eventId: 'evt_1',
      orgId: 'org_1',
      ownerId: 'user_1',
      attendeeUserId: '',
      ticketCode: 'PAV-XYZ789',
      fullName: 'Mina Chen',
      email: 'mina@example.com',
      organization: 'Studio',
      role: 'Designer',
      tierId: 't1',
      tierName: 'General',
      quantity: 2,
      totalCents: 9800,
      notes: '',
      answers: {},
      status: 'confirmed',
      checkedInAt: '',
    },
    {
      id: 'r3',
      eventId: 'evt_1',
      orgId: 'org_1',
      ownerId: 'user_1',
      attendeeUserId: '',
      ticketCode: 'PAV-CAN000',
      fullName: 'Samir Patel',
      email: 'samir@example.com',
      organization: 'Co',
      role: 'PM',
      tierId: 't1',
      tierName: 'General',
      quantity: 1,
      totalCents: 4900,
      notes: '',
      answers: {},
      status: 'cancelled',
      checkedInAt: '',
    },
  ];

  const metrics = computeDashboardMetrics([baseEvent], regs);
  assert.equal(metrics.totalRegistrations, 2);
  assert.equal(metrics.totalTicketsSold, 4);
  assert.equal(metrics.checkedInTickets, 2);
  assert.equal(metrics.checkInRatePercent, 50);
  assert.equal(metrics.totalRevenueCents, 19600);
  assert.equal(metrics.remainingCapacity, 18);
});

test('filterRegistrations, registrationsToCsv, and buildEventIcs work deterministically', () => {
  const regs: Registration[] = [
    {
      id: 'r1',
      eventId: 'evt_1',
      orgId: 'org_1',
      ownerId: 'user_1',
      attendeeUserId: '',
      ticketCode: 'PAV-ABC123',
      fullName: 'Elena "Rae" Vance',
      email: 'elena@example.com',
      organization: 'Forma, Inc.',
      role: 'Lead',
      tierId: 't1',
      tierName: 'General',
      quantity: 1,
      totalCents: 4900,
      notes: 'Front row',
      answers: {},
      status: 'confirmed',
      checkedInAt: '',
    },
  ];
  assert.equal(filterRegistrations(regs, { eventId: 'evt_1', status: 'confirmed', query: 'PAV-ABC' }).length, 1);
  assert.equal(filterRegistrations(regs, { eventId: 'evt_1', status: 'checked_in', query: '' }).length, 0);

  const csv = registrationsToCsv(regs, { evt_1: 'Nordic Systems Forum' });
  assert.ok(csv.includes('"Elena ""Rae"" Vance"'));
  assert.ok(csv.includes('"Forma, Inc."'));

  const ics = buildEventIcs({
    title: 'Nordic Systems Forum',
    description: 'Architecture gathering',
    location: 'Atrium Hall, San Francisco',
    startDate: '2026-12-18T09:00:00Z',
    endDate: '2026-12-18T17:00:00Z',
    ticketCode: 'PAV-ABC123',
  });
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('UID:PAV-ABC123@pavilion.events'));
});
