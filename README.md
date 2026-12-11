<h1 align="center">🎟️ EventFlow</h1>
<h3 align="center">Event Management & Registration Platform</h3>

<p align="center">
  Create an event → get a public page → let people sign up → manage everyone from one dashboard.
</p>

<p align="center">
  <b>React</b> · <b>Node.js</b> · <b>Express</b> · <b>REST API</b> · <b>JWT</b> · <b>Docker</b> · <b>GitHub Actions</b>
</p>

<p align="center">
  🌐 <a href="https://premsoni-dev.github.io/EVENT-MANAGEMENT-REGISTRATION-PLATFORM/"><b>Live demo</b></a> ·
  🔑 Demo login: <code>demo@org.com</code> / <code>demo123</code>
</p>

---

## 🧒 What is EventFlow? (the simple version)

Imagine you're throwing a big party and only **50 people** fit in the room.

1. You write the party details on a poster. → **EventFlow gives your event its own web page.**
2. Friends write their names on the list. → **People register on that page.**
3. When the room is full, new names go on a "maybe" list. → **That's the automatic waitlist.**
4. If someone can't come, the first person on the "maybe" list gets their spot. → **That's automatic promotion.**
5. You hold a clipboard showing who's coming. → **That's the organizer dashboard.**

That's the whole idea. Under the hood it's a real full-stack app with a React front end, a REST API, and token-based security.

---

## ⚡ At a glance

| | |
|---|---|
| **What it does** | Organizations create events; the public registers; organizers manage attendees |
| **Front end** | React 18, Vite 5, Tailwind CSS 3 |
| **Back end** | Node.js, Express 4, JWT authentication |
| **API** | 14 REST endpoints (5 public, 9 protected) |
| **Screens** | 6 (Discover, Event page, Login/Register, Dashboard, Event editor, Attendees) |
| **DevOps** | Docker + Docker Compose, 2 GitHub Actions workflows (CI + Pages deploy) |
| **Demo data** | 2 organizations, 5 events, 7 registrations (localized for India: ₹ INR, IST) |
| **Built** | December 2026 |

---

## ✨ Features

**For organizers**
- 🏢 Sign up and log in as an organization
- 📝 Create, edit, publish, unpublish, and delete events
- 🔗 Every event gets a clean, unique link like `/e/bengaluru-tech-ai-summit-2026`. If a name is taken, it becomes `...-2`, then `...-3`, and so on.
- 🧩 Add custom questions to the sign-up form (short text or dropdown, optional or required)
- 📊 Dashboard with total events, registrations, ticket revenue, and upcoming events
- 👥 Attendee table with search, status filters, and **CSV export**
- ❌ Cancel a registration, and the waitlist moves up automatically

**For attendees**
- 🔍 Browse published events by search or category
- 🎫 See live "seats left" on every event page
- ✅ Register in seconds. You're either **confirmed** or placed on the **waitlist**.

**Rules the app always enforces**
- 🚫 The same email can't register twice for the same event
- 🚫 No sign-ups for events that are unpublished or already over
- 🔒 Only the organization that owns an event can change it or see its attendees

---

## 🏗️ How it fits together

```mermaid
flowchart LR
    U["👤 Visitor<br/>(browser)"] --> FE["⚛️ React app<br/>(Vite + Tailwind)"]
    O["🏢 Organizer<br/>(browser)"] --> FE
    FE -- "HTTPS / JSON" --> API["🟢 Express REST API<br/>(Node.js)"]
    API --> AUTH["🔐 JWT check<br/>(protected routes)"]
    API --> DATA[("🗂️ Data store<br/>orgs · events · registrations")]
```

**In plain words:** the React app is the **shop window** people see. The Express API is the **kitchen** that does the work. JWT is the **wristband** that proves an organizer is who they say they are. The data store is the **cupboard** where everything is kept.

The same picture in plain text:

```
 Visitor / Organizer
        │
        ▼
 ┌──────────────┐   HTTPS/JSON   ┌──────────────────┐      ┌──────────────┐
 │  React app   │ ─────────────▶ │ Express REST API │ ───▶ │  Data store  │
 └──────────────┘                └────────┬─────────┘      └──────────────┘
                                          │
                                   ┌──────▼──────┐
                                   │  JWT check  │
                                   └─────────────┘
```

---

## 🎫 How a registration is decided

```mermaid
flowchart TD
    S["Someone clicks Register"] --> P{"Event published<br/>and not over?"}
    P -- No --> X1["❌ 400: Registration closed"]
    P -- Yes --> D{"Email already<br/>registered?"}
    D -- Yes --> X2["❌ 400: Already registered"]
    D -- No --> C{"Seats left?"}
    C -- Yes --> OK["✅ Confirmed"]
    C -- No --> W["⏳ Waitlist"]
```

When a **confirmed** person cancels, the **earliest** person on the waitlist is promoted to confirmed automatically.

---

## 🔐 How login works (JWT)

```mermaid
sequenceDiagram
    participant O as Organizer
    participant A as Express API
    O->>A: POST /api/orgs/login (email + password)
    A-->>O: JWT token (valid 7 days)
    O->>A: GET /api/events/mine + "Authorization: Bearer <token>"
    A->>A: Verify token
    A-->>O: Only this organization's events
```

