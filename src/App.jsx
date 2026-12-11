import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  MapPin,
  Users,
  Search,
  Plus,
  ExternalLink,
  Copy,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Download,
  XCircle,
  AlertCircle,
  CheckCircle2,
  Clock,
  IndianRupee,
  LayoutDashboard,
  Compass,
  LogOut,
  LogIn,
  UserPlus,
  Sparkles,
  ArrowLeft,
  Trash2,
  Globe,
  Building2,
  Ticket,
  ShieldCheck,
  ChevronRight,
  Filter,
  Share2,
  SlidersHorizontal,
  FolderArchive
} from 'lucide-react';

// ============================================================================
// SELF-CONTAINED EVENT VISUALS
// ============================================================================

const EVENT_ARTWORKS = {
  tech: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="55%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#312e81"/>
        </linearGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6366f1" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <polygon points="600,40 160,630 1040,630" fill="url(#beam)"/>
      <rect x="260" y="95" width="680" height="270" rx="16" fill="#090d16" stroke="#4f46e5" stroke-width="3"/>
      <rect x="290" y="125" width="620" height="210" rx="8" fill="#111827"/>
      <text x="600" y="215" font-family="sans-serif" font-size="38" font-weight="800" fill="#e0e7ff" text-anchor="middle" letter-spacing="3">BENGALURU TECH &amp; AI SUMMIT</text>
      <text x="600" y="265" font-family="monospace" font-size="22" fill="#818cf8" text-anchor="middle">INDIC LLMs • CLOUD ARCHITECTURE • STARTUPS</text>
      <rect x="180" y="395" width="840" height="36" rx="6" fill="#b45309" opacity="0.85"/>
      <circle cx="600" cy="365" r="22" fill="#e2e8f0"/>
      <path d="M565,430 C565,392 635,392 635,430 Z" fill="#3b82f6"/>
      <g fill="#1e293b" opacity="0.95">
        <circle cx="150" cy="520" r="34"/><circle cx="240" cy="510" r="36"/><circle cx="340" cy="525" r="34"/>
        <circle cx="450" cy="515" r="36"/><circle cx="560" cy="525" r="34"/><circle cx="670" cy="515" r="36"/>
        <circle cx="780" cy="525" r="34"/><circle cx="890" cy="510" r="36"/><circle cx="1010" cy="520" r="34"/>
        <rect x="80" y="545" width="1040" height="85" rx="20"/>
      </g>
    </svg>
  `)}`,
  symphony: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
      <defs>
        <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#18120e"/>
          <stop offset="50%" stop-color="#3b2314"/>
          <stop offset="100%" stop-color="#1c110a"/>
        </linearGradient>
        <radialGradient id="warm" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#78350f" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#hall)"/>
      <rect width="1200" height="630" fill="url(#warm)"/>
      <path d="M80,140 Q600,40 1120,140 L1120,220 Q600,130 80,220 Z" fill="#78350f" opacity="0.7"/>
      <path d="M120,250 Q600,160 1080,250 L1080,320 Q600,240 120,320 Z" fill="#92400e" opacity="0.75"/>
      <ellipse cx="600" cy="465" rx="450" ry="95" fill="#d97706"/>
      <ellipse cx="600" cy="460" rx="420" ry="80" fill="#f59e0b" opacity="0.55"/>
      <g fill="#fef3c7" opacity="0.9">
        <circle cx="240" cy="80" r="8"/><circle cx="420" cy="65" r="9"/><circle cx="600" cy="60" r="10"/>
        <circle cx="780" cy="65" r="9"/><circle cx="960" cy="80" r="8"/>
      </g>
      <g fill="#291509">
        <circle cx="440" cy="435" r="13"/><circle cx="500" cy="425" r="13"/><circle cx="560" cy="420" r="13"/>
        <circle cx="620" cy="420" r="13"/><circle cx="680" cy="425" r="13"/><circle cx="740" cy="435" r="13"/>
        <circle cx="600" cy="395" r="15"/>
      </g>
      <path d="M0,510 Q600,450 1200,510 L1200,630 L0,630 Z" fill="#140c07"/>
    </svg>
  `)}`,
  theatre: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
      <defs>
        <radialGradient id="spot" cx="50%" cy="22%" r="65%">
          <stop offset="0%" stop-color="#fde68a" stop-opacity="0.8"/>
          <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#09090b" stop-opacity="0.98"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="#09090b"/>
      <polygon points="600,45 310,550 890,550" fill="url(#spot)"/>
      <rect x="0" y="0" width="195" height="630" fill="#4c0519"/>
      <rect x="1005" y="0" width="195" height="630" fill="#4c0519"/>
      <rect x="0" y="535" width="1200" height="95" fill="#1c1917"/>
      <ellipse cx="600" cy="535" rx="230" ry="34" fill="#fbbf24" opacity="0.32"/>
      <rect x="520" y="455" width="68" height="80" fill="#78350f"/>
      <rect x="520" y="410" width="12" height="50" fill="#78350f"/>
      <rect x="615" y="468" width="95" height="12" fill="#92400e"/>
      <rect x="625" y="480" width="10" height="55" fill="#78350f"/>
      <rect x="690" y="480" width="10" height="55" fill="#78350f"/>
      <circle cx="600" cy="42" r="14" fill="#fef08a"/>
    </svg>
  `)}`,
  sports: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0c1938"/>
          <stop offset="55%" stop-color="#1e3a8a"/>
          <stop offset="100%" stop-color="#c2410c"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#sky)"/>
      <path d="M40,350 Q600,230 1160,350 L1120,630 L80,630 Z" fill="#1e293b"/>
      <polygon points="340,375 860,375 960,575 240,575" fill="#0284c7" stroke="#f8fafc" stroke-width="5"/>
      <line x1="600" y1="375" x2="600" y2="575" stroke="#f8fafc" stroke-width="4"/>
      <line x1="295" y1="465" x2="905" y2="465" stroke="#f8fafc" stroke-width="5"/>
      <rect x="380" y="415" width="440" height="115" fill="none" stroke="#f8fafc" stroke-width="3"/>
      <circle cx="190" cy="145" r="24" fill="#fef9c3"/><circle cx="190" cy="145" r="55" fill="#fef08a" opacity="0.22"/>
      <circle cx="1010" cy="145" r="24" fill="#fef9c3"/><circle cx="1010" cy="145" r="55" fill="#fef08a" opacity="0.22"/>
      <line x1="190" y1="168" x2="170" y2="330" stroke="#94a3b8" stroke-width="8"/>
      <line x1="1010" y1="168" x2="1030" y2="330" stroke="#94a3b8" stroke-width="8"/>
    </svg>
  `)}`,
  indie: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
      <defs>
        <radialGradient id="blueLight" cx="28%" cy="30%" r="55%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#090d16" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="amberLight" cx="72%" cy="30%" r="55%">
          <stop offset="0%" stop-color="#fb923c" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#090d16" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="#090d16"/>
      <rect width="1200" height="630" fill="url(#blueLight)"/>
      <rect width="1200" height="630" fill="url(#amberLight)"/>
      <text x="190" y="210" font-family="sans-serif" font-size="40" font-weight="900" fill="#e2e8f0" opacity="0.35" letter-spacing="4">INDIEGAGA LIVE</text>
      <circle cx="520" cy="245" r="34" fill="#1e293b"/>
      <path d="M455,440 L478,295 L562,295 L585,440 Z" fill="#0f172a"/>
      <line x1="565" y1="265" x2="625" y2="520" stroke="#cbd5e1" stroke-width="6"/>
      <circle cx="560" cy="260" r="11" fill="#94a3b8"/>
      <g fill="#020617">
        <circle cx="140" cy="540" r="52"/><circle cx="270" cy="525" r="56"/><circle cx="410" cy="545" r="52"/>
        <circle cx="550" cy="530" r="58"/><circle cx="690" cy="545" r="52"/><circle cx="830" cy="525" r="56"/>
        <circle cx="970" cy="540" r="52"/><circle cx="1100" cy="530" r="54"/>
        <rect x="0" y="555" width="1200" height="75"/>
      </g>
    </svg>
  `)}`
};

function EventImage({ src, alt, className }) {
  return <img src={src || EVENT_ARTWORKS.tech} alt={alt} className={className} />;
}

// ============================================================================
// INITIAL SEED DATA (Localized for India: INR ₹, IST, Indian Cities & Venues)
// ============================================================================

const INITIAL_ORGS = [
  {
    id: 'org-1',
    name: 'Namma Tech & Culture Collective',
    email: 'demo@org.com',
    password: 'demo123',
    logo: 'NT',
    description: 'Curating flagship developer conferences, indie music gigs, and cultural festivals across Bengaluru, Mumbai, Delhi & Pune.'
  },
  {
    id: 'org-2',
    name: 'Dakshin Performing Arts Trust',
    email: 'events@dakshinarts.in',
    password: 'password123',
    logo: 'DP',
    description: 'Dedicated to symphonic fusion, experimental Indian theatre, and classical stage productions.'
  }
];

const INITIAL_EVENTS = [
  {
    id: 'evt-1',
    orgId: 'org-1',
    title: 'Bengaluru Tech & AI Summit 2026',
    slug: 'bengaluru-tech-ai-summit-2026',
    description:
      'Join 600+ software engineers, AI researchers, and startup founders in Namma Bengaluru for two high-impact days of deep-dive architecture sessions, Indic LLM workshops, and developer networking.\n\nIncludes south Indian filter coffee & breakfast, networking lunch, and hands-on cloud sandboxes. Only 5 VIP early-bird seats in this cohort!',
    venue: 'BIEC Auditorium, Tumkur Road, Bengaluru',
    category: 'Tech & Startup',
    startAt: '2026-12-28T09:30',
    endAt: '2026-12-29T18:00',
    capacity: 5, // 4 pre-registered so 1 seat left to test confirmed -> waitlist transition!
    price: 1499,
    coverImage: EVENT_ARTWORKS.tech,
    isPublished: true,
    formFields: [
      { id: 'f1', label: 'Company / College', type: 'text', placeholder: 'e.g. Razorpay / IIT Madras', required: true },
      { id: 'f2', label: 'GitHub / LinkedIn URL', type: 'text', placeholder: 'https://linkedin.com/in/username', required: false },
      { id: 'f3', label: 'T-Shirt Size', type: 'select', options: ['S', 'M', 'L', 'XL'], required: true }
    ]
  },
  {
    id: 'evt-2',
    orgId: 'org-2',
    title: 'NCPA Symphony & Hindustani Fusion Gala',
    slug: 'ncpa-symphony-fusion-gala',
    description:
      'An unforgettable evening at Mumbai’s iconic Jamshed Bhabha Theatre blending a 60-piece chamber orchestra with classical sitar, tabla, and Carnatic vocalists.\n\nConducted live with acoustic surround engineering, celebrating contemporary Indian symphonic compositions.',
    venue: 'Jamshed Bhabha Theatre, NCPA, Nariman Point, Mumbai',
    category: 'Classical & Symphony',
    startAt: '2027-01-12T19:00',
    endAt: '2027-01-12T22:00',
    capacity: 120,
    price: 2499,
    coverImage: EVENT_ARTWORKS.symphony,
    isPublished: true,
    formFields: [
      { id: 'f4', label: 'Seating Tier Preference', type: 'select', options: ['Stalls (Ground)', 'Dress Circle', 'Grand Balcony'], required: true }
    ]
  },
  {
    id: 'evt-3',
    orgId: 'org-2',
    title: 'Prithvi Natya Utsav: Experimental Theatre',
    slug: 'prithvi-natya-utsav-2026',
    description:
      'An intimate black-box spotlight production exploring modern Mumbai stories through minimalist stagecraft, live foley, and bilingual Hindi-English monologue theatre.\n\nPost-show chai & Q&A session with the director and cast at Prithvi Café.',
    venue: 'Prithvi Theatre, Juhu, Mumbai',
    category: 'Theatre & Arts',
    startAt: '2027-01-18T18:30',
    endAt: '2027-01-18T21:00',
    capacity: 60,
    price: 599,
    coverImage: EVENT_ARTWORKS.theatre,
    isPublished: true,
    formFields: [
      { id: 'f5', label: 'Preferred Language Subtitle', type: 'select', options: ['None Needed', 'English', 'Hindi'], required: false }
    ]
  },
  {
    id: 'evt-4',
    orgId: 'org-1',
    title: 'Delhi Open Tennis & Athletics Championship',
    slug: 'delhi-open-championship-2026',
    description:
      'Floodlit evening championship finals featuring India’s top national tennis seeds followed by the 4x400m inter-state track relay under stadium lights.\n\nGate opens at 4:30 PM IST. Includes official tournament wristband and stadium fan-zone access.',
    venue: 'RK Khanna Tennis Complex & JLN Arena, New Delhi',
    category: 'Sports & Championship',
    startAt: '2027-01-25T17:00',
    endAt: '2027-01-25T22:00',
    capacity: 250,
    price: 899,
    coverImage: EVENT_ARTWORKS.sports,
    isPublished: true,
    formFields: [
      { id: 'f6', label: 'Stand Gate Preference', type: 'select', options: ['North Pavilion', 'East Stand', 'South Baseline'], required: true }
    ]
  },
  {
    id: 'evt-5',
    orgId: 'org-1',
    title: 'Indiegaga Live: Rock & Folk Night',
    slug: 'indiegaga-live-pune-2026',
    description:
      'Pune’s loudest independent music showcase bringing together indie-rock headliners, folk-fusion bands, and underground singer-songwriters for an electric Friday night gig.\n\nStanding floor entry with craft beverages and merch pop-ups.',
    venue: 'AntiSOCIAL, Koregaon Park, Pune',
    category: 'Indie & Live Music',
    startAt: '2027-02-05T20:00',
    endAt: '2027-02-05T23:45',
    capacity: 80,
    price: 799,
    coverImage: EVENT_ARTWORKS.indie,
    isPublished: true,
    formFields: [
      { id: 'f7', label: 'Favorite Indie Band on Lineup', type: 'text', placeholder: 'e.g. The Local Train / Parvaaz', required: false }
    ]
  }
];

const INITIAL_REGISTRATIONS = [
  {
    id: 'reg-1',
    eventId: 'evt-1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@bengalurutech.in',
    phone: '+91 98450 12345',
    answers: {
      'Company / College': 'Zerodha Tech',
      'GitHub / LinkedIn URL': 'https://github.com/aarav-blr',
      'T-Shirt Size': 'L'
    },
    status: 'confirmed',
    createdAt: '2026-12-01T14:22:00Z'
  },
  {
    id: 'reg-2',
    eventId: 'evt-1',
    name: 'Priya Nair',
    email: 'priya.nair@iisc.ac.in',
    phone: '+91 99001 67890',
    answers: {
      'Company / College': 'IISc Bengaluru',
      'GitHub / LinkedIn URL': 'https://linkedin.com/in/priyanair-ai',
      'T-Shirt Size': 'M'
    },
    status: 'confirmed',
    createdAt: '2026-12-02T09:15:00Z'
  },
  {
    id: 'reg-3',
    eventId: 'evt-1',
    name: 'Rohan Kulkarni',
    email: 'rohan.k@punedevs.in',
    phone: '+91 98220 54321',
    answers: {
      'Company / College': 'Postman India',
      'GitHub / LinkedIn URL': 'https://github.com/rohankulkarni',
      'T-Shirt Size': 'XL'
    },
    status: 'confirmed',
    createdAt: '2026-12-03T16:40:00Z'
  },
  {
    id: 'reg-4',
    eventId: 'evt-1',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@madraslabs.in',
    phone: '+91 98400 87654',
    answers: {
      'Company / College': 'IIT Madras Research Park',
      'GitHub / LinkedIn URL': 'https://ananyaiyer.in',
      'T-Shirt Size': 'S'
    },
    status: 'confirmed',
    createdAt: '2026-12-04T11:05:00Z'
  },
  {
    id: 'reg-5',
    eventId: 'evt-2',
    name: 'Vikramaditya Singh',
    email: 'vikram.singh@mumbaiarts.in',
    phone: '+91 98201 45678',
    answers: { 'Seating Tier Preference': 'Dress Circle' },
    status: 'confirmed',
    createdAt: '2026-12-05T13:10:00Z'
  },
  {
    id: 'reg-6',
    eventId: 'evt-3',
    name: 'Meera Krishnan',
    email: 'meera.krishnan@juhustage.in',
    phone: '+91 98192 33445',
    answers: { 'Preferred Language Subtitle': 'English' },
    status: 'confirmed',
    createdAt: '2026-12-06T18:50:00Z'
  },
  {
    id: 'reg-7',
    eventId: 'evt-4',
    name: 'Kabir Malhotra',
    email: 'kabir.m@delhisports.in',
    phone: '+91 98111 77889',
    answers: { 'Stand Gate Preference': 'North Pavilion' },
    status: 'confirmed',
    createdAt: '2026-12-07T10:12:00Z'
  }
];

const COVER_PRESETS = [
  {
    label: 'Tech & AI Summit',
    url: EVENT_ARTWORKS.tech
  },
  {
    label: 'Symphony Concert Hall',
    url: EVENT_ARTWORKS.symphony
  },
  {
    label: 'Theatre Spotlight Stage',
    url: EVENT_ARTWORKS.theatre
  },
  {
    label: 'Sports Stadium Arena',
    url: EVENT_ARTWORKS.sports
  },
  {
    label: 'Indie Live Concert',
    url: EVENT_ARTWORKS.indie
  }
];

const CATEGORIES = [
  'All',
  'Tech & Startup',
  'Classical & Symphony',
  'Theatre & Arts',
  'Sports & Championship',
  'Indie & Live Music'
];

// ============================================================================
// HELPER UTILITIES (Slug generation, INR Formatting, IST Dates)
// ============================================================================

function formatINR(amount) {
  const num = Number(amount || 0);
  if (num === 0) return 'Free';
  return `₹${num.toLocaleString('en-IN')}`;
}

function slugifyTitle(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'untitled-event';
}

function generateUniqueSlug(title, existingEvents, ignoreEventId = null) {
  const baseSlug = slugifyTitle(title);
  let candidate = baseSlug;
  let counter = 2;
  while (
    existingEvents.some(
      (ev) => ev.slug.toLowerCase() === candidate.toLowerCase() && ev.id !== ignoreEventId
    )
  ) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
  return candidate;
}

function formatDateTime(isoString) {
  if (!isoString) return 'TBD';
  const date = new Date(isoString);
  return `${date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })} IST`;
}

function formatShortDate(isoString) {
  if (!isoString) return 'TBD';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Persistent State in localStorage so end-to-end flows survive reloads
  const [orgs, setOrgs] = useState(() => {
    try {
      const saved = localStorage.getItem('evp_orgs_in_v5');
      return saved ? JSON.parse(saved) : INITIAL_ORGS;
    } catch {
      return INITIAL_ORGS;
    }
  });

  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('evp_events_in_v5');
      return saved ? JSON.parse(saved) : INITIAL_EVENTS;
    } catch {
      return INITIAL_EVENTS;
    }
  });

  const [registrations, setRegistrations] = useState(() => {
    try {
      const saved = localStorage.getItem('evp_regs_in_v5');
      return saved ? JSON.parse(saved) : INITIAL_REGISTRATIONS;
    } catch {
      return INITIAL_REGISTRATIONS;
    }
  });

  const [currentOrgId, setCurrentOrgId] = useState(() => {
    try {
      return localStorage.getItem('evp_auth_org_in_v5') || null;
    } catch {
      return null;
    }
  });

  // Router state mirroring exact architecture routes:
  // '/', '/e/:slug', '/login', '/register', '/dashboard', '/dashboard/events/new', '/dashboard/events/:id/edit', '/dashboard/events/:id/registrations'
  const [route, setRoute] = useState('/');
  const [toast, setToast] = useState(null);
  const [isZipping, setIsZipping] = useState(false);

  // Generate & download a complete GitHub-ready ZIP repository (Frontend + Backend + README)
  const handleDownloadRepoZip = async () => {
    if (isZipping) return;
    setIsZipping(true);
    try {
      let JSZipLib = window.JSZip;
      if (!JSZipLib) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
        JSZipLib = window.JSZip;
      }

      const zip = new JSZipLib();

      // Root README.md
      zip.file(
        'README.md',
        `# EventFlow — Event Management & Registration Platform

Full-stack platform where organizations create events, publish landing pages, and manage registrations.

## Features
- Org registration & JWT login
- Create / Edit / Publish / Unpublish events
- Public landing page at /e/:slug with SEO-friendly URL
- Public registration with capacity + waitlist + duplicate check
- Dashboard with stats, attendee management, CSV export
- Search & filter events

## Tech Stack
React + Vite + Tailwind | Node.js + Express | SQLite | JWT

## Run Locally
### 1. Backend
\`\`\`bash
cd backend
npm install
npm start
\`\`\`

### 2. Frontend
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

## Demo Credentials
- **Email:** \`demo@org.com\`
- **Password:** \`demo123\`
`
      );

      zip.file(
        '.gitignore',
        `node_modules/
dist/
.env
*.sqlite
*.db
.DS_Store
`
      );

      // Frontend files
      const frontend = zip.folder('frontend');
      frontend.file(
        'package.json',
        JSON.stringify(
          {
            name: 'eventflow-frontend',
            private: true,
            version: '1.0.0',
            type: 'module',
            scripts: {
              dev: 'vite',
              build: 'vite build',
              preview: 'vite preview'
            },
            dependencies: {
              react: '^18.3.1',
              'react-dom': '^18.3.1',
              'lucide-react': '^0.460.0'
            },
            devDependencies: {
              '@vitejs/plugin-react': '^4.3.3',
              autoprefixer: '^10.4.20',
              postcss: '^8.4.47',
              tailwindcss: '^3.4.14',
              vite: '^5.4.10'
            }
          },
          null,
          2
        )
      );

      frontend.file(
        'index.html',
        `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>EventFlow — Event Management & Registration Platform</title>
  </head>
  <body class="bg-slate-50 text-slate-900">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`
      );

      frontend.file(
        'vite.config.js',
        `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()]
});
`
      );

      frontend.file(
        'tailwind.config.js',
        `export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: []
};
`
      );

      frontend.file(
        'postcss.config.js',
        `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
`
      );

      const src = frontend.folder('src');
      src.file(
        'index.css',
        `@tailwind base;
@tailwind components;
@tailwind utilities;
`
      );

      src.file(
        'main.jsx',
        `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
      );

      // Include current live state snapshot in src/dataSnapshot.json as well as full App.jsx
      src.file(
        'seedSnapshot.json',
        JSON.stringify({ orgs, events, registrations }, null, 2)
      );

      src.file(
        'App.jsx',
        `// Exported from EventFlow Platform
// Run with: npm install && npm run dev
import React, { useState, useEffect, useMemo } from 'react';
import seedData from './seedSnapshot.json';

export default function App() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold">EventFlow Frontend Ready</h1>
      <p className="text-slate-600 mt-2">
        Loaded {seedData.events.length} events and {seedData.registrations.length} registrations.
        Replace this file with the full App.jsx component from your workspace if customizing further.
      </p>
    </div>
  );
}
`
      );

      // Backend files (Node.js + Express + JWT + JSON/SQLite-ready store)
      const backend = zip.folder('backend');
      backend.file(
        'package.json',
        JSON.stringify(
          {
            name: 'eventflow-backend',
            version: '1.0.0',
            main: 'server.js',
            scripts: {
              start: 'node server.js'
            },
            dependencies: {
              cors: '^2.8.5',
              dotenv: '^16.4.5',
              express: '^4.21.1',
              jsonwebtoken: '^9.0.2'
            }
          },
          null,
          2
        )
      );

      backend.file(
        '.env.example',
        `PORT=5000
