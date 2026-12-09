import { Download, Search, Ticket } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { LocalTicketReceipt } from '../types/event';
import { buildEventIcs, formatCurrencyCents, formatEventDateRange } from '../utils/eventLogic';
import { QrCodeBadge } from './QrCodeBadge';

interface MyTicketsPageProps {
  tickets: LocalTicketReceipt[];
  onOpenEvent: (slug: string) => void;
  onBrowseEvents: () => void;
}

export function MyTicketsPage({
  tickets,
  onOpenEvent,
  onBrowseEvents,
}: MyTicketsPageProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter(
      (item) =>
        item.registration.ticketCode.toLowerCase().includes(q) ||
        item.registration.email.toLowerCase().includes(q) ||
        item.eventTitle.toLowerCase().includes(q),
    );
  }, [tickets, query]);

  const handleDownloadIcs = (ticket: LocalTicketReceipt) => {
    const ics = buildEventIcs({
      title: ticket.eventTitle,
      description: `Hosted by ${ticket.orgName}`,
      location: [ticket.venueName, ticket.city].filter(Boolean).join(', ') || 'Online Event',
      startDate: ticket.startDate,
      endDate: ticket.endDate,
      ticketCode: ticket.registration.ticketCode,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${ticket.eventSlug}-${ticket.registration.ticketCode}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            My Tickets
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access your confirmed event passes, QR check-in codes, and calendar invites.
          </p>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="ticket-lookup" className="sr-only">
            Filter tickets by code, email, or event
          </label>
          <input
            id="ticket-lookup"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by code or email..."
            className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Ticket className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {tickets.length === 0 ? 'No passes registered yet' : 'No matching tickets'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            {tickets.length === 0
              ? 'Register for any published event to receive your digital QR ticket pass here.'
              : 'Try a different ticket code, email address, or event title.'}
          </p>
          <button
            type="button"
            onClick={onBrowseEvents}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
          >
            Browse Published Events
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {filtered.map((item) => {
            const reg = item.registration;
            const statusLabel =
              reg.status === 'checked_in'
                ? 'Checked In'
                : reg.status === 'cancelled'
                  ? 'Cancelled'
                  : 'Confirmed';
            const statusColor =
              reg.status === 'checked_in'
                ? 'text-emerald-700'
                : reg.status === 'cancelled'
                  ? 'text-red-700'
                  : 'text-blue-700';

            return (
              <article
                key={reg.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <QrCodeBadge value={`pavilion:${reg.ticketCode}`} size={104} />
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className={`font-semibold ${statusColor}`}>{statusLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-medium text-slate-900 tabular-nums">
                        {reg.ticketCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Hosted by {item.orgName}</span>
                    </div>

                    <h2 className="mt-1.5 font-display text-xl font-semibold text-slate-900">
                      {item.eventTitle}
                    </h2>

                    <div className="mt-1.5 text-sm text-slate-600 tabular-nums">
                      {formatEventDateRange(item.startDate, item.endDate, item.timezone)}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 tabular-nums">
                      Attendee: <span className="text-slate-800 font-medium">{reg.fullName}</span> ({reg.email}) ·{' '}
                      {reg.tierName} × {reg.quantity} ({formatCurrencyCents(reg.totalCents)})
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownloadIcs(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Calendar (.ics)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenEvent(item.eventSlug)}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Event Page
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