Think of the token as a **wristband**: you get it once at the door, then you show it every time you want into the staff-only area.

---

## 📡 REST API

Base URL (local): `http://localhost:5000`

**Public: no login needed**

| Method | Endpoint | What it does |
|---|---|---|
| POST | `/api/orgs/register` | Create an organization account, returns a JWT |
| POST | `/api/orgs/login` | Log in, returns a JWT |
| GET | `/api/public/events?q=&category=` | List published events (with search and filter) |
| GET | `/api/public/events/:slug` | One event, including `seatsLeft` |
| POST | `/api/public/events/:slug/register` | Register for an event (confirmed or waitlist) |

**Protected: needs `Authorization: Bearer <token>`, owner only**

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/events/mine` | Your organization's events |
| POST | `/api/events` | Create an event (unique slug is generated) |
| PUT | `/api/events/:id` | Update an event |
| POST | `/api/events/:id/publish` | Make an event public |
| POST | `/api/events/:id/unpublish` | Hide an event |
| DELETE | `/api/events/:id` | Delete an event and its registrations |
| GET | `/api/events/:id/registrations` | All registrations for an event |
| GET | `/api/events/:id/stats` | Totals, capacity left, revenue |
| POST | `/api/registrations/:id/cancel` | Cancel, and auto-promote from the waitlist |

**Example: register for an event**

```bash
curl -X POST http://localhost:5000/api/public/events/bengaluru-tech-ai-summit-2026/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Siddharth Deshmukh","email":"siddharth@company.in"}'
```

```json
{ "id": "reg-...", "eventId": "evt-1", "status": "confirmed", "...": "..." }
```

---

## 🚚 CI/CD with GitHub Actions

```mermaid
flowchart LR
    P["💻 Push to eventflow"] --> CI["🧪 CI workflow"]
    CI --> F["Build frontend"]
    CI --> B["Smoke-test API"]
    CI --> K["Build Docker images"]
    P --> DEP["🚀 Pages workflow"]
    DEP --> G["Build → publish to gh-pages → live demo"]
```

| Workflow | File | What it checks or does |
|---|---|---|
| **CI** | `.github/workflows/ci.yml` | Builds the React app, starts the API and checks login and event listing, builds both Docker images |
| **Deploy** | `.github/workflows/deploy-pages.yml` | Builds the React app and publishes it to GitHub Pages |

If a CI step fails, the robot says "stop" before broken code gets anywhere.

---

## 🚀 Run it yourself

**Option 1: Node.js (Node 18 or newer)**

```bash
# Front end → http://localhost:5173
npm install
npm run dev

# Back end → http://localhost:5000  (in a second terminal)
cd backend
npm install
cp .env.example .env
npm start
```

**Option 2: Docker**

```bash
docker compose up --build
# Front end → http://localhost:8080
# Back end  → http://localhost:5000
```

---

## 📁 Project structure

```
.
├── src/
│   ├── App.jsx              # All 6 screens, routing, and business rules
│   ├── main.jsx             # React entry point
│   └── index.css            # Tailwind + small custom utilities
├── backend/
│   ├── server.js            # Express REST API (14 endpoints)
│   ├── seed.json            # Demo orgs, events, registrations
│   ├── Dockerfile
│   └── .env.example
├── .github/workflows/
│   ├── ci.yml               # Build + API smoke test + Docker build
│   └── deploy-pages.yml     # Publish to GitHub Pages
├── Dockerfile               # Front end: Node build → Nginx
├── docker-compose.yml       # Runs front end + back end together
└── vite.config.js
```

---

## 🧭 Engineering decisions

I designed and built EventFlow end to end: product scope, architecture, front end, API, and delivery pipeline. These are the choices that shaped it:

| Decision | Why |
|---|---|
| **One set of business rules, applied in both the UI and the API** | Waitlist, duplicate-email, and ownership checks behave the same everywhere |
| **Slugs generated by the server, not typed by users** | Links are always clean and never collide |
| **JWT with a 7-day expiry** | Stateless auth that's simple to scale and easy to test with `curl` |
| **Owner checks on every protected route** | One organization can never read or edit another's events |
| **CI that builds Docker images on every push** | Container problems show up in minutes, not at deploy time |
| **Small, readable CSV export in the browser** | Organizers get their data without waiting on a server job |

---

## 📏 Honest notes and next steps

Good READMEs say what's done *and* what isn't. Right now:

- **The live demo runs on the front end alone.** It saves data in your browser (`localStorage`), so each visitor sees their own copy. Use **Reset Seed Data** in the header to start fresh.
- **The API keeps data in memory.** Restarting the server resets it to the demo data.
- **Demo passwords are stored as plain text.** That's fine for a demo, but not for real users.

**Planned next:**
- [ ] Store data in **MongoDB** (with Mongoose models for orgs, events, registrations)
- [ ] Hash passwords with **bcrypt**
- [ ] Connect the React app to the API instead of `localStorage`
- [ ] Add unit tests (Jest) for the registration and waitlist rules
- [ ] Email confirmations for attendees

---

## 👤 Author

**Prem Soni**: Full-Stack Developer
GitHub: [@premsoni-dev](https://github.com/premsoni-dev)

<p align="center"><i>If EventFlow helped you or gave you ideas, a ⭐ would make my day!</i></p>
