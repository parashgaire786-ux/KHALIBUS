import { useEffect } from 'react';
import {
  Bell,
  Car,
  ChevronRight,
  FileText,
  HelpCircle,
  History,
  LifeBuoy,
  LogOut,
  MapPin,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export type DrawerDestination =
  | 'city_rides'
  | 'order_history'
  | 'notifications'
  | 'safety'
  | 'settings'
  | 'help'
  | 'support'
  | 'legal'
  | 'admin';

export function ProfileMenuDrawer({
  isOpen,
  onClose,
  onNavigate,
  onToggleMode,
}: {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (dest: DrawerDestination) => void;
  onToggleMode: () => void;
}) {
  const { language, t } = useLanguage();
  const {
    user,
    isAdmin,
    appMode,
    userAccount,
    driverPublicStats,
    unreadNotificationsCount,
    driverBookings,
    signOut,
  } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const displayName =
    userAccount?.fullName?.trim() ||
    user?.displayName?.trim() ||
    'KHĀLI BUS User';
  const mobile = userAccount?.mobileNumber || '';
  const profilePhoto = userAccount?.profilePhotoDataUrl || '';
  const pendingDriverRequests = driverBookings.filter(
    (b) => b.status === 'requested',
  ).length;

  const hasRatings = Boolean(driverPublicStats && driverPublicStats.ratingCount > 0);
  const ratingText = hasRatings
    ? `${driverPublicStats!.ratingAverage.toFixed(1)} (${driverPublicStats!.ratingCount})`
    : t.profileDrawer.ratingNew;

  const menuItems: Array<{
    id: DrawerDestination;
    icon: typeof MapPin;
    title: string;
    subtitle: string;
    badgeCount?: number;
  }> = [
    {
      id: 'city_rides',
      icon: MapPin,
      title: t.profileDrawer.cityRides,
      subtitle: t.profileDrawer.cityRidesSub,
    },
    {
      id: 'order_history',
      icon: History,
      title: t.profileDrawer.orderHistory,
      subtitle: t.profileDrawer.orderHistorySub,
      badgeCount:
        appMode === 'driver' && pendingDriverRequests > 0
          ? pendingDriverRequests
          : undefined,
    },
    {
      id: 'notifications',
      icon: Bell,
      title: t.profileDrawer.notifications,
      subtitle: t.profileDrawer.notificationsSub,
      badgeCount:
        unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
    },
    {
      id: 'safety',
      icon: ShieldAlert,
      title: t.profileDrawer.safety,
      subtitle: t.profileDrawer.safetySub,
    },
    {
      id: 'settings',
      icon: Settings,
      title: t.profileDrawer.settings,
      subtitle: t.profileDrawer.settingsSub,
    },
    {
      id: 'help',
      icon: HelpCircle,
      title: t.profileDrawer.help,
      subtitle: t.profileDrawer.helpSub,
    },
    {
      id: 'support',
      icon: LifeBuoy,
      title: t.profileDrawer.support,
      subtitle: t.profileDrawer.supportSub,
    },
    {
      id: 'legal',
      icon: FileText,
      title: t.profileDrawer.legal,
      subtitle: t.profileDrawer.legalSub,
    },
  ];

  if (isAdmin) {
    menuItems.push({
      id: 'admin',
      icon: ShieldCheck,
      title: t.profileDrawer.admin,
      subtitle: t.profileDrawer.adminSub,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={displayName}
    >
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <aside className="relative z-10 w-full max-w-sm bg-white h-full shadow-2xl flex flex-col border-l border-red-900/15">
        {/* Top Crimson Brand Profile Header */}
        <div className="bg-gradient-to-br from-red-700 via-red-700 to-red-900 text-white px-5 pt-5 pb-6 space-y-4 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold tracking-wide text-red-100">
              {appMode === 'driver'
                ? t.profileDrawer.currentDriverMode
                : t.profileDrawer.currentPassengerMode}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.profileDrawer.closeDrawer}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-3.5">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt={`${displayName} profile photo`}
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
                className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white text-red-700 font-display text-xl font-bold flex items-center justify-center shrink-0">
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="font-display text-lg font-bold text-white truncate">
                {displayName}
              </p>
              {mobile && (
                <p className="text-xs text-red-100 tabular-nums truncate">
                  {mobile}
                </p>
              )}
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200 pt-0.5">
                <Star
                  className="w-3.5 h-3.5 fill-amber-300 text-amber-300 shrink-0"
                  aria-hidden="true"
                />
                <span className="tabular-nums">{ratingText}</span>
                {driverPublicStats && driverPublicStats.completedRidesCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-red-100 font-normal tabular-nums">
                      {driverPublicStats.completedRidesCount}{' '}
                      {t.profileDrawer.ridesUnit}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('settings');
            }}
            className="w-full py-2 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white flex items-center justify-between transition-colors cursor-pointer"
          >
            <span>{t.profileDrawer.editProfile}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Navigation Rows */}
        <nav
          aria-label={language === 'ne' ? 'प्रोफाइल मेनु' : 'Profile navigation'}
          className="flex-1 overflow-y-auto divide-y divide-slate-100"
        >
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(item.id);
                }}
                className="w-full px-5 py-3.5 flex items-center gap-3.5 text-left hover:bg-red-50/60 transition-colors cursor-pointer min-h-[56px]"
              >
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {item.subtitle}
                  </p>
                </div>
                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span className="min-w-[24px] h-6 px-2 rounded-full bg-red-600 text-white text-xs font-bold inline-flex items-center justify-center tabular-nums shrink-0">
                    {item.badgeCount}
                  </span>
                )}
                <ChevronRight
                  className="w-4 h-4 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </nav>

        {/* Pinned Bottom Mode Switcher & Sign Out */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2.5 shrink-0">
          <PWAInstallButton variant="drawer" alwaysShowHelp />

          <button
            type="button"
            onClick={() => {
              onClose();
              onToggleMode();
            }}
            className={`w-full min-h-[48px] px-4 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer ${
              appMode === 'passenger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-slate-900 hover:bg-slate-800'
            }`}
          >
            {appMode === 'passenger' ? (
              <>
                <Car className="w-4.5 h-4.5" aria-hidden="true" />
                <span>{t.profileDrawer.switchToDriver}</span>
              </>
            ) : (
              <>
                <UserCheck className="w-4.5 h-4.5" aria-hidden="true" />
                <span>{t.profileDrawer.switchToPassenger}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              void signOut();
            }}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
            <span>{t.account.signOutBtn}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
