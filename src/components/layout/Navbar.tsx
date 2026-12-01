import { useState } from 'react';
import { Menu, Star, X } from 'lucide-react';
import { APP_CONFIG } from '../../config/app.config';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export function Navbar({
  onNavigateHome,
  onOpenDriverMode,
  onOpenProfileDrawer,
}: {
  onNavigateHome?: (sectionId?: string) => void;
  onOpenDriverMode?: () => void;
  onOpenProfileDrawer?: () => void;
}) {
  const { t } = useLanguage();
  const {
    user,
    appMode,
    userAccount,
    driverPublicStats,
    unreadNotificationsCount,
  } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const baseName = user
    ? (userAccount?.fullName || user.displayName || t.nav.accountCta).split(' ')[0]
    : t.nav.accountCta;
  const profilePhoto = userAccount?.profilePhotoDataUrl || '';

  const closeMenu = () => setMobileMenuOpen(false);

  const handleHomeNav = (sectionId?: string) => {
    closeMenu();
    onNavigateHome?.(sectionId);
  };

  const handleDriverModeClick = () => {
    closeMenu();
    onOpenDriverMode?.();
  };

  const handleProfileClick = () => {
    closeMenu();
    onOpenProfileDrawer?.();
  };

  return (
    <header className="sticky top-0 z-40 bg-red-700 text-white border-b border-red-800 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleHomeNav();
            }}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {APP_CONFIG.brandName}
          </a>
          <span className="hidden sm:inline-block text-xs font-semibold text-red-100 whitespace-nowrap">
            · {appMode === 'driver' ? t.driverWorkspace.modeBadge : t.profileDrawer.switchToPassenger}
          </span>
        </div>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-semibold text-red-50"
        >
          <a
            href="/find-ride"
            onClick={(e) => {
              e.preventDefault();
              handleHomeNav('ride-search');
            }}
            className="hover:text-white hover:underline underline-offset-4 decoration-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {t.nav.findRide}
          </a>
          {appMode === 'driver' && (
            <a
              href="/offer-ride"
              onClick={(e) => {
                e.preventDefault();
                handleDriverModeClick();
              }}
              className="hover:text-white hover:underline underline-offset-4 decoration-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {t.nav.postSeats}
            </a>
          )}
          <a
            href="/#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              handleHomeNav('how-it-works');
            }}
            className="hover:text-white hover:underline underline-offset-4 decoration-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {t.nav.howItWorks}
          </a>
          <a
            href="/#safety"
            onClick={(e) => {
              e.preventDefault();
              handleHomeNav('safety');
            }}
            className="hover:text-white hover:underline underline-offset-4 decoration-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {t.nav.safety}
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton variant="navbar" />

          <button
            type="button"
            onClick={handleProfileClick}
            aria-label={baseName}
            className="relative inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-900 bg-white rounded-full hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 max-w-[200px] min-h-[40px] shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt={`${baseName} profile photo`}
                width={28}
                height={28}
                decoding="async"
                className="w-7 h-7 rounded-full object-cover border border-red-200 shrink-0"
              />
            ) : (
              <span className="w-7 h-7 rounded-full bg-red-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {baseName.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="truncate">{baseName}</span>
            {driverPublicStats && driverPublicStats.ratingCount > 0 && (
              <span className="hidden sm:inline-flex items-center gap-0.5 text-xs font-bold text-amber-700 tabular-nums">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" aria-hidden="true" />
                {driverPublicStats.ratingAverage.toFixed(1)}
              </span>
            )}
            {user && unreadNotificationsCount > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-white hover:bg-red-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-red-800 border-t border-red-900 px-6 py-4">
          <nav aria-label="Mobile" className="flex flex-col gap-1.5">
            <a
              href="/find-ride"
              onClick={(e) => {
                e.preventDefault();
                handleHomeNav('ride-search');
              }}
              className="text-left py-2.5 text-base font-medium text-white hover:text-red-100 border-b border-red-700/60 cursor-pointer"
            >
              {t.nav.findRide}
            </a>
            {appMode === 'driver' && (
              <a
                href="/offer-ride"
                onClick={(e) => {
                  e.preventDefault();
                  handleDriverModeClick();
                }}
                className="text-left py-2.5 text-base font-medium text-white hover:text-red-100 border-b border-red-700/60 cursor-pointer"
              >
                {t.nav.postSeats}
              </a>
            )}
            <a
              href="/#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                handleHomeNav('how-it-works');
              }}
              className="text-left py-2.5 text-base font-medium text-white hover:text-red-100 border-b border-red-700/60 cursor-pointer"
            >
              {t.nav.howItWorks}
            </a>
            <a
              href="/#safety"
              onClick={(e) => {
                e.preventDefault();
                handleHomeNav('safety');
              }}
              className="text-left py-2.5 text-base font-medium text-white hover:text-red-100 cursor-pointer"
            >
              {t.nav.safety}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
