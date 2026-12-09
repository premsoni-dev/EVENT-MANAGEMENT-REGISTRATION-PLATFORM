import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from '../firebase';
import { DEMO_EVENTS, DEMO_ORG, DEMO_REGISTRATIONS } from '../data/seedData';
import type {
  LocalTicketReceipt,
  Organization,
  PavilionEvent,
  Registration,
  RegistrationStatus,
} from '../types/event';
import { createSafeId, generateTicketCode } from '../utils/eventLogic';

const DEMO_STORAGE_KEY = 'pavilion_demo_state_v1';
const MY_TICKETS_STORAGE_KEY = 'pavilion_my_tickets_v1';

interface DemoState {
  enabled: boolean;
  org: Organization;
  contactEmail: string;
  events: PavilionEvent[];
  registrations: Registration[];
}

function loadDemoState(): DemoState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed && parsed.org && Array.isArray(parsed.events) && Array.isArray(parsed.registrations)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    enabled: false,
    org: DEMO_ORG,
    contactEmail: 'events@northstarguild.example.com',
    events: DEMO_EVENTS,
    registrations: DEMO_REGISTRATIONS,
  };
}

function loadMyTickets(): LocalTicketReceipt[] {
  try {
    const raw = localStorage.getItem(MY_TICKETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalTicketReceipt[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

interface PlatformContextValue {
  authReady: boolean;
  user: User | null;
  demoMode: boolean;
  loadingPublic: boolean;
  loadingWorkspace: boolean;
  publicEvents: PavilionEvent[];
  org: Organization | null;
  orgContactEmail: string;
  orgEvents: PavilionEvent[];
  orgRegistrations: Registration[];
  myTickets: LocalTicketReceipt[];
  signInWithGoogle: () => Promise<void>;
  signOutOrganizer: () => Promise<void>;
  enterDemoWorkspace: () => void;
  exitDemoWorkspace: () => void;
  resetDemoWorkspace: () => void;
  saveOrganization: (input: {
    name: string;
    slug: string;
    tagline: string;
    description: string;
    website: string;
    accentColor: Organization['accentColor'];
    contactEmail: string;
  }) => Promise<Organization>;
  saveEvent: (event: Omit<PavilionEvent, 'id' | 'orgId' | 'orgName' | 'ownerId' | 'registeredCount' | 'lastRegistrationId'> & {
    id?: string;
    registeredCount?: number;
    lastRegistrationId?: string;
  }) => Promise<PavilionEvent>;
  updateEventStatus: (eventId: string, status: PavilionEvent['status']) => Promise<void>;
  deleteEventById: (eventId: string) => Promise<void>;
  submitPublicRegistration: (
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
  updateRegistrationStatus: (
    eventId: string,
    registrationId: string,
    status: RegistrationStatus,
  ) => Promise<void>;
  findEventBySlug: (slug: string) => PavilionEvent | undefined;
  refreshPublicEvents: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [demoState, setDemoState] = useState<DemoState>(loadDemoState);
  const [firestorePublicEvents, setFirestorePublicEvents] = useState<PavilionEvent[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  const [cloudOrg, setCloudOrg] = useState<Organization | null>(null);
  const [cloudContactEmail, setCloudContactEmail] = useState('');
  const [cloudEvents, setCloudEvents] = useState<PavilionEvent[]>([]);
  const [cloudRegistrations, setCloudRegistrations] = useState<Registration[]>([]);

  const [myTickets, setMyTickets] = useState<LocalTicketReceipt[]>(loadMyTickets);

  useEffect(() => {
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoState));
    } catch {
      // ignore storage quota errors
    }
  }, [demoState]);

  useEffect(() => {
    try {
      localStorage.setItem(MY_TICKETS_STORAGE_KEY, JSON.stringify(myTickets));
    } catch {
      // ignore
    }
  }, [myTickets]);

  const refreshPublicEvents = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const q = query(
        collection(db, 'events'),
        where('status', '==', 'published'),
        limit(40),
      );
      const snap = await getDocs(q);
      const loaded: PavilionEvent[] = snap.docs.map((d) => d.data() as PavilionEvent);
      setFirestorePublicEvents(loaded);
    } catch {
      // If unauthenticated or offline, keep seeded public catalog gracefully
      setFirestorePublicEvents([]);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const loadCloudWorkspace = useCallback(async (uid: string) => {
    setLoadingWorkspace(true);
    try {
      const orgQ = query(collection(db, 'organizations'), where('ownerId', '==', uid), limit(1));
      const orgSnap = await getDocs(orgQ);
      if (orgSnap.empty) {
        setCloudOrg(null);
        setCloudContactEmail('');
        setCloudEvents([]);
        setCloudRegistrations([]);
        return;
      }

      const loadedOrg = orgSnap.docs[0].data() as Organization;
      setCloudOrg(loadedOrg);

      try {
        const settingsSnap = await getDoc(doc(db, 'organizations', loadedOrg.id, 'private', 'settings'));
        if (settingsSnap.exists()) {
          const settings = settingsSnap.data() as { contactEmail?: string };
          setCloudContactEmail(settings.contactEmail ?? '');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `organizations/${loadedOrg.id}/private/settings`);
      }

      const eventsQ = query(collection(db, 'events'), where('ownerId', '==', uid), limit(50));
      const eventsSnap = await getDocs(eventsQ);
      const loadedEvents = eventsSnap.docs.map((d) => d.data() as PavilionEvent);
      setCloudEvents(loadedEvents);

      const allRegs: Registration[] = [];
      for (const evt of loadedEvents) {
        const regsQ = query(collection(db, 'events', evt.id, 'registrations'), limit(100));
        const regsSnap = await getDocs(regsQ);
        for (const rDoc of regsSnap.docs) {
          allRegs.push(rDoc.data() as Registration);
        }
      }
      setCloudRegistrations(allRegs);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'organizations/events');
    } finally {
      setLoadingWorkspace(false);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void refreshPublicEvents();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadCloudWorkspace(firebaseUser.uid);
      } else {
        setCloudOrg(null);
        setCloudContactEmail('');
        setCloudEvents([]);
        setCloudRegistrations([]);
      }
    });
    return unsubscribe;
  }, [loadCloudWorkspace, refreshPublicEvents]);

  // Combine published Firestore events with published demo events (deduped by id)
  const publicEvents = useMemo(() => {
    const map = new Map<string, PavilionEvent>();
    for (const evt of demoState.events) {
      if (evt.status === 'published') map.set(evt.id, evt);
    }
    for (const evt of firestorePublicEvents) {
      if (evt.status === 'published') map.set(evt.id, evt);
    }
    return Array.from(map.values()).sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [demoState.events, firestorePublicEvents]);

  const demoMode = !user && demoState.enabled;
  const org = user ? cloudOrg : demoMode ? demoState.org : null;
  const orgContactEmail = user
    ? cloudContactEmail || user.email || ''
    : demoMode
      ? demoState.contactEmail
      : '';
  const orgEvents = user ? cloudEvents : demoMode ? demoState.events : [];
  const orgRegistrations = user ? cloudRegistrations : demoMode ? demoState.registrations : [];

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutOrganizer = useCallback(async () => {
    await signOut(auth);
  }, []);

  const enterDemoWorkspace = useCallback(() => {
    setDemoState((prev) => ({ ...prev, enabled: true }));
  }, []);

  const exitDemoWorkspace = useCallback(() => {
    setDemoState((prev) => ({ ...prev, enabled: false }));
  }, []);

  const resetDemoWorkspace = useCallback(() => {
    setDemoState({
      enabled: true,
      org: DEMO_ORG,
      contactEmail: 'events@northstarguild.example.com',
      events: DEMO_EVENTS,
      registrations: DEMO_REGISTRATIONS,
    });
  }, []);

  const saveOrganization = useCallback(
    async (input: {
      name: string;
      slug: string;
      tagline: string;
      description: string;
      website: string;
      accentColor: Organization['accentColor'];
      contactEmail: string;
    }): Promise<Organization> => {
      if (!user) {
        const updatedOrg: Organization = {
          ...demoState.org,
          name: input.name.trim(),
          slug: input.slug.trim(),
          tagline: input.tagline.trim(),
          description: input.description.trim(),
          website: input.website.trim(),
          accentColor: input.accentColor,
        };
        setDemoState((prev) => ({
          ...prev,
          enabled: true,
          org: updatedOrg,
          contactEmail: input.contactEmail.trim(),
          events: prev.events.map((e) => ({ ...e, orgName: updatedOrg.name })),
        }));
        return updatedOrg;
      }

      const orgId = cloudOrg?.id ?? createSafeId('org');
      const orgRef = doc(db, 'organizations', orgId);
      const settingsRef = doc(db, 'organizations', orgId, 'private', 'settings');
      const batch = writeBatch(db);

      const savedOrg: Organization = {
        id: orgId,
        ownerId: user.uid,
        name: input.name.trim(),
        slug: input.slug.trim(),
        tagline: input.tagline.trim(),
        description: input.description.trim(),
        website: input.website.trim(),
        accentColor: input.accentColor,
      };

      try {
        if (!cloudOrg) {
          batch.set(orgRef, {
            ...savedOrg,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          batch.set(settingsRef, {
            ownerId: user.uid,
            contactEmail: input.contactEmail.trim(),
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.update(orgRef, {
            name: savedOrg.name,
            slug: savedOrg.slug,
            tagline: savedOrg.tagline,
            description: savedOrg.description,
            website: savedOrg.website,
            accentColor: savedOrg.accentColor,
            updatedAt: serverTimestamp(),
          });
          batch.set(
            settingsRef,
            {
              ownerId: user.uid,
              contactEmail: input.contactEmail.trim(),
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );
        }
        await batch.commit();
        setCloudOrg(savedOrg);
        setCloudContactEmail(input.contactEmail.trim());
        return savedOrg;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `organizations/${orgId}`);
      }
    },
    [cloudOrg, demoState.org, user],
  );

  const saveEvent = useCallback(
    async (
      input: Omit<PavilionEvent, 'id' | 'orgId' | 'orgName' | 'ownerId' | 'registeredCount' | 'lastRegistrationId'> & {
        id?: string;
        registeredCount?: number;
        lastRegistrationId?: string;
      },
    ): Promise<PavilionEvent> => {
      if (!user) {
        const eventId = input.id || createSafeId('evt');
        const existing = demoState.events.find((e) => e.id === eventId);
        const saved: PavilionEvent = {
          ...input,
          id: eventId,
          orgId: demoState.org.id,
          orgName: demoState.org.name,
          ownerId: demoState.org.ownerId,
          registeredCount: existing ? existing.registeredCount : (input.registeredCount ?? 0),
          lastRegistrationId: existing ? existing.lastRegistrationId : (input.lastRegistrationId ?? ''),
        };
        setDemoState((prev) => {
          const exists = prev.events.some((e) => e.id === eventId);
          return {
            ...prev,
            events: exists
              ? prev.events.map((e) => (e.id === eventId ? saved : e))
              : [saved, ...prev.events],
          };
        });
        return saved;
      }

      if (!cloudOrg) {
        throw new Error('Create your organization profile before creating events.');
      }
      const eventId = input.id || createSafeId('evt');
      const existing = cloudEvents.find((e) => e.id === eventId);
      const saved: PavilionEvent = {
        ...input,
        id: eventId,
        orgId: cloudOrg.id,
        orgName: cloudOrg.name,
        ownerId: user.uid,
        registeredCount: existing ? existing.registeredCount : 0,
        lastRegistrationId: existing ? existing.lastRegistrationId : '',
      };

      const eventRef = doc(db, 'events', eventId);
      try {
        if (!existing) {
          const batch = writeBatch(db);
          batch.set(eventRef, {
            ...saved,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        } else {
          await updateDoc(eventRef, {
            orgName: saved.orgName,
            slug: saved.slug,
            title: saved.title,
            tagline: saved.tagline,
            description: saved.description,
            category: saved.category,
            status: saved.status,
            theme: saved.theme,
            startDate: saved.startDate,
            endDate: saved.endDate,
            timezone: saved.timezone,
            locationType: saved.locationType,
            venueName: saved.venueName,
            city: saved.city,
            streamUrl: saved.streamUrl,
            coverImage: saved.coverImage,
            capacity: saved.capacity,
            registeredCount: saved.registeredCount,
            tiers: saved.tiers,
            speakers: saved.speakers,
            agenda: saved.agenda,
            customFields: saved.customFields,
            updatedAt: serverTimestamp(),
          });
        }
        setCloudEvents((prev) =>
          prev.some((e) => e.id === eventId)
            ? prev.map((e) => (e.id === eventId ? saved : e))
            : [saved, ...prev],
        );
        void refreshPublicEvents();
        return saved;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `events/${eventId}`);
      }
    },
    [cloudEvents, cloudOrg, demoState.events, demoState.org, refreshPublicEvents, user],
  );

  const updateEventStatus = useCallback(
    async (eventId: string, status: PavilionEvent['status']) => {
      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          events: prev.events.map((e) => (e.id === eventId ? { ...e, status } : e)),
        }));
        return;
      }

      try {
        await updateDoc(doc(db, 'events', eventId), {
          status,
          updatedAt: serverTimestamp(),
        });
        setCloudEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, status } : e)));
        void refreshPublicEvents();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `events/${eventId}`);
      }
    },
    [refreshPublicEvents, user],
  );

  const deleteEventById = useCallback(
    async (eventId: string) => {
      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          events: prev.events.filter((e) => e.id !== eventId),
          registrations: prev.registrations.filter((r) => r.eventId !== eventId),
        }));
        return;
      }

      try {
        await deleteDoc(doc(db, 'events', eventId));
        setCloudEvents((prev) => prev.filter((e) => e.id !== eventId));
        setCloudRegistrations((prev) => prev.filter((r) => r.eventId !== eventId));
        void refreshPublicEvents();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `events/${eventId}`);
      }
    },
    [refreshPublicEvents, user],
  );

  const submitPublicRegistration = useCallback(
    async (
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
    ): Promise<LocalTicketReceipt> => {
      const tier = event.tiers.find((t) => t.id === input.tierId) ?? event.tiers[0];
      const regId = createSafeId('reg');
      const ticketCode = generateTicketCode();
      const totalCents = Math.max(0, tier.priceCents * input.quantity);
      const isDemoEvent = event.ownerId === DEMO_ORG.ownerId;

      const registration: Registration = {
        id: regId,
        eventId: event.id,
        orgId: event.orgId,
        ownerId: event.ownerId,
        attendeeUserId: !isDemoEvent && user ? user.uid : '',
        ticketCode,
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        organization: input.organization.trim(),
        role: input.role.trim(),
        tierId: tier.id,
        tierName: tier.name,
        quantity: input.quantity,
        totalCents,
        notes: input.notes.trim(),
        answers: input.answers,
        status: 'confirmed',
        checkedInAt: '',
        createdAtIso: new Date().toISOString(),
      };

      if (isDemoEvent) {
        setDemoState((prev) => ({
          ...prev,
          events: prev.events.map((e) =>
            e.id === event.id
              ? {
                  ...e,
                  registeredCount: Math.min(e.capacity, e.registeredCount + input.quantity),
                  lastRegistrationId: regId,
                }
              : e,
          ),
          registrations: [registration, ...prev.registrations],
        }));
      } else {
        const batch = writeBatch(db);
        const regRef = doc(db, 'events', event.id, 'registrations', regId);
        const evtRef = doc(db, 'events', event.id);
        const { createdAtIso: _omitIso, ...firestoreReg } = registration;
        void _omitIso;

        try {
          batch.set(regRef, {
            ...firestoreReg,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          batch.update(evtRef, {
            registeredCount: event.registeredCount + input.quantity,
            lastRegistrationId: regId,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
          void refreshPublicEvents();
          if (user && event.ownerId === user.uid) {
            void loadCloudWorkspace(user.uid);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `events/${event.id}/registrations/${regId}`);
        }
      }

      const receipt: LocalTicketReceipt = {
        registration,
        eventTitle: event.title,
        eventSlug: event.slug,
        startDate: event.startDate,
        endDate: event.endDate,
        timezone: event.timezone,
        venueName: event.venueName,
        city: event.city,
        locationType: event.locationType,
        orgName: event.orgName,
      };
      setMyTickets((prev) => [receipt, ...prev]);
      return receipt;
    },
    [loadCloudWorkspace, refreshPublicEvents, user],
  );

  const updateRegistrationStatus = useCallback(
    async (eventId: string, registrationId: string, status: RegistrationStatus) => {
      const checkedInAt = status === 'checked_in' ? new Date().toISOString() : '';

      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          registrations: prev.registrations.map((r) =>
            r.id === registrationId ? { ...r, status, checkedInAt } : r,
          ),
        }));
        setMyTickets((prev) =>
          prev.map((item) =>
            item.registration.id === registrationId
              ? { ...item, registration: { ...item.registration, status, checkedInAt } }
              : item,
          ),
        );
        return;
      }

      try {
        await updateDoc(doc(db, 'events', eventId, 'registrations', registrationId), {
          status,
          checkedInAt,
          updatedAt: serverTimestamp(),
        });
        setCloudRegistrations((prev) =>
          prev.map((r) => (r.id === registrationId ? { ...r, status, checkedInAt } : r)),
        );
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `events/${eventId}/registrations/${registrationId}`,
        );
      }
    },
    [user],
  );

  const findEventBySlug = useCallback(
    (slug: string): PavilionEvent | undefined => {
      return (
        orgEvents.find((e) => e.slug === slug) ??
        publicEvents.find((e) => e.slug === slug) ??
        demoState.events.find((e) => e.slug === slug)
      );
    },
    [demoState.events, orgEvents, publicEvents],
  );

  const value: PlatformContextValue = {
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
    refreshPublicEvents,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return ctx;
}
