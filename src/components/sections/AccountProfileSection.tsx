import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  FileCheck2,
  LogOut,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  getDistrictsForProvince,
  getMunicipalitiesForDistrict,
  NEPAL_PROVINCE_DIVISIONS,
} from '../../constants/nepalAdministrativeDivisions';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  deleteOwnAccountAndData,
  isValidNepalMobile,
  NEPAL_PROVINCES,
  normalizeNepalMobile,
  saveDriverProfile,
  savePassengerProfile,
  saveUserAccount,
} from '../../services/profileService';
import {
  OtpSetupRequiredError,
  requestPreviewTestOtp,
  sendRealMobileOtp,
  verifyMobileOtpCode,
  type OtpDeliveryMethod,
} from '../../services/otpService';
import { maskNepalPhone, toNepalE164 } from '../../utils/phoneFormat';
import type { AccountParticipationType, BookingDoc, Language } from '../../types/domain';
import {
  compressImageFileToDataUrl,
  isValidImageDataUrl,
} from '../../utils/imageUpload';
import {
  calculateAgeFromDob,
  isDriverSetupComplete,
  isUserAccountComplete,
} from '../../utils/profileCompleteness';
import { AddressDropdownInput } from '../common/AddressDropdownInput';
import { AdminDashboardTab } from './AdminDashboardTab';
import { AdminVehicleCatalogTab } from './AdminVehicleCatalogTab';
import { AppOnboardingGate } from './AppOnboardingGate';
import { BookingsTab } from './BookingsTab';
import { DriverTripsTab } from './DriverTripsTab';
import { DriverVehiclesTab } from './DriverVehiclesTab';
import { NotificationsTab } from './NotificationsTab';
import { SafetyReportsTab, type SafetyPrefillContext } from './SafetyReportsTab';

export type WorkspaceTab =
  | 'bookings'
  | 'trips'
  | 'vehicles'
  | 'notifications'
  | 'profile_help'
  | 'admin';

export type ProfileSubTab = 'core' | 'driver' | 'passenger' | 'safety';
type AdminSubArea = 'dashboard' | 'catalog';

