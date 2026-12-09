import { ArrowRight, Building2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AccentColor, Organization } from '../types/event';
import { LIMITS, slugify, validateOrganizationInput, type ValidationErrors } from '../utils/eventLogic';

interface OrganizationOnboardingProps {
  isAuthenticated: boolean;
  userEmail: string;
  onGoogleSignIn: () => Promise<void>;
  onEnterDemo: () => void;
  onSaveOrganization: (input: {
    name: string;
    slug: string;
    tagline: string;
    description: string;
    website: string;
    accentColor: AccentColor;
    contactEmail: string;
  }) => Promise<Organization>;
}

export function OrganizationOnboarding({
  isAuthenticated,
  userEmail,
  onGoogleSignIn,
  onEnterDemo,
  onSaveOrganization,
}: OrganizationOnboardingProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [contactEmail, setContactEmail] = useState(userEmail);
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [accentColor, setAccentColor] = useState<AccentColor>('cobalt');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [authError, setAuthError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await onGoogleSignIn();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.',
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateOrganizationInput({
      name,
      slug,
      contactEmail,
      tagline,
      description,
      website,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    try {
      await onSaveOrganization({
        name,
        slug,
        tagline,
        description,
        website,
        accentColor,
        contactEmail,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to register organization.');
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
              Organizer Studio
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              Register your organization and launch event pages.
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Sign in with Google to save your organization, publish live landing pages to the
              cloud directory, and collect persistent attendee registrations—or open the interactive
              demo workspace to test every feature immediately.
            </p>

            {authError && (
              <div role="alert" className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                {authError}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                <span>Sign In with Google</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onEnterDemo}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <Building2 className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Open Demo Organizer Workspace</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Register Your Organization
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Complete your organization profile to unlock event creation and landing page publishing.
        </p>

        {authError && (
          <div role="alert" className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="org-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Organization Name *
              </label>
              <input
                id="org-name"
                type="text"
                maxLength={LIMITS.ORG_NAME_MAX}
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugEdited) setSlug(slugify(val));
                }}
                placeholder="Northstar Design Guild"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="org-slug" className="block text-xs font-semibold text-slate-700 mb-1.5">
                URL Handle *
              </label>
              <input
                id="org-slug"
                type="text"
                maxLength={LIMITS.ORG_SLUG_MAX}
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="northstar-guild"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="org-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Private Contact Email *
              </label>
              <input
                id="org-email"
                type="email"
                maxLength={LIMITS.EMAIL_MAX}
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="events@organization.org"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              {errors.contactEmail && (
                <p className="mt-1 text-xs text-red-600">{errors.contactEmail}</p>
              )}
            </div>

            <div>
              <label htmlFor="org-website" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Website URL
              </label>
              <input
                id="org-website"
                type="url"
                maxLength={200}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.org"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="org-tagline" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Short Tagline
            </label>
            <input
              id="org-tagline"
              type="text"
              maxLength={LIMITS.ORG_TAGLINE_MAX}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Annual conferences and hands-on workshops."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="org-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
              About Organization
            </label>
            <textarea
              id="org-desc"
              rows={3}
              maxLength={LIMITS.ORG_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Brand Accent
            </span>
            <div className="flex flex-wrap gap-2">
              {(['cobalt', 'emerald', 'charcoal', 'amber'] as AccentColor[]).map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAccentColor(color)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border capitalize transition-colors ${
                    accentColor === color
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50"
            >
              {saving ? 'Creating Organization...' : 'Create Organization'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
