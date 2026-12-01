import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Award, Camera, Car, CheckCircle2, MessageSquare, Phone, Plus, Users } from 'lucide-react';
import { NEPAL_CORRIDORS } from '../../constants/rfpData';
import { SEED_VEHICLE_CATEGORIES } from '../../constants/vehicleCatalogSeed';
import { useAuth } from '../../contexts/AuthContext';
import { useVehicleCatalog } from '../../contexts/VehicleCatalogContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  completeBooking,
  confirmBookingRequest,
  rejectBookingRequest,
} from '../../services/bookingService';
import { postDriverTrip, updateDriverTripStatus } from '../../services/tripService';
import { registerDriverVehicle } from '../../services/vehicleCatalogService';
import type { BookingDoc, TripStatus, TripType, VehicleDoc } from '../../types/domain';
import {
  compressImageFileToDataUrl,
  isValidImageDataUrl,
} from '../../utils/imageUpload';
import { evaluateLicenceExpiry } from '../../utils/monetizationAndExpiry';
import { CityDropdownInput } from '../common/CityDropdownInput';
import { NepalCorridorMap } from '../common/NepalCorridorMap';

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function DriverTripsTab() {
  const { language, t } = useLanguage();
  const {
    user,
    userAccount,
    driverProfile,
    driverVehicles,
    driverTrips,
    driverBookings,
    monetizationSettings,
    refreshProfiles,
  } = useAuth();
  const { categories, brands, models, fuelTypes } = useVehicleCatalog();

  const bookingsByTripId = useMemo(() => {
    const grouped: Record<string, BookingDoc[]> = {};
    for (const b of driverBookings) {
      if (!grouped[b.tripId]) {
        grouped[b.tripId] = [];
      }
      grouped[b.tripId].push(b);
    }
    return grouped;
  }, [driverBookings]);
  const licenceEval = useMemo(
    () => evaluateLicenceExpiry(driverProfile?.licenceExpiry),
    [driverProfile?.licenceExpiry],
  );
  const isLicenceExpired = licenceEval.status === 'expired';

  const availableCategories = useMemo(() => {
    const source = categories.length > 0 ? categories : SEED_VEHICLE_CATEGORIES;
    return source.filter((c) => c.isActive);
  }, [categories]);

  const [useNewVehicle, setUseNewVehicle] = useState(
    () => driverVehicles.length === 0,
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    () => driverVehicles[0]?.id ?? '',
  );

  // Simple inline vehicle inputs
  const [vehicleCategoryId, setVehicleCategoryId] = useState<string>('car');
  const [vehicleName, setVehicleName] = useState<string>('');
  const [registrationNumber, setRegistrationNumber] = useState<string>('');
  const [vehiclePhotoDataUrl, setVehiclePhotoDataUrl] = useState<string>('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Simple trip details
  const [tripType, setTripType] = useState<TripType>('outbound');
  const [origin, setOrigin] = useState('Butwal');
  const [destination, setDestination] = useState('Kathmandu');
  const [waypointsRaw, setWaypointsRaw] = useState('Mugling, Kurintar');
  const [departureDate, setDepartureDate] = useState<string>(todayIsoDate);
  const [departureTime, setDepartureTime] = useState<string>('07:30');
  const [availableSeats, setAvailableSeats] = useState<number>(2);
  const [contributionPerSeatNpr, setContributionPerSeatNpr] =
    useState<number>(950);
  const [notes, setNotes] = useState<string>('');
  const [isFeatured, setIsFeatured] = useState<boolean>(false);
  const [includeReturnTrip, setIncludeReturnTrip] = useState<boolean>(false);
  const [returnDate, setReturnDate] = useState<string>(todayIsoDate);
  const [returnTime, setReturnTime] = useState<string>('14:30');

  const [submitting, setSubmitting] = useState(false);
  const [updatingTripId, setUpdatingTripId] = useState<string | null>(null);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (driverVehicles.length === 0) {
      setUseNewVehicle(true);
      setSelectedVehicleId('');
    } else if (!driverVehicles.some((v) => v.id === selectedVehicleId)) {
      setSelectedVehicleId(driverVehicles[0].id);
    }
  }, [driverVehicles, selectedVehicleId]);

  const selectedSavedVehicle = useMemo(
    () => driverVehicles.find((v) => v.id === selectedVehicleId) ?? driverVehicles[0],
    [driverVehicles, selectedVehicleId],
  );

  const selectedCategoryObj = useMemo(
    () =>
      availableCategories.find((c) => c.id === vehicleCategoryId) ??
      availableCategories[0],
    [availableCategories, vehicleCategoryId],
  );

  const maxSeatsAllowed = useMemo(() => {
    if (!useNewVehicle && selectedSavedVehicle) {
      return Math.max(1, selectedSavedVehicle.availablePassengerSeats);
    }
    return Math.max(1, selectedCategoryObj?.maxLegalSeatsCap ?? 4);
  }, [useNewVehicle, selectedSavedVehicle, selectedCategoryObj]);

  useEffect(() => {
    setAvailableSeats((prev) => Math.max(1, Math.min(prev, maxSeatsAllowed)));
  }, [maxSeatsAllowed]);

  const buildPublicVehicleLabel = (veh: VehicleDoc): string => {
    const cat = availableCategories.find((c) => c.id === veh.categoryId);
    const catLabel = cat
      ? language === 'ne'
        ? cat.nameNe
        : cat.nameEn
      : veh.categoryId;

    if (veh.vehicleName?.trim()) {
      return `${veh.vehicleName.trim()} (${catLabel})`;
    }

    const brandName = brands.find((b) => b.id === veh.brandId)?.name ?? '';
    const modelName = models.find((m) => m.id === veh.modelId)?.name ?? '';
    const fuel = fuelTypes.find((f) => f.id === veh.fuelTypeId);
    const fuelLabel = fuel
      ? language === 'ne'
        ? fuel.nameNe
        : fuel.nameEn
      : veh.fuelTypeId;
    const modelLine = `${brandName} ${modelName}`.trim();
    return modelLine && veh.brandId !== 'standard'
      ? `${modelLine} · ${catLabel} (${fuelLabel})`
      : catLabel;
  };

  const handleVehiclePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxWidth: 900,
        maxHeight: 680,
        maxLengthChars: 225000,
      });
      setVehiclePhotoDataUrl(dataUrl);
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to process vehicle photo.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    if (isLicenceExpired) {
      setFeedback({
        type: 'error',
        message:
          language === 'ne'
            ? 'तपाईंको सवारी चालक अनुमतिपत्रको म्याद समाप्त भइसकेको छ। पहिले प्रोफाइलमा गएर लाइसेन्स नवीकरण अपडेट गर्नुहोस्।'
            : 'Your driving licence has expired. Please update your renewed licence expiry date in Profile Settings first.',
      });
      return;
    }

    let targetVehicle: VehicleDoc | undefined = selectedSavedVehicle;
    let finalPhoto = targetVehicle?.vehiclePhotoDataUrl || '';

    if (useNewVehicle || !targetVehicle) {
      if (vehicleName.trim().length < 2 || registrationNumber.trim().length < 4) {
        setFeedback({
          type: 'error',
          message: t.driverTrips.missingVehicleFieldsError,
        });
        return;
      }
      if (!isValidImageDataUrl(vehiclePhotoDataUrl)) {
        setFeedback({
          type: 'error',
          message: t.driverTrips.missingVehiclePhotoError,
        });
        return;
      }
      finalPhoto = vehiclePhotoDataUrl;
    } else if (!isValidImageDataUrl(finalPhoto)) {
      if (!isValidImageDataUrl(vehiclePhotoDataUrl)) {
        setFeedback({
          type: 'error',
          message: t.driverTrips.missingVehiclePhotoError,
        });
        return;
      }
      finalPhoto = vehiclePhotoDataUrl;
    }

    const parsedWaypoints = waypointsRaw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);

    const rawName =
      userAccount?.fullName?.trim() || user.displayName?.trim() || 'Driver';
    const displayLabel = rawName.length >= 2 ? rawName : 'Driver';
    const shouldIncludeReturn = tripType === 'outbound' && includeReturnTrip;

    setSubmitting(true);
    try {
      let resolvedVehicle: VehicleDoc;
      if (useNewVehicle || !targetVehicle) {
        const cap = selectedCategoryObj?.maxLegalSeatsCap ?? 4;
        const availCap = Math.max(availableSeats, cap);
        const totalCap = Math.min(15, availCap + 1);
        const defaultFuel = selectedCategoryObj?.allowedFuelTypeIds[0] || 'petrol';
        resolvedVehicle = await registerDriverVehicle(user.uid, {
          categoryId: selectedCategoryObj?.id || 'car',
          brandId: 'standard',
          modelId: 'standard',
          fuelTypeId: defaultFuel,
          vehicleName: vehicleName.trim(),
          modelYear: new Date().getFullYear(),
          registrationNumber: registrationNumber.trim(),
          color: 'Standard',
          totalSeatingCapacity: totalCap,
          availablePassengerSeats: Math.min(availCap, totalCap - 1),
          vehiclePhotoNotes: `${vehicleName.trim()} (${registrationNumber.trim()})`,
          vehiclePhotoDataUrl: finalPhoto,
          registrationDocRef: 'Verified on driver profile',
          insurancePermitDocRef: 'Verified on driver profile',
          maxCategoryLegalSeats: cap,
        });
      } else {
        resolvedVehicle = targetVehicle;
      }

      const catObj = availableCategories.find(
        (c) => c.id === resolvedVehicle.categoryId,
      );
      const catLabel = catObj
        ? language === 'ne'
          ? catObj.nameNe
          : catObj.nameEn
        : resolvedVehicle.categoryId;
      const publicLabel = resolvedVehicle.vehicleName?.trim()
        ? `${resolvedVehicle.vehicleName.trim()} (${catLabel})`
        : buildPublicVehicleLabel(resolvedVehicle);

      await postDriverTrip({
        driverUid: user.uid,
        driverDisplayName: displayLabel,
        driverPhone: userAccount?.mobileNumber,
        driverPhotoDataUrl: userAccount?.profilePhotoDataUrl,
        driverVerificationStatus: driverProfile?.verificationStatus,
        isFeatured,
        vehicle: resolvedVehicle,
        vehicleLabel: publicLabel,
        vehicleRegistrationNumber: resolvedVehicle.registrationNumber,
        vehiclePhotoDataUrl: finalPhoto,
        origin,
        destination,
        waypoints: parsedWaypoints,
        departureDate,
        departureTime,
        tripType,
        availableSeats,
        contributionPerSeatNpr,
        notes,
        includeReturnTrip: shouldIncludeReturn,
        returnDate: shouldIncludeReturn ? returnDate : undefined,
        returnTime: shouldIncludeReturn ? returnTime : undefined,
      });

      await refreshProfiles();
      setNotes('');
      setIsFeatured(false);
      setUseNewVehicle(false);
      setSelectedVehicleId(resolvedVehicle.id);
      setFeedback({
        type: 'success',
        message: shouldIncludeReturn
          ? t.driverTrips.postedWithReturnMsg
          : t.driverTrips.postedMsg,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to publish journey.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (
    tripId: string,
    nextStatus: TripStatus,
  ) => {
    if (!user) return;
    setFeedback(null);
    setUpdatingTripId(tripId);
    const displayLabel =
      userAccount?.fullName?.trim() || user.displayName?.trim() || 'Driver';
    try {
      await updateDriverTripStatus(user.uid, tripId, nextStatus, displayLabel);
      await refreshProfiles();
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to update trip status.',
      });
    } finally {
      setUpdatingTripId(null);
    }
  };

  const handleBookingDecision = async (
    bookingId: string,
    fn: () => Promise<void>,
  ) => {
    setFeedback(null);
    setBusyBookingId(bookingId);
    try {
      await fn();
      await refreshProfiles();
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to update booking.',
      });
    } finally {
      setBusyBookingId(null);
    }
  };

  const getStatusLabel = (status: TripStatus): string => {
    switch (status) {
      case 'open':
        return t.driverTrips.statusOpen;
      case 'full':
        return t.driverTrips.statusFull;
      case 'in_progress':
        return t.driverTrips.statusInProgress;
      case 'completed':
        return t.driverTrips.statusCompleted;
      case 'cancelled':
        return t.driverTrips.statusCancelled;
    }
  };

  const needsPhotoUploadOnForm =
    useNewVehicle ||
    !selectedSavedVehicle ||
    !isValidImageDataUrl(selectedSavedVehicle.vehiclePhotoDataUrl);

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h3 className="font-display text-lg font-bold text-slate-900">
          {t.driverTrips.heading}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {t.driverTrips.subheading}
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`md:col-span-2 lg:col-span-3 p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {feedback.type === 'success' && (
              <CheckCircle2
                className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Saved Vehicle Selector OR Simple Inline Vehicle Details + Plate + Photo */}
        {driverVehicles.length > 0 && !useNewVehicle ? (
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="trip-vehicle"
                className="block text-xs font-semibold text-slate-700"
              >
                {t.driverTrips.selectVehicleLabel}
              </label>
              <button
                type="button"
                onClick={() => setUseNewVehicle(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.driverTrips.addNewVehicleToggle}</span>
              </button>
            </div>
            <select
              id="trip-vehicle"
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
            >
              {driverVehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {buildPublicVehicleLabel(v)} · {v.registrationNumber}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="md:col-span-2 lg:col-span-3 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <Car className="w-4 h-4 text-red-700" aria-hidden="true" />
                <span>{t.driverTrips.vehicleTypeLabel}</span>
              </div>
              {driverVehicles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setUseNewVehicle(false)}
                  className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  {t.driverTrips.useSavedVehicleLabel}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="trip-veh-cat"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.driverTrips.vehicleTypeLabel} *
                </label>
                <select
                  id="trip-veh-cat"
                  value={vehicleCategoryId}
                  onChange={(e) => setVehicleCategoryId(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {language === 'ne' ? cat.nameNe : cat.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="trip-veh-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.driverTrips.vehicleNameLabel} *
                </label>
                <input
                  id="trip-veh-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder={t.driverTrips.vehicleNamePlaceholder}
                  value={vehicleName}
                  onChange={(e) => setVehicleName(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="trip-veh-plate"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.driverTrips.vehiclePlateLabel} *
                </label>
                <input
                  id="trip-veh-plate"
                  type="text"
                  required
                  minLength={4}
                  maxLength={32}
                  placeholder={t.driverTrips.vehiclePlatePlaceholder}
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Mandatory Vehicle Photo With Number Plate */}
        {needsPhotoUploadOnForm && (
          <div className="md:col-span-2 lg:col-span-3 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-36 h-24 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
              {vehiclePhotoDataUrl ? (
                <img
                  src={vehiclePhotoDataUrl}
                  alt="Uploaded vehicle photo with visible number plate"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Car className="w-7 h-7 text-slate-400" aria-hidden="true" />
              )}
            </div>

            <div className="space-y-1.5 flex-1">
              <label
                htmlFor="trip-veh-photo"
                className="block text-sm font-semibold text-slate-900"
              >
                {t.driverTrips.vehiclePhotoLabel}
              </label>
              <p className="text-xs text-slate-600">
                {t.driverTrips.vehiclePhotoHint}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label
                  htmlFor="trip-veh-photo"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                  <span>
                    {uploadingPhoto
                      ? '...'
                      : vehiclePhotoDataUrl
                        ? t.onboarding.changePhotoBtn
                        : t.onboarding.uploadPhotoBtn}
                  </span>
                </label>
                <input
                  id="trip-veh-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleVehiclePhotoChange(e)}
                  className="sr-only"
                />
                {vehiclePhotoDataUrl && (
                  <span className="text-xs font-semibold text-emerald-700">
                    {t.onboarding.photoReadyLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">
            {t.driverTrips.tripTypeLabel}
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setTripType('outbound')}
              className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors truncate cursor-pointer ${
                tripType === 'outbound'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.driverTrips.typeOutbound}
            </button>
            <button
              type="button"
              onClick={() => setTripType('return_trip')}
              className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors truncate cursor-pointer ${
                tripType === 'return_trip'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.driverTrips.typeReturn}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="trip-origin"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.driverTrips.originLabel}
          </label>
          <CityDropdownInput
            id="trip-origin"
            variant="boxed"
            cities={NEPAL_CORRIDORS}
            required
            minLength={2}
            maxLength={80}
            ariaLabel={t.driverTrips.originLabel}
            value={origin}
            onChange={setOrigin}
          />
        </div>

        <div>
          <label
            htmlFor="trip-destination"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.driverTrips.destinationLabel}
          </label>
          <CityDropdownInput
            id="trip-destination"
            variant="boxed"
            cities={NEPAL_CORRIDORS}
            required
            minLength={2}
            maxLength={80}
            ariaLabel={t.driverTrips.destinationLabel}
            value={destination}
            onChange={setDestination}
          />
        </div>

        <div>
          <label
            htmlFor="trip-waypoints"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.driverTrips.waypointsLabel}
          </label>
          <input
            id="trip-waypoints"
            type="text"
            maxLength={240}
            placeholder={t.driverTrips.waypointsPlaceholder}
            value={waypointsRaw}
            onChange={(e) => setWaypointsRaw(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          />
        </div>

        <div>
          <label
            htmlFor="trip-date"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.driverTrips.departureDateLabel}
          </label>
          <input
            id="trip-date"
            type="date"
            required
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          />
        </div>

        <div>
          <label
            htmlFor="trip-time"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.driverTrips.departureTimeLabel}
          </label>
          <input
            id="trip-time"
            type="time"
            required
            value={departureTime}
            onChange={(e) => setDepartureTime(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="trip-seats"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.driverTrips.seatsLabel}
            </label>
            <input
              id="trip-seats"
              type="number"
              min={1}
              max={maxSeatsAllowed}
              required
              value={availableSeats}
              onChange={(e) => setAvailableSeats(Number(e.target.value))}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
            />
          </div>

          <div>
            <label
              htmlFor="trip-contribution"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.driverTrips.contributionLabel}
            </label>
            <input
              id="trip-contribution"
              type="number"
              min={0}
              max={50000}
              step={50}
              required
              value={contributionPerSeatNpr}
              onChange={(e) =>
                setContributionPerSeatNpr(Number(e.target.value))
              }
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
            />
          </div>
        </div>

        <div className="md:col-span-2 lg:col-span-2">
          <label
            htmlFor="trip-notes"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.driverTrips.notesLabel}
          </label>
          <input
            id="trip-notes"
            type="text"
            maxLength={240}
            placeholder={t.driverTrips.notesPlaceholder}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          />
        </div>

        {tripType === 'outbound' && (
          <div className="md:col-span-2 lg:col-span-3 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeReturnTrip}
                onChange={(e) => setIncludeReturnTrip(e.target.checked)}
                className="mt-1 h-4 w-4 accent-red-700 rounded border-slate-300"
              />
              <span className="text-sm font-semibold text-slate-900">
                {t.driverTrips.includeReturnLabel}
              </span>
            </label>

            {includeReturnTrip && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label
                    htmlFor="trip-return-date"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.driverTrips.returnDateLabel}
                  </label>
                  <input
                    id="trip-return-date"
                    type="date"
                    required
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="trip-return-time"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.driverTrips.returnTimeLabel}
                  </label>
                  <input
                    id="trip-return-time"
                    type="time"
                    required
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {origin.trim().length >= 2 && destination.trim().length >= 2 && (
          <div className="md:col-span-2 lg:col-span-3">
            <NepalCorridorMap
              origin={origin}
              destination={destination}
              waypoints={waypointsRaw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)}
              isReturnTrip={tripType === 'return_trip' || includeReturnTrip}
              compact
            />
          </div>
        )}

        <div className="md:col-span-2 lg:col-span-3 p-4 rounded-xl bg-amber-50/60 border border-amber-200/80">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="mt-1 h-4 w-4 accent-red-700 rounded border-slate-300"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold text-slate-900">
                {language === 'ne'
                  ? 'शीर्ष प्राथमिकता (Priority / Featured) यात्राका रूपमा देखाउनुहोस्'
                  : 'Promote as Priority / Featured Trip'}
              </span>
              <span className="block text-xs text-slate-600 tabular-nums">
                {monetizationSettings.commissionEnabled
                  ? language === 'ne'
                    ? `यात्रुको खोजमा माथि देखिनेछ (अनुमानित प्रचार शुल्क: रू ${monetizationSettings.featuredTripFeeNpr})`
                    : `Appears higher in passenger search results (Featured fee: NPR ${monetizationSettings.featuredTripFeeNpr})`
                  : language === 'ne'
                    ? 'सुरुवाती निःशुल्क अफर अन्तर्गत यात्रु खोजमा माथि देखिनेछ (रू ० शुल्क)।'
                    : 'Ranked higher in passenger search results (NPR 0 during Launch Promo).'}
              </span>
            </span>
          </label>
        </div>

        <div className="md:col-span-2 lg:col-span-3 pt-1">
          <button
            type="submit"
            disabled={submitting || uploadingPhoto || isLicenceExpired}
            className="px-6 h-11 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {submitting ? '...' : t.driverTrips.submitTripBtn}
          </button>
        </div>
      </form>

      <div className="pt-6 border-t border-slate-200 space-y-4">
        <h4 className="text-xs font-semibold text-slate-500">
          {t.driverTrips.listHeading}
        </h4>

        {driverTrips.length === 0 ? (
          <p className="text-sm text-slate-500">{t.driverTrips.emptyTrips}</p>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/50">
            {driverTrips.map((trip) => {
              const isActionable =
                trip.status !== 'completed' && trip.status !== 'cancelled';
              const tripBookings = (bookingsByTripId[trip.id] ?? []).filter(
                (b) =>
                  b.status === 'requested' ||
                  b.status === 'confirmed' ||
                  b.status === 'completed',
              );
              const driverName =
                userAccount?.fullName?.trim() ||
                user?.displayName?.trim() ||
                trip.driverDisplayName;

              return (
                <div key={trip.id} className="p-4 space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      {trip.vehiclePhotoDataUrl && (
                        <img
                          src={trip.vehiclePhotoDataUrl}
                          alt={`${trip.vehicleLabel}${
                            trip.vehicleRegistrationNumber
                              ? ` (${trip.vehicleRegistrationNumber})`
                              : ''
                          } — ${trip.origin} → ${trip.destination}`}
                          loading="lazy"
                          decoding="async"
                          className="w-20 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      )}
                      <div className="space-y-1.5 min-w-0">
                        <p className="text-sm font-semibold text-slate-900">
                          {trip.origin} → {trip.destination}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 tabular-nums">
                          <span className="font-semibold text-red-700">
                            {trip.tripType === 'return_trip'
                              ? t.driverTrips.typeReturn
                              : t.driverTrips.typeOutbound}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {trip.departureDate} {trip.departureTime}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {trip.remainingSeats}/{trip.availableSeats}{' '}
                            {t.driverTrips.seatsTotalUnit}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>NPR {trip.contributionPerSeatNpr}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-slate-800">
                            {getStatusLabel(trip.status)}
                          </span>
                          {trip.isFeatured && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>{language === 'ne' ? 'शीर्ष यात्रा' : 'Priority'}</span>
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {trip.vehicleLabel}
                          {trip.vehicleRegistrationNumber
                            ? ` · ${t.driverTrips.numberPlateBadgeLabel}: ${trip.vehicleRegistrationNumber}`
                            : ''}
                          {trip.waypoints.length > 0
                            ? ` · ${t.hero.waypointsLabel}: ${trip.waypoints.join(' → ')}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    {isActionable && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={updatingTripId === trip.id}
                          onClick={() =>
                            void handleStatusUpdate(trip.id, 'completed')
                          }
                          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.driverTrips.markCompletedBtn}
                        </button>
                        <button
                          type="button"
                          disabled={updatingTripId === trip.id}
                          onClick={() =>
                            void handleStatusUpdate(trip.id, 'cancelled')
                          }
                          className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.driverTrips.cancelTripBtn}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Easy Driver Incoming Passenger Bookings for This Trip */}
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                        <span>{t.rideFlow.incomingForTripsHeading}</span>
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        {tripBookings.length}
                      </span>
                    </div>

                    {tripBookings.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        {t.rideFlow.noIncomingForTrips}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {tripBookings.map((b) => (
                          <div
                            key={b.id}
                            className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-bold text-slate-900">
                                  {b.passengerDisplayName}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold text-slate-700">
                                  {b.status === 'requested'
                                    ? t.bookings.statusRequested
                                    : b.status === 'confirmed'
                                      ? t.bookings.statusConfirmed
                                      : t.bookings.statusCompleted}
                                </span>
                                <span className="tabular-nums text-slate-600">
                                  {b.seatsRequested} {t.bookings.seatsLabel} · NPR{' '}
                                  {b.totalContributionNpr}
                                </span>
                                {b.passengerPhone && (
                                  <a
                                    href={`tel:${b.passengerPhone}`}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold tabular-nums hover:bg-emerald-100"
                                  >
                                    <Phone className="w-3 h-3" aria-hidden="true" />
                                    <span>{b.passengerPhone}</span>
                                  </a>
                                )}
                              </div>
                              <p className="text-xs text-slate-600">
                                {b.pickupPoint} → {b.dropoffPoint}
                              </p>
                              {b.passengerNotes && (
                                <p className="text-xs text-slate-700 flex items-start gap-1.5">
                                  <MessageSquare className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                                  <span>“{b.passengerNotes}”</span>
                                </p>
                              )}
                            </div>

                            {user && (
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                {b.status === 'requested' && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={
                                        busyBookingId === b.id ||
                                        trip.status !== 'open' ||
                                        trip.remainingSeats < b.seatsRequested
                                      }
                                      onClick={() =>
                                        void handleBookingDecision(b.id, () =>
                                          confirmBookingRequest(b, user.uid, driverName),
                                        )
                                      }
                                      className="px-3 h-9 text-xs font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                                    >
                                      {t.bookings.confirmBtn}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyBookingId === b.id}
                                      onClick={() =>
                                        void handleBookingDecision(b.id, () =>
                                          rejectBookingRequest(b, user.uid, driverName),
                                        )
                                      }
                                      className="px-3 h-9 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                                    >
                                      {t.bookings.rejectBtn}
                                    </button>
                                  </>
                                )}
                                {b.status === 'confirmed' && (
                                  <button
                                    type="button"
                                    disabled={busyBookingId === b.id}
                                    onClick={() =>
                                      void handleBookingDecision(b.id, () =>
                                        completeBooking(b, user.uid, driverName),
                                      )
                                    }
                                    className="px-3 h-9 text-xs font-bold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                                  >
                                    {t.rideFlow.reachedDestinationBtn}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
