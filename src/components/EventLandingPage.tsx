import { ArrowLeft, Calendar, CheckCircle2, Download, MapPin, Printer } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { EventTheme, LocalTicketReceipt, PavilionEvent } from '../types/event';
import {
  buildEventIcs,
  calculateOrderTotalCents,
  formatCurrencyCents,
  formatEventDateRange,
  getRemainingCapacity,
  LIMITS,
  validateRegistrationInput,
  type ValidationErrors,
} from '../utils/eventLogic';
import { CoverImage } from './CoverImage';
import { QrCodeBadge } from './QrCodeBadge';

interface EventLandingPageProps {
  event: PavilionEvent | undefined;
  isPreviewOwner: boolean;
  onBackHome: () => void;
  onOpenTickets: () => void;
  onSubmitRegistration: (
    event: PavilionEvent,
    input: {
      tierId: string;
      quantity: number;
      fullName: string;
      email: string;
      organization: string;
      role: string;
      notes: string;
      answers: Record<string, string>;
    },
  ) => Promise<LocalTicketReceipt>;
}

const THEME_STYLES: Record<
  EventTheme,
  {
    pageBg: string;
    heroBg: string;
    accentBtn: string;
    accentText: string;
    cardSurface: string;
  }
> = {
  editorial: {
    pageBg: 'bg-slate-50 text-slate-900',
    heroBg: 'bg-slate-900 text-white',
    accentBtn: 'bg-blue-700 hover:bg-blue-800 text-white',
    accentText: 'text-blue-700',
    cardSurface: 'bg-white border-slate-200',
  },
  midnight: {
    pageBg: 'bg-slate-950 text-slate-100',
    heroBg: 'bg-slate-900 text-white',
    accentBtn: 'bg-blue-600 hover:bg-blue-500 text-white',
    accentText: 'text-blue-400',
    cardSurface: 'bg-slate-900 border-slate-800 text-slate-100',
  },
  cobalt: {
    pageBg: 'bg-slate-50 text-slate-900',
    heroBg: 'bg-blue-950 text-white',
    accentBtn: 'bg-blue-700 hover:bg-blue-800 text-white',
    accentText: 'text-blue-700',
    cardSurface: 'bg-white border-slate-200',
  },
  botanical: {
    pageBg: 'bg-stone-50 text-slate-900',
    heroBg: 'bg-emerald-950 text-white',
    accentBtn: 'bg-emerald-800 hover:bg-emerald-900 text-white',
    accentText: 'text-emerald-800',
    cardSurface: 'bg-white border-stone-200',
  },
};

