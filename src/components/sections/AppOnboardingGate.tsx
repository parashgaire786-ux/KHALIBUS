import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Camera,
  Car,
  CheckCircle2,
  FileCheck2,
  LogOut,
  MapPin,
  ShieldCheck,
  Smartphone,
  Upload,
  User,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/app.config';
import {
  getDistrictsForProvince,
  getMunicipalitiesForDistrict,
  NEPAL_PROVINCE_DIVISIONS,
} from '../../constants/nepalAdministrativeDivisions';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  fetchOtpStatus,
  OtpSetupRequiredError,
  requestPreviewTestOtp,
  sendRealMobileOtp,
  verifyMobileOtpCode,
  type OtpDeliveryMethod,
  type OtpStatusResult,
} from '../../services/otpService';
import { maskNepalPhone, toNepalE164 } from '../../utils/phoneFormat';
import {
  isValidNepalMobile,
  NEPAL_PROVINCES,
  normalizeNepalMobile,
  saveDriverProfile,
  saveUserAccount,
} from '../../services/profileService';
import type { AccountParticipationType } from '../../types/domain';
import {
  compressImageFileToDataUrl,
  isValidImageDataUrl,
} from '../../utils/imageUpload';
import { calculateAgeFromDob } from '../../utils/profileCompleteness';
import { AddressDropdownInput } from '../common/AddressDropdownInput';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import type { PublicSeoPath } from '../../seo/seoRoutes';

type OnboardingStep = 'login' | 'otp' | 'details' | 'licence' | 'photo';

