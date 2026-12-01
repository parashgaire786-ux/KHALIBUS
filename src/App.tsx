import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { DriverRatingModal } from './components/common/DriverRatingModal';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import {
  ProfileMenuDrawer,
  type DrawerDestination,
} from './components/layout/ProfileMenuDrawer';
import type {
  ProfileSubTab,
  WorkspaceTab,
} from './components/sections/AccountProfileSection';
import { AppOnboardingGate } from './components/sections/AppOnboardingGate';
import { HeroSection } from './components/sections/HeroSection';
import type { LegalTab } from './components/sections/LegalPolicySection';
import { SimpleHowItWorksSection } from './components/sections/SimpleHowItWorksSection';
import { SimpleSafetySection } from './components/sections/SimpleSafetySection';
import { APP_CONFIG } from './config/app.config';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { VehicleCatalogProvider } from './contexts/VehicleCatalogContext';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import {
  applySeoMetadataToDocument,
  normalizePublicSeoPath,
  type PublicSeoPath,
} from './seo/seoRoutes';
import type { BookingDoc } from './types/domain';
import {
  isDriverSetupComplete,
  isUserAccountComplete,
} from './utils/profileCompleteness';

const AboutUsSection = lazy(() =>
  import('./components/sections/AboutUsSection').then((m) => ({
    default: m.AboutUsSection,
  })),
);
const ContactUsSection = lazy(() =>
  import('./components/sections/ContactUsSection').then((m) => ({
    default: m.ContactUsSection,
  })),
);
const AccountProfileSection = lazy(() =>
  import('./components/sections/AccountProfileSection').then((m) => ({
    default: m.AccountProfileSection,
  })),
);
const HelpAndSupportSection = lazy(() =>
  import('./components/sections/HelpAndSupportSection').then((m) => ({
    default: m.HelpAndSupportSection,
  })),
);
const LegalPolicySection = lazy(() =>
  import('./components/sections/LegalPolicySection').then((m) => ({
    default: m.LegalPolicySection,
  })),
);
const PublishTripView = lazy(() =>
  import('./components/sections/PublishTripView').then((m) => ({
    default: m.PublishTripView,
  })),
);