export function EventLandingPage({
  event,
  isPreviewOwner,
  onBackHome,
  onOpenTickets,
  onSubmitRegistration,
}: EventLandingPageProps) {
  const [selectedTierId, setSelectedTierId] = useState(event?.tiers[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('');
  const [notes, setNotes] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [receipt, setReceipt] = useState<LocalTicketReceipt | null>(null);

  useEffect(() => {
    if (event?.tiers[0]?.id) {
      setSelectedTierId(event.tiers[0].id);
    }
    setReceipt(null);
    setErrors({});
    setSubmitError('');
  }, [event?.id]);

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-900">Event not found</h1>
        <p className="mt-3 text-sm text-slate-600">
          This event landing page may still be in draft or the URL handle has changed.
        </p>
        <button
          type="button"
          onClick={onBackHome}
          className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
        >
          Back to Published Events
        </button>
      </div>
    );
  }

  const theme = THEME_STYLES[event.theme] ?? THEME_STYLES.editorial;
  const isDark = event.theme === 'midnight';
  const remaining = getRemainingCapacity(event);
  const selectedTier = event.tiers.find((t) => t.id === selectedTierId) ?? event.tiers[0];
  const orderTotalCents = selectedTier ? calculateOrderTotalCents(selectedTier, quantity) : 0;

  const locationSummary =
    event.locationType === 'online'
      ? 'Online Broadcast'
      : [event.venueName, event.city].filter(Boolean).join(', ');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateRegistrationInput(
      { fullName, email, quantity, notes, answers },
      event,
    );
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const confirmed = await onSubmitRegistration(event, {
        tierId: selectedTier.id,
        quantity,
        fullName,
        email,
        organization,
        role,
        notes,
        answers,
      });
      setReceipt(confirmed);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to complete registration. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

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

  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';
  const borderClass = isDark ? 'border-slate-800' : 'border-slate-200';
  const inputClass = isDark
    ? 'w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500'
    : 'w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700';

  return (
    <div className={`${theme.pageBg} min-h-screen`}>
      {/* Draft Preview Banner if applicable */}
      {event.status !== 'published' && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-center text-xs font-medium text-amber-900 no-print">
          {isPreviewOwner
            ? `Organizer Preview (${event.status.toUpperCase()}) — Publish this event in Organizer Studio to accept public registrations.`
            : 'This event is not currently accepting registrations.'}
        </div>
      )}

      {/* Event Hero */}
      <section className={`relative ${theme.heroBg} overflow-hidden`}>
        <div className="absolute inset-0">
          <CoverImage
            src={event.coverImage}
            alt={`${event.title} cover image`}
            title={event.title}
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-12 lg:py-20">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-200 hover:text-white mb-8 no-print"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>All Published Events</span>
          </button>

          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-200">
              <span>{event.category}</span>
              <span aria-hidden="true">·</span>
              <span>Hosted by {event.orgName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {remaining === 0 ? 'Sold out' : `${remaining} of ${event.capacity} spots available`}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] text-balance">
              {event.title}
            </h1>

            {event.tagline && (
              <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                {event.tagline}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-100 tabular-nums">
              <div className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
                <span>{formatEventDateRange(event.startDate, event.endDate, event.timezone)}</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
                <span>{locationSummary}</span>
              </div>
            </div>

            <div className="mt-8 no-print">
              <a
                href="#register-section"
                className={`inline-flex items-center justify-center px-6 py-3 text-sm font-semibold rounded-lg transition-colors ${theme.accentBtn}`}
              >
                {remaining === 0 ? 'Event Capacity Reached' : 'Reserve Your Pass'}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Registration Split */}
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Details, Speakers, Schedule */}
          <div className="lg:col-span-7 space-y-10">
            <section>
              <h2 className="font-display text-2xl font-bold tracking-tight">About This Event</h2>
              <div className={`mt-4 text-base leading-relaxed whitespace-pre-line ${mutedText}`}>
                {event.description}
              </div>
            </section>

            {event.speakers.length > 0 && (
              <section className={`pt-8 border-t ${borderClass}`}>
                <h2 className="font-display text-2xl font-bold tracking-tight">Featured Speakers</h2>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {event.speakers.map((speaker, idx) => (
                    <div
                      key={`${speaker.name}-${idx}`}
                      className={`border rounded-xl p-5 ${theme.cardSurface}`}
                    >
                      <h3 className="font-display text-base font-semibold">{speaker.name}</h3>
                      <p className={`mt-1 text-sm ${mutedText}`}>
                        {[speaker.role, speaker.company].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {event.agenda.length > 0 && (
              <section className={`pt-8 border-t ${borderClass}`}>
                <h2 className="font-display text-2xl font-bold tracking-tight">Event Schedule</h2>
                <div className={`mt-5 divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-200'}`}>
                  {event.agenda.map((item, idx) => (
                    <div
                      key={`${item.time}-${idx}`}
                      className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6"
                    >
                      <span className={`font-mono text-xs font-medium w-24 shrink-0 tabular-nums ${theme.accentText}`}>
                        {item.time}
                      </span>
                      <div>
                        <div className="text-sm font-semibold">{item.title}</div>
                        {item.speaker && (
                          <div className={`text-xs mt-0.5 ${mutedText}`}>{item.speaker}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Registration Form or Confirmed QR Ticket */}
          <aside id="register-section" className="lg:col-span-5 lg:sticky lg:top-24">
            <div className={`border rounded-xl p-6 sm:p-8 ${theme.cardSurface}`}>
              {receipt ? (
                <div data-testid="registration-confirmation">
                  <div className="flex items-center gap-2.5 text-emerald-700 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Registration Confirmed</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold">
                    Your pass is ready
                  </h2>
                  <p className={`mt-1 text-sm ${mutedText}`}>
                    Present this ticket code at check-in. A copy is saved in My Tickets.
                  </p>

                  <div className={`mt-6 py-5 border-y ${borderClass} flex flex-col sm:flex-row items-center gap-5`}>
                    <QrCodeBadge value={`pavilion:${receipt.registration.ticketCode}`} size={120} />
                    <div className="space-y-1.5 text-center sm:text-left">
                      <div className={`text-xs uppercase tracking-wider font-medium ${mutedText}`}>
                        Ticket Code
                      </div>
                      <div className="font-mono text-xl font-bold tabular-nums">
                        {receipt.registration.ticketCode}
                      </div>
                      <div className="text-sm font-medium">{receipt.registration.fullName}</div>
                      <div className={`text-xs ${mutedText} tabular-nums`}>
                        {receipt.registration.tierName} × {receipt.registration.quantity} ·{' '}
                        {formatCurrencyCents(receipt.registration.totalCents)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3 no-print">
                    <button
                      type="button"
                      onClick={() => handleDownloadIcs(receipt)}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${theme.accentBtn}`}
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Add to Calendar (.ics)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border ${borderClass} hover:opacity-80`}
                    >
                      <Printer className="w-4 h-4" aria-hidden="true" />
                      <span>Print Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenTickets}
                      className={`text-sm font-medium underline underline-offset-4 px-2 py-2 ${theme.accentText}`}
                    >
                      View in My Tickets
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-bold tracking-tight">
                      Register for This Event
                    </h2>
                    <p className={`mt-1 text-sm tabular-nums ${mutedText}`}>
                      {remaining === 0
                        ? 'All passes have been claimed.'
                        : `${remaining} spot${remaining === 1 ? '' : 's'} remaining out of ${event.capacity}`}
                    </p>
                  </div>

                  {errors.form && (
                    <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                      {errors.form}
                    </div>
                  )}
                  {submitError && (
                    <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                      {submitError}
                    </div>
                  )}

                  {/* Ticket Tier Selector */}
                  <fieldset className="space-y-2.5">
                    <legend className="text-xs font-semibold tracking-wide uppercase">
                      Select Pass Tier
                    </legend>
                    <div className="space-y-2">
                      {event.tiers.map((tier) => {
                        const active = tier.id === selectedTier?.id;
                        return (
                          <label
                            key={tier.id}
                            className={`flex items-start justify-between gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                              active
                                ? isDark
                                  ? 'border-blue-500 bg-blue-950/30'
                                  : 'border-blue-700 bg-blue-50/60'
                                : borderClass
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <input
                                type="radio"
                                name="ticketTier"
                                value={tier.id}
                                checked={active}
                                onChange={() => setSelectedTierId(tier.id)}
                                className="mt-1 accent-blue-700"
                              />
                              <div>
                                <div className="text-sm font-semibold">{tier.name}</div>
                                {tier.description && (
                                  <div className={`text-xs mt-0.5 ${mutedText}`}>{tier.description}</div>
                                )}
                              </div>
                            </div>
                            <span className="font-mono text-sm font-semibold tabular-nums shrink-0">
                              {formatCurrencyCents(tier.priceCents)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label htmlFor="reg-fullname" className="block text-xs font-semibold mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="reg-fullname"
                        type="text"
                        required
                        maxLength={LIMITS.REG_NAME_MAX}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ada Lovelace"
                        className={inputClass}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="reg-qty" className="block text-xs font-semibold mb-1.5">
                        Quantity *
                      </label>
                      <select
                        id="reg-qty"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className={inputClass}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n} disabled={n > Math.max(1, remaining)}>
                            {n} {n === 1 ? 'pass' : 'passes'}
                          </option>
                        ))}
                      </select>
                      {errors.quantity && (
                        <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      maxLength={LIMITS.EMAIL_MAX}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ada@analyticalengine.org"
                      className={inputClass}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-org" className="block text-xs font-semibold mb-1.5">
                        Organization
                      </label>
                      <input
                        id="reg-org"
                        type="text"
                        maxLength={120}
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Company or studio"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-role" className="block text-xs font-semibold mb-1.5">
                        Role / Title
                      </label>
                      <input
                        id="reg-role"
                        type="text"
                        maxLength={100}
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="Product Designer"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Custom Event Questions */}
                  {event.customFields.map((field) => (
                    <div key={field.id}>
                      <label htmlFor={`custom-${field.id}`} className="block text-xs font-semibold mb-1.5">
                        {field.label} {field.required ? '*' : ''}
                      </label>
                      {field.type === 'select' && field.options.length > 0 ? (
                        <select
                          id={`custom-${field.id}`}
                          value={answers[field.id] ?? ''}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                          }
                          className={inputClass}
                        >
                          <option value="">Select an option</option>
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`custom-${field.id}`}
                          type="text"
                          value={answers[field.id] ?? ''}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                          }
                          className={inputClass}
                        />
                      )}
                      {errors[`custom_${field.id}`] && (
                        <p className="mt-1 text-xs text-red-600">{errors[`custom_${field.id}`]}</p>
                      )}
                    </div>
                  ))}

                  <div>
                    <label htmlFor="reg-notes" className="block text-xs font-semibold mb-1.5">
                      Accessibility or Notes
                    </label>
                    <textarea
                      id="reg-notes"
                      rows={2}
                      maxLength={LIMITS.REG_NOTES_MAX}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional notes for the organizer"
                      className={inputClass}
                    />
                  </div>

                  <div className={`pt-4 border-t ${borderClass} flex items-center justify-between gap-4`}>
                    <div>
                      <div className={`text-xs ${mutedText}`}>Order Total</div>
                      <div className="font-mono text-lg font-bold tabular-nums">
                        {formatCurrencyCents(orderTotalCents)}
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting || remaining === 0 || event.status !== 'published'}
                      className={`px-5 py-3 text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${theme.accentBtn}`}
                    >
                      {submitting
                        ? 'Confirming...'
                        : remaining === 0
                          ? 'Sold Out'
                          : 'Complete Registration'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
