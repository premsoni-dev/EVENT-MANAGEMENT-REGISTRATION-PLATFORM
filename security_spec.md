# Pavilion Security Specification

## 1. Data Invariants
1. Every `Organization` document must have `ownerId == request.auth.uid` on creation and `ownerId` is immutable thereafter.
2. Public `organizations/{orgId}` documents contain zero PII (`email`, `phone`, `address`). Private contact emails live strictly inside `organizations/{orgId}/private/settings`, readable and writable only by the parent organization owner.
3. Every `Event` must reference an existing `Organization` (`orgId`) whose `ownerId == request.auth.uid`.
4. Draft and archived `Event` documents are readable only by their `ownerId`. Only `status == 'published'` events are publicly readable (`get` and `list`).
5. Once an `Event` reaches `status == 'archived'`, no further updates are permitted (terminal state lock).
6. Attendee `Registration` documents contain PII (`email`, `fullName`) and are readable/listable ONLY by the parent event's `ownerId` (Master Gate `get()` on `/events/{eventId}`) or by the authenticated attendee (`resource.data.attendeeUserId == request.auth.uid`). Public/guest reads are strictly denied.
7. Attendee `Registration` creation is permitted only against an existing `published` event, with `status == 'confirmed'`, bounded string lengths, valid email/ticketCode format, and server timestamps (`request.time`).
8. Once a `Registration` reaches `status == 'cancelled'`, it is locked against further updates. Only the event owner can transition a registration between `confirmed`, `checked_in`, and `cancelled` (or the authenticated attendee can cancel their own non-cancelled registration).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing (Organization)**: Authenticated user A attempts to create `organizations/org_1` with `ownerId: "user_B"`.
2. **Shadow Field Injection (Organization)**: Owner injects `isVerified: true` into `organizations/org_1` on create or update.
3. **PII Leak Read (Private Settings)**: User B attempts to `get` `organizations/org_1/private/settings`.
4. **Orphaned Event Creation**: User A attempts to create `events/evt_1` referencing `orgId: "nonexistent_org"`.
5. **Cross-Tenant Event Creation**: User B attempts to create `events/evt_1` under User A's `orgId`.
6. **Draft Event Scraping (`list`)**: Unauthenticated visitor runs `list` on `events` without `where('status', '==', 'published')`.
7. **Timestamp Forgery**: Owner creates an event with client-forged `createdAt` instead of `request.time`.
8. **Resource Poisoning (1MB ID / Oversized Title)**: Attacker attempts to create a registration at `events/evt_1/registrations/aaaa...` (>128 chars) or `fullName` > 100 chars.
9. **Self Check-In Spoofing**: Attendee attempts to create a registration with `status: "checked_in"` instead of `"confirmed"`.
10. **Registration Against Draft Event**: Visitor attempts to register for an event whose `status == "draft"`.
11. **Registration PII Scraping**: Unauthenticated user or unrelated user B attempts to `list` `events/evt_1/registrations`.
12. **Terminal State Bypass**: Owner or attendee attempts to update a `cancelled` registration back to `confirmed`.