export function AccountProfileSection({
  activeTab: controlledTab,
  initialProfileSubTab,
  onTabChange,
  onBackToSearch,
  onRateBooking,
}: {
  activeTab?: WorkspaceTab;
  initialProfileSubTab?: ProfileSubTab;
  onTabChange?: (tab: WorkspaceTab) => void;
  onBackToSearch?: () => void;
  onRateBooking?: (booking: BookingDoc, notificationId?: string) => void;
} = {}) {
  const { language, t } = useLanguage();
  const {
    user,
    authReady,
    isAdmin,
    userAccount,
    passengerProfile,
    driverProfile,
    driverBookings,
    unreadNotificationsCount,
    profileLoading,
    authError,
    signInWithGoogle,
    signOut,
    refreshProfiles,
  } = useAuth();

  const pendingDriverRequests = driverBookings.filter(
    (b) => b.status === 'requested',
  ).length;

  const [internalTab, setInternalTab] = useState<WorkspaceTab>('bookings');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (next: WorkspaceTab) => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>(
    initialProfileSubTab ?? 'core',
  );

  useEffect(() => {
    if (initialProfileSubTab) {
      setProfileSubTab(initialProfileSubTab);
    }
  }, [initialProfileSubTab]);

  const [adminSubArea, setAdminSubArea] = useState<AdminSubArea>('dashboard');
  const [safetyPrefill, setSafetyPrefill] = useState<SafetyPrefillContext | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  // Core account state
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [verifiedMobile, setVerifiedMobile] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpPreviewCode, setOtpPreviewCode] = useState<string | null>(null);
  const [otpDeliveryMethod, setOtpDeliveryMethod] =
    useState<OtpDeliveryMethod | null>(null);
  const [otpVerificationId, setOtpVerificationId] = useState<string | undefined>(
    undefined,
  );
  const [otpChallengeToken, setOtpChallengeToken] = useState<string | undefined>(
    undefined,
  );
  const [otpSentToMobile, setOtpSentToMobile] = useState('');
  const [otpSetupHelpMsg, setOtpSetupHelpMsg] = useState<string | null>(null);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setOtpCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [otpCooldown]);

  // Account deletion modal states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(language);
  const [accountType, setAccountType] = useState<AccountParticipationType>('passenger');
  const [province, setProvince] = useState<string>(NEPAL_PROVINCES[4]); // Lumbini default
  const [district, setDistrict] = useState('');
  const [municipality, setMunicipality] = useState('');
  const [wardNumber, setWardNumber] = useState('');
  const [tole, setTole] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [profilePhotoDataUrl, setProfilePhotoDataUrl] = useState('');

  const districtOptions = useMemo(
    () => getDistrictsForProvince(province),
    [province],
  );
  const municipalityOptions = useMemo(
    () => getMunicipalitiesForDistrict(province, district),
    [province, district],
  );

  const handleProvinceChange = (nextProvince: string) => {
    setProvince(nextProvince);
    const nextDistricts = getDistrictsForProvince(nextProvince);
    const normDist = district.trim().toLowerCase();
    const stillValid = nextDistricts.some(
      (d) =>
        d.en.toLowerCase() === normDist || d.ne.toLowerCase() === normDist,
    );
    if (!stillValid) {
      setDistrict('');
      setMunicipality('');
    }
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const nextMunicipalities = getMunicipalitiesForDistrict(
      province,
      nextDistrict,
    );
    const normMun = municipality.trim().toLowerCase();
    const stillValid = nextMunicipalities.some(
      (m) => m.en.toLowerCase() === normMun || m.ne.toLowerCase() === normMun,
    );
    if (!stillValid) {
      setMunicipality('');
    }
  };

  // Passenger profile state
  const [preferredCorridor, setPreferredCorridor] = useState('');
  const [defaultSeatNeed, setDefaultSeatNeed] = useState(1);
  const [travelNotes, setTravelNotes] = useState('');

  // Driver profile state
  const [licenceNumber, setLicenceNumber] = useState('');
  const [licenceIssuedDate, setLicenceIssuedDate] = useState('');
  const [licenceExpiry, setLicenceExpiry] = useState('');
  const [operatingCorridors, setOperatingCorridors] = useState('');
  const [licencePhotoDataUrl, setLicencePhotoDataUrl] = useState('');

  useEffect(() => {
    if (userAccount) {
      setFullName(userAccount.fullName ?? '');
      setDateOfBirth(userAccount.dateOfBirth ?? '');
      setMobileNumber(userAccount.mobileNumber ?? '');
      setVerifiedMobile(
        userAccount.mobileVerificationStatus === 'otp_verified'
          ? normalizeNepalMobile(userAccount.mobileNumber)
          : '',
      );
      setPreferredLanguage(userAccount.preferredLanguage ?? language);
      setAccountType(userAccount.accountType ?? 'passenger');
      setProvince(userAccount.province || NEPAL_PROVINCES[4]);
      setDistrict(userAccount.district ?? '');
      setMunicipality(userAccount.municipality ?? '');
      setWardNumber(userAccount.wardNumber ?? '');
      setTole(userAccount.tole ?? '');
      setEmergencyContactName(userAccount.emergencyContactName ?? '');
      setEmergencyContactPhone(userAccount.emergencyContactPhone ?? '');
      setProfilePhotoDataUrl(userAccount.profilePhotoDataUrl ?? '');
    } else if (user) {
      setFullName(user.displayName ?? '');
      setPreferredLanguage(language);
    }
  }, [userAccount, user, language]);

  useEffect(() => {
    if (passengerProfile) {
      setPreferredCorridor(passengerProfile.preferredCorridor ?? '');
      setDefaultSeatNeed(passengerProfile.defaultSeatNeed ?? 1);
      setTravelNotes(passengerProfile.travelNotes ?? '');
    }
  }, [passengerProfile]);

  useEffect(() => {
    if (driverProfile) {
      setLicenceNumber(driverProfile.licenceNumber ?? '');
      setLicenceIssuedDate(driverProfile.licenceIssuedDate ?? '');
      setLicenceExpiry(driverProfile.licenceExpiry ?? '');
      setOperatingCorridors(driverProfile.operatingCorridors ?? '');
      setLicencePhotoDataUrl(driverProfile.licencePhotoDataUrl ?? '');
    }
  }, [driverProfile]);

  const handleCorePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxWidth: 360,
        maxHeight: 360,
        maxLengthChars: 165000,
      });
      setProfilePhotoDataUrl(dataUrl);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to process profile photo.',
      });
    }
  };

  const handleDriverLicencePhotoUpload = async (
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxWidth: 900,
        maxHeight: 680,
        maxLengthChars: 225000,
      });
      setLicencePhotoDataUrl(dataUrl);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to process licence photo.',
      });
    }
  };

  const normalizedCurrentMobile = normalizeNepalMobile(mobileNumber);
  const isCurrentMobileVerified =
    Boolean(normalizedCurrentMobile) && verifiedMobile === normalizedCurrentMobile;

  const handleRequestMobileOtp = async () => {
    if (!user || otpCooldown > 0) return;
    setFeedback(null);
    setOtpSetupHelpMsg(null);
    if (!isValidNepalMobile(mobileNumber)) {
      setFeedback({ type: 'error', message: t.roadmap.validationError });
      return;
    }
    setOtpSending(true);
    try {
      const res = await sendRealMobileOtp({
        uid: user.uid,
        mobileNumber: normalizedCurrentMobile,
        recaptchaContainerId: 'kb-acc-otp-recaptcha',
      });
      setOtpSentToMobile(normalizedCurrentMobile);
      setOtpDeliveryMethod(res.deliveryMethod);
      setOtpVerificationId(res.verificationId);
      setOtpChallengeToken(res.challengeToken);
      setOtpPreviewCode(null);
      setOtpInput('');
      setOtpCooldown(30);
    } catch (err) {
      if (err instanceof OtpSetupRequiredError) {
        setOtpSetupHelpMsg(err.message);
      } else {
        setFeedback({
          type: 'error',
          message: err instanceof Error ? err.message : 'Failed to send SMS OTP.',
        });
      }
    } finally {
      setOtpSending(false);
    }
  };

  const handleRequestTestOtpFallback = async () => {
    if (!user) return;
    setFeedback(null);
    if (!isValidNepalMobile(mobileNumber)) {
      setFeedback({ type: 'error', message: t.roadmap.validationError });
      return;
    }
    setOtpSending(true);
    try {
      const res = await requestPreviewTestOtp({
        uid: user.uid,
        mobileNumber: normalizedCurrentMobile,
      });
      setOtpSentToMobile(normalizedCurrentMobile);
      setOtpDeliveryMethod('preview_test');
      setOtpVerificationId(undefined);
      setOtpChallengeToken(res.challengeToken);
      setOtpSetupHelpMsg(null);
      setOtpPreviewCode(res.previewOtp ?? null);
      setOtpInput('');
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Could not generate test OTP.',
      });
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyMobileOtp = async () => {
    if (!user) return;
    setFeedback(null);
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setFeedback({ type: 'error', message: 'Please enter the 6-digit OTP code.' });
      return;
    }
    if (!otpDeliveryMethod) {
      setFeedback({ type: 'error', message: 'Please click Send OTP first.' });
      return;
    }
    setOtpVerifying(true);
    try {
      const res = await verifyMobileOtpCode({
        uid: user.uid,
        mobileNumber: normalizedCurrentMobile,
        otp: otpInput.trim(),
        deliveryMethod: otpDeliveryMethod,
        verificationId: otpVerificationId,
        challengeToken: otpChallengeToken,
      });
      setVerifiedMobile(normalizeNepalMobile(res.mobileNumber));
      setOtpPreviewCode(null);
      setOtpSetupHelpMsg(null);
      setOtpInput('');
      setFeedback({ type: 'success', message: t.onboarding.otpVerifiedBadge });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Invalid or expired OTP.',
      });
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleConfirmDeleteAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setDeleteError(null);
    if (deleteConfirmText.trim() !== 'DELETE') {
      setDeleteError(t.account.deleteKeywordError);
      return;
    }
    setDeletingAccount(true);
    try {
      await deleteOwnAccountAndData(user);
      setDeleteModalOpen(false);
      await refreshProfiles();
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Could not delete your account right now. Please sign out, sign back in, and try again.',
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSaveCore = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    if (fullName.trim().length < 2) {
      setFeedback({ type: 'error', message: t.roadmap.validationError });
      return;
    }
    const age = calculateAgeFromDob(dateOfBirth);
    const minAge = accountType === 'driver' || accountType === 'both' ? 18 : 16;
    if (age === null || age < minAge) {
      setFeedback({ type: 'error', message: t.onboarding.dobValidationError });
      return;
    }
    if (!isValidNepalMobile(mobileNumber)) {
      setFeedback({ type: 'error', message: t.roadmap.validationError });
      return;
    }
    if (!isCurrentMobileVerified) {
      setFeedback({ type: 'error', message: t.account.mobileChangeOtpHint });
      return;
    }
    if (
      district.trim().length < 2 ||
      municipality.trim().length < 2 ||
      wardNumber.trim().length < 1 ||
      tole.trim().length < 2
    ) {
      setFeedback({ type: 'error', message: t.onboarding.missingAddressError });
      return;
    }
    if (
      emergencyContactName.trim().length < 2 ||
      !isValidNepalMobile(emergencyContactPhone)
    ) {
      setFeedback({ type: 'error', message: t.onboarding.missingEmergencyError });
      return;
    }
    if (!isValidImageDataUrl(profilePhotoDataUrl)) {
      setFeedback({ type: 'error', message: t.onboarding.missingProfilePhotoError });
      return;
    }

    const emailToSave =
      user.email?.trim() || `${user.uid}@facebook.khalibus.local`;

    setSaving(true);
    try {
      await saveUserAccount(
        user.uid,
        emailToSave,
        {
          fullName,
          dateOfBirth,
          mobileNumber: normalizedCurrentMobile,
          mobileVerificationStatus: 'otp_verified',
          preferredLanguage,
          accountType,
          homeCity: `${municipality.trim()}-${wardNumber.trim()}, ${district.trim()}`,
          province,
          district,
          municipality,
          wardNumber,
          tole,
          emergencyContactName,
          emergencyContactPhone,
          profilePhotoDataUrl,
        },
        Boolean(userAccount),
      );
      await refreshProfiles();
      setFeedback({ type: 'success', message: t.account.coreSavedMsg });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save your details.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassenger = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    setSaving(true);
    try {
      await savePassengerProfile(
        user.uid,
        {
          preferredCorridor,
          defaultSeatNeed,
          travelNotes,
        },
        Boolean(passengerProfile),
      );
      await refreshProfiles();
      setFeedback({ type: 'success', message: t.account.passengerSavedMsg });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save travel preferences.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDriver = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    if (
      licenceNumber.trim().length < 4 ||
      licenceIssuedDate.trim().length < 8 ||
      licenceExpiry.trim().length < 8 ||
      operatingCorridors.trim().length < 2
    ) {
      setFeedback({ type: 'error', message: t.onboarding.missingLicenceFieldsError });
      return;
    }
    if (licenceExpiry <= licenceIssuedDate) {
      setFeedback({ type: 'error', message: t.onboarding.licenceDateOrderError });
      return;
    }
    if (!isValidImageDataUrl(licencePhotoDataUrl)) {
      setFeedback({
        type: 'error',
        message: t.onboarding.missingLicencePhotoError,
      });
      return;
    }

    setSaving(true);
    try {
      await saveDriverProfile(
        user.uid,
        {
          licenceNumber,
          licenceIssuedDate,
          licenceExpiry,
          operatingCorridors,
          licencePhotoDataUrl,
        },
        Boolean(driverProfile),
      );
      await refreshProfiles();
      setFeedback({ type: 'success', message: t.account.driverSavedMsg });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save licence details.',
      });
    } finally {
      setSaving(false);
    }
  };

  const driverStatusLabel = (() => {
    const status = driverProfile?.verificationStatus ?? 'pending_review';
    switch (status) {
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
    <section id="account-portal" className="bg-slate-50 border-b border-slate-200 scroll-mt-20 min-h-[70vh]">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-10 lg:py-14">
        {onBackToSearch && (
          <div className="pb-6">
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.nav.backToSearch}</span>
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              {t.account.sectionTitle}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {t.account.sectionLead}
            </p>
          </div>

          {user && (
            <div className="flex flex-wrap items-center gap-4">
              {userAccount?.profilePhotoDataUrl && (
                <img
                  src={userAccount.profilePhotoDataUrl}
                  alt={`${userAccount.fullName} profile photo`}
                  width={40}
                  height={40}
                  decoding="async"
                  className="w-10 h-10 rounded-full object-cover border border-slate-300"
                />
              )}
              <div className="text-xs sm:text-sm text-slate-600">
                <span>{t.account.signedInLabel}: </span>
                <span className="font-semibold text-slate-900">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.account.signOutBtn}</span>
              </button>
            </div>
          )}
        </div>

        {!authReady || (user && profileLoading) ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600">
            {t.account.loadingText}
          </div>
        ) : !user ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="max-w-xl space-y-2.5">
              <div className="inline-flex items-center gap-2 text-red-700">
                <UserCheck className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-semibold">KHĀLI BUS</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {t.account.signInTitle}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.account.signInBody}
              </p>
              {authError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {authError}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
            >
              {t.account.signInBtn}
            </button>
          </div>
        ) : !isUserAccountComplete(userAccount) ||
          !isDriverSetupComplete(userAccount, driverProfile) ? (
          <AppOnboardingGate />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 sm:px-8 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="KHĀLI BUS workspace"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
              >
                {(
                  [
                    {
                      id: 'bookings',
                      label:
                        pendingDriverRequests > 0
                          ? `${t.account.tabBookings} (${pendingDriverRequests})`
                          : t.account.tabBookings,
                    },
                    { id: 'trips', label: t.account.tabTrips },
                    { id: 'vehicles', label: t.account.tabVehicles },
                    {
                      id: 'notifications',
                      label:
                        unreadNotificationsCount > 0
                          ? `${t.account.tabNotifications} (${unreadNotificationsCount})`
                          : t.account.tabNotifications,
                    },
                    { id: 'profile_help', label: t.account.tabProfileHelp },
                    ...(isAdmin
                      ? ([{ id: 'admin', label: t.account.tabAdmin }] as const)
                      : []),
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setFeedback(null);
                    }}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {userAccount && (
                <p className="text-xs font-medium text-slate-500">
                  {t.account.mobileStatusLabel}:{' '}
                  <span className="text-slate-800">{userAccount.mobileNumber}</span>
                </p>
              )}
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {profileLoading && (
                <p className="text-sm text-slate-500">{t.account.loadingText}</p>
              )}

              {!profileLoading && !userAccount && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <p className="text-xs sm:text-sm text-amber-950 font-medium">
                    {t.account.setupPhoneHint}
                  </p>
                  {activeTab !== 'profile_help' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('profile_help');
                        setProfileSubTab('core');
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.account.tabCore}
                    </button>
                  )}
                </div>
              )}

              {feedback && (
                <div
                  role={feedback.type === 'error' ? 'alert' : 'status'}
                  className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  {feedback.type === 'success' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              {activeTab === 'bookings' && (
                <BookingsTab
                  onRateBooking={(booking) => onRateBooking?.(booking)}
                  onReportSafety={(booking: BookingDoc, role) => {
                    setSafetyPrefill({
                      tripId: booking.tripId,
                      bookingId: booking.id,
                      defaultRole: role,
                    });
                    setFeedback(null);
                    setActiveTab('profile_help');
                    setProfileSubTab('safety');
                  }}
                />
              )}

              {activeTab === 'trips' && <DriverTripsTab />}

              {activeTab === 'vehicles' && <DriverVehiclesTab />}

              {activeTab === 'notifications' && (
                <NotificationsTab onRateBooking={onRateBooking} />
              )}

              {activeTab === 'profile_help' && (
                <div className="space-y-6">
                  <div
                    role="tablist"
                    aria-label="Profile and safety sections"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
                  >
                    {(
                      [
                        { id: 'core', label: t.account.tabCore },
                        { id: 'driver', label: t.account.tabDriver },
                        { id: 'passenger', label: t.account.tabPassenger },
                        { id: 'safety', label: t.account.tabSafety },
                      ] as const
                    ).map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        role="tab"
                        aria-selected={profileSubTab === sub.id}
                        onClick={() => {
                          setProfileSubTab(sub.id);
                          setFeedback(null);
                        }}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          profileSubTab === sub.id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>

                  {profileSubTab === 'core' && (
                    <form
                      onSubmit={(e) => void handleSaveCore(e)}
                      className="grid grid-cols-1 md:grid-cols-2 gap-5"
                    >
                      <div className="md:col-span-2 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                          {profilePhotoDataUrl ? (
                            <img
                              src={profilePhotoDataUrl}
                              alt="Uploaded profile portrait preview"
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Camera className="w-5 h-5 text-slate-400" aria-hidden="true" />
                          )}
                        </div>
                        <div className="space-y-1 flex-1">
                          <label
                            htmlFor="acc-profile-photo"
                            className="block text-xs font-semibold text-slate-900"
                          >
                            {t.onboarding.profilePhotoLabel}
                          </label>
                          <div className="flex flex-wrap items-center gap-3">
                            <label
                              htmlFor="acc-profile-photo"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                              <span>
                                {profilePhotoDataUrl
                                  ? t.onboarding.changePhotoBtn
                                  : t.onboarding.uploadPhotoBtn}
                              </span>
                            </label>
                            <input
                              id="acc-profile-photo"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => void handleCorePhotoUpload(e)}
                              className="sr-only"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="acc-fullname"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.fullNameLabel}
                        </label>
                        <input
                          id="acc-fullname"
                          type="text"
                          required
                          maxLength={100}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="acc-dob"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.dateOfBirthLabel}
                        </label>
                        <input
                          id="acc-dob"
                          type="date"
                          required
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div className="md:col-span-2 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                          <div className="flex-1">
                            <label
                              htmlFor="acc-mobile"
                              className="block text-xs font-semibold text-slate-700 mb-1.5"
                            >
                              {t.account.mobileLabel}
                            </label>
                            <input
                              id="acc-mobile"
                              type="tel"
                              required
                              maxLength={16}
                              placeholder="+97798XXXXXXXX"
                              value={mobileNumber}
                              onChange={(e) => setMobileNumber(e.target.value)}
                              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                            />
                          </div>

                          {isCurrentMobileVerified ? (
                            <span className="inline-flex items-center gap-1.5 h-11 px-3.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg shrink-0">
                              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                              <span>{t.onboarding.otpVerifiedBadge}</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={otpSending || otpCooldown > 0}
                              onClick={() => void handleRequestMobileOtp()}
                              className="h-11 px-4 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                            >
                              {otpSending
                                ? '...'
                                : otpCooldown > 0
                                  ? `${t.onboarding.resendOtpBtn} (${otpCooldown}s)`
                                  : otpSentToMobile === normalizedCurrentMobile
                                    ? t.onboarding.resendOtpBtn
                                    : t.onboarding.sendOtpBtn}
                            </button>
                          )}
                        </div>

                        {!isCurrentMobileVerified && (
                          <div className="space-y-3 pt-1">
                            <p className="text-xs font-medium text-amber-900">
                              {t.account.mobileChangeOtpHint}
                            </p>
                            {(otpDeliveryMethod === 'server_sms' ||
                              otpDeliveryMethod === 'firebase_phone') &&
                              otpSentToMobile === normalizedCurrentMobile && (
                                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-center gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                  <span>
                                    {t.onboarding.otpSmsSentNote}{' '}
                                    <strong className="font-mono tabular-nums">
                                      {maskNepalPhone(toNepalE164(otpSentToMobile))}
                                    </strong>
                                  </span>
                                </div>
                              )}
                            {otpSetupHelpMsg && (
                              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 space-y-2 text-xs text-amber-950">
                                <p className="font-bold text-amber-900">
                                  {t.onboarding.otpSetupTitle}
                                </p>
                                <p className="leading-relaxed">{otpSetupHelpMsg}</p>
                                <button
                                  type="button"
                                  disabled={otpSending}
                                  onClick={() => void handleRequestTestOtpFallback()}
                                  className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white border border-amber-300 font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
                                >
                                  {t.onboarding.otpUseTestFallbackBtn}
                                </button>
                              </div>
                            )}
                            {otpPreviewCode && (
                              <p className="text-xs font-medium text-amber-950 bg-amber-100/80 border border-amber-200 rounded-lg px-3 py-2">
                                {t.onboarding.otpPreviewNote}{' '}
                                <strong className="font-mono text-sm tracking-widest">
                                  {otpPreviewCode}
                                </strong>
                              </p>
                            )}
                            <div className="flex flex-col sm:flex-row gap-2.5">
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                placeholder={t.onboarding.otpInputLabel}
                                value={otpInput}
                                onChange={(e) => setOtpInput(e.target.value)}
                                className="h-10 px-3 text-sm font-mono tracking-widest bg-white border border-slate-300 rounded-lg text-slate-900 flex-1"
                              />
                              <button
                                type="button"
                                disabled={otpVerifying}
                                onClick={() => void handleVerifyMobileOtp()}
                                className="h-10 px-4 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                {otpVerifying ? '...' : t.onboarding.verifyOtpBtn}
                              </button>
                            </div>
                          </div>
                        )}
                        <div id="kb-acc-otp-recaptcha" className="min-h-[1px]" />
                      </div>

                      <div>
                        <label
                          htmlFor="acc-province"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.provinceLabel}
                        </label>
                        <select
                          id="acc-province"
                          value={province}
                          onChange={(e) => handleProvinceChange(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        >
                          {NEPAL_PROVINCE_DIVISIONS.map((prov) => (
                            <option key={prov.province} value={prov.province}>
                              {language === 'ne'
                                ? `${prov.provinceNe} (${prov.province})`
                                : prov.province}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="acc-district"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.districtLabel} ({districtOptions.length})
                        </label>
                        <AddressDropdownInput
                          id="acc-district"
                          value={district}
                          onChange={handleDistrictChange}
                          options={districtOptions}
                          language={language}
                          required
                          minLength={2}
                          maxLength={60}
                          ariaLabel={t.account.districtLabel}
                          placeholder={t.onboarding.districtPlaceholder}
                          roundedClass="rounded-lg"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="acc-municipality"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.municipalityLabel}
                          {municipalityOptions.length > 0
                            ? ` (${municipalityOptions.length})`
                            : ''}
                        </label>
                        <AddressDropdownInput
                          id="acc-municipality"
                          value={municipality}
                          onChange={setMunicipality}
                          options={municipalityOptions}
                          language={language}
                          required
                          minLength={2}
                          maxLength={100}
                          ariaLabel={t.account.municipalityLabel}
                          placeholder={
                            municipalityOptions.length > 0
                              ? t.onboarding.municipalityPlaceholder
                              : language === 'ne'
                                ? 'पहिले जिल्ला छान्नुहोस्'
                                : 'Select district first'
                          }
                          emptyListMessage={
                            language === 'ne'
                              ? 'पहिले जिल्ला छान्नुहोस्, त्यसपछि सबै नगरपालिका/गाउँपालिका यहाँ देखिनेछ।'
                              : 'Please select a District first to load all its municipalities.'
                          }
                          roundedClass="rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="acc-ward"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            {t.account.wardNumberLabel}
                          </label>
                          <input
                            id="acc-ward"
                            type="text"
                            required
                            maxLength={12}
                            value={wardNumber}
                            onChange={(e) => setWardNumber(e.target.value)}
                            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="acc-tole"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            {t.account.toleLabel}
                          </label>
                          <input
                            id="acc-tole"
                            type="text"
                            required
                            maxLength={100}
                            value={tole}
                            onChange={(e) => setTole(e.target.value)}
                            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.account.accountTypeLabel}
                        </span>
                        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                          {(
                            [
                              { id: 'passenger', label: t.account.typePassenger },
                              { id: 'driver', label: t.account.typeDriver },
                              { id: 'both', label: t.account.typeBoth },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setAccountType(opt.id)}
                              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                accountType === opt.id
                                  ? 'bg-white text-slate-900 shadow-sm'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.account.languageLabel}
                        </span>
                        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                          <button
                            type="button"
                            onClick={() => setPreferredLanguage('en')}
                            className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                              preferredLanguage === 'en'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            English
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreferredLanguage('ne')}
                            className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                              preferredLanguage === 'ne'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            नेपाली
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="acc-em-name"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.emergencyNameLabel}
                        </label>
                        <input
                          id="acc-em-name"
                          type="text"
                          required
                          maxLength={100}
                          value={emergencyContactName}
                          onChange={(e) => setEmergencyContactName(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="acc-em-phone"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.emergencyPhoneLabel}
                        </label>
                        <input
                          id="acc-em-phone"
                          type="tel"
                          required
                          maxLength={16}
                          placeholder="+97798XXXXXXXX"
                          value={emergencyContactPhone}
                          onChange={(e) => setEmergencyContactPhone(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div className="md:col-span-2 pt-2">
                        <button
                          type="submit"
                          disabled={saving || !isCurrentMobileVerified}
                          className="px-6 h-11 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          {t.account.saveCoreBtn}
                        </button>
                      </div>
                    </form>
                  )}

                  {profileSubTab === 'core' && (
                    <div className="mt-8 p-5 rounded-xl border border-red-200 bg-red-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="space-y-1 max-w-xl">
                        <h4 className="font-display text-sm font-bold text-red-900 flex items-center gap-2">
                          <Trash2 className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                          <span>{t.account.deleteAccountTitle}</span>
                        </h4>
                        <p className="text-xs text-red-800 leading-relaxed">
                          {t.account.deleteAccountBody}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteConfirmText('');
                          setDeleteError(null);
                          setDeleteModalOpen(true);
                        }}
                        className="px-4 h-10 text-xs font-semibold text-red-700 bg-white border border-red-300 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t.account.deleteAccountBtn}
                      </button>
                    </div>
                  )}

                  {profileSubTab === 'passenger' && (
                    <form
                      onSubmit={(e) => void handleSavePassenger(e)}
                      className="grid grid-cols-1 md:grid-cols-2 gap-5"
                    >
                      <div>
                        <label
                          htmlFor="pax-corridor"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.corridorLabel}
                        </label>
                        <input
                          id="pax-corridor"
                          type="text"
                          required
                          maxLength={120}
                          placeholder="Butwal – Kathmandu"
                          value={preferredCorridor}
                          onChange={(e) => setPreferredCorridor(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="pax-seats"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.seatNeedLabel}
                        </label>
                        <select
                          id="pax-seats"
                          value={defaultSeatNeed}
                          onChange={(e) => setDefaultSeatNeed(Number(e.target.value))}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        >
                          {[1, 2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label
                          htmlFor="pax-notes"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.travelNotesLabel}
                        </label>
                        <textarea
                          id="pax-notes"
                          rows={3}
                          maxLength={240}
                          value={travelNotes}
                          onChange={(e) => setTravelNotes(e.target.value)}
                          className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="px-6 h-11 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          {t.account.savePassengerBtn}
                        </button>
                      </div>
                    </form>
                  )}

                  {profileSubTab === 'driver' && (
                    <form
                      onSubmit={(e) => void handleSaveDriver(e)}
                      className="grid grid-cols-1 md:grid-cols-2 gap-5"
                    >
                      <div className="md:col-span-2 p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                        <ShieldCheck
                          className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-slate-900">
                            {t.account.verificationStatusLabel}: {driverStatusLabel}
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {t.account.verificationNotice}
                          </p>
                        </div>
                      </div>

                      <div className="md:col-span-2 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="w-28 h-18 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                          {licencePhotoDataUrl ? (
                            <img
                              src={licencePhotoDataUrl}
                              alt="Uploaded driving licence document preview"
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileCheck2
                              className="w-5 h-5 text-slate-400"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="space-y-1 flex-1">
                          <label
                            htmlFor="drv-licence-photo"
                            className="block text-xs font-semibold text-slate-900"
                          >
                            {t.onboarding.licencePhotoLabel}
                          </label>
                          <div className="flex flex-wrap items-center gap-3">
                            <label
                              htmlFor="drv-licence-photo"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                            >
                              <Camera
                                className="w-3.5 h-3.5 text-red-700"
                                aria-hidden="true"
                              />
                              <span>
                                {licencePhotoDataUrl
                                  ? t.onboarding.changePhotoBtn
                                  : t.onboarding.uploadPhotoBtn}
                              </span>
                            </label>
                            <input
                              id="drv-licence-photo"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => void handleDriverLicencePhotoUpload(e)}
                              className="sr-only"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="drv-licence"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.licenceNumberLabel}
                        </label>
                        <input
                          id="drv-licence"
                          type="text"
                          required
                          maxLength={40}
                          placeholder="04-06-00123456"
                          value={licenceNumber}
                          onChange={(e) => setLicenceNumber(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="drv-corridors"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.operatingCorridorsLabel}
                        </label>
                        <input
                          id="drv-corridors"
                          type="text"
                          required
                          maxLength={160}
                          placeholder="Butwal – Mugling – Kathmandu"
                          value={operatingCorridors}
                          onChange={(e) => setOperatingCorridors(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="drv-issued"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.licenceIssuedDateLabel}
                        </label>
                        <input
                          id="drv-issued"
                          type="date"
                          required
                          value={licenceIssuedDate}
                          onChange={(e) => setLicenceIssuedDate(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="drv-expiry"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.account.licenceExpiryLabel}
                        </label>
                        <input
                          id="drv-expiry"
                          type="date"
                          required
                          value={licenceExpiry}
                          onChange={(e) => setLicenceExpiry(e.target.value)}
                          className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="px-6 h-11 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          {t.account.saveDriverBtn}
                        </button>
                      </div>
                    </form>
                  )}

                  {profileSubTab === 'safety' && (
                    <SafetyReportsTab
                      prefillContext={safetyPrefill}
                      onClearPrefill={() => setSafetyPrefill(null)}
                    />
                  )}
                </div>
              )}

              {activeTab === 'admin' && isAdmin && (
                <div className="space-y-6">
                  <div
                    role="tablist"
                    aria-label="Admin sections"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={adminSubArea === 'dashboard'}
                      onClick={() => setAdminSubArea('dashboard')}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        adminSubArea === 'dashboard'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.account.tabAdminDashboard}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={adminSubArea === 'catalog'}
                      onClick={() => setAdminSubArea('catalog')}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        adminSubArea === 'catalog'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.account.tabAdminCatalog}
                    </button>
                  </div>

                  {adminSubArea === 'dashboard' ? (
                    <AdminDashboardTab />
                  ) : (
                    <AdminVehicleCatalogTab />
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.account.deleteModalTitle}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => !deletingAccount && setDeleteModalOpen(false)}
          />
          <form
            onSubmit={(e) => void handleConfirmDeleteAccount(e)}
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-red-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-red-700">
                <Trash2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {t.account.deleteModalTitle}
                </h3>
              </div>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full text-slate-500 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t.account.deleteModalBody}
            </p>

            {deleteError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900"
              >
                {deleteError}
              </div>
            )}

            <div>
              <label
                htmlFor="acc-delete-confirm"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {t.account.deleteModalInputLabel}
              </label>
              <input
                id="acc-delete-confirm"
                type="text"
                autoFocus
                placeholder="DELETE"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="w-full h-11 px-3 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 h-10 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {t.account.deleteModalCancelBtn}
              </button>
              <button
                type="submit"
                disabled={deletingAccount}
                className="px-4 h-10 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 cursor-pointer"
              >
                {deletingAccount
                  ? t.account.deletingAccountBtn
                  : t.account.deleteModalConfirmBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
