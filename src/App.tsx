import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EventLandingPage } from './components/EventLandingPage';
import { MyTicketsPage } from './components/MyTicketsPage';
import { OrganizationOnboarding } from './components/OrganizationOnboarding';
import { OrganizerDashboard } from './components/OrganizerDashboard';
import { PublicDiscoveryPage } from './components/PublicDiscoveryPage';
import { TopNav, type AppRoute } from './components/TopNav';
import { PlatformProvider, usePlatform } from './context/PlatformContext';

function parseRoute(pathname: string): AppRoute {
  if (pathname.startsWith('/e/')) {
    const slug = decodeURIComponent(pathname.slice(3)).replace(/\/+$/, '');
    if (slug) return { view: 'event', slug };
  }
  if (pathname === '/dashboard') return { view: 'dashboard' };
  if (pathname === '/tickets') return { view: 'tickets' };
  return { view: 'home' };
}

function PlatformShell() {
  const {
    authReady,
    user,
    demoMode,
    loadingPublic,
    loadingWorkspace,
    publicEvents,
    org,
    orgContactEmail,
    orgEvents,
    orgRegistrations,
    myTickets,
    signInWithGoogle,
    signOutOrganizer,
    enterDemoWorkspace,
    exitDemoWorkspace,
    resetDemoWorkspace,
    saveOrganization,
    saveEvent,
    updateEventStatus,
    deleteEventById,
    submitPublicRegistration,
    updateRegistrationStatus,
    findEventBySlug,
  } = usePlatform();

  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Support ?autostart=1 to jump straight to the Organizer Demo Workspace
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      if (!user) enterDemoWorkspace();
      window.history.replaceState({}, '', '/dashboard');
      setRoute({ view: 'dashboard' });
    }
  }, [enterDemoWorkspace, user]);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parseRoute(path));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const hasWorkspaceAccess = Boolean(org);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNav
        currentRoute={route}
        onNavigate={navigate}
        hasWorkspaceAccess={hasWorkspaceAccess}
        ticketCount={myTickets.length}
      />

      {route.view === 'home' && (
        <PublicDiscoveryPage
          events={publicEvents}
          loading={loadingPublic}
          onOpenEvent={(slug) => navigate(`/e/${encodeURIComponent(slug)}`)}
          onOpenDashboard={() => navigate('/dashboard')}
        />
      )}

      {route.view === 'event' && (
        <EventLandingPage
          event={findEventBySlug(route.slug)}
          isPreviewOwner={Boolean(
            org && findEventBySlug(route.slug)?.orgId === org.id,
          )}
          onBackHome={() => navigate('/')}
          onOpenTickets={() => navigate('/tickets')}
          onSubmitRegistration={submitPublicRegistration}
        />
      )}

      {route.view === 'tickets' && (
        <MyTicketsPage
          tickets={myTickets}
          onOpenEvent={(slug) => navigate(`/e/${encodeURIComponent(slug)}`)}
          onBrowseEvents={() => navigate('/')}
        />
      )}

      {route.view === 'dashboard' && (
        <>
          {!authReady || (user && loadingWorkspace && !org) ? (
            <div className="max-w-4xl mx-auto px-6 py-20 text-center text-sm text-slate-600">
              Loading organizer workspace...
            </div>
          ) : org ? (
            <OrganizerDashboard
              demoMode={demoMode}
              userEmail={user?.email ?? ''}
              org={org}
              orgContactEmail={orgContactEmail}
              events={orgEvents}
              registrations={orgRegistrations}
              onSignInGoogle={signInWithGoogle}
              onSignOut={signOutOrganizer}
              onExitDemo={exitDemoWorkspace}
              onResetDemo={resetDemoWorkspace}
              onSaveOrganization={saveOrganization}
              onSaveEvent={saveEvent}
              onUpdateEventStatus={updateEventStatus}
              onDeleteEvent={deleteEventById}
              onUpdateRegistrationStatus={updateRegistrationStatus}
              onOpenLandingPage={(slug) => navigate(`/e/${encodeURIComponent(slug)}`)}
            />
          ) : (
            <OrganizationOnboarding
              isAuthenticated={Boolean(user)}
              userEmail={user?.email ?? ''}
              onGoogleSignIn={signInWithGoogle}
              onEnterDemo={enterDemoWorkspace}
              onSaveOrganization={saveOrganization}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PlatformProvider>
        <PlatformShell />
      </PlatformProvider>
    </ErrorBoundary>
  );
}
