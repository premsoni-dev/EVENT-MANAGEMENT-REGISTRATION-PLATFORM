# Pavilion — Event Management & Registration Platform

![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Firestore_%26_Auth-FFCA28?logo=firebase&logoColor=black)
![License](https://img.shields.io/badge/License-Apache_2.0-0F172A)

**Pavilion** is a multi-tenant, full-stack event management and attendee registration platform. It enables organizations to onboard, author multi-tier events with custom registration schemas, publish themed public event landing pages, issue scannable QR ticket passes atomically within capacity constraints, and operate live door check-ins and attendee roster exports from a unified Organizer Studio.

### Core Capabilities & Target Use Cases

- **Multi-Tenant Organization Onboarding:** Organizations authenticate via Google Sign-In (Firebase Auth) or explore immediately via a persistent browser-backed Demo Workspace (`?autostart=1`), separating public organization metadata from isolated private contact settings.
- **Event Authoring & Landing Page Publishing:** Full event lifecycle (`draft` → `published` → `archived`) with configurable landing page themes (`editorial`, `midnight`, `cobalt`, `botanical`), speaker lineups, timed agendas, tiered ticket pricing, and custom attendee intake fields.
- **Atomic Public Registrations & Digital Passes:** Unauthenticated or signed-in attendees register on published event URLs (`/e/:slug`), triggering atomic Firestore `writeBatch` transactions that enforce event capacity and issue unique `PAV-XXXXXX` QR passes and RFC-5545 `.ics` calendar invites.
- **Organizer Operations Dashboard:** Real-time KPI aggregation (`tabular-nums`), searchable/filterable attendee rosters, 1-click door check-in desk, and RFC-4180 compliant CSV exports.

---

## Tech Stack & Architectural Justification

| Technology / Library | Role in System | Why Selected | Why Alternatives Were Rejected |
| :--- | :--- | :--- | :--- |
| **React `19.0.1`** | Component UI & declarative state rendering | Concurrent rendering ergonomics, ecosystem maturity, and strict TypeScript typing across complex form builders and dashboards. | **Next.js App Router:** Unnecessary SSR/RSC server complexity for an authenticated SPA + Firestore client SDK architecture.<br>**Vue / Svelte:** Smaller hiring/ecosystem footprint for enterprise SaaS admin tooling. |
| **TypeScript `7.0.2`** | End-to-end static type safety | Eliminates schema drift between domain entities (`Organization`, `PavilionEvent`, `Registration`), validation utilities, and UI forms. | **Plain JavaScript / JSDoc:** Fails to catch nested partial-update regressions (`Omit<PavilionEvent, ...>`) at compile time. |
| **Vite `8.3.0`** | Dev server, bundler & asset pipeline | Sub-second cold starts, native ESM bundling, and simple asset copying for generated photography (`src/assets/images`). | **Webpack:** High configuration overhead and slower HMR/build times.<br>**Turbopack-only stacks:** Tightly coupled to Next.js. |
| **Tailwind CSS `4.3.3` (`@tailwindcss/vite`)** | Utility-first styling & design tokens | Zero-runtime CSS generation via `@theme` font/color variables, strict tabular numeral alignment, and co-located responsive breakpoints. | **CSS Modules / Styled-Components:** Higher context-switching cost and runtime style injection overhead (in CSS-in-JS). |
| **Firebase Auth & Cloud Firestore (`firebase ^13.4.0`)** | Identity provider, NoSQL persistence & declarative RBAC | Native Google OAuth popup flow (`signInWithPopup`), subcollection isolation, atomic `writeBatch` + `existsAfter`/`getAfter` rule invariants, and zero server provisioning overhead. | **Self-hosted Express + PostgreSQL:** Requires managing auth sessions, connection pooling, migrations, and API rate-limiting for a multi-tenant public registration endpoint.<br>**Supabase:** Would require running separate SQL migration pipelines outside the AI Studio Firebase runtime. |
| **`@firebase/eslint-plugin-security-rules ^0.0.2`** | Static security rule auditing | Catches rule anti-patterns, missing size bounds, and syntax hazards in `firestore.rules` during CI/local verification. | **Manual rule review only:** Error-prone against shadow-update or ID-poisoning gaps. |
| **`qrcode ^1.5.4`** | Client-side QR pass generation | Generates crisp PNG data URIs synchronously in-browser with zero backend image-rendering latency or storage cost. | **Server-side QR API / external image URLs:** Introduces network latency, external dependency failure modes, and unnecessary egress. |
| **`lucide-react ^0.546.0`** | Functional UI iconography | Tree-shakeable, consistent stroke-width SVG icons for navigation, check-in status, and export affordances. | **Custom icon sprites / FontAwesome:** Larger bundle payload or manual SVG maintenance overhead. |
| **Node `node:test` + `tsx ^4.21.0`** | Deterministic pure-logic unit testing | Zero-config native test runner executing TypeScript domain logic (`src/utils/eventLogic.ts`) in ~300ms without browser/DOM overhead. | **Jest / Vitest:** Adds extra runner configuration and dependency weight when pure business logic is cleanly decoupled from React. |

---

## System Architecture & Implementation Design

### 1. Architectural Pattern: Modular Client-Serverless with Pure Domain Core
Pavilion follows a **three-layer modular SPA architecture** backed by **Zero-Trust Firestore Security Rules**:

1. **Pure Domain & Validation Core (`src/utils/eventLogic.ts`, `src/types/event.ts`):** Framework-agnostic TypeScript functions governing slugification, ticket code generation (`PAV-[A-Z0-9]{6}`), capacity arithmetic, input validation synchronized verbatim with `firebase-blueprint.json`, dashboard KPI aggregation, CSV serialization, and `.ics` calendar generation.
2. **State & Persistence Orchestrator (`src/context/PlatformContext.tsx`, `src/firebase.ts`):** Manages authentication readiness (`onAuthStateChanged`), Cloud Firestore queries/batches, and a transparent `localStorage`-backed Demo Workspace (`pavilion_demo_state_v1`) plus local attendee ticket wallet (`pavilion_my_tickets_v1`).
3. **Presentation Layer (`src/components/*`):** Focused, accessible views (`PublicDiscoveryPage`, `EventLandingPage`, `OrganizerDashboard`, `EventEditorForm`, `OrganizationOnboarding`, `MyTicketsPage`) wrapped in a top-level `ErrorBoundary`.

### 2. Separation of Concerns & PII Isolation
- **Public vs. Private Organization Data:** Public organization profiles (`organizations/{orgId}`) expose only non-sensitive attributes (`name`, `slug`, `tagline`, `website`, `accentColor`). Private organizer contact emails are strictly isolated in `organizations/{orgId}/private/settings`, readable only when the caller matches the parent organization's `ownerId`.
- **Attendee PII Isolation:** Registrations live in `events/{eventId}/registrations/{registrationId}`. Public reads (`get` and `list`) are categorically denied. Only the parent event's `ownerId` (verified via Master Gate `get()` on `/events/{eventId}`) or the matching signed-in attendee (`resource.data.attendeeUserId == request.auth.uid`) can query registrations.

### 3. Concurrency, State Management & Atomic Writes
- **Atomic Registration + Capacity Enforcement:** Public registrations execute inside a Firestore `writeBatch` combining:
  1. `batch.set` on `/events/{eventId}/registrations/{regId}` (`status: 'confirmed'`, server timestamps).
  2. `batch.update` on `/events/{eventId}` modifying **only** `registeredCount`, `lastRegistrationId`, and `updatedAt`.
- **Rule-Level Atomicity (`existsAfter` / `getAfter`):** `firestore.rules` verifies in the same transaction that `registeredCount <= existing().capacity` and `incoming().registeredCount == existing().registeredCount + getAfter(.../registrations/$(incoming().lastRegistrationId)).data.quantity`. This prevents unbacked counter tampering and enforces hard capacity bounds even under malicious direct SDK calls.
- **Terminal State Locking:** Once an event reaches `status: 'archived'` or a registration reaches `status: 'cancelled'`, `firestore.rules` blocks all subsequent state transitions.

### 4. Error-Handling Strategy
- **Structured Firestore Diagnostics:** Every Firestore operation (`get`, `list`, `create`, `update`, `delete`, `write`) wraps failures through `handleFirestoreError(error, operationType, path)` in `src/firebase.ts`, serializing a structured `FirestoreErrorInfo` JSON payload containing `operationType`, `path`, and sanitized `authInfo` before throwing to the React `ErrorBoundary`.
- **Startup Connectivity Probe:** On initialization, `testFirestoreConnection()` executes `getDocFromServer(doc(db, 'test', 'connection'))` to detect offline/misconfigured client SDK states early.
- **UI Resilience:** All form submissions run deterministic client validation prior to network calls; image slots use `CoverImage.tsx` with `onError` gradient fallbacks to prevent broken image frames.

### 5. Scalability Bottlenecks & Mitigations
- **Hot-Document Contention (`events/{eventId}`):** Updating `registeredCount` on the parent event document limits sustained registration throughput for a single viral event to Firestore's ~1 write/second single-document ceiling (batch retries handle moderate spikes). *Production scaling path:* shard `registeredCount` across $K$ counter subdocuments (`events/{eventId}/shards/{0..K-1}`) when targeting >50 registrations/sec per event.
- **Bounded List Queries:** Public discovery queries apply `where('status', '==', 'published')` with `limit(40)`; organizer queries scope by `ownerId` with `limit(50)` and per-event registration loads capped at `limit(100)` to control read-unit consumption.

---

## Core Business Logic & Execution Flow

### Pipeline 1: Validation Synchronicity & Event Publishing
1. **Slug & Schema Normalization:** As an organizer types an organization or event title, `slugify()` strips non-alphanumeric characters, collapses hyphens, and truncates to `<= 80` chars to match `^[a-z0-9-]+$`.
2. **Pre-Flight Validation:** `validateEventInput()` verifies title bounds (`3..140`), description length (`10..4000`), chronological date ordering (`endDate > startDate`), integer capacity (`1..50000`), conditional location invariants (`venueName` required for `in-person`/`hybrid`; `streamUrl` required for `online`/`hybrid`), and `tiers.length >= 1`.
3. **Rule Verification:** On `create`, Firestore confirms the referenced `orgId` exists and belongs to `request.auth.uid`, requires `registeredCount == 0`, `lastRegistrationId == ''`, and server timestamps (`request.time`).

### Pipeline 2: Public Registration & Pass Issuance
1. **Availability & Input Guard:** `validateRegistrationInput()` checks `event.status === 'published'`, verifies `quantity` (`1..5`) does not exceed `getRemainingCapacity(event)`, validates email syntax, and enforces any organizer-defined `customFields` marked `required`.
2. **Order Pricing & Pass Generation:** `calculateOrderTotalCents(tier, quantity)` computes integer cents (`priceCents * clampedQuantity`), while `generateTicketCode()` produces a 10-character non-ambiguous pass code (`PAV-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}`).
3. **Persistence Branching:**
   - **Cloud Events:** Commits an atomic `writeBatch` to Firestore (`registrations/{regId}` + `events/{eventId}` capacity update).
   - **Demo Events (`ownerId === 'demo_organizer'`):** Updates `pavilion_demo_state_v1` in `localStorage` atomically in React state.
4. **Receipt Hydration:** Appends a `LocalTicketReceipt` to `pavilion_my_tickets_v1`, renders a scannable QR pass via `QrCodeBadge`, and enables client-side `.ics` calendar file generation (`buildEventIcs()`).

### Edge Cases & Complexity
- **Edge Cases Handled:**
  - Capacity clamping (`Math.max(0, capacity - registeredCount)`) prevents negative remaining-spot displays if legacy counts shift.
  - RFC-4180 CSV escaping (`registrationsToCsv`) wraps fields containing `,`, `"`, `\n`, or `\r` in double quotes and doubles internal quotes (`""`) to prevent formula/column corruption.
  - Unauthenticated public discovery degrades gracefully to the seeded catalog if Firestore rules or offline states block network reads.
- **Time & Space Complexity:**
  - `computeDashboardMetrics` & `filterRegistrations`: $O(E + R)$ single-pass linear time over organizer events $E$ and registrations $R$, $O(R)$ memory.
  - `registrationsToCsv`: $O(R \cdot F)$ over $R$ registrations and $F = 12$ fixed columns.

---

## Architecture & Data Flow Diagrams

### System Architecture & Data Movement Architecture (DMA)

```mermaid
flowchart LR
    subgraph Client["Browser Client (React 19 + Vite SPA)"]
        Router["History Router (/ , /e/:slug , /dashboard , /tickets)"]
        UI["UI Views & Forms (Discovery, Landing, Studio, Tickets)"]
        QR["QrCodeBadge + ICS/CSV Generators"]
        Logic["Pure Domain Engine (src/utils/eventLogic.ts)"]
        Ctx["PlatformContext (Auth Gate & State Orchestrator)"]
        LocalCache["localStorage (pavilion_demo_state_v1, pavilion_my_tickets_v1)"]
    end

    subgraph External["Browser & Static Assets"]
        Assets["Generated Editorial Covers (/src/assets/images/*.jpg)"]
        Fonts["Google Fonts (Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono)"]
    end

    subgraph Firebase["Google Cloud / Firebase"]
        Auth["Firebase Auth (Google Sign-In Popup)"]
        Rules["Firestore Security Rules (Eight Pillars ABAC + Atomic Batch Check)"]
        DB[("Cloud Firestore\n/organizations, /events, /registrations")]
    end

    Router --> UI
    UI <--> Logic
    UI --> QR
    UI <--> Ctx
    Ctx <--> LocalCache
    UI --> Assets
    UI --> Fonts
    Ctx <-->|"onAuthStateChanged / signInWithPopup"| Auth
    Ctx <-->|"getDocs / updateDoc / writeBatch"| Rules
    Rules <-->|"Validated Reads & Atomic Writes"| DB
```

### End-to-End Attendee Registration Sequence Diagram

```mermaid
sequenceDiagram
    actor Attendee
    participant Landing as EventLandingPage
    participant Logic as eventLogic.ts
    participant Ctx as PlatformContext
    participant Rules as Firestore Security Rules
    participant DB as Cloud Firestore
    participant Wallet as localStorage + QrCodeBadge

    Attendee->>Landing: Select tier, qty, fill form & submit
    Landing->>Logic: validateRegistrationInput(input, event)
    alt Validation fails (invalid email, missing required custom field, or qty > remaining)
        Logic-->>Landing: ValidationErrors map
        Landing-->>Attendee: Display inline field errors (no network write)
    else Validation succeeds
        Logic-->>Landing: Empty errors map
        Landing->>Ctx: submitPublicRegistration(event, payload)
        Ctx->>Logic: createSafeId("reg") & generateTicketCode()
        Ctx->>Rules: writeBatch([set registration, update event.registeredCount])
        Rules->>DB: Verify event.status == "published", schema bounds, & getAfter(reg).quantity
        alt Capacity exceeded or rule violation
            Rules-->>Ctx: PERMISSION_DENIED
            Ctx->>Ctx: handleFirestoreError(err, WRITE, path)
            Ctx-->>Landing: Throw structured FirestoreErrorInfo
            Landing-->>Attendee: Show error alert
        else Batch committed
            DB-->>Ctx: Commit ACK
            Ctx->>Wallet: Save LocalTicketReceipt & render QR SVG/DataURL
            Ctx-->>Landing: Return confirmed LocalTicketReceipt
            Landing-->>Attendee: Display PAV-XXXXXX pass, QR code & .ics download
        end
    end
```

### Entity-Relationship Diagram

```mermaid
erDiagram
    ORGANIZATION ||--|| ORGANIZATION_PRIVATE_SETTINGS : "isolates PII in"
    ORGANIZATION ||--o{ EVENT : "hosts"
    EVENT ||--o{ REGISTRATION : "collects"
    EVENT ||--|{ TICKET_TIER : "defines (1..6)"
    EVENT ||--o{ SPEAKER : "features (0..12)"
    EVENT ||--o{ AGENDA_ITEM : "schedules (0..20)"
    REGISTRATION ||--o| LOCAL_TICKET_RECEIPT : "cached as"

    ORGANIZATION {
        string id PK
        string ownerId
        string name
        string slug
        string tagline
        string accentColor
        timestamp createdAt
        timestamp updatedAt
    }

    ORGANIZATION_PRIVATE_SETTINGS {
        string ownerId PK
        string contactEmail
        timestamp updatedAt
    }

    EVENT {
        string id PK
        string orgId FK
        string ownerId
        string slug
        string title
        string category
        string status
        string theme
        string locationType
        int capacity
        int registeredCount
        string lastRegistrationId
        timestamp createdAt
        timestamp updatedAt
    }

    TICKET_TIER {
        string id
        string name
        int priceCents
        int capacity
        string description
    }

    REGISTRATION {
        string id PK
        string eventId FK
        string orgId FK
        string ownerId
        string attendeeUserId
        string ticketCode
        string fullName
        string email
        string tierId
        int quantity
        int totalCents
        string status
        string checkedInAt
        timestamp createdAt
    }

    LOCAL_TICKET_RECEIPT {
        string eventTitle
        string eventSlug
        string startDate
        string endDate
        string orgName
    }
```

---

## Directory Structure

```text
.
├── .env.example                     # Template for runtime environment variables
├── eslint.config.mjs                # Flat ESLint config for @firebase/eslint-plugin-security-rules
├── firebase-applet-config.json      # Provisioned Firebase client SDK & database ID configuration
├── firebase-blueprint.json          # JSON Schema Intermediate Representation (IR) for Firestore entities
├── firestore.rules                  # Production Zero-Trust Firestore security rules
├── security_spec.md                 # Security invariants & adversarial payload specification
├── index.html                       # Document shell, SEO/OG metadata, and Google Fonts imports
├── metadata.json                    # Application manifest and capabilities
├── package.json                     # Dependencies, devDependencies, and build/lint scripts
├── tsconfig.json                    # TypeScript compiler options (ES2022, react-jsx, bundler resolution)
├── vite.config.ts                   # Vite + Tailwind v4 plugin & static asset copy hook
└── src/
    ├── App.tsx                      # Client-side router, ?autostart=1 handler, and ErrorBoundary root
    ├── main.tsx                     # React 19 DOM hydration entry point
    ├── index.css                    # Tailwind CSS v4 @theme typography & print media styles
    ├── firebase.ts                  # Firebase app/auth/db init, connection check & handleFirestoreError
    ├── assets/images/               # Generated editorial event & conference cover photography
    ├── types/
    │   └── event.ts                 # Shared domain types (Organization, PavilionEvent, Registration, etc.)
    ├── data/
    │   └── seedData.ts              # Deterministic demo organization, events, and seed registrations
    ├── context/
    │   └── PlatformContext.tsx      # Auth gate, Firestore CRUD/batches, & persistent demo state manager
    ├── utils/
    │   ├── eventLogic.ts            # Pure validation, pricing, capacity, metrics, CSV & ICS builders
    │   └── eventLogic.test.ts       # Node built-in test suite (7 test suites via tsx)
    └── components/
        ├── CoverImage.tsx           # Resilient <img> wrapper with gradient fallback on load failure
        ├── ErrorBoundary.tsx        # Top-level React error boundary parsing FirestoreErrorInfo JSON
        ├── EventEditorForm.tsx      # Multi-section event builder (tiers, speakers, agenda, custom fields)
        ├── EventLandingPage.tsx     # Themed public landing page, registration form & QR confirmation pass
        ├── MyTicketsPage.tsx        # Attendee ticket wallet with search & .ics download
        ├── OrganizationOnboarding.tsx # Google Sign-In, organization creation & demo workspace entry
        ├── OrganizerDashboard.tsx   # SaaS workspace (Overview KPIs, Events, Registrations, Check-In, Settings)
        ├── PublicDiscoveryPage.tsx  # Home hero, 4-step workflow & searchable/filterable event directory
        ├── QrCodeBadge.tsx          # Client-side QR code generator via qrcode
        └── TopNav.tsx               # 3-zone top navigation bar with responsive mobile drawer
```

---

## Getting Started (Local & Docker Setup)

### Prerequisites
- **Node.js** `>= 22.14.0`
- **npm** `>= 10.x`
- A **Firebase project** with Authentication (Google Sign-In provider enabled) and Cloud Firestore provisioned.

### Environment & Configuration Variables

| Variable / Config Key | Location | Required | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | `.env` | Optional | Server-side AI API secret (unused at client runtime; reserved for backend extensions). | `AIzaSyExampleKeyHere` |
| `APP_URL` | `.env` | Optional | Public origin URL of the deployed application. | `https://pavilion.example.com` |
| `DISABLE_HMR` | Shell / `.env` | Optional | Set to `true` in headless/CI preview environments to disable Vite HMR file watching. | `false` |
| `projectId` | `firebase-applet-config.json` | Yes | Google Cloud / Firebase Project ID. | `pavilion-events-prod` |
| `appId` | `firebase-applet-config.json` | Yes | Firebase Web App ID. | `1:1234567890:web:abcdef123456` |
| `apiKey` | `firebase-applet-config.json` | Yes | Public Firebase Web API key. | `AIzaSyPublicWebApiKey` |
| `authDomain` | `firebase-applet-config.json` | Yes | Firebase Auth OAuth domain. | `pavilion-events-prod.firebaseapp.com` |
| `firestoreDatabaseId` | `firebase-applet-config.json` | Yes | Target Firestore database instance ID passed explicitly to `getFirestore()`. | `(default)` or `ai-studio-db` |

### Local Installation & Run

1. **Install dependencies** (uses `--legacy-peer-deps` due to Vite 8 / esbuild optional peer ranges):
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Verify Firebase configuration:**
   Ensure `firebase-applet-config.json` contains your Firebase project's web credentials and target `firestoreDatabaseId`, then deploy `firestore.rules` via the Firebase CLI:
   ```bash
   firebase deploy --only firestore:rules
   ```

3. **Start the development server on port `3000`:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` for public event discovery, or `http://localhost:3000/dashboard?autostart=1` to jump directly into the interactive Demo Organizer Workspace.

4. **Run tests, typecheck & security rule lints:**
   ```bash
   # Pure business logic unit tests (node:test via tsx)
   npx tsx --test src/utils/eventLogic.test.ts

   # TypeScript static typecheck
   npm run lint

   # Firestore security rules audit
   npx eslint firestore.rules

   # Production bundle build
   npm run build
   ```

### Docker Setup

Create a `Dockerfile` for production static hosting behind Nginx:

```dockerfile
# Stage 1: Build Vite SPA
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --legacy-peer-deps
COPY . .
RUN npm run build

# Stage 2: Serve static bundle with SPA fallback
FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
RUN printf 'server {\n\
  listen 3000;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  location / {\n\
    try_files $uri $uri/ /index.html;\n\
  }\n\
}\n' > /etc/nginx/conf.d/default.conf
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
```

Build and run the container:

```bash
docker build -t pavilion-events:latest .
docker run -p 3000:3000 pavilion-events:latest
```

---

## API Reference & Usage Examples

### 1. Client Application Routes

| Route | View Component | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `/` | `PublicDiscoveryPage` | Public | Hero overview, 4-step workflow, search & category-filtered live published events. |
| `/e/:slug` | `EventLandingPage` | Public (or Preview by `ownerId`) | Themed event landing page with speakers, schedule, tier selector, registration form, and QR pass confirmation. |
| `/tickets` | `MyTicketsPage` | Public (Device Wallet) | Filterable attendee pass wallet with QR codes and `.ics` calendar export. |
| `/dashboard` | `OrganizerDashboard` / `OrganizationOnboarding` | Authenticated Org or Demo Mode | Multi-tab organizer console (`Overview`, `Events`, `Registrations`, `Check-In Desk`, `Organization`). Append `?autostart=1` to launch demo workspace immediately. |

### 2. Firestore Document Contracts & Atomic Batch Example

#### Event Document (`/events/{eventId}`)

```json
{
  "id": "evt_nordic_systems_2027",
  "orgId": "org_northstar_guild",
  "orgName": "Northstar Design Guild",
  "ownerId": "firebase_uid_123",
  "slug": "nordic-systems-design-forum",
  "title": "Nordic Systems & Architecture Forum",
  "tagline": "One day of deep technical keynotes on resilient design systems.",
  "description": "Join 180 principal designers and engineers inside the Birch Atrium.",
  "category": "Conference",
  "status": "published",
  "theme": "editorial",
  "startDate": "2027-02-18T09:00",
  "endDate": "2027-02-18T17:30",
  "timezone": "PST",
  "locationType": "hybrid",
  "venueName": "Nordic Birch Pavilion, Pier 27",
  "city": "San Francisco, CA",
  "streamUrl": "https://stream.pavilion.events/nordic-systems",
  "coverImage": "/src/assets/images/event_design_conference_1796795124746.jpg",
  "capacity": 180,
  "registeredCount": 142,
  "lastRegistrationId": "reg_m8k2p9",
  "tiers": [
    {
      "id": "tier_general",
      "name": "General Admission",
      "priceCents": 9500,
      "capacity": 140,
      "description": "Full-day auditorium seating, lunch, and field notes."
    }
  ],
  "speakers": [
    { "name": "Astrid Lindqvist", "role": "VP of Design Systems", "company": "Krono Labs" }
  ],
  "agenda": [
    { "time": "10:00 AM", "title": "Interfaces That Age Gracefully", "speaker": "Astrid Lindqvist" }
  ],
  "customFields": [
    {
      "id": "attendance_track",
      "label": "Primary Focus Track",
      "type": "select",
      "required": true,
      "options": ["Design Systems", "Frontend Architecture", "Product Leadership"]
    }
  ]
}
```

#### Atomic Registration Batch (TypeScript + Firebase SDK)

```ts
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from './src/firebase';
import { createSafeId, generateTicketCode } from './src/utils/eventLogic';

const regId = createSafeId('reg');
const ticketCode = generateTicketCode(); // e.g., "PAV-845M53"
const batch = writeBatch(db);

batch.set(doc(db, 'events', event.id, 'registrations', regId), {
  id: regId,
  eventId: event.id,
  orgId: event.orgId,
  ownerId: event.ownerId,
  attendeeUserId: '',
  ticketCode,
  fullName: 'Elena Vance',
  email: 'elena@forma.example.com',
  organization: 'Forma Studio',
  role: 'Design Architect',
  tierId: 'tier_general',
  tierName: 'General Admission',
  quantity: 1,
  totalCents: 9500,
  notes: '',
  answers: { attendance_track: 'Design Systems' },
  status: 'confirmed',
  checkedInAt: '',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

batch.update(doc(db, 'events', event.id), {
  registeredCount: event.registeredCount + 1,
  lastRegistrationId: regId,
  updatedAt: serverTimestamp(),
});

await batch.commit();
```

### 3. Export Outputs (CSV & iCalendar `.ics`)

#### CSV Roster Export (`registrationsToCsv`)

```csv
Ticket Code,Event,Full Name,Email,Organization,Role,Tier,Quantity,Total,Status,Checked In At,Notes
PAV-49K2LM,Nordic Systems & Architecture Forum,Soren Lindholm,soren.lindholm@atelier.example.com,Atelier Digital,Staff Product Designer,General Admission,1,$95,checked_in,2027-02-18T08:47:00Z,Looking forward to the architecture teardown.
PAV-81N7QP,Nordic Systems & Architecture Forum,Priya Nair,priya@veridian.example.com,Veridian Cloud,Engineering Manager,General Admission,2,$190,confirmed,,
```

#### Calendar Invite Output (`buildEventIcs`)

```ics
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Pavilion//Event Registration//EN
BEGIN:VEVENT
UID:PAV-845M53@pavilion.events
DTSTAMP:20261208T220000Z
DTSTART:20270218T170000Z
DTEND:20270219T013000Z
SUMMARY:Nordic Systems & Architecture Forum
LOCATION:Nordic Birch Pavilion\, Pier 27\, San Francisco\, CA
DESCRIPTION:Ticket PAV-845M53 — Hosted by Northstar Design Guild
END:VEVENT
END:VCALENDAR
```
