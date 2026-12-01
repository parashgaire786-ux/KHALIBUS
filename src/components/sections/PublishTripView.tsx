import { useState } from 'react';
import { AlertTriangle, ArrowLeft, Car, ShieldCheck, Star, UserCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { evaluateLicenceExpiry } from '../../utils/monetizationAndExpiry';
import {
  isDriverSetupComplete,
  isUserAccountComplete,
} from '../../utils/profileCompleteness';
import { AppOnboardingGate } from './AppOnboardingGate';
import { BookingsTab } from './BookingsTab';
import { DriverTripsTab } from './DriverTripsTab';
import { DriverVehiclesTab } from './DriverVehiclesTab';

type DriverModeTab = 'post' | 'requests' | 'vehicles' | 'reviews';

export function PublishTripView({
  onBackToSearch,
  onSwitchToPassenger,
}: {
  onBackToSearch: () => void;
  onSwitchToPassenger?: () => void;
}) {
  const { language, t } = useLanguage();
  const {
    user,
    authReady,
    userAccount,
    driverProfile,
    driverPublicStats,
    driverRatings,
    driverBookings,
    monetizationSettings,
    profileLoading,
    authError,
    signInWithGoogle,
    signInWithFacebook,
  } = useAuth();

  const [driverTab, setDriverTab] = useState<DriverModeTab>('post');
  const licenceEval = evaluateLicenceExpiry(driverProfile?.licenceExpiry);

  const needsDriverUpgrade =
    !isUserAccountComplete(userAccount) ||
    userAccount?.accountType === 'passenger' ||
    !isDriverSetupComplete(userAccount, driverProfile);

  const pendingRequestsCount = driverBookings.filter(
    (b) => b.status === 'requested',
  ).length;

  const displayName =
    userAccount?.fullName?.trim() || user?.displayName?.trim() || 'Driver';
  const profilePhoto = userAccount?.profilePhotoDataUrl || '';
  const hasRatings = Boolean(driverPublicStats && driverPublicStats.ratingCount > 0);

  const licenceStatusLabel = (() => {
    switch (driverProfile?.verificationStatus) {
      case 'verified':
        return t.account.statusVerified;
      case 'rejected':
        return t.account.statusRejected;
      case 'suspended':
        return t.account.statusSuspended;
      default:
        return t.account.statusPendingReview;
    }
  })();

  return (
    <section className="bg-slate-50 border-b border-slate-200 min-h-[75vh]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-red-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.nav.backToSearch}</span>
          </button>

          {onSwitchToPassenger && (
            <button
              type="button"
              onClick={onSwitchToPassenger}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-red-700" aria-hidden="true" />
              <span>{t.driverWorkspace.switchPassengerBtn}</span>
            </button>
          )}
        </div>

        {/* Driver Mode Crimson Identity Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-red-700 via-red-700 to-red-900 text-white p-6 sm:p-8 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4 min-w-0">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt={`${displayName} driver profile photo`}
                  width={64}
                  height={64}
                  decoding="async"
                  className="w-16 h-16 rounded-full object-cover border-2 border-white shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-white text-red-700 font-display text-xl font-bold flex items-center justify-center shrink-0">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-red-200">
                  {t.driverWorkspace.modeBadge}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight truncate">
                  {t.onboarding.publishPageTitle}
                </h1>
                <p className="text-xs sm:text-sm text-red-100 leading-relaxed max-w-2xl">
                  {t.driverWorkspace.subtitle}
                </p>
              </div>
            </div>

            {!needsDriverUpgrade && (
              <div className="grid grid-cols-3 gap-3 sm:gap-5 bg-white/10 border border-white/15 rounded-xl px-4 py-3 shrink-0">
                <div>
                  <p className="text-[11px] text-red-200">
                    {t.driverWorkspace.ratingSummaryLabel}
                  </p>
                  <p className="text-sm sm:text-base font-bold text-white flex items-center gap-1 tabular-nums">
                    <Star
                      className="w-4 h-4 fill-amber-300 text-amber-300 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {hasRatings
                        ? driverPublicStats!.ratingAverage.toFixed(1)
                        : '—'}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-red-200">
                    {t.driverWorkspace.completedRidesLabel}
                  </p>
                  <p className="text-sm sm:text-base font-bold text-white tabular-nums">
                    {driverPublicStats?.ratingCount ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-red-200">
                    {t.driverWorkspace.licenceStatusLabel}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-white flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
                    <span className="truncate">{licenceStatusLabel}</span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {!authReady || (user && profileLoading) ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600">
            {t.account.loadingText}
          </div>
        ) : !user ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-red-700">
                <Car className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-semibold">KHĀLI BUS</span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {t.onboarding.publishSignInTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.onboarding.publishSignInBody}
              </p>
              {authError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {authError}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors whitespace-nowrap min-h-[44px] cursor-pointer"
              >
                {t.account.signInGoogleBtn}
              </button>
              <button
                type="button"
                onClick={() => void signInWithFacebook()}
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[44px] cursor-pointer"
              >
                {t.account.signInFacebookBtn}
              </button>
            </div>
          </div>
        ) : needsDriverUpgrade ? (
          <AppOnboardingGate forceDriverUpgrade />
        ) : (
          <div className="space-y-4">
            {licenceEval.status === 'expired' && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-3 text-xs sm:text-sm"
              >
                <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">
                    {language === 'ne'
                      ? `तपाईंको सवारी चालक अनुमतिपत्र (${driverProfile?.licenceExpiry}) म्याद समाप्त भइसकेको छ।`
                      : `Your driving licence (${driverProfile?.licenceExpiry}) has expired.`}
                  </p>
                  <p className="text-red-800 mt-0.5">
                    {language === 'ne'
                      ? 'नयाँ यात्रा पोस्ट गर्न प्रोफाइल सेटिङमा गएर नवीकरण गरिएको लाइसेन्स मिति र फोटो अपडेट गर्नुहोस्।'
                      : 'Please update your renewed licence expiry date and photo in Profile Settings before posting new trips.'}
                  </p>
                </div>
              </div>
            )}

            {licenceEval.status === 'expiring_soon' && (
              <div
                role="status"
                className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 text-xs sm:text-sm"
              >
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  {language === 'ne'
                    ? `सावधान: तपाईंको लाइसेन्स ${licenceEval.daysRemaining} दिनभित्र (${driverProfile?.licenceExpiry}) समाप्त हुँदैछ। समयमै नवीकरण अपडेट गर्नुहोस्।`
                    : `Reminder: Your driving licence expires in ${licenceEval.daysRemaining} day(s) (${driverProfile?.licenceExpiry}). Please update it soon.`}
                </p>
              </div>
            )}

            {pendingRequestsCount > 0 && driverTab !== 'requests' && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs sm:text-sm font-bold">
                  {language === 'ne'
                    ? `तपाईंको यात्राका लागि ${pendingRequestsCount} वटा नयाँ बुकिङ अनुरोध आएको छ।`
                    : `You have ${pendingRequestsCount} incoming passenger booking request(s) waiting for confirmation.`}
                </p>
                <button
                  type="button"
                  onClick={() => setDriverTab('requests')}
                  className="px-4 h-9 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                >
                  {t.driverWorkspace.tabRequests} ({pendingRequestsCount})
                </button>
              </div>
            )}

            <div className="px-4 py-3 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
              <span className="font-medium">
                {language === 'ne'
                  ? monetizationSettings.promoNoticeNe
                  : monetizationSettings.promoNoticeEn}
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {monetizationSettings.commissionEnabled
                  ? language === 'ne'
                    ? `सेवा शुल्क: ${monetizationSettings.commissionPercent}%${monetizationSettings.perSeatFlatFeeNpr > 0 ? ` + रू ${monetizationSettings.perSeatFlatFeeNpr}/सिट` : ''} · मासिक पास रू ${monetizationSettings.driverMonthlyPassNpr}`
                    : `Platform fee: ${monetizationSettings.commissionPercent}%${monetizationSettings.perSeatFlatFeeNpr > 0 ? ` + NPR ${monetizationSettings.perSeatFlatFeeNpr}/seat` : ''} · Driver Pass NPR ${monetizationSettings.driverMonthlyPassNpr}/mo`
                  : language === 'ne'
                    ? 'अहिले ०% कमिसन सक्रिय'
                    : '0% Commission Active'}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-visible">
            <div className="px-5 sm:px-8 py-4 bg-slate-50 border-b border-slate-200 rounded-t-2xl">
              <div
                role="tablist"
                aria-label="Driver workspace sections"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl"
              >
                {(
                  [
                    { id: 'post', label: t.driverWorkspace.tabPostTrip },
                    {
                      id: 'requests',
                      label:
                        pendingRequestsCount > 0
                          ? `${t.driverWorkspace.tabRequests} (${pendingRequestsCount})`
                          : t.driverWorkspace.tabRequests,
                    },
                    { id: 'vehicles', label: t.driverWorkspace.tabVehicles },
                    {
                      id: 'reviews',
                      label: `${t.driverWorkspace.tabReviews}${
                        driverPublicStats && driverPublicStats.ratingCount > 0
                          ? ` (${driverPublicStats.ratingAverage.toFixed(1)} ★)`
                          : ''
                      }`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={driverTab === tab.id}
                    onClick={() => setDriverTab(tab.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      driverTab === tab.id
                        ? 'bg-red-700 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {driverTab === 'post' && <DriverTripsTab />}
              {driverTab === 'requests' && <BookingsTab />}
              {driverTab === 'vehicles' && <DriverVehiclesTab />}
              {driverTab === 'reviews' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {t.rating.reviewsHeading}
                    </h2>
                    {hasRatings && (
                      <div className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700 tabular-nums">
                        <Star
                          className="w-4 h-4 fill-amber-400 text-amber-500"
                          aria-hidden="true"
                        />
                        <span>
                          {driverPublicStats!.ratingAverage.toFixed(1)} / 5 (
                          {driverPublicStats!.ratingCount})
                        </span>
                      </div>
                    )}
                  </div>

                  {driverRatings.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      {t.rating.noReviewsYet}
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/50">
                      {driverRatings.map((rev) => (
                        <div key={rev.id} className="p-4 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900">
                              {rev.passengerDisplayName}
                            </p>
                            <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 tabular-nums">
                              <Star
                                className="w-3.5 h-3.5 fill-amber-400 text-amber-500"
                                aria-hidden="true"
                              />
                              <span>{rev.stars}/5</span>
                            </div>
                          </div>
                          {rev.comment && (
                            <p className="text-xs sm:text-sm text-slate-700">
                              {rev.comment}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
