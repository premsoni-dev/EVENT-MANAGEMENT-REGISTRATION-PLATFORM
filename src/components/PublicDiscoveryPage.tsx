import { ArrowRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HERO_BANNER_IMAGE } from '../data/seedData';
import type { EventCategory, PavilionEvent } from '../types/event';
import { formatCurrencyCents, formatEventDateRange, getRemainingCapacity } from '../utils/eventLogic';
import { CoverImage } from './CoverImage';

interface PublicDiscoveryPageProps {
  events: PavilionEvent[];
  loading: boolean;
  onOpenEvent: (slug: string) => void;
  onOpenDashboard: () => void;
}

const CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Conference',
  'Summit',
  'Workshop',
  'Salon',
  'Meetup',
];

export function PublicDiscoveryPage({
  events,
  loading,
  onOpenEvent,
  onOpenDashboard,
}: PublicDiscoveryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | EventCategory>('All');

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      if (selectedCategory !== 'All' && evt.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.city.toLowerCase().includes(q) ||
        evt.orgName.toLowerCase().includes(q) ||
        evt.tagline.toLowerCase().includes(q)
      );
    });
  }, [events, searchQuery, selectedCategory]);

  const scrollToEvents = () => {
    document.getElementById('live-events')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-blue-700 mb-3">
                Event Hosting &amp; Attendee Registration Platform
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08] text-balance">
                Publish event pages and run registrations from one desk.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Register your organization, configure ticket tiers and custom attendee questions,
                launch a dedicated landing page in minutes, and manage check-ins live at the door.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <span>Open Organizer Studio</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={scrollToEvents}
                  className="inline-flex items-center px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                >
                  Browse Published Events
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                <CoverImage
                  src={HERO_BANNER_IMAGE}
                  alt="Audience seated in a sunlit concrete and oak auditorium during a technology conference"
                  title="Pavilion Featured Summit"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column workflow summary strip placed in full-width row below hero split */}
          <div
            id="how-it-works"
            className="mt-12 pt-10 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            <div>
              <p className="font-mono text-xs font-medium text-blue-700">01.</p>
              <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                Register Organization
              </h2>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                Set up your organization profile, public URL handle, and isolated organizer contact settings.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-medium text-blue-700">02.</p>
              <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                Build Event &amp; Tiers
              </h2>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                Add speakers, timed agenda sessions, ticket pricing tiers, and custom registration questions.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-medium text-blue-700">03.</p>
              <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                Publish Landing Page
              </h2>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                Flip any draft live to generate a themed public landing page with instant QR ticket issuance.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-medium text-blue-700">04.</p>
              <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                Check-In &amp; Export
              </h2>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                Track attendance rate in real time, check in guests by ticket code, and export CSV rosters.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Public Events Directory */}
      <section id="live-events" className="max-w-7xl mx-auto px-6 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Published Events
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Select any live event landing page below to inspect the agenda and reserve a pass.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="event-search" className="sr-only">
                Search published events
              </label>
              <input
                id="event-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, city, or host..."
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
              />
            </div>

            <div
              role="group"
              aria-label="Filter events by category"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading && events.length === 0 ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-slate-200" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-32 bg-slate-200 rounded" />
                  <div className="h-6 w-4/5 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="mt-10 bg-white border border-slate-200 rounded-xl p-12 text-center">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              No matching published events
            </h3>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              Clear your search filter or publish a new event from the Organizer Studio.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Create an Event
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((evt) => {
              const remaining = getRemainingCapacity(evt);
              const lowestPrice = Math.min(...evt.tiers.map((t) => t.priceCents));
              const locationLabel =
                evt.locationType === 'online'
                  ? 'Online Livestream'
                  : evt.city || evt.venueName || 'In Person';

              return (
                <article
                  key={evt.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="aspect-video bg-slate-900 overflow-hidden">
                      <CoverImage
                        src={evt.coverImage}
                        alt={`${evt.title} venue photograph`}
                        title={evt.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6">
                      {/* Clean unboxed metadata line */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{evt.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{locationLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>Hosted by {evt.orgName}</span>
                      </div>

                      <h3 className="mt-2.5 font-display text-xl font-semibold text-slate-900 leading-snug">
                        {evt.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {evt.tagline || evt.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div className="text-xs text-slate-600 space-y-0.5 tabular-nums">
                      <div className="font-medium text-slate-900">
                        {formatEventDateRange(evt.startDate, evt.endDate, evt.timezone)}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-1.5">
                        <span>{lowestPrice === 0 ? 'Free pass available' : `From ${formatCurrencyCents(lowestPrice)}`}</span>
                        <span aria-hidden="true">·</span>
                        <span className={remaining <= 10 ? 'text-amber-700 font-medium' : ''}>
                          {remaining === 0 ? 'Sold out' : `${remaining} spots left`}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenEvent(evt.slug)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                    >
                      View Event
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-slate-900">Pavilion</span>
            <span aria-hidden="true">·</span>
            <span>Event Management &amp; Registration Platform</span>
          </div>
          <div>
            <span>© {new Date().getFullYear()} Pavilion Events</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