function AppShell() {
  const { language, t } = useLanguage();
  const {
    user,
    authReady,
    appMode,
    setAppMode,
    userAccount,
    driverProfile,
    passengerBookings,
    notifications,
    profileLoading,
  } = useAuth();

  const [currentPath, setCurrentPath] = useState<PublicSeoPath>(() =>
    typeof window !== 'undefined'
      ? normalizePublicSeoPath(window.location.pathname)
      : '/',
  );

  const [activeView, setActiveView] = useState<
    'home' | 'publish' | 'account' | 'help' | 'support' | 'legal' | 'about'
  >(() => {
    if (typeof window === 'undefined') return 'home';
    const initial = normalizePublicSeoPath(window.location.pathname);
    if (initial === '/offer-ride') return 'publish';
    if (initial === '/about') return 'about';
    if (initial === '/contact') return 'support';
    return 'home';
  });

  const [legalTab, setLegalTab] = useState<LegalTab>('privacy');
  const [guestLegalTab, setGuestLegalTab] = useState<LegalTab | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('bookings');
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('core');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ratingTarget, setRatingTarget] = useState<{
    booking: BookingDoc;
    notificationId?: string | null;
  } | null>(null);

  const promptedRateNotifIdsRef = useRef<Set<string>>(new Set());

  const pushBrowserPath = (nextPath: PublicSeoPath) => {
    setCurrentPath(nextPath);
    if (
      typeof window !== 'undefined' &&
      normalizePublicSeoPath(window.location.pathname) !== nextPath
    ) {
      window.history.pushState(null, '', nextPath);
    }
    applySeoMetadataToDocument(nextPath);
  };

  useEffect(() => {
    applySeoMetadataToDocument(currentPath);
  }, [currentPath]);

  useEffect(() => {
    const handlePopState = () => {
      const next = normalizePublicSeoPath(window.location.pathname);
      setCurrentPath(next);
      setGuestLegalTab(null);
      if (next === '/offer-ride') {
        setAppMode('driver');
        setActiveView('publish');
      } else if (next === '/about') {
        setActiveView('about');
      } else if (next === '/contact') {
        setActiveView('support');
      } else {
        setAppMode('passenger');
        setActiveView('home');
      }
      applySeoMetadataToDocument(next);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setAppMode]);

  // Auto-open the arrival & star rating modal once a newly received 'trip_completed_rate' notification arrives
  useEffect(() => {
    if (!user) {
      promptedRateNotifIdsRef.current.clear();
      setRatingTarget(null);
      return;
    }

    const unreadRateNotif = notifications.find(
      (n) =>
        !n.isRead &&
        n.type === 'trip_completed_rate' &&
        !promptedRateNotifIdsRef.current.has(n.id),
    );
    if (!unreadRateNotif) return;

    const matchingBooking = passengerBookings.find(
      (b) =>
        b.id === unreadRateNotif.relatedBookingId &&
        b.status === 'completed' &&
        typeof b.ratingStars !== 'number',
    );

    if (matchingBooking) {
      promptedRateNotifIdsRef.current.add(unreadRateNotif.id);
      setRatingTarget({
        booking: matchingBooking,
        notificationId: unreadRateNotif.id,
      });
    }
  }, [user, notifications, passengerBookings]);

  if (!authReady || (user && profileLoading)) {
    return (
      <div className="min-h-screen bg-red-50/40 flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl border border-red-200 px-8 py-6 text-sm font-semibold text-red-900 shadow-sm">
          {t.account.loadingText}
        </div>
      </div>
    );
  }

  const scrollTopSmooth = () => {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const navigateGuestPath = (targetPath: PublicSeoPath, sectionId?: string) => {
    setGuestLegalTab(null);
    pushBrowserPath(targetPath);
    requestAnimationFrame(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const onboardingComplete =
    Boolean(user) &&
    isUserAccountComplete(userAccount) &&
    isDriverSetupComplete(userAccount, driverProfile);

  if (!onboardingComplete) {
    if (guestLegalTab) {
      return (
        <Suspense
          fallback={
            <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
              <div className="bg-white rounded-2xl border border-slate-200 px-6 py-4 text-sm font-semibold text-slate-700 shadow-sm">
                {t.account.loadingText}
              </div>
            </div>
          }
        >
          <LegalPolicySection
            initialTab={guestLegalTab}
            onBack={() => setGuestLegalTab(null)}
          />
        </Suspense>
      );
    }

    if (currentPath === '/about' || currentPath === '/contact') {
      return (
        <div className="min-h-screen flex flex-col bg-white text-slate-900">
          <header className="sticky top-0 z-40 bg-red-700 text-white border-b border-red-800 shadow-sm">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateGuestPath('/');
                }}
                className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
              >
                {APP_CONFIG.brandName}
              </a>
              <div className="flex items-center gap-3">
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateGuestPath('/about');
                  }}
                  className="hidden sm:inline-block text-sm font-semibold text-red-50 hover:text-white"
                >
                  {language === 'ne' ? 'हाम्रो बारेमा' : 'About Us'}
                </a>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateGuestPath('/contact');
                  }}
                  className="hidden sm:inline-block text-sm font-semibold text-red-50 hover:text-white"
                >
                  {language === 'ne' ? 'सम्पर्क' : 'Contact Us'}
                </a>
                <a
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateGuestPath('/login');
                  }}
                  className="px-4 py-2 rounded-full bg-white text-red-800 hover:bg-red-50 text-xs sm:text-sm font-bold whitespace-nowrap"
                >
                  {language === 'ne' ? 'लगइन / दर्ता' : 'Login / Register'}
                </a>
              </div>
            </div>
          </header>

          <main id="main-content" className="flex-1">
            <Suspense
              fallback={
                <div className="py-20 flex items-center justify-center px-6">
                  <div className="bg-white rounded-2xl border border-slate-200 px-6 py-4 text-sm font-semibold text-slate-700 shadow-sm">
                    {t.account.loadingText}
                  </div>
                </div>
              }
            >
              {currentPath === '/about' ? (
                <AboutUsSection
                  onBack={() => navigateGuestPath('/')}
                  onNavigatePath={(path) => navigateGuestPath(path)}
                />
              ) : (
                <ContactUsSection
                  isSignedIn={Boolean(user)}
                  onBack={() => navigateGuestPath('/')}
                  onNavigatePath={(path) => navigateGuestPath(path)}
                />
              )}
            </Suspense>
          </main>

          <Footer
            onNavigateHome={(sectionId) =>
              navigateGuestPath(sectionId === 'ride-search' ? '/find-ride' : '/', sectionId)
            }
            onOpenPublish={() => navigateGuestPath('/offer-ride')}
            onNavigatePath={(path) => navigateGuestPath(path)}
            onOpenLegal={(tab) => setGuestLegalTab(tab)}
          />
        </div>
      );
    }

    return (
      <AppOnboardingGate
        onOpenLegal={(tab) => setGuestLegalTab(tab)}
        onNavigatePath={(path) => navigateGuestPath(path)}
      />
    );
  }

  const navigateToHome = (sectionId?: string) => {
    setAppMode('passenger');
    setActiveView('home');
    pushBrowserPath(sectionId === 'ride-search' ? '/find-ride' : '/');
    requestAnimationFrame(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const navigateToDriverMode = () => {
    setAppMode('driver');
    setActiveView('publish');
    pushBrowserPath('/offer-ride');
    scrollTopSmooth();
  };

  const navigateToPublicPath = (path: PublicSeoPath) => {
    switch (path) {
      case '/':
        navigateToHome();
        break;
      case '/find-ride':
        navigateToHome('ride-search');
        break;
      case '/offer-ride':
        navigateToDriverMode();
        break;
      case '/about':
        setActiveView('about');
        pushBrowserPath('/about');
        scrollTopSmooth();
        break;
      case '/contact':
        setActiveView('support');
        pushBrowserPath('/contact');
        scrollTopSmooth();
        break;
      case '/login':
        navigateToWorkspace('profile_help');
        break;
    }
  };

  const navigateToWorkspace = (tab: WorkspaceTab) => {
    if (tab === 'trips') {
      navigateToDriverMode();
      return;
    }
    setWorkspaceTab(tab);
    setActiveView('account');
    scrollTopSmooth();
  };

  const handleToggleMode = () => {
    if (appMode === 'passenger') {
      navigateToDriverMode();
    } else {
      navigateToHome('ride-search');
    }
  };

  const handleDrawerNavigate = (dest: DrawerDestination) => {
    switch (dest) {
      case 'city_rides':
        navigateToHome('ride-search');
        break;
      case 'order_history':
        navigateToWorkspace('bookings');
        break;
      case 'notifications':
        navigateToWorkspace('notifications');
        break;
      case 'safety':
        setProfileSubTab('safety');
        navigateToWorkspace('profile_help');
        break;
      case 'settings':
        setProfileSubTab('core');
        navigateToWorkspace('profile_help');
        break;
      case 'help':
        setActiveView('help');
        scrollTopSmooth();
        break;
      case 'support':
        setActiveView('support');
        pushBrowserPath('/contact');
        scrollTopSmooth();
        break;
      case 'legal':
        setLegalTab('privacy');
        setActiveView('legal');
        scrollTopSmooth();
        break;
      case 'admin':
        navigateToWorkspace('admin');
        break;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-red-700 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar
        onNavigateHome={navigateToHome}
        onOpenDriverMode={navigateToDriverMode}
        onOpenProfileDrawer={() => setDrawerOpen(true)}
      />

      <ProfileMenuDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onNavigate={handleDrawerNavigate}
        onToggleMode={handleToggleMode}
      />

      <DriverRatingModal
        booking={ratingTarget?.booking ?? null}
        notificationId={ratingTarget?.notificationId}
        onClose={() => setRatingTarget(null)}
        onOpenSafetyReport={() => navigateToWorkspace('profile_help')}
      />

      <main id="main-content" className="flex-1">
        {activeView === 'home' ? (
          <>
            <HeroSection
              onOpenPostTrip={navigateToDriverMode}
              onOpenSignIn={() => navigateToWorkspace('profile_help')}
              onOpenMyRides={() => navigateToWorkspace('bookings')}
              onOpenSafety={() => {
                setProfileSubTab('safety');
                navigateToWorkspace('profile_help');
              }}
              onRateBooking={(booking) => setRatingTarget({ booking })}
            />
            <SimpleHowItWorksSection />
            <SimpleSafetySection />
          </>
        ) : (
          <Suspense
            fallback={
              <div className="py-20 flex items-center justify-center px-6">
                <div className="bg-white rounded-2xl border border-slate-200 px-6 py-4 text-sm font-semibold text-slate-700 shadow-sm">
                  {t.account.loadingText}
                </div>
              </div>
            }
          >
            {activeView === 'publish' ? (
              <PublishTripView
                onBackToSearch={() => navigateToHome('ride-search')}
                onSwitchToPassenger={() => navigateToHome('ride-search')}
              />
            ) : activeView === 'about' ? (
              <AboutUsSection
                onBack={() => navigateToHome('ride-search')}
                onNavigatePath={navigateToPublicPath}
              />
            ) : activeView === 'help' || activeView === 'support' ? (
              <HelpAndSupportSection
                mode={activeView}
                onBackToSearch={() => navigateToHome('ride-search')}
                onOpenSafety={() => navigateToWorkspace('profile_help')}
                onSwitchView={(next) => {
                  setActiveView(next);
                  if (next === 'support') {
                    pushBrowserPath('/contact');
                  }
                }}
              />
            ) : activeView === 'legal' ? (
              <LegalPolicySection
                initialTab={legalTab}
                onBack={() => navigateToHome('ride-search')}
              />
            ) : (
              <AccountProfileSection
                activeTab={workspaceTab}
                initialProfileSubTab={profileSubTab}
                onTabChange={setWorkspaceTab}
                onBackToSearch={() => navigateToHome('ride-search')}
                onRateBooking={(booking, notificationId) =>
                  setRatingTarget({ booking, notificationId })
                }
              />
            )}
          </Suspense>
        )}
      </main>

      <Footer
        onNavigateHome={navigateToHome}
        onOpenPublish={navigateToDriverMode}
        onNavigatePath={navigateToPublicPath}
        onOpenLegal={(tab) => {
          setLegalTab(tab);
          setActiveView('legal');
          scrollTopSmooth();
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <VehicleCatalogProvider>
          <AppShell />
          <OfflineIndicator />
        </VehicleCatalogProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