export function AppOnboardingGate({
  forceDriverUpgrade = false,
  onCompleted,
  onOpenLegal,
  onNavigatePath,
}: {
  forceDriverUpgrade?: boolean;
  onCompleted?: () => void;
  onOpenLegal?: (tab: 'privacy' | 'terms') => void;
  onNavigatePath?: (path: PublicSeoPath) => void;
}) {
  const { language, setLanguage, t } = useLanguage();
  const {
    user,
    userAccount,
    driverProfile,
    authError,
    signInWithGoogle,
    signInWithFacebook,
    signOut,
    refreshProfiles,
  } = useAuth();

  const [step, setStep] = useState<OnboardingStep>(() => {
    if (!user) return 'login';
    if (forceDriverUpgrade && userAccount) return 'licence';
    return 'otp';
  });

  // Form states prefilled from any saved userAccount/driverProfile
  const [dateOfBirth, setDateOfBirth] = useState(
    userAccount?.dateOfBirth || '',
  );
  const [mobileNumber, setMobileNumber] = useState(
    userAccount?.mobileNumber || '',
  );
  const [otpSentToMobile, setOtpSentToMobile] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [previewOtpCode, setPreviewOtpCode] = useState<string | null>(null);
  const [otpDeliveryMethod, setOtpDeliveryMethod] =
    useState<OtpDeliveryMethod | null>(null);
  const [otpVerificationId, setOtpVerificationId] = useState<string | undefined>(
    undefined,
  );
  const [otpChallengeToken, setOtpChallengeToken] = useState<string | undefined>(
    undefined,
  );
  const [otpSetupHelpMsg, setOtpSetupHelpMsg] = useState<string | null>(null);
  const [otpStatus, setOtpStatus] = useState<OtpStatusResult | null>(null);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [verifiedMobile, setVerifiedMobile] = useState<string>(() =>
    userAccount?.mobileVerificationStatus === 'otp_verified' &&
    userAccount.mobileNumber
      ? normalizeNepalMobile(userAccount.mobileNumber)
      : '',
  );
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);

  const [accountType, setAccountType] = useState<AccountParticipationType>(() => {
    if (forceDriverUpgrade) {
      return userAccount?.accountType === 'both' ? 'both' : 'driver';
    }
    return userAccount?.accountType ?? 'passenger';
  });
  const [fullName, setFullName] = useState(
    userAccount?.fullName || user?.displayName || '',
  );
  const [province, setProvince] = useState(
    userAccount?.province || NEPAL_PROVINCES[4],
  );
  const [district, setDistrict] = useState(userAccount?.district || '');
  const [municipality, setMunicipality] = useState(
    userAccount?.municipality || '',
  );
  const [wardNumber, setWardNumber] = useState(userAccount?.wardNumber || '');
  const [tole, setTole] = useState(userAccount?.tole || '');
  const [emergencyContactName, setEmergencyContactName] = useState(
    userAccount?.emergencyContactName || '',
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    userAccount?.emergencyContactPhone || '',
  );

  // Driver licence states
  const [licenceNumber, setLicenceNumber] = useState(
    driverProfile?.licenceNumber || '',
  );
  const [licenceIssuedDate, setLicenceIssuedDate] = useState(
    driverProfile?.licenceIssuedDate || '',
  );
  const [licenceExpiry, setLicenceExpiry] = useState(
    driverProfile?.licenceExpiry || '',
  );
  const [operatingCorridors, setOperatingCorridors] = useState(
    driverProfile?.operatingCorridors || '',
  );
  const [licencePhotoDataUrl, setLicencePhotoDataUrl] = useState(
    driverProfile?.licencePhotoDataUrl || '',
  );

  // Profile photo state
  const [profilePhotoDataUrl, setProfilePhotoDataUrl] = useState(
    userAccount?.profilePhotoDataUrl || '',
  );

  const [uploadingLicence, setUploadingLicence] = useState(false);
  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopCameraStream = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
    setCameraStarting(false);
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  useEffect(() => {
    if (step !== 'photo') {
      stopCameraStream();
    }
  }, [step]);

  useEffect(() => {
    void fetchOtpStatus().then((status) => {
      if (status) setOtpStatus(status);
    });
  }, []);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setOtpCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [otpCooldown]);

  useEffect(() => {
    if (!user) {
      setStep('login');
      return;
    }
    if (step === 'login') {
      if (forceDriverUpgrade && userAccount) {
        setStep('licence');
      } else {
        setStep('otp');
      }
    }
  }, [user, forceDriverUpgrade, userAccount, step]);

  useEffect(() => {
    if (userAccount) {
      setFullName((prev) => prev || (userAccount.fullName ?? ''));
      setDateOfBirth((prev) => prev || (userAccount.dateOfBirth ?? ''));
      setMobileNumber((prev) => prev || (userAccount.mobileNumber ?? ''));
      if (
        userAccount.mobileVerificationStatus === 'otp_verified' &&
        userAccount.mobileNumber
      ) {
        setVerifiedMobile(normalizeNepalMobile(userAccount.mobileNumber));
      }
      setProvince((prev) => userAccount.province || prev);
      setDistrict((prev) => prev || (userAccount.district ?? ''));
      setMunicipality((prev) => prev || (userAccount.municipality ?? ''));
      setWardNumber((prev) => prev || (userAccount.wardNumber ?? ''));
      setTole((prev) => prev || (userAccount.tole ?? ''));
      setEmergencyContactName(
        (prev) => prev || (userAccount.emergencyContactName ?? ''),
      );
      setEmergencyContactPhone(
        (prev) => prev || (userAccount.emergencyContactPhone ?? ''),
      );
      if (userAccount.profilePhotoDataUrl) {
        setProfilePhotoDataUrl((prev) => prev || userAccount.profilePhotoDataUrl || '');
      }
      if (!forceDriverUpgrade) {
        setAccountType(userAccount.accountType ?? 'passenger');
      } else {
        setAccountType(
          userAccount.accountType === 'passenger'
            ? 'both'
            : (userAccount.accountType ?? 'driver'),
        );
      }
    } else if (user?.displayName) {
      setFullName((prev) => prev || user.displayName || '');
    }
  }, [userAccount, user, forceDriverUpgrade]);

  useEffect(() => {
    if (driverProfile) {
      setLicenceNumber((prev) => prev || (driverProfile.licenceNumber ?? ''));
      setLicenceIssuedDate((prev) => prev || (driverProfile.licenceIssuedDate ?? ''));
      setLicenceExpiry((prev) => prev || (driverProfile.licenceExpiry ?? ''));
      setOperatingCorridors((prev) => prev || (driverProfile.operatingCorridors ?? ''));
      if (driverProfile.licencePhotoDataUrl) {
        setLicencePhotoDataUrl((prev) => prev || driverProfile.licencePhotoDataUrl || '');
      }
    }
  }, [driverProfile]);

  const isDriverRole = accountType === 'driver' || accountType === 'both';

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

  const normalizedMobile = normalizeNepalMobile(mobileNumber);
  const isCurrentMobileVerified =
    Boolean(normalizedMobile) && verifiedMobile === normalizedMobile;

  const stepsOrder: OnboardingStep[] = isDriverRole
    ? ['login', 'otp', 'details', 'licence', 'photo']
    : ['login', 'otp', 'details', 'photo'];

  const stepLabels: Record<OnboardingStep, string> = {
    login: t.onboarding.stepLogin,
    otp: t.onboarding.stepOtp,
    details: t.onboarding.stepDetails,
    licence: t.onboarding.stepLicence,
    photo: t.onboarding.stepPhoto,
  };

  const currentStepIndex = Math.max(0, stepsOrder.indexOf(step));

  const handleRequestOtp = async () => {
    if (!user || otpCooldown > 0) return;
    setErrorMsg(null);
    setOtpSetupHelpMsg(null);
    if (!isValidNepalMobile(mobileNumber)) {
      setErrorMsg(t.roadmap.validationError);
      return;
    }
    setOtpSending(true);
    try {
      const res = await sendRealMobileOtp({
        uid: user.uid,
        mobileNumber: normalizedMobile,
        recaptchaContainerId: 'kb-gate-otp-recaptcha',
      });
      setOtpSentToMobile(normalizedMobile);
      setOtpDeliveryMethod(res.deliveryMethod);
      setOtpVerificationId(res.verificationId);
      setOtpChallengeToken(res.challengeToken);
      setPreviewOtpCode(null);
      setOtpCode('');
      setOtpCooldown(30);
    } catch (err) {
      if (err instanceof OtpSetupRequiredError) {
        setOtpSetupHelpMsg(err.message);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Could not send SMS OTP code.',
        );
      }
    } finally {
      setOtpSending(false);
    }
  };

  const handleRequestTestOtpFallback = async () => {
    if (!user) return;
    setErrorMsg(null);
    if (!isValidNepalMobile(mobileNumber)) {
      setErrorMsg(t.roadmap.validationError);
      return;
    }
    setOtpSending(true);
    try {
      const res = await requestPreviewTestOtp({
        uid: user.uid,
        mobileNumber: normalizedMobile,
      });
      setOtpSentToMobile(normalizedMobile);
      setOtpDeliveryMethod('preview_test');
      setOtpVerificationId(undefined);
      setOtpChallengeToken(res.challengeToken);
      setOtpSetupHelpMsg(null);
      setPreviewOtpCode(res.previewOtp ?? null);
      setOtpCode('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not generate test preview OTP.',
      );
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);

    if (isCurrentMobileVerified) {
      setStep('details');
      return;
    }

    if (!isValidNepalMobile(mobileNumber)) {
      setErrorMsg(t.roadmap.validationError);
      return;
    }
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setErrorMsg('Please enter the 6-digit OTP code.');
      return;
    }
    if (!otpDeliveryMethod) {
      setErrorMsg('Please click Send OTP first.');
      return;
    }

    setOtpVerifying(true);
    try {
      const result = await verifyMobileOtpCode({
        uid: user.uid,
        mobileNumber: normalizedMobile,
        otp: otpCode.trim(),
        deliveryMethod: otpDeliveryMethod,
        verificationId: otpVerificationId,
        challengeToken: otpChallengeToken,
      });
      setVerifiedMobile(normalizeNepalMobile(result.mobileNumber));
      setPreviewOtpCode(null);
      setOtpSetupHelpMsg(null);
      setStep('details');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Invalid or expired OTP code.',
      );
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleDetailsSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg(t.roadmap.validationError);
      return;
    }
    const age = calculateAgeFromDob(dateOfBirth);
    const minAge = accountType === 'driver' || accountType === 'both' ? 18 : 16;
    if (age === null || age < minAge || age > 100) {
      setErrorMsg(t.onboarding.dobValidationError);
      return;
    }
    if (
      province.trim().length < 2 ||
      district.trim().length < 2 ||
      municipality.trim().length < 2 ||
      wardNumber.trim().length < 1 ||
      tole.trim().length < 2
    ) {
      setErrorMsg(t.onboarding.missingAddressError);
      return;
    }
    if (
      emergencyContactName.trim().length < 2 ||
      !isValidNepalMobile(emergencyContactPhone)
    ) {
      setErrorMsg(t.onboarding.missingEmergencyError);
      return;
    }

    if (accountType === 'driver' || accountType === 'both') {
      setStep('licence');
    } else {
      setStep('photo');
    }
  };

  const handleLicencePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploadingLicence(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxWidth: 900,
        maxHeight: 680,
        maxLengthChars: 225000,
      });
      setLicencePhotoDataUrl(dataUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not process licence photo.',
      );
    } finally {
      setUploadingLicence(false);
    }
  };

  const handleLicenceSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (
      licenceNumber.trim().length < 4 ||
      licenceIssuedDate.trim().length < 8 ||
      licenceExpiry.trim().length < 8 ||
      operatingCorridors.trim().length < 2
    ) {
      setErrorMsg(t.onboarding.missingLicenceFieldsError);
      return;
    }
    if (licenceExpiry <= licenceIssuedDate) {
      setErrorMsg(t.onboarding.licenceDateOrderError);
      return;
    }
    if (!isValidImageDataUrl(licencePhotoDataUrl)) {
      setErrorMsg(t.onboarding.missingLicencePhotoError);
      return;
    }
    setStep('photo');
  };

  const handleProfilePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCameraStream();
    setErrorMsg(null);
    setUploadingProfile(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxWidth: 360,
        maxHeight: 360,
        maxLengthChars: 165000,
      });
      setProfilePhotoDataUrl(dataUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not process profile photo.',
      );
    } finally {
      setUploadingProfile(false);
      e.target.value = '';
    }
  };

  const handleOpenLiveCamera = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      cameraInputRef.current?.click();
      return;
    }
    setCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      cameraStreamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current && cameraStreamRef.current) {
          videoRef.current.srcObject = cameraStreamRef.current;
          void videoRef.current.play().catch(() => {});
        }
      }, 40);
    } catch {
      setErrorMsg(t.onboarding.cameraPermissionError);
      stopCameraStream();
    } finally {
      setCameraStarting(false);
    }
  };

  const handleCaptureCameraFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const size = Math.min(video.videoWidth, video.videoHeight);
    const sx = Math.max(0, Math.floor((video.videoWidth - size) / 2));
    const sy = Math.max(0, Math.floor((video.videoHeight - size) / 2));
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, sx, sy, size, size, 0, 0, 360, 360);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    if (isValidImageDataUrl(dataUrl)) {
      setProfilePhotoDataUrl(dataUrl);
    }
    stopCameraStream();
  };

  const handleFinalSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);

    if (!isCurrentMobileVerified) {
      setStep('otp');
      setErrorMsg('Please complete OTP verification for your mobile number.');
      return;
    }
    if (!isValidImageDataUrl(profilePhotoDataUrl)) {
      setErrorMsg(t.onboarding.missingProfilePhotoError);
      return;
    }
    if (isDriverRole && !isValidImageDataUrl(licencePhotoDataUrl)) {
      setStep('licence');
      setErrorMsg(t.onboarding.missingLicencePhotoError);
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
          mobileNumber: normalizedMobile,
          mobileVerificationStatus: 'otp_verified',
          preferredLanguage: language,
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

      if (isDriverRole) {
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
      }

      await refreshProfiles();
      onCompleted?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not save your profile.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between py-8 px-4 sm:px-6">
      <main id="main-content" className="max-w-2xl w-full mx-auto space-y-6">
        {/* Top Bar with Brand & Language Switch */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-xl font-bold tracking-tight text-slate-900">
              {APP_CONFIG.brandName}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            <PWAInstallButton variant="light" alwaysShowHelp />

            <div
              role="group"
              aria-label="Language toggle"
              className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ne')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  language === 'ne'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                नेपाली
              </button>
            </div>

            {user && (
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.account.signOutBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* eSewa-style Step Progress Strip — hidden on initial login-only screen */}
        {step !== 'login' && (
          <nav
            aria-label="Onboarding steps"
            className="bg-white rounded-2xl border border-slate-200 p-4"
          >
            <ol
              className={`grid gap-2 ${
                isDriverRole ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {stepsOrder.map((stepId, idx) => {
                const isDone = idx < currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <li
                    key={stepId}
                    className={`flex flex-col items-center text-center gap-1 p-1.5 rounded-lg ${
                      isCurrent ? 'bg-red-50/70' : ''
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                        isDone
                          ? 'bg-emerald-700 text-white'
                          : isCurrent
                            ? 'bg-red-700 text-white'
                            : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isDone ? '✓' : idx + 1}
                    </span>
                    <span
                      className={`text-[11px] font-semibold leading-tight ${
                        isCurrent
                          ? 'text-red-800'
                          : isDone
                            ? 'text-emerald-800'
                            : 'text-slate-500'
                      }`}
                    >
                      {stepLabels[stepId]}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          {(errorMsg || authError) && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900"
            >
              {errorMsg || authError}
            </div>
          )}

          {/* STEP 1: CLEAN LOGIN-FIRST SCREEN */}
          {step === 'login' && (
            <div className="py-3 sm:py-5 space-y-7">
              <div className="space-y-3 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 text-red-700 flex items-center justify-center mx-auto shadow-xs">
                  <ShieldCheck className="w-7 h-7" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                    {t.onboarding.welcomeTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md mx-auto">
                    {t.onboarding.welcomeSubtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-3 max-w-sm mx-auto">
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="w-full h-12 px-5 flex items-center justify-center gap-3 text-sm font-bold text-white bg-red-700 rounded-xl hover:bg-red-800 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{t.account.signInGoogleBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void signInWithFacebook()}
                  className="w-full h-12 px-5 flex items-center justify-center gap-3 text-sm font-bold text-white bg-slate-900 rounded-xl hover:bg-slate-800 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{t.account.signInFacebookBtn}</span>
                </button>
              </div>

              {onOpenLegal && (
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => onOpenLegal('privacy')}
                    className="underline hover:text-slate-800 cursor-pointer"
                  >
                    {t.footer.privacyLink}
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('terms')}
                    className="underline hover:text-slate-800 cursor-pointer"
                  >
                    {t.footer.termsLink}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: MOBILE NUMBER & OTP VERIFICATION */}
          {step === 'otp' && user && (
            <form onSubmit={(e) => void handleVerifyOtp(e)} className="space-y-6">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-red-700 text-xs font-semibold">
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                  <span>{t.onboarding.stepOtp}</span>
                </div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {t.onboarding.otpTitle}
                </h1>
                <p className="text-sm text-slate-600">
                  {t.onboarding.otpSubtitle}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                  <div className="flex-1">
                    <label
                      htmlFor="gate-mobile"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.account.mobileLabel} *
                    </label>
                    <input
                      id="gate-mobile"
                      type="tel"
                      required
                      maxLength={16}
                      placeholder="+97798XXXXXXXX"
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value);
                        setErrorMsg(null);
                      }}
                      className="w-full h-12 px-4 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={otpSending || otpCooldown > 0}
                    onClick={() => void handleRequestOtp()}
                    className="h-12 px-5 text-xs sm:text-sm font-semibold text-slate-900 bg-slate-100 border border-slate-300 rounded-xl hover:bg-slate-200 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                  >
                    {otpSending
                      ? '...'
                      : otpCooldown > 0
                        ? `${otpSentToMobile === normalizedMobile ? t.onboarding.resendOtpBtn : t.onboarding.sendOtpBtn} (${otpCooldown}s)`
                        : otpSentToMobile === normalizedMobile
                          ? t.onboarding.resendOtpBtn
                          : t.onboarding.sendOtpBtn}
                  </button>
                </div>

                {otpStatus && !otpStatus.smsGatewayConfigured && !otpSetupHelpMsg && (
                  <p className="text-xs text-slate-500">
                    {language === 'ne'
                      ? 'तपाईंको मोबाइल नम्बरमा सिधै SMS OTP पठाइनेछ।'
                      : 'Verification code will be delivered to your Nepal mobile number.'}
                  </p>
                )}

                {isCurrentMobileVerified && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{t.onboarding.otpVerifiedBadge}</span>
                  </div>
                )}

                {(otpDeliveryMethod === 'server_sms' ||
                  otpDeliveryMethod === 'firebase_phone') &&
                  otpSentToMobile === normalizedMobile &&
                  !isCurrentMobileVerified && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 flex items-center gap-2">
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
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5 text-xs text-amber-950">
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

                {previewOtpCode && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 flex items-center justify-between gap-3">
                    <span>
                      {t.onboarding.otpPreviewNote}{' '}
                      <strong className="font-mono text-base tracking-widest">
                        {previewOtpCode}
                      </strong>
                    </span>
                  </div>
                )}

                <div id="kb-gate-otp-recaptcha" className="min-h-[1px]" />

                {!isCurrentMobileVerified && (
                  <div>
                    <label
                      htmlFor="gate-otp-code"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.onboarding.otpInputLabel} *
                    </label>
                    <input
                      id="gate-otp-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full h-12 px-4 text-base tracking-widest font-mono bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={otpVerifying}
                  className="px-6 h-11 text-sm font-semibold text-white bg-red-700 rounded-xl hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isCurrentMobileVerified
                    ? t.onboarding.nextBtn
                    : otpVerifying
                      ? '...'
                      : t.onboarding.verifyOtpBtn}
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: ROLE + PERSONAL DETAILS + FULL NEPAL HOME ADDRESS + EMERGENCY */}
          {step === 'details' && user && (
            <form onSubmit={handleDetailsSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {t.onboarding.detailsTitle}
                </h1>
                <p className="text-sm text-slate-600">
                  {t.onboarding.detailsSubtitle}
                </p>
              </div>

              {/* Mandatory Role Selection */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  {t.onboarding.roleQuestion} *
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'passenger' as const,
                        title: t.onboarding.rolePassengerTitle,
                        desc: t.onboarding.rolePassengerDesc,
                        icon: User,
                      },
                      {
                        id: 'driver' as const,
                        title: t.onboarding.roleDriverTitle,
                        desc: t.onboarding.roleDriverDesc,
                        icon: Car,
                      },
                      {
                        id: 'both' as const,
                        title: t.onboarding.roleBothTitle,
                        desc: t.onboarding.roleBothDesc,
                        icon: CheckCircle2,
                      },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const selected = accountType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAccountType(opt.id)}
                        className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                          selected
                            ? 'border-red-700 bg-red-50/50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon
                            className={`w-4 h-4 ${
                              selected ? 'text-red-700' : 'text-slate-500'
                            }`}
                          />
                          <span className="font-display text-sm font-bold text-slate-900">
                            {opt.title}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Full Name & Date of Birth (eSewa-style KYC grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="gate-fullname"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.account.fullNameLabel} *
                  </label>
                  <input
                    id="gate-fullname"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gate-dob"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.account.dateOfBirthLabel} *
                  </label>
                  <input
                    id="gate-dob"
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                  />
                </div>
              </div>

              {/* Full Address Section */}
              <div className="pt-3 border-t border-slate-200 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <MapPin className="w-4 h-4 text-red-700" aria-hidden="true" />
                  <span>{t.onboarding.addressSectionTitle} *</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="gate-province"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.account.provinceLabel} *
                    </label>
                    <select
                      id="gate-province"
                      value={province}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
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
                      htmlFor="gate-district"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.account.districtLabel} * ({districtOptions.length})
                    </label>
                    <AddressDropdownInput
                      id="gate-district"
                      value={district}
                      onChange={handleDistrictChange}
                      options={districtOptions}
                      language={language}
                      required
                      minLength={2}
                      maxLength={60}
                      ariaLabel={t.account.districtLabel}
                      placeholder={t.onboarding.districtPlaceholder}
                      roundedClass="rounded-xl"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="gate-municipality"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.account.municipalityLabel} *
                      {municipalityOptions.length > 0
                        ? ` (${municipalityOptions.length})`
                        : ''}
                    </label>
                    <AddressDropdownInput
                      id="gate-municipality"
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
                      roundedClass="rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="gate-ward"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {t.account.wardNumberLabel} *
                      </label>
                      <input
                        id="gate-ward"
                        type="text"
                        required
                        maxLength={12}
                        placeholder={t.onboarding.wardPlaceholder}
                        value={wardNumber}
                        onChange={(e) => setWardNumber(e.target.value)}
                        className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="gate-tole"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {t.account.toleLabel} *
                      </label>
                      <input
                        id="gate-tole"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder={t.onboarding.tolePlaceholder}
                        value={tole}
                        onChange={(e) => setTole(e.target.value)}
                        className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Mandatory Emergency Contact */}
              <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="gate-em-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.account.emergencyNameLabel} *
                  </label>
                  <input
                    id="gate-em-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={emergencyContactName}
                    onChange={(e) => setEmergencyContactName(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gate-em-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.account.emergencyPhoneLabel} *
                  </label>
                  <input
                    id="gate-em-phone"
                    type="tel"
                    required
                    maxLength={16}
                    placeholder="+97798XXXXXXXX"
                    value={emergencyContactPhone}
                    onChange={(e) => setEmergencyContactPhone(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStep('otp');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 h-11 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.onboarding.backBtn}</span>
                </button>

                <button
                  type="submit"
                  className="px-6 h-11 text-sm font-semibold text-white bg-red-700 rounded-xl hover:bg-red-800 transition-colors cursor-pointer"
                >
                  {t.onboarding.nextBtn}
                </button>
              </div>
            </form>
          )}

          {/* STEP 5: DRIVER LICENCE (MANDATORY FOR DRIVER / BOTH) */}
          {step === 'licence' && user && (
            <form onSubmit={handleLicenceSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {t.onboarding.licenceTitle}
                </h1>
                <p className="text-sm text-slate-600">
                  {t.onboarding.licencePhotoHint}
                </p>
              </div>

              {/* Mandatory Licence Photo */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-36 h-24 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                  {licencePhotoDataUrl ? (
                    <img
                      src={licencePhotoDataUrl}
                      alt="Uploaded driving licence preview"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FileCheck2 className="w-6 h-6 text-slate-400" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-2 flex-1">
                  <label
                    htmlFor="gate-licence-photo"
                    className="block text-sm font-semibold text-slate-900"
                  >
                    {t.onboarding.licencePhotoLabel} *
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="gate-licence-photo"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                      <span>
                        {uploadingLicence
                          ? '...'
                          : licencePhotoDataUrl
                            ? t.onboarding.changePhotoBtn
                            : t.onboarding.uploadPhotoBtn}
                      </span>
                    </label>
                    <input
                      id="gate-licence-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleLicencePhotoChange(e)}
                      className="sr-only"
                    />
                    {licencePhotoDataUrl && (
                      <span className="text-xs font-semibold text-emerald-700">
                        {t.onboarding.photoReadyLabel}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="gate-lic-number"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.account.licenceNumberLabel} *
                  </label>
                  <input
                    id="gate-lic-number"
                    type="text"
                    required
                    minLength={4}
                    maxLength={40}
                    placeholder="04-06-00123456"
                    value={licenceNumber}
                    onChange={(e) => setLicenceNumber(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gate-lic-corridors"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.account.operatingCorridorsLabel} *
                  </label>
                  <input
                    id="gate-lic-corridors"
                    type="text"
                    required
                    minLength={2}
                    maxLength={160}
                    placeholder="Butwal – Kathmandu"
                    value={operatingCorridors}
                    onChange={(e) => setOperatingCorridors(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gate-lic-issued"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.account.licenceIssuedDateLabel} *
                  </label>
                  <input
                    id="gate-lic-issued"
                    type="date"
                    required
                    value={licenceIssuedDate}
                    onChange={(e) => setLicenceIssuedDate(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gate-lic-expiry"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.account.licenceExpiryLabel} *
                  </label>
                  <input
                    id="gate-lic-expiry"
                    type="date"
                    required
                    value={licenceExpiry}
                    onChange={(e) => setLicenceExpiry(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStep('details');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 h-11 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.onboarding.backBtn}</span>
                </button>

                <button
                  type="submit"
                  disabled={uploadingLicence}
                  className="px-6 h-11 text-sm font-semibold text-white bg-red-700 rounded-xl hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {t.onboarding.nextBtn}
                </button>
              </div>
            </form>
          )}

          {/* STEP 5: MANDATORY PROFILE PHOTO (LIVE CAMERA OR UPLOAD) -> OPEN APP */}
          {step === 'photo' && user && (
            <form onSubmit={(e) => void handleFinalSubmit(e)} className="space-y-6">
              <div className="space-y-1.5 text-center">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {t.onboarding.photoTitle}
                </h1>
                <p className="text-sm text-slate-600">
                  {t.onboarding.photoSubtitle}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center gap-4 text-center">
                {cameraOpen ? (
                  <div className="w-full max-w-xs space-y-3">
                    <div className="aspect-square w-full rounded-2xl overflow-hidden bg-slate-900 border-2 border-red-600 relative">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleCaptureCameraFrame}
                        className="inline-flex items-center gap-2 px-5 h-11 text-xs sm:text-sm font-bold text-white bg-red-700 rounded-xl hover:bg-red-800 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" aria-hidden="true" />
                        <span>{t.onboarding.cameraCaptureBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopCameraStream}
                        className="inline-flex items-center gap-1.5 px-4 h-11 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                        <span>{t.onboarding.cameraCancelBtn}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-28 h-28 rounded-full bg-white border-2 border-slate-300 overflow-hidden flex items-center justify-center">
                      {profilePhotoDataUrl ? (
                        <img
                          src={profilePhotoDataUrl}
                          alt="Uploaded profile portrait preview"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Camera className="w-8 h-8 text-slate-400" aria-hidden="true" />
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        disabled={cameraStarting || uploadingProfile}
                        onClick={() => void handleOpenLiveCamera()}
                        className="inline-flex items-center gap-2 px-5 h-11 text-xs sm:text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {cameraStarting ? '...' : t.onboarding.takePhotoBtn}
                        </span>
                      </button>

                      <label
                        htmlFor="gate-profile-photo"
                        className="inline-flex items-center gap-2 px-5 h-11 text-xs sm:text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
                      >
                        <Upload className="w-4 h-4 text-red-700" aria-hidden="true" />
                        <span>
                          {uploadingProfile
                            ? '...'
                            : profilePhotoDataUrl
                              ? t.onboarding.changePhotoBtn
                              : t.onboarding.uploadFilePhotoBtn}
                        </span>
                      </label>
                    </div>
                  </>
                )}

                <input
                  id="gate-profile-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleProfilePhotoChange(e)}
                  className="sr-only"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={(e) => void handleProfilePhotoChange(e)}
                  className="sr-only"
                />
                {profilePhotoDataUrl && !cameraOpen && (
                  <p className="text-xs font-semibold text-emerald-700">
                    {t.onboarding.photoReadyLabel}
                  </p>
                )}
              </div>

              {/* Quick summary before profile creation */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 space-y-1.5">
                <p>
                  <strong className="text-slate-900">{fullName}</strong> · DOB:{' '}
                  <span className="tabular-nums">{dateOfBirth}</span> ·{' '}
                  <span className="tabular-nums">{normalizedMobile}</span>
                </p>
                <p>
                  {municipality}-{wardNumber}, {tole}, {district}, {province}
                </p>
                {isDriverRole && (
                  <p>
                    {t.account.licenceNumberLabel}:{' '}
                    <span className="font-mono">{licenceNumber}</span> ({licenceIssuedDate} →{' '}
                    {licenceExpiry})
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStep(isDriverRole ? 'licence' : 'details');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 h-11 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.onboarding.backBtn}</span>
                </button>

                <button
                  type="submit"
                  disabled={saving || uploadingProfile || !isValidImageDataUrl(profilePhotoDataUrl)}
                  className="px-6 h-12 text-sm font-semibold text-white bg-red-700 rounded-xl hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {saving ? t.onboarding.savingText : t.onboarding.createProfileBtn}
                </button>
              </div>
            </form>
          )}
        </div>

        <nav
          aria-label="KHĀLI BUS pages"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-2 text-xs text-slate-500"
        >
          <a
            href="/"
            onClick={(e) => {
              if (!onNavigatePath) return;
              e.preventDefault();
              onNavigatePath('/');
            }}
            className="hover:text-red-700 hover:underline"
          >
            {language === 'ne' ? 'गृहपृष्ठ' : 'Home'}
          </a>
          <a
            href="/find-ride"
            onClick={(e) => {
              if (!onNavigatePath) return;
              e.preventDefault();
              onNavigatePath('/find-ride');
            }}
            className="hover:text-red-700 hover:underline"
          >
            {language === 'ne' ? 'यात्रा खोज्नुहोस्' : 'Find a Ride'}
          </a>
          <a
            href="/offer-ride"
            onClick={(e) => {
              if (!onNavigatePath) return;
              e.preventDefault();
              onNavigatePath('/offer-ride');
            }}
            className="hover:text-red-700 hover:underline"
          >
            {language === 'ne' ? 'खाली सिट राख्नुहोस्' : 'Offer a Ride'}
          </a>
          <a
            href="/about"
            onClick={(e) => {
              if (!onNavigatePath) return;
              e.preventDefault();
              onNavigatePath('/about');
            }}
            className="hover:text-red-700 hover:underline"
          >
            {language === 'ne' ? 'हाम्रो बारेमा' : 'About Us'}
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              if (!onNavigatePath) return;
              e.preventDefault();
              onNavigatePath('/contact');
            }}
            className="hover:text-red-700 hover:underline"
          >
            {language === 'ne' ? 'सम्पर्क' : 'Contact Us'}
          </a>
          <a
            href="/login"
            onClick={(e) => {
              if (!onNavigatePath) return;
              e.preventDefault();
              onNavigatePath('/login');
            }}
            className="hover:text-red-700 hover:underline"
          >
            {language === 'ne' ? 'लगइन / दर्ता' : 'Login / Register'}
          </a>
        </nav>
      </main>
    </div>
  );
}
