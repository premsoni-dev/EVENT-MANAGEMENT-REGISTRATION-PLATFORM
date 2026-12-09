import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { CoverImage } from './CoverImage';
import { COVER_IMAGE_OPTIONS } from '../data/seedData';
import type {
  AgendaItem,
  CustomRegistrationField,
  EventCategory,
  EventSpeaker,
  EventStatus,
  EventTheme,
  LocationType,
  PavilionEvent,
  TicketTier,
} from '../types/event';
import { createSafeId, LIMITS, slugify, validateEventInput, type ValidationErrors } from '../utils/eventLogic';

interface EventEditorFormProps {
  initialEvent?: PavilionEvent | null;
  onSave: (
    event: Omit<PavilionEvent, 'id' | 'orgId' | 'orgName' | 'ownerId' | 'registeredCount' | 'lastRegistrationId'> & {
      id?: string;
    },
  ) => Promise<void>;
  onCancel: () => void;
}

export function EventEditorForm({
  initialEvent,
  onSave,
  onCancel,
}: EventEditorFormProps) {
  const [title, setTitle] = useState(initialEvent?.title ?? '');
  const [slug, setSlug] = useState(initialEvent?.slug ?? '');
  const [slugEdited, setSlugEdited] = useState(Boolean(initialEvent?.slug));
  const [tagline, setTagline] = useState(initialEvent?.tagline ?? '');
  const [description, setDescription] = useState(initialEvent?.description ?? '');
  const [category, setCategory] = useState<EventCategory>(initialEvent?.category ?? 'Conference');
  const [theme, setTheme] = useState<EventTheme>(initialEvent?.theme ?? 'editorial');
  const [startDate, setStartDate] = useState(initialEvent?.startDate ?? '2027-05-15T09:00');
  const [endDate, setEndDate] = useState(initialEvent?.endDate ?? '2027-05-15T17:00');
  const [timezone, setTimezone] = useState(initialEvent?.timezone ?? 'PST');
  const [locationType, setLocationType] = useState<LocationType>(
    initialEvent?.locationType ?? 'in-person',
  );
  const [venueName, setVenueName] = useState(initialEvent?.venueName ?? '');
  const [city, setCity] = useState(initialEvent?.city ?? '');
  const [streamUrl, setStreamUrl] = useState(initialEvent?.streamUrl ?? '');
  const [coverImage, setCoverImage] = useState<string>(
    initialEvent?.coverImage ?? COVER_IMAGE_OPTIONS[0].url,
  );
  const [capacity, setCapacity] = useState<number>(initialEvent?.capacity ?? 120);

  const [tiers, setTiers] = useState<TicketTier[]>(
    initialEvent?.tiers?.length
      ? initialEvent.tiers
      : [
          {
            id: createSafeId('tier'),
            name: 'General Admission',
            priceCents: 0,
            capacity: 120,
            description: 'Standard event access and check-in pass.',
          },
        ],
  );
  const [speakers, setSpeakers] = useState<EventSpeaker[]>(initialEvent?.speakers ?? []);
  const [agenda, setAgenda] = useState<AgendaItem[]>(initialEvent?.agenda ?? []);
  const [customFields, setCustomFields] = useState<CustomRegistrationField[]>(
    initialEvent?.customFields ?? [],
  );

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSaveStatus = async (targetStatus: EventStatus) => {
    setSubmitError('');
    const validation = validateEventInput({
      title,
      slug,
      description,
      startDate,
      endDate,
      capacity: Number(capacity),
      locationType,
      venueName,
      streamUrl,
      tiers,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    try {
      await onSave({
        ...(initialEvent?.id ? { id: initialEvent.id } : {}),
        slug: slug.trim(),
        title: title.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        category,
        status: targetStatus,
        theme,
        startDate,
        endDate,
        timezone: timezone.trim() || 'UTC',
        locationType,
        venueName: venueName.trim(),
        city: city.trim(),
        streamUrl: streamUrl.trim(),
        coverImage,
        capacity: Number(capacity),
        tiers: tiers.map((t) => ({
          ...t,
          name: t.name.trim() || 'General Pass',
          description: t.description.trim(),
          priceCents: Math.max(0, Math.round(t.priceCents)),
          capacity: Math.max(1, Math.round(t.capacity)),
        })),
        speakers: speakers.filter((s) => s.name.trim()),
        agenda: agenda.filter((a) => a.title.trim()),
        customFields: customFields.filter((f) => f.label.trim()),
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save event.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {initialEvent ? `Edit Event: ${initialEvent.title}` : 'Create New Event'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Configure your event landing page, ticket tiers, schedule, and registration fields.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close event editor"
          className="p-2 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {submitError && (
        <div role="alert" className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
          {submitError}
        </div>
      )}

      <div className="mt-6 space-y-8">
        {/* Section 1: Event Basics */}
        <section className="space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-900">
            01. Core Details &amp; Landing Page URL
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="evt-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Title *
              </label>
              <input
                id="evt-title"
                type="text"
                maxLength={LIMITS.EVENT_TITLE_MAX}
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!slugEdited) setSlug(slugify(val));
                }}
                placeholder="Design Systems Field Day"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="evt-slug" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Landing Page Slug (/e/...) *
              </label>
              <input
                id="evt-slug"
                type="text"
                maxLength={LIMITS.EVENT_SLUG_MAX}
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="design-systems-field-day"
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="evt-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category
              </label>
              <select
                id="evt-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-700"
              >
                {(['Conference', 'Summit', 'Workshop', 'Salon', 'Meetup'] as EventCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="evt-theme" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Landing Page Theme
              </label>
              <select
                id="evt-theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value as EventTheme)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-700"
              >
                <option value="editorial">Editorial Light</option>
                <option value="midnight">Midnight Summit</option>
                <option value="cobalt">Cobalt Forum</option>
                <option value="botanical">Botanical Sage</option>
              </select>
            </div>

            <div>
              <label htmlFor="evt-capacity" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Total Capacity *
              </label>
              <input
                id="evt-capacity"
                type="number"
                min={1}
                max={50000}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              {errors.capacity && <p className="mt-1 text-xs text-red-600">{errors.capacity}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="evt-tagline" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Hero Tagline
            </label>
            <input
              id="evt-tagline"
              type="text"
              maxLength={LIMITS.EVENT_TAGLINE_MAX}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="A crisp one-line summary shown beneath your headline."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="evt-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Event Overview *
            </label>
            <textarea
              id="evt-desc"
              rows={4}
              maxLength={LIMITS.EVENT_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what attendees will learn, the venue experience, and what is included with a pass."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
          </div>
        </section>

        {/* Section 2: Date, Location & Cover */}
        <section className="pt-6 border-t border-slate-200 space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-900">
            02. Schedule, Venue &amp; Cover Photography
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="evt-start" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Start Date &amp; Time *
              </label>
              <input
                id="evt-start"
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              {errors.startDate && <p className="mt-1 text-xs text-red-600">{errors.startDate}</p>}
            </div>

            <div>
              <label htmlFor="evt-end" className="block text-xs font-semibold text-slate-700 mb-1.5">
                End Date &amp; Time *
              </label>
              <input
                id="evt-end"
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              {errors.endDate && <p className="mt-1 text-xs text-red-600">{errors.endDate}</p>}
            </div>

            <div>
              <label htmlFor="evt-tz" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Timezone Label
              </label>
              <input
                id="evt-tz"
                type="text"
                maxLength={60}
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="PST"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="evt-loc-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Format
              </label>
              <select
                id="evt-loc-type"
                value={locationType}
                onChange={(e) => setLocationType(e.target.value as LocationType)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-700"
              >
                <option value="in-person">In-Person</option>
                <option value="hybrid">Hybrid</option>
                <option value="online">Online Only</option>
              </select>
            </div>

            {locationType !== 'online' && (
              <>
                <div>
                  <label htmlFor="evt-venue" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Venue Name *
                  </label>
                  <input
                    id="evt-venue"
                    type="text"
                    maxLength={160}
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    placeholder="Atrium Hall"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                  {errors.venueName && <p className="mt-1 text-xs text-red-600">{errors.venueName}</p>}
                </div>

                <div>
                  <label htmlFor="evt-city" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    City
                  </label>
                  <input
                    id="evt-city"
                    type="text"
                    maxLength={100}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="San Francisco, CA"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </>
            )}

            {(locationType === 'online' || locationType === 'hybrid') && (
              <div>
                <label htmlFor="evt-stream" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Broadcast / Stream URL *
                </label>
                <input
                  id="evt-stream"
                  type="url"
                  maxLength={300}
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  placeholder="https://stream.pavilion.events/live"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
                {errors.streamUrl && <p className="mt-1 text-xs text-red-600">{errors.streamUrl}</p>}
              </div>
            )}
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Cover Banner Image
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {COVER_IMAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCoverImage(opt.url)}
                  className={`text-left rounded-lg overflow-hidden border transition-colors ${
                    coverImage === opt.url
                      ? 'border-blue-700 ring-2 ring-blue-700/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="w-full aspect-video overflow-hidden">
                    <CoverImage
                      src={opt.url}
                      alt={opt.label}
                      title={opt.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-2 py-1.5 text-[11px] font-medium text-slate-700 truncate">
                    {opt.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Ticket Tiers */}
        <section className="pt-6 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              03. Ticket Tiers
            </h3>
            <button
              type="button"
              disabled={tiers.length >= 6}
              onClick={() =>
                setTiers((prev) => [
                  ...prev,
                  {
                    id: createSafeId('tier'),
                    name: 'VIP Pass',
                    priceCents: 15000,
                    capacity: 40,
                    description: 'Priority seating and speaker dinner.',
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Tier</span>
            </button>
          </div>

          <div className="space-y-3">
            {tiers.map((tier, idx) => (
              <div
                key={tier.id}
                className="p-4 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
              >
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Tier Name
                  </label>
                  <input
                    type="text"
                    value={tier.name}
                    onChange={(e) =>
                      setTiers((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)),
                      )
                    }
                    className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={Math.round(tier.priceCents / 100)}
                    onChange={(e) =>
                      setTiers((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, priceCents: Math.max(0, Number(e.target.value)) * 100 }
                            : item,
                        ),
                      )
                    }
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-slate-300 rounded-md"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={tier.description}
                    onChange={(e) =>
                      setTiers((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item,
                        ),
                      )
                    }
                    className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={tiers.length <= 1}
                    aria-label={`Remove tier ${tier.name}`}
                    onClick={() => setTiers((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-2 text-slate-500 hover:text-red-700 disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Speakers, Agenda & Custom Questions */}
        <section className="pt-6 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900">
                04. Speakers ({speakers.length})
              </h3>
              <button
                type="button"
                disabled={speakers.length >= 12}
                onClick={() =>
                  setSpeakers((prev) => [...prev, { name: '', role: '', company: '' }])
                }
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                + Add Speaker
              </button>
            </div>
            {speakers.map((sp, idx) => (
              <div key={idx} className="p-3 border border-slate-200 rounded-lg space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Speaker name"
                    value={sp.name}
                    onChange={(e) =>
                      setSpeakers((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, name: e.target.value } : s)),
                      )
                    }
                    className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                  />
                  <button
                    type="button"
                    aria-label="Remove speaker"
                    onClick={() => setSpeakers((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Role / Title"
                    value={sp.role}
                    onChange={(e) =>
                      setSpeakers((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, role: e.target.value } : s)),
                      )
                    }
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={sp.company}
                    onChange={(e) =>
                      setSpeakers((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, company: e.target.value } : s)),
                      )
                    }
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900">
                05. Agenda ({agenda.length})
              </h3>
              <button
                type="button"
                disabled={agenda.length >= 20}
                onClick={() =>
                  setAgenda((prev) => [...prev, { time: '09:00 AM', title: '', speaker: '' }])
                }
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                + Add Session
              </button>
            </div>
            {agenda.map((ag, idx) => (
              <div key={idx} className="p-3 border border-slate-200 rounded-lg space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="09:30 AM"
                    value={ag.time}
                    onChange={(e) =>
                      setAgenda((prev) =>
                        prev.map((a, i) => (i === idx ? { ...a, time: e.target.value } : a)),
                      )
                    }
                    className="w-24 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    placeholder="Session title"
                    value={ag.title}
                    onChange={(e) =>
                      setAgenda((prev) =>
                        prev.map((a, i) => (i === idx ? { ...a, title: e.target.value } : a)),
                      )
                    }
                    className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                  />
                  <button
                    type="button"
                    aria-label="Remove session"
                    onClick={() => setAgenda((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-700">
                  Custom Registration Questions ({customFields.length})
                </h4>
                <button
                  type="button"
                  disabled={customFields.length >= 8}
                  onClick={() =>
                    setCustomFields((prev) => [
                      ...prev,
                      {
                        id: createSafeId('q'),
                        label: 'Dietary preference',
                        type: 'text',
                        required: false,
                        options: [],
                      },
                    ])
                  }
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  + Add Question
                </button>
              </div>
              {customFields.map((field, idx) => (
                <div key={field.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) =>
                      setCustomFields((prev) =>
                        prev.map((f, i) => (i === idx ? { ...f, label: e.target.value } : f)),
                      )
                    }
                    className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                  />
                  <label className="inline-flex items-center gap-1 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) =>
                        setCustomFields((prev) =>
                          prev.map((f, i) =>
                            i === idx ? { ...f, required: e.target.checked } : f,
                          ),
                        )
                      }
                    />
                    Required
                  </label>
                  <button
                    type="button"
                    aria-label="Remove question"
                    onClick={() => setCustomFields((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveStatus('draft')}
            className="px-4 py-2.5 text-sm font-semibold text-slate-800 border border-slate-300 bg-white rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveStatus('published')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50"
          >
            {saving ? 'Publishing...' : 'Publish Event Page'}
          </button>
        </div>
      </div>
    </div>
  );
}
