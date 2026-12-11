# EventFlow — Event Management & Registration Platform

Organizations create events, publish public landing pages at `/e/:slug`, and manage registrations — localized for India (₹ INR, IST, Indian cities and venues).

## Features
- Organization registration and login
- Create / edit / publish / unpublish / delete events
- Auto-generated unique slugs (`tech-fest` → `tech-fest-2`)
- Public landing page with live seats-left counter
- Public registration with custom form fields, capacity limits, automatic **waitlist**, and duplicate-email check
- Cancelling a confirmed seat auto-promotes the earliest waitlisted attendee
- Dashboard: total events, registrations, ticket revenue, upcoming events
- Attendee table with search, status filters, and CSV export
- Discover page with search and category filters

## Tech stack
| Layer | Stack |
|---|---|
| Frontend | React 18, Vite 5, Tailwind CSS 3, lucide-react |
| Backend | Node.js, Express, JWT |

The frontend (`src/App.jsx`) runs fully on its own, with state saved in `localStorage`. The `backend/` folder provides the same business rules as a REST API, seeded with the same demo data (`backend/seed.json`).

## Project structure
```
├── index.html
├── src/
│   ├── App.jsx        # Entire frontend app (pages, routing, business rules)
│   ├── main.jsx
│   └── index.css
├── backend/
│   ├── server.js      # Express REST API
│   ├── seed.json      # Demo orgs, events, registrations
│   └── .env.example
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

## Run locally

### Frontend
```bash
npm install
npm run dev        # http://localhost:5173
```

### Backend (optional)
```bash
cd backend
npm install
cp .env.example .env
npm start          # http://localhost:5000
```

## API
| Method | Route | Auth |
|---|---|---|
| POST | `/api/orgs/register` | – |
| POST | `/api/orgs/login` | – |
| GET | `/api/public/events?q=&category=` | – |
| GET | `/api/public/events/:slug` | – |
| POST | `/api/public/events/:slug/register` | – |
| GET | `/api/events/mine` | JWT |
| POST | `/api/events` | JWT |
| PUT | `/api/events/:id` | JWT (owner) |
| POST | `/api/events/:id/publish` · `/unpublish` | JWT (owner) |
| DELETE | `/api/events/:id` | JWT (owner) |
| GET | `/api/events/:id/registrations` | JWT (owner) |
| GET | `/api/events/:id/stats` | JWT (owner) |
| POST | `/api/registrations/:id/cancel` | JWT (owner) |

## Demo credentials
- **Email:** `demo@org.com`
- **Password:** `demo123`

> The backend keeps data in memory and stores passwords in plain text — fine for a demo, but add a database and password hashing (e.g. bcrypt) before real use.
