import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  LogOut,
  Plus,
  QrCode,
  Search,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type {
  AccentColor,
  Organization,
  PavilionEvent,
  Registration,
  RegistrationStatus,
} from '../types/event';
import {
  computeDashboardMetrics,
  filterRegistrations,
  formatCurrencyCents,
  formatEventDateRange,
  getRemainingCapacity,
  LIMITS,
  registrationsToCsv,
  slugify,
  validateOrganizationInput,
  type ValidationErrors,
} from '../utils/eventLogic';
import { EventEditorForm } from './EventEditorForm';

type DashboardTab = 'overview' | 'events' | 'registrations' | 'checkin' | 'settings';

interface OrganizerDashboardProps {
  demoMode: boolean;
  userEmail: string;
  org: Organization;
  orgContactEmail: string;
  events: PavilionEvent[];
  registrations: Registration[];
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onExitDemo: () => void;
  onResetDemo: () => void;
  onSaveOrganization: (input: {
    name: string;
    slug: string;
    tagline: string;
    description: string;
    website: string;
    accentColor: AccentColor;
    contactEmail: string;
  }) => Promise<Organization>;
  onSaveEvent: (
    event: Omit<PavilionEvent, 'id' | 'orgId' | 'orgName' | 'ownerId' | 'registeredCount' | 'lastRegistrationId'> & {
      id?: string;
    },
  ) => Promise<PavilionEvent>;
  onUpdateEventStatus: (eventId: string, status: PavilionEvent['status']) => Promise<void>;
  onDeleteEvent: (eventId: string) => Promise<void>;
  onUpdateRegistrationStatus: (
    eventId: string,
    registrationId: string,
    status: RegistrationStatus,
  ) => Promise<void>;
  onOpenLandingPage: (slug: string) => void;
}

