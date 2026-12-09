import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type AppRoute =
  | { view: 'home' }
  | { view: 'event'; slug: string }
  | { view: 'dashboard' }
  | { view: 'tickets' };

interface TopNavProps {
  currentRoute: AppRoute;
  onNavigate: (path: string) => void;
  hasWorkspaceAccess: boolean;
  ticketCount: number;
}

export function TopNav({
  currentRoute,
  onNavigate,
  hasWorkspaceAccess,
  ticketCount,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            go('/');
          }}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded"
        >
          Pavilion
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900 ${
              currentRoute.view === 'home' ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-700' : ''
            }`}
          >
            Discover Events
          </a>
          <a
            href="/#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              if (currentRoute.view !== 'home') {
                go('/');
                setTimeout(() => {
                  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }, 80);
              } else {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900"
          >
            How It Works
          </a>
          <a
            href="/tickets"
            onClick={(e) => {
              e.preventDefault();
              go('/tickets');
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900 ${
              currentRoute.view === 'tickets' ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-700' : ''
            }`}
          >
            {ticketCount > 0 ? `My Tickets (${ticketCount})` : 'My Tickets'}
          </a>
          <a
            href="/dashboard"
            onClick={(e) => {
              e.preventDefault();
              go('/dashboard');
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900 ${
              currentRoute.view === 'dashboard' ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-700' : ''
            }`}
          >
            Organizer Studio
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => go('/dashboard')}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {hasWorkspaceAccess ? 'Open Dashboard' : 'Host an Event'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-2">
          <button
            type="button"
            onClick={() => go('/')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-800"
          >
            Discover Events
          </button>
          <button
            type="button"
            onClick={() => go('/tickets')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-800"
          >
            {ticketCount > 0 ? `My Tickets (${ticketCount})` : 'My Tickets'}
          </button>
          <button
            type="button"
            onClick={() => go('/dashboard')}
            className="block w-full text-left py-2.5 text-sm font-medium text-blue-700"
          >
            {hasWorkspaceAccess ? 'Open Dashboard' : 'Host an Event'}
          </button>
        </div>
      )}
    </header>
  );
}