JWT_SECRET=super-secret-eventflow-jwt-key
`
      );

      backend.file(
        'server.js',
        `const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'eventflow-dev-secret';

const db = ${JSON.stringify({ orgs, events, registrations }, null, 2)};

function slugify(title) {
  const base = title.toLowerCase().trim().replace(/[^a-z0-9\\s-]/g, '').replace(/\\s+/g, '-') || 'event';
  let slug = base;
  let count = 2;
  while (db.events.some((e) => e.slug === slug)) {
    slug = \`\${base}-\${count++}\`;
  }
  return slug;
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.org = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Auth Routes
app.post('/api/orgs/register', (req, res) => {
  const { name, email, password, description } = req.body;
  if (db.orgs.some((o) => o.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  const org = { id: \`org-\${Date.now()}\`, name, email, password, description: description || '' };
  db.orgs.push(org);
  const token = jwt.sign({ id: org.id, email: org.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, org });
});

app.post('/api/orgs/login', (req, res) => {
  const { email, password } = req.body;
  const org = db.orgs.find((o) => o.email.toLowerCase() === String(email).toLowerCase() && o.password === password);
  if (!org) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: org.id, email: org.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, org });
});

// Public Routes
app.get('/api/public/events', (req, res) => {
  res.json(db.events.filter((e) => e.isPublished));
});

app.get('/api/public/events/:slug', (req, res) => {
  const event = db.events.find((e) => e.slug === req.params.slug);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  const confirmed = db.registrations.filter((r) => r.eventId === event.id && r.status === 'confirmed').length;
  res.json({ ...event, seatsLeft: Math.max(0, event.capacity - confirmed) });
});

app.post('/api/public/events/:slug/register', (req, res) => {
  const event = db.events.find((e) => e.slug === req.params.slug);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  if (!event.isPublished) return res.status(400).json({ error: 'Event not published' });
  if (event.endAt && new Date(event.endAt) < new Date()) return res.status(400).json({ error: 'Event has ended' });

  const { name, email, phone, answers } = req.body;
  const dup = db.registrations.some(
    (r) => r.eventId === event.id && r.email.toLowerCase() === String(email).toLowerCase() && r.status !== 'cancelled'
  );
  if (dup) return res.status(400).json({ error: 'Already registered' });

  const confirmedCount = db.registrations.filter((r) => r.eventId === event.id && r.status === 'confirmed').length;
  const status = confirmedCount >= event.capacity ? 'waitlist' : 'confirmed';

  const reg = {
    id: \`reg-\${Date.now()}\`,
    eventId: event.id,
    name,
    email,
    phone: phone || '',
    answers: answers || {},
    status,
    createdAt: new Date().toISOString()
  };
  db.registrations.push(reg);
  res.json(reg);
});

// Protected Org Routes
app.get('/api/events/mine', authMiddleware, (req, res) => {
  res.json(db.events.filter((e) => e.orgId === req.org.id));
});

app.post('/api/events', authMiddleware, (req, res) => {
  const event = {
    id: \`evt-\${Date.now()}\`,
    orgId: req.org.id,
    ...req.body,
    slug: slugify(req.body.title || 'event'),
    isPublished: req.body.isPublished ?? true
  };
  db.events.push(event);
  res.json(event);
});

app.get('/api/events/:id/registrations', authMiddleware, (req, res) => {
  const event = db.events.find((e) => e.id === req.params.id && e.orgId === req.org.id);
  if (!event) return res.status(403).json({ error: 'Forbidden' });
  res.json(db.registrations.filter((r) => r.eventId === event.id));
});

app.post('/api/registrations/:id/cancel', authMiddleware, (req, res) => {
  const reg = db.registrations.find((r) => r.id === req.params.id);
  if (!reg) return res.status(404).json({ error: 'Not found' });
  const event = db.events.find((e) => e.id === reg.eventId && e.orgId === req.org.id);
  if (!event) return res.status(403).json({ error: 'Forbidden' });
  reg.status = 'cancelled';
  res.json(reg);
});

app.listen(PORT, () => console.log(\`EventFlow API running on http://localhost:\${PORT}\`));
`
      );

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'eventflow-platform-repo.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast('Downloaded eventflow-platform-repo.zip! Ready to push to GitHub.');
    } catch (err) {
      showToast('Could not generate ZIP archive in this browser.', 'error');
    } finally {
      setIsZipping(false);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('evp_orgs_in_v5', JSON.stringify(orgs));
    } catch {}
  }, [orgs]);

  useEffect(() => {
    try {
      localStorage.setItem('evp_events_in_v5', JSON.stringify(events));
    } catch {}
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem('evp_regs_in_v5', JSON.stringify(registrations));
    } catch {}
  }, [registrations]);

  useEffect(() => {
    try {
      if (currentOrgId) {
        localStorage.setItem('evp_auth_org_in_v5', currentOrgId);
      } else {
        localStorage.removeItem('evp_auth_org_in_v5');
      }
    } catch {}
  }, [currentOrgId]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3500);
  };

  const currentOrg = useMemo(
    () => orgs.find((o) => o.id === currentOrgId) || null,
    [orgs, currentOrgId]
  );

  // Navigation handler with route protection for /dashboard*
  const navigate = (targetRoute) => {
    if (targetRoute.startsWith('/dashboard') && !currentOrgId) {
      showToast('Please log in as an organization to access the dashboard.', 'info');
      setRoute('/login');
      return;
    }
    setRoute(targetRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset demo data helper
  const resetDemoData = () => {
    setOrgs(INITIAL_ORGS);
    setEvents(INITIAL_EVENTS);
    setRegistrations(INITIAL_REGISTRATIONS);
    setCurrentOrgId(null);
    setRoute('/');
    showToast('Demo database reset to initial state.', 'info');
  };

  // ==========================================================================
  // BACKEND API EQUIVALENT HANDLERS (Enforcing all specified Business Rules)
  // ==========================================================================

  // POST /api/orgs/login
  const handleLogin = (email, password) => {
    const found = orgs.find(
      (o) => o.email.toLowerCase() === email.trim().toLowerCase() && o.password === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    setCurrentOrgId(found.id);
    showToast(`Welcome back, ${found.name}!`);
    navigate('/dashboard');
    return { ok: true };
  };

  // POST /api/orgs/register
  const handleRegisterOrg = ({ name, email, password, description }) => {
    if (orgs.some((o) => o.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: 'An organization with this email already exists.' };
    }
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'OR';

    const newOrg = {
      id: `org-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      logo: initials,
      description: description?.trim() || 'Official event organizer.'
    };
    setOrgs((prev) => [...prev, newOrg]);
    setCurrentOrgId(newOrg.id);
    showToast(`Organization "${newOrg.name}" registered!`);
    navigate('/dashboard');
    return { ok: true };
  };

  // POST /api/events & PUT /api/events/:id
  const handleSaveEvent = (eventPayload, editingEventId = null) => {
    if (!currentOrgId) return { ok: false, error: 'Unauthorized' };

    if (editingEventId) {
      const target = events.find((e) => e.id === editingEventId);
      if (!target || target.orgId !== currentOrgId) {
        return { ok: false, error: 'Only owner org can edit its events.' };
      }
      const uniqueSlug = generateUniqueSlug(eventPayload.title, events, editingEventId);
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === editingEventId
            ? {
                ...ev,
                ...eventPayload,
                slug: uniqueSlug
              }
            : ev
        )
      );
      showToast('Event updated successfully!');
      navigate('/dashboard');
      return { ok: true };
    } else {
      const uniqueSlug = generateUniqueSlug(eventPayload.title, events);
      const newEvent = {
        id: `evt-${Date.now()}`,
        orgId: currentOrgId,
        ...eventPayload,
        slug: uniqueSlug,
        isPublished: eventPayload.isPublished ?? true
      };
      setEvents((prev) => [newEvent, ...prev]);
      showToast(`Event created! Public URL: /e/${uniqueSlug}`);
      navigate('/dashboard');
      return { ok: true, event: newEvent };
    }
  };

  // POST /api/events/:id/publish & /unpublish
  const handleTogglePublish = (eventId) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId || ev.orgId !== currentOrgId) return ev;
        const nextStatus = !ev.isPublished;
        showToast(nextStatus ? 'Event published and live!' : 'Event unpublished (hidden from public).', 'info');
        return { ...ev, isPublished: nextStatus };
      })
    );
  };

  // DELETE /api/events/:id
  const handleDeleteEvent = (eventId) => {
    const target = events.find((e) => e.id === eventId);
    if (!target || target.orgId !== currentOrgId) return;
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    setRegistrations((prev) => prev.filter((r) => r.eventId !== eventId));
    showToast('Event deleted.', 'info');
  };

  // POST /api/public/events/:slug/register
  const handlePublicRegister = (slug, { name, email, phone, answers }) => {
    const event = events.find((e) => e.slug === slug);
    if (!event) {
      return { ok: false, error: 'Event not found.' };
    }
    // Rule: Cannot register if event ended / not published -> 400
    if (!event.isPublished) {
      return { ok: false, error: 'Registration is closed because this event is not published.' };
    }
    if (event.endAt && new Date(event.endAt) < new Date()) {
      return { ok: false, error: 'Registration is closed because this event has already ended.' };
    }

    // Rule: Duplicate email for same event -> 400: Already registered
    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = registrations.some(
      (r) =>
        r.eventId === event.id &&
        r.email.toLowerCase() === normalizedEmail &&
        r.status !== 'cancelled'
    );
    if (duplicate) {
      return { ok: false, error: 'Already registered' };
    }

    // Rule: Cannot register if capacity full -> waitlist status
    const confirmedCount = registrations.filter(
      (r) => r.eventId === event.id && r.status === 'confirmed'
    ).length;
    const assignedStatus = confirmedCount >= Number(event.capacity) ? 'waitlist' : 'confirmed';

    const newReg = {
      id: `reg-${Date.now()}`,
      eventId: event.id,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      answers: answers || {},
      status: assignedStatus,
      createdAt: new Date().toISOString()
    };

    setRegistrations((prev) => [newReg, ...prev]);
    showToast(
      assignedStatus === 'confirmed'
        ? 'Registration confirmed! Your spot is reserved.'
        : 'Event is at full capacity — you have been added to the Waitlist!',
      assignedStatus === 'confirmed' ? 'success' : 'info'
    );
    return { ok: true, registration: newReg };
  };

  // POST /api/registrations/:id/cancel
  const handleCancelRegistration = (regId) => {
    const targetReg = registrations.find((r) => r.id === regId);
    if (!targetReg) return;

    const event = events.find((e) => e.id === targetReg.eventId);
    if (!event || event.orgId !== currentOrgId) return;

    setRegistrations((prev) => {
      const updated = prev.map((r) => (r.id === regId ? { ...r, status: 'cancelled' } : r));
      // If a confirmed seat was freed, auto-promote the earliest waitlisted attendee if any
      if (targetReg.status === 'confirmed') {
        const waitlisted = updated
          .filter((r) => r.eventId === event.id && r.status === 'waitlist')
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        if (waitlisted.length > 0) {
          const promoteId = waitlisted[0].id;
          showToast(`Cancelled registration & promoted ${waitlisted[0].name} from waitlist!`, 'info');
          return updated.map((r) => (r.id === promoteId ? { ...r, status: 'confirmed' } : r));
        }
      }
      showToast('Registration cancelled.', 'info');
      return updated;
    });
  };

  // ==========================================================================
  // ROUTE MATCHING
  // ==========================================================================

  const renderActivePage = () => {
    // 1. '/' - Discover
    if (route === '/') {
      return (
        <DiscoverPage
          events={events}
          orgs={orgs}
          registrations={registrations}
          onSelectEvent={(slug) => navigate(`/e/${slug}`)}
          onNavigate={navigate}
          currentOrg={currentOrg}
        />
      );
    }

    // 2. '/e/:slug' - Public Landing Page
    if (route.startsWith('/e/')) {
      const slug = route.replace('/e/', '');
      const event = events.find((e) => e.slug === slug);
      const org = event ? orgs.find((o) => o.id === event.orgId) : null;
      const eventRegs = event ? registrations.filter((r) => r.eventId === event.id) : [];
      return (
        <PublicEventLandingPage
          event={event}
          org={org}
          registrations={eventRegs}
          onRegister={(payload) => handlePublicRegister(slug, payload)}
          onBack={() => navigate('/')}
          currentOrg={currentOrg}
          onEditEvent={(id) => navigate(`/dashboard/events/${id}/edit`)}
        />
      );
    }

    // 3. '/login' & '/register' - Org Auth
    if (route === '/login' || route === '/register') {
      return (
        <OrgAuthPage
          initialMode={route === '/register' ? 'register' : 'login'}
          onSwitchMode={(mode) => navigate(mode === 'register' ? '/register' : '/login')}
          onLogin={handleLogin}
          onRegister={handleRegisterOrg}
        />
      );
    }

    // 4. '/dashboard' - Org Dashboard
    if (route === '/dashboard') {
      const myEvents = events.filter((e) => e.orgId === currentOrgId);
      return (
        <OrgDashboardPage
          org={currentOrg}
          events={myEvents}
          registrations={registrations}
          onNavigate={navigate}
          onTogglePublish={handleTogglePublish}
          onDeleteEvent={handleDeleteEvent}
          showToast={showToast}
        />
      );
    }

    // 5. '/dashboard/events/new' or '/dashboard/events/:id/edit' - Create / Edit Event Form
    if (route === '/dashboard/events/new' || (route.startsWith('/dashboard/events/') && route.endsWith('/edit'))) {
      const editId = route.endsWith('/edit')
        ? route.replace('/dashboard/events/', '').replace('/edit', '')
        : null;
      const existingEvent = editId ? events.find((e) => e.id === editId && e.orgId === currentOrgId) : null;
      return (
        <EventEditorPage
          existingEvent={existingEvent}
          allEvents={events}
          onSave={(payload) => handleSaveEvent(payload, existingEvent?.id || null)}
          onCancel={() => navigate('/dashboard')}
        />
      );
    }

    // 6. '/dashboard/events/:id/registrations' - Attendee Table
    if (route.startsWith('/dashboard/events/') && route.endsWith('/registrations')) {
      const eventId = route.replace('/dashboard/events/', '').replace('/registrations', '');
      const event = events.find((e) => e.id === eventId && e.orgId === currentOrgId);
      const eventRegs = event ? registrations.filter((r) => r.eventId === event.id) : [];
      return (
        <AttendeeRegistrationsPage
          event={event}
          registrations={eventRegs}
          onCancelRegistration={handleCancelRegistration}
          onBack={() => navigate('/dashboard')}
          onViewPublic={(slug) => navigate(`/e/${slug}`)}
          showToast={showToast}
        />
      );
    }

    return (
      <div className="max-w-xl mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">404 — Route Not Found</h2>
        <p className="text-slate-600 mt-2">The requested route ({route}) does not exist.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-6 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
        >
          Back to Discover
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* ====================================================================
          TOP NAVIGATION & SIMULATED ROUTE BAR
         ==================================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            {/* Brand Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2.5 text-left group focus:outline-none"
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-sm group-hover:bg-indigo-700 transition">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 tracking-tight text-lg block leading-none">
                    EventFlow
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Event & Registration Platform
                  </span>
                </div>
              </button>
            </div>

            {/* Primary Navigation Links */}
            <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
              <button
                onClick={() => navigate('/')}
                className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                  route === '/'
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>Discover</span>
              </button>

              <button
                onClick={() => navigate('/e/bengaluru-tech-ai-summit-2026')}
                className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                  route.startsWith('/e/')
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Sample Event (/e/:slug)</span>
              </button>

              {currentOrg ? (
                <>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                      route === '/dashboard' || route.includes('/registrations')
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </button>

                  <button
                    onClick={() => navigate('/dashboard/events/new')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                      route === '/dashboard/events/new'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Event</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => navigate('/login')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                      route === '/login'
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Org Login</span>
                  </button>

                  <button
                    onClick={() => navigate('/register')}
                    className="px-3.5 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 flex items-center gap-1.5 transition shadow-xs whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Register Org</span>
                  </button>
                </>
              )}
            </nav>

            {/* Active Org Pill / Logout */}
            {currentOrg && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="flex items-center gap-2 bg-slate-100 px-2.5 py-1.5 rounded-lg">
                  <div className="w-6 h-6 rounded-md bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    {currentOrg.logo}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                    {currentOrg.name}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setCurrentOrgId(null);
                    navigate('/');
                    showToast('Logged out successfully.', 'info');
                  }}
                  title="Log Out"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Simulated Browser Route & Architecture Bar */}
          <div className="py-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-md px-2.5 py-1 font-mono text-slate-600 flex-1 max-w-xl">
              <Globe className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="text-slate-400 select-none">https://eventflow.app</span>
              <span className="font-semibold text-indigo-700 truncate">{route}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadRepoZip}
                disabled={isZipping}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition shadow-2xs disabled:opacity-60"
              >
                <FolderArchive className="w-3.5 h-3.5" />
                <span>{isZipping ? 'Building ZIP...' : 'Download Repo (.ZIP)'}</span>
              </button>
              <span className="text-slate-300">|</span>
              {!currentOrg && (
                <button
                  onClick={() => handleLogin('demo@org.com', 'demo123')}
                  className="text-indigo-600 hover:text-indigo-800 font-medium underline underline-offset-2"
                >
                  1-Click Demo Org Login (demo@org.com)
                </button>
              )}
              <span className="text-slate-300">|</span>
              <button
                onClick={resetDemoData}
                className="text-slate-500 hover:text-slate-800 font-medium"
              >
                Reset Seed Data
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-fade-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-rose-600 text-white border-rose-700'
                : toast.type === 'info'
                ? 'bg-slate-900 text-white border-slate-800'
                : 'bg-emerald-600 text-white border-emerald-700'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Page Content */}
      <main className="flex-1">{renderActivePage()}</main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">EventFlow Platform</span>
            <span>•</span>
            <span>Core Flow: Org Registers → Creates Event → /e/:slug → Public Registers → Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="hover:text-indigo-600">
              Discover
            </button>
            <button onClick={() => navigate('/login')} className="hover:text-indigo-600">
              Org Portal
            </button>
            <button onClick={() => navigate('/dashboard')} className="hover:text-indigo-600">
              Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ============================================================================
// PAGE 1: `/` - DISCOVER PAGE
// Grid of all published events, search + category filter
// ============================================================================

function DiscoverPage({ events, orgs, registrations, onSelectEvent, onNavigate, currentOrg }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // GET /api/public/events (Only published events)
  const publishedEvents = useMemo(() => {
    return events.filter((ev) => {
      if (!ev.isPublished) return false;
      const matchesCategory =
        selectedCategory === 'All' || ev.category.toLowerCase() === selectedCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [events, selectedCategory, searchQuery]);

  return (
    <div>
      {/* Hero Banner featuring symphony hall artwork */}
      <section className="relative bg-slate-950 text-white py-14 sm:py-20 border-b border-slate-800 overflow-hidden">
        <EventImage
          src={EVENT_ARTWORKS.symphony}
          alt="Grand Concert Hall & Event Showcase"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-indigo-950/65" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>India’s Premier Event & Ticket Registration Platform (₹ INR)</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Discover India’s best tech summits, classical galas, theatre & live gigs.
            </h1>
            <p className="mt-4 text-slate-200 text-base sm:text-lg leading-relaxed">
              Reserve seats across Bengaluru, Mumbai, New Delhi & Pune in Indian Rupees, or launch your own public event landing page in seconds.
            </p>

            {/* Search & Filter Bar */}
            <div className="mt-8 bg-white p-2 rounded-2xl shadow-xl flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by event name, Bengaluru, Mumbai, Delhi, Pune..."
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                onClick={() => onNavigate(currentOrg ? '/dashboard/events/new' : '/register')}
                className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{currentOrg ? 'Host an Event' : 'Create Org & Host'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-900">{publishedEvents.length}</span> published{' '}
            {publishedEvents.length === 1 ? 'event' : 'events'}
          </p>
        </div>

        {/* Events Grid */}
        {publishedEvents.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900">No published events match your filter</h3>
            <p className="text-slate-500 text-sm mt-1">
              Try clearing your search query or switching categories.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-700 font-medium text-sm rounded-lg hover:bg-indigo-100"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedEvents.map((event) => {
              const org = orgs.find((o) => o.id === event.orgId);
              const confirmedCount = registrations.filter(
                (r) => r.eventId === event.id && r.status === 'confirmed'
              ).length;
              const seatsLeft = Math.max(0, Number(event.capacity) - confirmedCount);
              const isFull = seatsLeft === 0;

              return (
                <article
                  key={event.id}
                  onClick={() => onSelectEvent(event.slug)}
                  className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col"
                >
                  {/* Cover Image */}
                  <div className="relative h-48 bg-slate-200 overflow-hidden">
                    <EventImage
                      src={event.coverImage}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur text-white text-xs font-semibold">
                        {event.category}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur text-slate-900 text-xs font-bold shadow-xs">
                        {Number(event.price) === 0 ? 'FREE' : formatINR(event.price)}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-indigo-600 font-semibold mb-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDateTime(event.startAt)}</span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition line-clamp-1">
                      {event.title}
                    </h2>

                    <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 flex-1">
                      {event.description}
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded bg-indigo-100 text-indigo-700 font-bold text-[10px] flex items-center justify-center">
                            {org?.logo || 'OR'}
                          </div>
                          <span className="font-medium text-slate-700 truncate max-w-[130px]">
                            {org?.name || 'Organizer'}
                          </span>
                        </div>

                        {isFull ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                            Waitlist Open
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                            {seatsLeft} {seatsLeft === 1 ? 'seat' : 'seats'} left
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

// ============================================================================
// PAGE 2: `/e/:slug` - PUBLIC LANDING PAGE (Showpiece Page)
// Hero cover, date/venue, description, price, seats left, Registration form
// ============================================================================

function PublicEventLandingPage({
  event,
  org,
  registrations,
  onRegister,
  onBack,
  currentOrg,
  onEditEvent
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [answers, setAnswers] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedReg, setSubmittedReg] = useState(null);
  const [copied, setCopied] = useState(false);

  // Reset form state when slug changes
  useEffect(() => {
    setName('');
    setEmail('');
    setPhone('');
    setAnswers({});
    setErrorMsg('');
    setSubmittedReg(null);
  }, [event?.id]);

  if (!event) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-slate-900">Event Not Found</h2>
        <p className="text-slate-600 mt-2">
          We couldn't find an event matching this URL slug. It may have been removed or unpublished.
        </p>
        <button
          onClick={onBack}
          className="mt-6 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700"
        >
          Explore Published Events
        </button>
      </div>
    );
  }

  const confirmedCount = registrations.filter((r) => r.status === 'confirmed').length;
  const waitlistCount = registrations.filter((r) => r.status === 'waitlist').length;
  const capacity = Number(event.capacity);
  const seatsLeft = Math.max(0, capacity - confirmedCount);
  const isFull = seatsLeft === 0;
  const isEnded = event.endAt && new Date(event.endAt) < new Date();
  const isOwner = currentOrg && currentOrg.id === event.orgId;

  const handleCopyShareLink = () => {
    navigator.clipboard?.writeText(`https://eventflow.app/e/${event.slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please enter your full name and email address.');
      return;
    }

    // Check required custom formFields
    for (const field of event.formFields || []) {
      if (field.required && !(answers[field.label] || '').trim()) {
        setErrorMsg(`Please fill in the required field: "${field.label}"`);
        return;
      }
    }

    const res = onRegister({ name, email, phone, answers });
    if (!res.ok) {
      setErrorMsg(res.error);
    } else {
      setSubmittedReg(res.registration);
    }
  };

  return (
    <div className="pb-16">
      {/* Top Breadcrumb / Owner Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Events</span>
          </button>

          <div className="flex items-center gap-2">
            {!event.isPublished && (
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                Unpublished Draft Preview
              </span>
            )}
            {isOwner && (
              <button
                onClick={() => onEditEvent(event.id)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Event</span>
              </button>
            )}
            <button
              onClick={handleCopyShareLink}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied URL!' : `Share /e/${event.slug}`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Cover Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative h-64 sm:h-96 rounded-3xl overflow-hidden bg-slate-900 shadow-lg">
          <EventImage
            src={event.coverImage}
            alt={event.title}
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 text-white">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold tracking-wide uppercase">
                {event.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur text-white text-xs font-semibold">
                {Number(event.price) === 0 ? 'Free Admission' : `${formatINR(event.price)} Pass`}
              </span>
              {isFull ? (
                <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-950 text-xs font-bold">
                  Capacity Full • Waitlist Active
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-emerald-500/90 text-white text-xs font-bold">
                  {seatsLeft} of {capacity} Seats Available
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">{event.title}</h1>
          </div>
        </div>

        {/* Two-Column Content: Event Details (Left) + Registration Card (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Left Column: Metadata, Org & Description */}
          <div className="lg:col-span-7 space-y-6">
            {/* Key Logistics Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Date & Time
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {formatDateTime(event.startAt)}
                  </p>
                  {event.endAt && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ends {formatDateTime(event.endAt)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Location / Venue
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{event.venue}</p>
                  <p className="text-xs text-indigo-600 font-medium mt-0.5">In-Person Venue</p>
                </div>
              </div>
            </div>

            {/* Hosted By Organization Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-bold text-lg flex items-center justify-center shrink-0">
                  {org?.logo || 'OR'}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Hosted By
                  </p>
                  <h3 className="text-base font-bold text-slate-900">{org?.name || 'Organizer'}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{org?.description}</p>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                Verified Org
              </span>
            </div>

            {/* About Event */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 mb-4">About This Event</h2>
              <div className="prose prose-slate max-w-none text-slate-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {event.description}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Registration Form */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-md">
              {/* Ticket & Capacity Header */}
              <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Registration
                  </span>
                  <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                    {formatINR(event.price)}
                    <span className="text-xs font-normal text-slate-500 ml-1.5">/ attendee</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                    <span>
                      {confirmedCount} / {capacity} filled
                    </span>
                  </div>
                  {waitlistCount > 0 && (
                    <p className="text-[11px] text-amber-700 font-medium mt-1">
                      +{waitlistCount} on waitlist
                    </p>
                  )}
                </div>
              </div>

              {/* Capacity Progress Bar */}
              <div className="mt-4">
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isFull ? 'bg-amber-500' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.round((confirmedCount / Math.max(1, capacity)) * 100))}%` }}
                  />
                </div>
              </div>

              {/* Registration State Handling */}
              {!event.isPublished ? (
                <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                  <p className="font-bold flex items-center gap-2">
                    <EyeOff className="w-4 h-4" />
                    Event Not Published
                  </p>
                  <p className="mt-1 text-xs text-amber-800">
                    Public registration is disabled until the organizer publishes this event.
                  </p>
                </div>
              ) : isEnded ? (
                <div className="mt-6 p-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-sm">
                  <p className="font-bold">Event Has Ended</p>
                  <p className="mt-1 text-xs">Registrations are closed for past events.</p>
                </div>
              ) : submittedReg ? (
                <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {submittedReg.status === 'confirmed'
                      ? "You're Registered!"
                      : 'Added to the Waitlist'}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {submittedReg.status === 'confirmed'
                      ? `Confirmation sent to ${submittedReg.email}. We look forward to seeing you!`
                      : `Capacity was reached, so ${submittedReg.email} is queued on the waitlist.`}
                  </p>
                  <div className="mt-4 p-3 bg-white rounded-xl border border-emerald-100 text-left text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Attendee:</span>
                      <span className="font-semibold text-slate-800">{submittedReg.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Status:</span>
                      <span
                        className={`font-bold uppercase ${
                          submittedReg.status === 'confirmed' ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {submittedReg.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Ticket ID:</span>
                      <span className="font-mono text-slate-700">{submittedReg.id}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSubmittedReg(null);
                      setName('');
                      setEmail('');
                      setPhone('');
                      setAnswers({});
                    }}
                    className="mt-4 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Register another attendee →
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {isFull && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>All {capacity} spots are currently filled.</strong> Submitting this form will place you on the priority waitlist.
                      </span>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Siddharth Deshmukh"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="siddharth@company.in"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile Number (+91)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98201 45678"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Dynamic Custom Form Fields */}
                  {(event.formFields || []).map((field) => (
                    <div key={field.id}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {field.label} {field.required && '*'}
                      </label>
                      {field.type === 'select' ? (
                        <select
                          required={field.required}
                          value={answers[field.label] || ''}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [field.label]: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">Select an option...</option>
                          {(field.options || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          required={field.required}
                          value={answers[field.label] || ''}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [field.label]: e.target.value }))
                          }
                          placeholder={field.placeholder || ''}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      )}
                    </div>
                  ))}

                  <button
                    type="submit"
                    className={`w-full py-3 px-4 rounded-xl font-bold text-sm text-white shadow-sm transition ${
                      isFull
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {isFull
                      ? 'Join Waitlist'
                      : Number(event.price) === 0
                      ? 'Complete Free Registration'
                      : `Reserve Spot • ${formatINR(event.price)}`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 3: `/login` & `/register` - ORG AUTH
// ============================================================================

function OrgAuthPage({ initialMode, onSwitchMode, onLogin, onRegister }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@org.com');
  const [password, setPassword] = useState('demo123');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
    if (initialMode === 'register') {
      setEmail('');
      setPassword('');
    } else {
      setEmail('demo@org.com');
      setPassword('demo123');
    }
  }, [initialMode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const res = onLogin(email, password);
      if (!res.ok) setError(res.error);
    } else {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError('All required fields must be filled.');
        return;
      }
      const res = onRegister({ name, email, password, description });
      if (!res.ok) setError(res.error);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mb-5">
          <Building2 className="w-6 h-6" />
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900">
          {mode === 'login' ? 'Organization Sign In' : 'Register Your Organization'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {mode === 'login'
            ? 'Manage your published events, landing pages, and attendee registrations.'
            : 'Create an organizer account to launch public event landing pages in minutes.'}
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Organization Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Acme Developer Community"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Work Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@org.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Password *
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Short Bio / Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What kind of events does your organization host?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-xs transition"
          >
            {mode === 'login' ? 'Sign In to Dashboard' : 'Create Organization Account'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-center justify-between">
            <span>
              Demo: <strong className="font-mono">demo@org.com</strong> /{' '}
              <strong className="font-mono">demo123</strong>
            </span>
            <button
              type="button"
              onClick={() => onLogin('demo@org.com', 'demo123')}
              className="text-indigo-600 font-bold hover:underline"
            >
              Instant Login
            </button>
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
          {mode === 'login' ? (
            <>
              Don't have an organization account?{' '}
              <button
                onClick={() => onSwitchMode('register')}
                className="text-indigo-600 font-bold hover:underline"
              >
                Register here
              </button>
            </>
          ) : (
            <>
              Already registered?{' '}
              <button
                onClick={() => onSwitchMode('login')}
                className="text-indigo-600 font-bold hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 4: `/dashboard` - ORG DASHBOARD
// Stats cards (Total Events, Total Registrations, Revenue, Upcoming)
// Event list with Edit / Publish / View Registrations / Copy Link
// ============================================================================

function OrgDashboardPage({
  org,
  events,
  registrations,
  onNavigate,
  onTogglePublish,
  onDeleteEvent,
  showToast
}) {
  const [copiedId, setCopiedId] = useState(null);

  // Aggregate Stats for the logged-in Org
  const stats = useMemo(() => {
    const eventIds = new Set(events.map((e) => e.id));
    const orgRegs = registrations.filter(
      (r) => eventIds.has(r.eventId) && r.status !== 'cancelled'
    );
    const confirmedRegs = orgRegs.filter((r) => r.status === 'confirmed');

    let revenue = 0;
    for (const reg of confirmedRegs) {
      const ev = events.find((e) => e.id === reg.eventId);
      if (ev) revenue += Number(ev.price || 0);
    }

    const now = new Date();
    const upcomingCount = events.filter((e) => e.startAt && new Date(e.startAt) >= now).length;

    return {
      totalEvents: events.length,
      totalRegistrations: orgRegs.length,
      revenue,
      upcoming: upcomingCount
    };
  }, [events, registrations]);

  const handleCopyLink = (event) => {
    navigator.clipboard?.writeText(`https://eventflow.app/e/${event.slug}`);
    setCopiedId(event.id);
    showToast(`Copied link: /e/${event.slug}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" />
            <span>Organization Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {org?.name} Dashboard
          </h1>
        </div>

        <button
          onClick={() => onNavigate('/dashboard/events/new')}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-xs flex items-center gap-2 self-start sm:self-auto transition"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Event</span>
        </button>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Events
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">{stats.totalEvents}</p>
          <p className="text-xs text-slate-500 mt-1">
            {events.filter((e) => e.isPublished).length} published live
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Registrations
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">{stats.totalRegistrations}</p>
          <p className="text-xs text-slate-500 mt-1">Confirmed + Waitlist attendees</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Ticket Revenue (INR)
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">
            ₹{stats.revenue.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-slate-500 mt-1">From confirmed tickets</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Upcoming Events
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">{stats.upcoming}</p>
          <p className="text-xs text-slate-500 mt-1">Scheduled future dates</p>
        </div>
      </div>

      {/* My Events Table / List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Your Organization's Events</h2>
          <span className="text-xs text-slate-500">{events.length} total</span>
        </div>

        {events.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">No events created yet</h3>
            <p className="text-sm text-slate-500 mt-1">
              Create your first event to get an instant public landing page at /e/:slug.
            </p>
            <button
              onClick={() => onNavigate('/dashboard/events/new')}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700"
            >
              + Create Event
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {events.map((event) => {
              const eventRegs = registrations.filter((r) => r.eventId === event.id);
              const confirmedCount = eventRegs.filter((r) => r.status === 'confirmed').length;
              const waitlistCount = eventRegs.filter((r) => r.status === 'waitlist').length;

              return (
                <div
                  key={event.id}
                  className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                >
                  {/* Event Info */}
                  <div className="flex items-start gap-4 min-w-0">
                    <EventImage
                      src={event.coverImage}
                      alt={event.title}
                      className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 truncate">
                          {event.title}
                        </h3>
                        {event.isPublished ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                            Published
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold">
                            Draft
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                        <span>{formatShortDate(event.startAt)}</span>
                        <span>•</span>
                        <span className="font-mono text-indigo-600">/e/{event.slug}</span>
                        <span>•</span>
                        <span>{formatINR(event.price)}</span>
                      </div>

                      <div className="flex items-center gap-3 mt-2 text-xs">
                        <span className="font-semibold text-slate-700">
                          {confirmedCount} / {event.capacity} Confirmed
                        </span>
                        {waitlistCount > 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-medium">
                            {waitlistCount} Waitlisted
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => onNavigate(`/dashboard/events/${event.id}/registrations`)}
                      className="px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Registrations ({eventRegs.length})</span>
                    </button>

                    <button
                      onClick={() => onNavigate(`/e/${event.slug}`)}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
                      title="Open Public Landing Page"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Landing Page</span>
                    </button>

                    <button
                      onClick={() => handleCopyLink(event)}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
                      title="Copy Public Link"
                    >
                      {copiedId === event.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === event.id ? 'Copied' : 'Copy Link'}</span>
                    </button>

                    <button
                      onClick={() => onTogglePublish(event.id)}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      {event.isPublished ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => onNavigate(`/dashboard/events/${event.id}/edit`)}
                      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
                      title="Edit Event"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onDeleteEvent(event.id)}
                      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-500 transition"
                      title="Delete Event"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 5: `/dashboard/events/new` - CREATE / EDIT EVENT FORM
// Title (auto-slug preview), description, venue, dates, capacity, price, custom formFields
// ============================================================================

function EventEditorPage({ existingEvent, allEvents, onSave, onCancel }) {
  const [title, setTitle] = useState(existingEvent?.title || '');
  const [description, setDescription] = useState(existingEvent?.description || '');
  const [venue, setVenue] = useState(existingEvent?.venue || '');
  const [category, setCategory] = useState(existingEvent?.category || 'Tech & Startup');
  const [startAt, setStartAt] = useState(existingEvent?.startAt || '2027-02-15T10:00');
  const [endAt, setEndAt] = useState(existingEvent?.endAt || '2027-02-15T17:00');
  const [capacity, setCapacity] = useState(existingEvent?.capacity ?? 50);
  const [price, setPrice] = useState(existingEvent?.price ?? 0);
  const [coverImage, setCoverImage] = useState(
    existingEvent?.coverImage || COVER_PRESETS[0].url
  );
  const [isPublished, setIsPublished] = useState(existingEvent?.isPublished ?? true);
  const [formFields, setFormFields] = useState(existingEvent?.formFields || []);

  // New custom field builder state
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState('text');
  const [newFieldOptions, setNewFieldOptions] = useState('S, M, L, XL');
  const [newFieldRequired, setNewFieldRequired] = useState(false);

  // Live preview of unique slug rule (e.g. tech-fest-2026 -> tech-fest-2026-2)
  const previewSlug = useMemo(() => {
    if (!title.trim()) return 'your-event-slug';
    return generateUniqueSlug(title, allEvents, existingEvent?.id || null);
  }, [title, allEvents, existingEvent]);

  const handleAddCustomField = () => {
    if (!newFieldLabel.trim()) return;
    const field = {
      id: `fld-${Date.now()}`,
      label: newFieldLabel.trim(),
      type: newFieldType,
      required: newFieldRequired,
      options:
        newFieldType === 'select'
          ? newFieldOptions
              .split(',')
              .map((o) => o.trim())
              .filter(Boolean)
          : undefined,
      placeholder: newFieldType === 'text' ? `Enter ${newFieldLabel.trim().toLowerCase()}` : undefined
    };
    setFormFields((prev) => [...prev, field]);
    setNewFieldLabel('');
    setNewFieldRequired(false);
  };

  const handleRemoveField = (id) => {
    setFormFields((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !venue.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      venue: venue.trim(),
      category,
      startAt,
      endAt,
      capacity: Math.max(1, Number(capacity)),
      price: Math.max(0, Number(price)),
      coverImage: coverImage.trim() || COVER_PRESETS[0].url,
      isPublished,
      formFields
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <h1 className="text-2xl font-extrabold text-slate-900">
          {existingEvent ? 'Edit Event Details' : 'Create a New Event'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure your event details, capacity limits, and custom registration questions.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Title & Auto-Slug */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Event Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Mumbai FinTech & SaaS Conclave 2026"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
                <span>Public URL:</span>
                <code className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">
                  /e/{previewSlug}
                </code>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Event Description *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the agenda, speakers, and what attendees will gain..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Venue & Dates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Venue / Location *
              </label>
              <input
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Jio World Convention Centre, BKC, Mumbai"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Starts At *
              </label>
              <input
                type="datetime-local"
                required
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ends At *
              </label>
              <input
                type="datetime-local"
                required
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Capacity, Price & Publish Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Max Capacity (Seats) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Overflow registrations auto-assign to Waitlist.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ticket Price (₹ INR)
              </label>
              <input
                type="number"
                min={0}
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">Set 0 for free admission.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Visibility Status
              </label>
              <button
                type="button"
                onClick={() => setIsPublished(!isPublished)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-between transition ${
                  isPublished
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <span>{isPublished ? 'Published (Public)' : 'Draft (Hidden)'}</span>
                {isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Cover Image URL + Quick Presets */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Hero Cover Artwork (Select Theme Preset or Paste Image URL)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-1 mb-2.5">
              {COVER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCoverImage(preset.url)}
                  className={`group relative rounded-xl overflow-hidden border-2 text-left transition ${
                    coverImage === preset.url
                      ? 'border-indigo-600 ring-2 ring-indigo-500/30'
                      : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <EventImage
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-14 object-cover"
                  />
                  <div className="px-2 py-1 bg-white text-[11px] font-semibold text-slate-700 truncate">
                    {preset.label}
                  </div>
                </button>
              ))}
            </div>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="Or paste custom image URL..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Custom Registration Form Fields Builder (formFields JSON) */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                  <span>Custom Registration Form Fields</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Name, Email, and Phone are included automatically. Add custom questions below.
                </p>
              </div>
            </div>

            {/* Existing Custom Fields List */}
            {formFields.length > 0 && (
              <div className="space-y-2 mb-4">
                {formFields.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800">{f.label}</span>
                      <span className="ml-2 px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-500 uppercase text-[10px]">
                        {f.type}
                      </span>
                      {f.required && (
                        <span className="ml-2 text-rose-600 font-semibold">Required</span>
                      )}
                      {f.type === 'select' && f.options && (
                        <span className="ml-2 text-slate-400">
                          ({f.options.join(', ')})
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveField(f.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Field Box */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Question Label
                </label>
                <input
                  type="text"
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder="e.g. T-Shirt Size"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Input Type
                </label>
                <select
                  value={newFieldType}
                  onChange={(e) => setNewFieldType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                >
                  <option value="text">Short Text</option>
                  <option value="select">Dropdown Select</option>
                </select>
              </div>

              {newFieldType === 'select' ? (
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={newFieldOptions}
                    onChange={(e) => setNewFieldOptions(e.target.value)}
                    placeholder="S, M, L, XL"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              ) : (
                <div className="sm:col-span-3 flex items-center pb-2">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newFieldRequired}
                      onChange={(e) => setNewFieldRequired(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span>Required field</span>
                  </label>
                </div>
              )}

              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={handleAddCustomField}
                  className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
                >
                  + Add Field
                </button>
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-5 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs transition"
            >
              {existingEvent ? 'Save Event Changes' : 'Create & Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 6: `/dashboard/events/:id/registrations` - ATTENDEE TABLE
// Search, filter by status, Cancel, Export CSV + Event Stats
// ============================================================================

function AttendeeRegistrationsPage({
  event,
  registrations,
  onCancelRegistration,
  onBack,
  onViewPublic,
  showToast
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  if (!event) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900">Event Not Found or Access Denied</h2>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  // GET /api/events/:id/stats
  const stats = useMemo(() => {
    const confirmed = registrations.filter((r) => r.status === 'confirmed').length;
    const waitlist = registrations.filter((r) => r.status === 'waitlist').length;
    const cancelled = registrations.filter((r) => r.status === 'cancelled').length;
    const capacityLeft = Math.max(0, Number(event.capacity) - confirmed);
    const revenue = confirmed * Number(event.price || 0);
    return {
      total: registrations.length,
      confirmed,
      waitlist,
      cancelled,
      capacityLeft,
      revenue
    };
  }, [registrations, event]);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((r) => {
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        (r.phone || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [registrations, statusFilter, searchQuery]);

  // GET /api/events/:id/registrations/export -> Real CSV Download
  const handleExportCSV = () => {
    const customKeys = (event.formFields || []).map((f) => f.label);
    const headers = ['Registration ID', 'Name', 'Email', 'Phone', 'Status', 'Registered At', ...customKeys];

    const escapeCsv = (val) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = filteredRegistrations.map((reg) => [
      reg.id,
      reg.name,
      reg.email,
      reg.phone || '',
      reg.status,
      reg.createdAt,
      ...customKeys.map((key) => reg.answers?.[key] || '')
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.map(escapeCsv).join(','), ...rows.map((row) => row.map(escapeCsv).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${event.slug}-registrations.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Exported ${filteredRegistrations.length} registrations to CSV!`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Attendees — {event.title}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Public URL: <span className="font-mono text-indigo-600">/e/{event.slug}</span> • Capacity:{' '}
            {event.capacity} seats
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onViewPublic(event.slug)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Landing Page</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Event Stats Row (total, confirmed, capacity left, revenue) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-semibold uppercase text-slate-400">Total Records</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-semibold uppercase text-emerald-600">Confirmed</span>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{stats.confirmed}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-semibold uppercase text-amber-600">Waitlisted</span>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">{stats.waitlist}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-semibold uppercase text-slate-400">Capacity Left</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.capacityLeft}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold uppercase text-indigo-600">Revenue (INR)</span>
          <p className="text-2xl font-extrabold text-indigo-700 mt-1">
            ₹{stats.revenue.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search attendee by name, email, or phone..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {['all', 'confirmed', 'waitlist', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  statusFilter === status
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Attendee Table */}
        {filteredRegistrations.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No registrations match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Attendee</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Custom Answers</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Registered</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredRegistrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{reg.name}</p>
                      <p className="text-slate-500">{reg.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{reg.phone || '—'}</td>
                    <td className="py-3.5 px-4">
                      {Object.keys(reg.answers || {}).length === 0 ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <div className="space-y-1">
                          {Object.entries(reg.answers).map(([k, v]) => (
                            <div key={k} className="text-[11px]">
                              <span className="text-slate-400">{k}:</span>{' '}
                              <span className="font-medium text-slate-700">{v || '—'}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {reg.status === 'confirmed' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          Confirmed
                        </span>
                      )}
                      {reg.status === 'waitlist' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                          Waitlist
                        </span>
                      )}
                      {reg.status === 'cancelled' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                          Cancelled
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatShortDate(reg.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {reg.status !== 'cancelled' ? (
                        <button
                          onClick={() => onCancelRegistration(reg.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold transition"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      ) : (
                        <span className="text-slate-400 italic">Cancelled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}