export function OrganizerDashboard({
  demoMode,
  userEmail,
  org,
  orgContactEmail,
  events,
  registrations,
  onSignInGoogle,
  onSignOut,
  onExitDemo,
  onResetDemo,
  onSaveOrganization,
  onSaveEvent,
  onUpdateEventStatus,
  onDeleteEvent,
  onUpdateRegistrationStatus,
  onOpenLandingPage,
}: OrganizerDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [editingEvent, setEditingEvent] = useState<PavilionEvent | null | undefined>(undefined);

  // Registrations filters
  const [regEventFilter, setRegEventFilter] = useState<string>('all');
  const [regStatusFilter, setRegStatusFilter] = useState<'all' | RegistrationStatus>('all');
  const [regSearch, setRegSearch] = useState('');

  // Check-in desk search
  const [checkInQuery, setCheckInQuery] = useState('');

  // Org settings state
  const [orgName, setOrgName] = useState(org.name);
  const [orgSlug, setOrgSlug] = useState(org.slug);
  const [orgEmail, setOrgEmail] = useState(orgContactEmail);
  const [orgTagline, setOrgTagline] = useState(org.tagline);
  const [orgDesc, setOrgDesc] = useState(org.description);
  const [orgWebsite, setOrgWebsite] = useState(org.website);
  const [orgAccent, setOrgAccent] = useState<AccentColor>(org.accentColor);
  const [orgErrors, setOrgErrors] = useState<ValidationErrors>({});
  const [orgSavedBanner, setOrgSavedBanner] = useState(false);

  useEffect(() => {
    setOrgName(org.name);
    setOrgSlug(org.slug);
    setOrgEmail(orgContactEmail);
    setOrgTagline(org.tagline);
    setOrgDesc(org.description);
    setOrgWebsite(org.website);
    setOrgAccent(org.accentColor);
  }, [org, orgContactEmail]);

  const metrics = useMemo(
    () => computeDashboardMetrics(events, registrations),
    [events, registrations],
  );

  const eventTitleMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const e of events) map[e.id] = e.title;
    return map;
  }, [events]);

  const filteredRegistrations = useMemo(
    () =>
      filterRegistrations(registrations, {
        eventId: regEventFilter,
        status: regStatusFilter,
        query: regSearch,
      }),
    [registrations, regEventFilter, regStatusFilter, regSearch],
  );

  const checkInCandidates = useMemo(
    () =>
      filterRegistrations(
        registrations.filter((r) => r.status !== 'cancelled'),
        { eventId: 'all', status: 'all', query: checkInQuery },
      ),
    [registrations, checkInQuery],
  );

  const handleExportCsv = () => {
    const csv = registrationsToCsv(filteredRegistrations, eventTitleMap);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${org.slug}-registrations.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveOrgSettings = async (e: FormEvent) => {
    e.preventDefault();
    setOrgSavedBanner(false);
    const validation = validateOrganizationInput({
      name: orgName,
      slug: orgSlug,
      contactEmail: orgEmail,
      tagline: orgTagline,
      description: orgDesc,
      website: orgWebsite,
    });
    setOrgErrors(validation);
    if (Object.keys(validation).length > 0) return;

    await onSaveOrganization({
      name: orgName,
      slug: orgSlug,
      tagline: orgTagline,
      description: orgDesc,
      website: orgWebsite,
      accentColor: orgAccent,
      contactEmail: orgEmail,
    });
    setOrgSavedBanner(true);
  };

  const navItems: Array<{ id: DashboardTab; label: string; icon: typeof BarChart3 }> = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'events', label: `Events (${events.length})`, icon: CalendarDays },
    { id: 'registrations', label: `Registrations (${registrations.length})`, icon: Users },
    { id: 'checkin', label: 'Check-In Desk', icon: QrCode },
    { id: 'settings', label: 'Organization', icon: Settings },
  ];

  const tabLabels: Record<DashboardTab, string> = {
    overview: 'Overview',
    events: 'Events',
    registrations: 'Registrations',
    checkin: 'Check-In Desk',
    settings: 'Organization Settings',
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Sidebar */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 flex flex-col justify-between">
        <div className="p-5">
          <div className="pb-4 border-b border-slate-100">
            <div className="text-xs font-medium text-slate-500">
              {demoMode ? 'Demo Organization' : 'Cloud Organization'}
            </div>
            <div className="mt-0.5 font-display text-base font-bold text-slate-900 truncate">
              {org.name}
            </div>
            <div className="text-xs font-mono text-slate-500 truncate">/{org.slug}</div>
          </div>

          <nav aria-label="Organizer dashboard sections" className="mt-4 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id && editingEvent === undefined;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setEditingEvent(undefined);
                    setActiveTab(item.id);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-5 border-t border-slate-100 space-y-2.5 text-xs">
          {demoMode ? (
            <>
              <p className="text-slate-500 leading-relaxed">
                Changes save locally in this browser. Sign in with Google to publish directly to Cloud Firestore.
              </p>
              <button
                type="button"
                onClick={() => void onSignInGoogle()}
                className="w-full px-3 py-2 font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Sign In with Google
              </button>
              <button
                type="button"
                onClick={onExitDemo}
                className="w-full px-3 py-1.5 font-medium text-slate-600 hover:text-slate-900"
              >
                Exit Demo Mode
              </button>
            </>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600 truncate">{userEmail}</span>
              <button
                type="button"
                onClick={() => void onSignOut()}
                aria-label="Sign out"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 max-w-6xl">
        {/* Top Workspace Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Organizer Studio / {editingEvent !== undefined ? (editingEvent ? 'Edit Event' : 'Create Event') : tabLabels[activeTab]}
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 tracking-tight">
              {editingEvent !== undefined
                ? editingEvent
                  ? editingEvent.title
                  : 'Create Event'
                : tabLabels[activeTab]}
            </h1>
          </div>

          {editingEvent === undefined && (
            <button
              type="button"
              onClick={() => setEditingEvent(null)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Create Event</span>
            </button>
          )}
        </div>

        {/* Event Editor Mode */}
        {editingEvent !== undefined ? (
          <div className="mt-6">
            <EventEditorForm
              initialEvent={editingEvent}
              onCancel={() => setEditingEvent(undefined)}
              onSave={async (payload) => {
                await onSaveEvent(payload);
                setEditingEvent(undefined);
                setActiveTab('events');
              }}
            />
          </div>
        ) : (
          <div className="mt-6 space-y-8">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs font-medium text-slate-500">Published Events</div>
                    <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                      {metrics.publishedEvents}
                      <span className="text-sm font-normal text-slate-500 ml-1.5">
                        / {metrics.totalEvents} total
                      </span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs font-medium text-slate-500">Active Registrations</div>
                    <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                      {metrics.totalRegistrations}
                      <span className="text-sm font-normal text-slate-500 ml-1.5">
                        ({metrics.totalTicketsSold} passes)
                      </span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs font-medium text-slate-500">Door Check-In Rate</div>
                    <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                      {metrics.checkInRatePercent}%
                      <span className="text-sm font-normal text-slate-500 ml-1.5">
                        ({metrics.checkedInTickets} checked in)
                      </span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs font-medium text-slate-500">Ticket Revenue</div>
                    <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                      {formatCurrencyCents(metrics.totalRevenueCents)}
                    </div>
                  </div>
                </div>

                {/* Events Snapshot Table */}
                <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Your Events
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('events')}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Manage All Events
                    </button>
                  </div>
                  {events.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-600">
                      No events created yet. Click Create Event to build your first landing page.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                            <th className="py-3 px-6">Event</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Registered</th>
                            <th className="py-3 px-6 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                          {events.slice(0, 5).map((evt) => (
                            <tr key={evt.id} className="hover:bg-slate-50/70">
                              <td className="py-3 px-6">
                                <div className="font-semibold text-slate-900">{evt.title}</div>
                                <div className="text-xs text-slate-500 tabular-nums">
                                  {formatEventDateRange(evt.startDate, evt.endDate, evt.timezone)}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-xs font-semibold capitalize">
                                <span
                                  className={
                                    evt.status === 'published'
                                      ? 'text-emerald-700'
                                      : evt.status === 'draft'
                                        ? 'text-amber-700'
                                        : 'text-slate-500'
                                  }
                                >
                                  {evt.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                                {evt.registeredCount} / {evt.capacity}
                              </td>
                              <td className="py-3 px-6 text-right">
                                <button
                                  type="button"
                                  onClick={() => onOpenLandingPage(evt.slug)}
                                  className="text-xs font-semibold text-blue-700 hover:underline"
                                >
                                  Open Page
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}

            {/* EVENTS TAB */}
            {activeTab === 'events' && (
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {events.length === 0 ? (
                  <div className="p-12 text-center">
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      No events yet
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Create an event to customize its landing page and collect registrations.
                    </p>
                    <button
                      type="button"
                      onClick={() => setEditingEvent(null)}
                      className="mt-5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                    >
                      Create First Event
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                          <th className="py-3 px-6">Event &amp; URL</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Spots Filled</th>
                          <th className="py-3 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {events.map((evt) => {
                          const remaining = getRemainingCapacity(evt);
                          return (
                            <tr key={evt.id} className="hover:bg-slate-50/70">
                              <td className="py-3.5 px-6">
                                <div className="font-semibold text-slate-900">{evt.title}</div>
                                <div className="text-xs font-mono text-slate-500">/e/{evt.slug}</div>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-slate-600">{evt.category}</td>
                              <td className="py-3.5 px-4 text-xs font-semibold capitalize">
                                <span
                                  className={
                                    evt.status === 'published'
                                      ? 'text-emerald-700'
                                      : evt.status === 'draft'
                                        ? 'text-amber-700'
                                        : 'text-slate-500'
                                  }
                                >
                                  {evt.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                                {evt.registeredCount} / {evt.capacity} ({remaining} left)
                              </td>
                              <td className="py-3.5 px-6">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onOpenLandingPage(evt.slug)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded hover:bg-slate-200"
                                  >
                                    <span>View Page</span>
                                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingEvent(evt)}
                                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded hover:bg-slate-200"
                                  >
                                    Edit
                                  </button>
                                  {evt.status !== 'archived' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void onUpdateEventStatus(
                                          evt.id,
                                          evt.status === 'published' ? 'draft' : 'published',
                                        )
                                      }
                                      className={`px-2.5 py-1.5 text-xs font-semibold rounded ${
                                        evt.status === 'published'
                                          ? 'text-amber-800 bg-amber-50 hover:bg-amber-100'
                                          : 'text-white bg-blue-700 hover:bg-blue-800'
                                      }`}
                                    >
                                      {evt.status === 'published' ? 'Unpublish' : 'Publish'}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    aria-label={`Delete ${evt.title}`}
                                    onClick={() => void onDeleteEvent(evt.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-700 rounded"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* REGISTRATIONS TAB */}
            {activeTab === 'registrations' && (
              <section className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <label htmlFor="reg-table-search" className="sr-only">
                        Search registrations
                      </label>
                      <input
                        id="reg-table-search"
                        type="search"
                        value={regSearch}
                        onChange={(e) => setRegSearch(e.target.value)}
                        placeholder="Search name, email, or code..."
                        className="pl-9 pr-3 py-1.5 text-sm border border-slate-300 rounded-lg w-60 focus:outline-none focus:border-blue-700"
                      />
                    </div>

                    <label htmlFor="reg-event-filter" className="sr-only">
                      Filter by event
                    </label>
                    <select
                      id="reg-event-filter"
                      value={regEventFilter}
                      onChange={(e) => setRegEventFilter(e.target.value)}
                      className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="all">All Events</option>
                      {events.map((evt) => (
                        <option key={evt.id} value={evt.id}>
                          {evt.title}
                        </option>
                      ))}
                    </select>

                    <label htmlFor="reg-status-filter" className="sr-only">
                      Filter by registration status
                    </label>
                    <select
                      id="reg-status-filter"
                      value={regStatusFilter}
                      onChange={(e) =>
                        setRegStatusFilter(e.target.value as 'all' | RegistrationStatus)
                      }
                      className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="all">All Statuses</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="checked_in">Checked In</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredRegistrations.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-40"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  {filteredRegistrations.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-600">
                      No attendee registrations match your current filters.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                            <th className="py-3 px-4 whitespace-nowrap">Ticket Code</th>
                            <th className="py-3 px-3">Attendee</th>
                            <th className="py-3 px-3">Event</th>
                            <th className="py-3 px-3">Tier</th>
                            <th className="py-3 px-3 text-right">Total</th>
                            <th className="py-3 px-3">Status</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                          {filteredRegistrations.map((reg) => (
                            <tr key={reg.id} className="hover:bg-slate-50/70">
                              <td className="py-2.5 px-4 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                                {reg.ticketCode}
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="font-medium text-slate-900">{reg.fullName}</div>
                                <div className="text-xs text-slate-500">{reg.email}</div>
                                {(reg.organization || reg.notes || Object.keys(reg.answers).length > 0) && (
                                  <div className="mt-0.5 text-[11px] text-slate-500 truncate max-w-[200px]">
                                    {[
                                      reg.organization,
                                      ...Object.values(reg.answers),
                                      reg.notes,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-xs text-slate-700 max-w-[140px] truncate">
                                {eventTitleMap[reg.eventId] ?? reg.eventId}
                              </td>
                              <td className="py-2.5 px-3 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                                {reg.tierName} × {reg.quantity}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap">
                                {formatCurrencyCents(reg.totalCents)}
                              </td>
                              <td className="py-2.5 px-3 text-xs font-semibold whitespace-nowrap">
                                <span
                                  className={
                                    reg.status === 'checked_in'
                                      ? 'text-emerald-700'
                                      : reg.status === 'cancelled'
                                        ? 'text-red-700'
                                        : 'text-blue-700'
                                  }
                                >
                                  {reg.status === 'checked_in'
                                    ? 'Checked In'
                                    : reg.status === 'cancelled'
                                      ? 'Cancelled'
                                      : 'Confirmed'}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-right whitespace-nowrap">
                                {reg.status !== 'cancelled' && (
                                  <div className="inline-flex items-center gap-2">
                                    {reg.status === 'confirmed' ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void onUpdateRegistrationStatus(
                                            reg.eventId,
                                            reg.id,
                                            'checked_in',
                                          )
                                        }
                                        className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-700 rounded hover:bg-emerald-800 whitespace-nowrap"
                                      >
                                        Check In
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void onUpdateRegistrationStatus(
                                            reg.eventId,
                                            reg.id,
                                            'confirmed',
                                          )
                                        }
                                        className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 rounded hover:bg-slate-200 whitespace-nowrap"
                                      >
                                        Undo Check-In
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void onUpdateRegistrationStatus(
                                          reg.eventId,
                                          reg.id,
                                          'cancelled',
                                        )
                                      }
                                      className="px-2 py-1 text-xs font-medium text-red-700 hover:underline whitespace-nowrap"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* CHECK-IN DESK TAB */}
            {activeTab === 'checkin' && (
              <section className="space-y-5">
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <label
                    htmlFor="checkin-search"
                    className="block text-sm font-semibold text-slate-900 mb-2"
                  >
                    Scan or Enter Ticket Code / Attendee Name
                  </label>
                  <div className="relative max-w-lg">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="checkin-search"
                      type="search"
                      value={checkInQuery}
                      onChange={(e) => setCheckInQuery(e.target.value)}
                      placeholder="e.g. PAV-81N7QP or Priya Nair"
                      className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {checkInCandidates.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-600">
                      No matching active registrations found.
                    </div>
                  ) : (
                    checkInCandidates.map((reg) => (
                      <div
                        key={reg.id}
                        className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              {reg.ticketCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{eventTitleMap[reg.eventId] ?? 'Event'}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {reg.tierName} × {reg.quantity}
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-semibold text-slate-900">
                            {reg.fullName}{' '}
                            <span className="font-normal text-slate-500">({reg.email})</span>
                          </div>
                        </div>

                        {reg.status === 'checked_in' ? (
                          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Checked In</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdateRegistrationStatus(reg.eventId, reg.id, 'checked_in')
                            }
                            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
                          >
                            Check In Guest
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Organization Profile &amp; Contact Settings
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Your public profile appears on published event pages; your contact email stays private.
                </p>

                {orgSavedBanner && (
                  <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                    Organization profile saved.
                  </div>
                )}

                <form onSubmit={handleSaveOrgSettings} noValidate className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="set-org-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Organization Name *
                      </label>
                      <input
                        id="set-org-name"
                        type="text"
                        maxLength={LIMITS.ORG_NAME_MAX}
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      {orgErrors.name && <p className="mt-1 text-xs text-red-600">{orgErrors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="set-org-slug" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        URL Handle *
                      </label>
                      <input
                        id="set-org-slug"
                        type="text"
                        maxLength={LIMITS.ORG_SLUG_MAX}
                        value={orgSlug}
                        onChange={(e) => setOrgSlug(slugify(e.target.value))}
                        className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                      />
                      {orgErrors.slug && <p className="mt-1 text-xs text-red-600">{orgErrors.slug}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="set-org-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Private Contact Email *
                      </label>
                      <input
                        id="set-org-email"
                        type="email"
                        maxLength={LIMITS.EMAIL_MAX}
                        value={orgEmail}
                        onChange={(e) => setOrgEmail(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      {orgErrors.contactEmail && (
                        <p className="mt-1 text-xs text-red-600">{orgErrors.contactEmail}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="set-org-web" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Website
                      </label>
                      <input
                        id="set-org-web"
                        type="url"
                        maxLength={200}
                        value={orgWebsite}
                        onChange={(e) => setOrgWebsite(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="set-org-tag" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tagline
                    </label>
                    <input
                      id="set-org-tag"
                      type="text"
                      maxLength={LIMITS.ORG_TAGLINE_MAX}
                      value={orgTagline}
                      onChange={(e) => setOrgTagline(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label htmlFor="set-org-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Description
                    </label>
                    <textarea
                      id="set-org-desc"
                      rows={3}
                      maxLength={LIMITS.ORG_DESC_MAX}
                      value={orgDesc}
                      onChange={(e) => setOrgDesc(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-2">
                      Brand Accent
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(['cobalt', 'emerald', 'charcoal', 'amber'] as AccentColor[]).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setOrgAccent(c)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border capitalize ${
                            orgAccent === c
                              ? 'border-blue-700 bg-blue-50 text-blue-800'
                              : 'border-slate-200 text-slate-700'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    {demoMode ? (
                      <button
                        type="button"
                        onClick={onResetDemo}
                        className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                      >
                        Reset Demo Data
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="submit"
                      className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
