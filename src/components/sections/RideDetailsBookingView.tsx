import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Car,
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageSquare,
  Minus,
  Navigation,
  Plus,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { estimateNepalCorridorRoute } from '../../constants/nepalCorridors';
import { useAuth } from '../../contexts/AuthContext';
import { useVehicleCatalog } from '../../contexts/VehicleCatalogContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { createBookingRequest } from '../../services/bookingService';
import type {
  DriverPublicStatsDoc,
  MatchedTripResult,
  TripDoc,
} from '../../types/domain';
import { calculateBookingFinancials } from '../../utils/monetizationAndExpiry';
import { estimateArrivalTime, formatRideDateBadge } from '../../utils/rideFilters';
import { NepalCorridorMap } from '../common/NepalCorridorMap';

type BookingStep = 'details' | 'checkout' | 'confirmed';

interface RideDetailsBookingViewProps {
  matched: MatchedTripResult;
  initialPickup?: string;
  initialDropoff?: string;
  initialSeats?: number;
  driverStats?: DriverPublicStatsDoc | null;
  needsProfileOnboarding: boolean;
  onBack: () => void;
  onOpenSignIn?: () => void;
  onGoToMyRides?: () => void;
  onBookedTripSuccess?: (tripId: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function RideDetailsBookingView({
  matched,
  initialPickup,
  initialDropoff,
  initialSeats = 1,
  driverStats,
  needsProfileOnboarding,
  onBack,
  onOpenSignIn,
  onGoToMyRides,
  onBookedTripSuccess,
}: RideDetailsBookingViewProps) {
  const { trip } = matched;
  const { language, t } = useLanguage();
  const { user, userAccount, monetizationSettings } = useAuth();
  const { categories, fuelTypes } = useVehicleCatalog();

  const maxRequestableSeats = Math.max(1, Math.min(6, trip.remainingSeats));
  const [step, setStep] = useState<BookingStep>('details');
  const [seatsToRequest, setSeatsToRequest] = useState<number>(
    Math.max(1, Math.min(initialSeats, maxRequestableSeats)),
  );
  const [pickupPoint, setPickupPoint] = useState<string>(
    initialPickup?.trim() || trip.origin,
  );
  const [dropoffPoint, setDropoffPoint] = useState<string>(
    initialDropoff?.trim() || trip.destination,
  );
  const [notesToDriver, setNotesToDriver] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [zoomedPhoto, setZoomedPhoto] = useState<{
    src: string;
    caption: string;
  } | null>(null);

  const isOwnTrip = user?.uid === trip.driverUid;

  const corridorEstimate = useMemo(
    () => estimateNepalCorridorRoute(trip.origin, trip.destination, trip.waypoints),
    [trip.origin, trip.destination, trip.waypoints],
  );

  const estArrival = useMemo(
    () => estimateArrivalTime(trip.departureTime, corridorEstimate.estimatedDurationLabel),
    [trip.departureTime, corridorEstimate.estimatedDurationLabel],
  );

  const categoryObj = useMemo(
    () => categories.find((c) => c.id === trip.categoryId),
    [categories, trip.categoryId],
  );
  const fuelObj = useMemo(
    () => fuelTypes.find((f) => f.id === trip.fuelTypeId),
    [fuelTypes, trip.fuelTypeId],
  );

  const pickupOptions = useMemo(() => {
    const raw = [trip.origin, ...trip.waypoints].map((s) => s.trim()).filter(Boolean);
    return Array.from(new Set(raw));
  }, [trip.origin, trip.waypoints]);

  const dropoffOptions = useMemo(() => {
    const raw = [...trip.waypoints, trip.destination].map((s) => s.trim()).filter(Boolean);
    return Array.from(new Set(raw));
  }, [trip.waypoints, trip.destination]);

  const totalSeatFare = seatsToRequest * trip.contributionPerSeatNpr;
  const financials = calculateBookingFinancials(
    totalSeatFare,
    seatsToRequest,
    monetizationSettings,
  );

  const formattedDate = formatRideDateBadge(trip.departureDate, language);

  const handleContinueToCheckout = () => {
    setSubmitError(null);
    if (pickupPoint.trim().length < 2 || dropoffPoint.trim().length < 2) {
      setSubmitError(
        language === 'ne'
          ? 'कृपया कम्तीमा २ अक्षरको चढ्ने र ओर्लने ठाउँ लेख्नुहोस्।'
          : 'Please enter valid pickup and drop-off locations (at least 2 characters).',
      );
      return;
    }
    setStep('checkout');
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  const handleConfirmBooking = async (e: FormEvent, targetTrip: TripDoc) => {
    e.preventDefault();
    if (!user || isOwnTrip) return;
    setSubmitting(true);
    setSubmitError(null);

    const passengerName =
      userAccount?.fullName?.trim() || user.displayName?.trim() || 'Passenger';

    try {
      await createBookingRequest({
        trip: targetTrip,
        passengerUid: user.uid,
        passengerDisplayName: passengerName,
        pickupPoint,
        dropoffPoint,
        seatsRequested: seatsToRequest,
        passengerNotes: notesToDriver,
        monetizationSettings,
      });
      onBookedTripSuccess?.(targetTrip.id);
      setStep('confirmed');
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not send booking request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'confirmed') {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-red-700 text-white px-6 py-8 sm:px-8 space-y-3">
            <div className="w-12 h-12 rounded-full bg-white text-red-700 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {t.rideFlow.confirmedTitle}
            </h1>
            <p className="text-sm sm:text-base text-red-100">
              {t.rideFlow.confirmedSubtitle}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Recap Strip */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500 tabular-nums">
                  {formattedDate} · {trip.departureDate} · {trip.departureTime}
                </p>
                <p className="font-display text-lg font-bold text-slate-900">
                  {pickupPoint} → {dropoffPoint}
                </p>
                <p className="text-xs text-slate-600">
                  {t.hero.driverLabel}: {trip.driverDisplayName} · {trip.vehicleLabel}
                  {trip.vehicleRegistrationNumber
                    ? ` (${trip.vehicleRegistrationNumber})`
                    : ''}
                </p>
              </div>
              <div className="sm:text-right tabular-nums shrink-0">
                <p className="font-display text-xl font-bold text-slate-900">
                  NPR {totalSeatFare}
                </p>
                <p className="text-xs text-slate-600">
                  {seatsToRequest}{' '}
                  {seatsToRequest === 1
                    ? t.hero.passengerUnitSingular
                    : t.hero.passengerUnitPlural}
                </p>
              </div>
            </div>

            {/* Next steps */}
            <div className="space-y-3">
              <h2 className="font-display text-base font-bold text-slate-900">
                {t.rideFlow.nextStepsTitle}
              </h2>
              <ol className="space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-red-50 text-red-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>{t.rideFlow.nextStep1}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-red-50 text-red-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>{t.rideFlow.nextStep2}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-red-50 text-red-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>{t.rideFlow.nextStep3}</span>
                </li>
              </ol>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {onGoToMyRides && (
                <button
                  type="button"
                  onClick={onGoToMyRides}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>{t.rideFlow.goToMyRidesBtn}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onBack}
                className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.rideFlow.backToSearchBtn}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-slate-50 min-h-[75vh] py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step === 'checkout' ? setStep('details') : onBack())}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>
              {step === 'checkout'
                ? t.rideFlow.backToDetailsBtn
                : t.rideFlow.backToResultsBtn}
            </span>
          </button>

          <p className="text-xs sm:text-sm font-semibold text-slate-600 tabular-nums">
            {formattedDate} · {trip.departureDate}
          </p>
        </div>

        {step === 'checkout' ? (
          /* STEP 2: BlaBlaCar Review & Book Checkout Screen */
          <form
            onSubmit={(e) => void handleConfirmBooking(e, trip)}
            className="max-w-3xl mx-auto space-y-6"
          >
            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {t.rideFlow.checkoutHeading}
              </h1>
              <p className="text-sm text-slate-600">{t.rideFlow.checkoutSubheading}</p>
            </div>

            {/* Journey & Seat Summary Card */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-red-700 tabular-nums">
                    {formattedDate} · {trip.departureTime}
                  </p>
                  <p className="font-display text-xl font-bold text-slate-900 mt-0.5">
                    {pickupPoint} → {dropoffPoint}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-xs text-slate-500">{t.hero.seatsToRequestLabel}</p>
                  <p className="font-display text-lg font-bold text-slate-900">
                    {seatsToRequest}{' '}
                    {seatsToRequest === 1
                      ? t.hero.passengerUnitSingular
                      : t.hero.passengerUnitPlural}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                {trip.driverPhotoDataUrl ? (
                  <img
                    src={trip.driverPhotoDataUrl}
                    alt={`${trip.driverDisplayName} — ${
                      language === 'ne' ? 'चालक फोटो' : 'Driver photo'
                    }`}
                    width={44}
                    height={44}
                    decoding="async"
                    className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(trip.driverDisplayName)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {trip.driverDisplayName}
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    {trip.vehicleLabel}
                    {trip.vehicleRegistrationNumber
                      ? ` · ${trip.vehicleRegistrationNumber}`
                      : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Optional Note to Driver */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
              <label
                htmlFor="checkout-driver-note"
                className="block font-display text-base font-bold text-slate-900"
              >
                {t.rideFlow.messageDriverHeading}
              </label>
              <textarea
                id="checkout-driver-note"
                rows={3}
                maxLength={240}
                value={notesToDriver}
                onChange={(e) => setNotesToDriver(e.target.value)}
                placeholder={t.rideFlow.messageDriverPlaceholder}
                className="w-full p-3.5 text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
              />
              <div className="flex flex-wrap gap-2">
                {[t.rideFlow.quickMsg1, t.rideFlow.quickMsg2, t.rideFlow.quickMsg3].map(
                  (msg) => (
                    <button
                      key={msg}
                      type="button"
                      onClick={() =>
                        setNotesToDriver((prev) =>
                          prev.trim() ? `${prev.trim()} ${msg}` : msg,
                        )
                      }
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      + {msg}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Price & Payment Breakdown */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                {t.rideFlow.paymentSummaryHeading}
              </h2>

              <div className="space-y-2 text-sm tabular-nums">
                <div className="flex items-center justify-between text-slate-700">
                  <span>
                    {t.rideFlow.priceBreakdownSeat} ({seatsToRequest} × NPR{' '}
                    {trip.contributionPerSeatNpr})
                  </span>
                  <span className="font-semibold text-slate-900">
                    NPR {totalSeatFare}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>{t.rideFlow.priceBreakdownFee}</span>
                  <span>
                    {financials.platformFeeNpr > 0
                      ? `NPR ${financials.platformFeeNpr}`
                      : t.rideFlow.freePromoLabel}
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-base font-bold text-slate-900">
                  <span>{t.rideFlow.priceBreakdownTotal}</span>
                  <span className="text-xl text-red-700">NPR {totalSeatFare}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-600">
                <CreditCard
                  className="w-4 h-4 text-red-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{t.rideFlow.paymentHowItWorks}</span>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900"
              >
                {submitError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setStep('details')}
                className="px-5 py-3.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t.hero.closeRequestBtn}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span>
                  {submitting
                    ? t.rideFlow.submittingBookBtn
                    : t.rideFlow.confirmBookBtn}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          /* STEP 1: BlaBlaCar Ride Details + Sticky Right Booking Panel */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Main Column */}
            <div className="lg:col-span-7 space-y-5">
              {/* Date & Itinerary Timeline Card */}
              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                      {formattedDate}
                    </h1>
                    <p className="text-xs font-medium text-slate-500 mt-0.5 tabular-nums">
                      {trip.tripType === 'return_trip'
                        ? t.hero.matchExactReturn
                        : t.hero.matchExactOutbound}
                      {trip.isFeatured && (
                        <>
                          {' · '}
                          <span className="font-semibold text-amber-700">
                            {language === 'ne' ? 'शीर्ष यात्रा' : 'Priority'}
                          </span>
                        </>
                      )}
                      {corridorEstimate.estimatedHighwayKm && (
                        <>
                          {' · '}
                          <span>~{corridorEstimate.estimatedHighwayKm} km</span>
                        </>
                      )}
                      {corridorEstimate.estimatedDurationLabel && (
                        <>
                          {' · '}
                          <span>~{corridorEstimate.estimatedDurationLabel}</span>
                        </>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowMap((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Navigation className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                    <span>{showMap ? t.hero.hideMapBtn : t.hero.viewMapBtn}</span>
                  </button>
                </div>

                {/* Vertical BlaBlaCar Timeline */}
                <div className="space-y-0 py-2">
                  <div className="flex items-start gap-4">
                    <span className="w-14 text-sm font-bold text-slate-900 tabular-nums pt-0.5 shrink-0">
                      {trip.departureTime}
                    </span>
                    <div className="flex flex-col items-center shrink-0 pt-1.5">
                      <span className="w-3 h-3 rounded-full border-2 border-slate-900 bg-white" />
                      <span className="w-0.5 h-12 bg-slate-300" />
                    </div>
                    <div className="pb-4 min-w-0">
                      <p className="font-display text-base font-bold text-slate-900">
                        {trip.origin}
                      </p>
                      <p className="text-xs text-slate-500">
                        {pickupPoint !== trip.origin
                          ? `${t.rideFlow.selectPickupHeading}: ${pickupPoint}`
                          : t.rideFlow.itineraryHeading}
                      </p>
                    </div>
                  </div>

                  {trip.waypoints.length > 0 && (
                    <div className="flex items-start gap-4">
                      <span className="w-14 text-[11px] font-medium text-slate-400 tabular-nums pt-0.5 shrink-0">
                        {corridorEstimate.estimatedDurationLabel || 'Via'}
                      </span>
                      <div className="flex flex-col items-center shrink-0 pt-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                        <span className="w-0.5 h-10 bg-slate-300" />
                      </div>
                      <div className="pb-4 min-w-0">
                        <p className="text-xs font-semibold text-slate-700">
                          {t.hero.waypointsLabel}: {trip.waypoints.join(' → ')}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-4">
                    <span className="w-14 text-sm font-bold text-slate-600 tabular-nums pt-0.5 shrink-0">
                      {estArrival || '—'}
                    </span>
                    <div className="flex flex-col items-center shrink-0 pt-1.5">
                      <span className="w-3 h-3 rounded-full bg-red-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-base font-bold text-slate-900">
                        {trip.destination}
                      </p>
                      {dropoffPoint !== trip.destination && (
                        <p className="text-xs text-slate-500">
                          {t.rideFlow.selectDropoffHeading}: {dropoffPoint}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {showMap && (
                  <NepalCorridorMap
                    origin={trip.origin}
                    destination={trip.destination}
                    waypoints={trip.waypoints}
                    isReturnTrip={trip.tripType === 'return_trip'}
                    compact
                  />
                )}

                {/* Interactive Pick-up & Drop-off Stop Picker */}
                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <p className="text-xs text-slate-500">{t.rideFlow.customStopHint}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="detail-pickup-input"
                        className="block text-xs font-bold text-slate-800"
                      >
                        {t.rideFlow.selectPickupHeading}
                      </label>
                      <input
                        id="detail-pickup-input"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={pickupPoint}
                        onChange={(e) => setPickupPoint(e.target.value)}
                        className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {pickupOptions.map((stop) => (
                          <button
                            key={`pu-${stop}`}
                            type="button"
                            onClick={() => setPickupPoint(stop)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                              pickupPoint.toLowerCase() === stop.toLowerCase()
                                ? 'bg-red-50 border-red-300 text-red-800 font-semibold'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {stop}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="detail-dropoff-input"
                        className="block text-xs font-bold text-slate-800"
                      >
                        {t.rideFlow.selectDropoffHeading}
                      </label>
                      <input
                        id="detail-dropoff-input"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={dropoffPoint}
                        onChange={(e) => setDropoffPoint(e.target.value)}
                        className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {dropoffOptions.map((stop) => (
                          <button
                            key={`do-${stop}`}
                            type="button"
                            onClick={() => setDropoffPoint(stop)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                              dropoffPoint.toLowerCase() === stop.toLowerCase()
                                ? 'bg-red-50 border-red-300 text-red-800 font-semibold'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {stop}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Driver Profile & Verification Card (BlaBlaCar Style) */}
              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {t.rideFlow.driverSectionHeading}
                </h2>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative shrink-0">
                      {trip.driverPhotoDataUrl ? (
                        <img
                          src={trip.driverPhotoDataUrl}
                          alt={`${trip.driverDisplayName} — ${
                            language === 'ne' ? 'चालक फोटो' : 'Driver photo'
                          }`}
                          width={56}
                          height={56}
                          loading="lazy"
                          decoding="async"
                          className="w-14 h-14 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-slate-900 text-white text-sm font-bold flex items-center justify-center">
                          {getInitials(trip.driverDisplayName)}
                        </div>
                      )}
                      {trip.driverVerificationStatus === 'verified' && (
                        <span
                          title={
                            language === 'ne' ? 'प्रमाणित चालक' : 'Verified Driver'
                          }
                          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center ring-2 ring-white"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <p className="font-display text-lg font-bold text-slate-900 truncate">
                        {trip.driverDisplayName}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-600 tabular-nums">
                        {driverStats && driverStats.ratingCount > 0 ? (
                          <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                            <Star
                              className="w-3.5 h-3.5 fill-amber-400 text-amber-500"
                              aria-hidden="true"
                            />
                            <span>
                              {driverStats.ratingAverage.toFixed(1)}/5 ({driverStats.ratingCount})
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                            <Star className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <span>{t.profileDrawer.ratingNew}</span>
                          </span>
                        )}
                        {driverStats && driverStats.completedRidesCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {driverStats.completedRidesCount} {t.profileDrawer.ridesUnit}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {trip.driverVerificationStatus === 'verified' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>{language === 'ne' ? 'प्रमाणित चालक' : 'Verified Driver'}</span>
                    </span>
                  )}
                </div>

                {trip.notes && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
                    “{trip.notes}”
                  </div>
                )}

                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 pt-1">
                  <li className="flex items-center gap-2.5">
                    <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>{t.rideFlow.driverTrustEmailPhone}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>{t.rideFlow.driverTrustLicence}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <MessageSquare className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                    <span>{t.rideFlow.driverTrustChat}</span>
                  </li>
                </ul>
              </div>

              {/* Vehicle & Number Plate Card */}
              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {t.rideFlow.vehicleSectionHeading}
                </h2>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {trip.vehiclePhotoDataUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedPhoto({
                          src: trip.vehiclePhotoDataUrl || '',
                          caption: `${trip.vehicleLabel}${
                            trip.vehicleRegistrationNumber
                              ? ` · ${trip.vehicleRegistrationNumber}`
                              : ''
                          }`,
                        })
                      }
                      className="w-full sm:w-36 h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      <img
                        src={trip.vehiclePhotoDataUrl}
                        alt={`${trip.vehicleLabel}${
                          trip.vehicleRegistrationNumber
                            ? ` (${trip.vehicleRegistrationNumber})`
                            : ''
                        } — ${trip.origin} → ${trip.destination}`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ) : (
                    <div className="w-24 h-20 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
                      <Car className="w-6 h-6 text-slate-400" aria-hidden="true" />
                    </div>
                  )}

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <p className="font-display text-base font-bold text-slate-900">
                      {trip.vehicleLabel}
                    </p>
                    <p className="text-xs text-slate-600">
                      {categoryObj
                        ? language === 'ne'
                          ? categoryObj.nameNe
                          : categoryObj.nameEn
                        : trip.categoryId}
                      {' · '}
                      {fuelObj
                        ? language === 'ne'
                          ? fuelObj.nameNe
                          : fuelObj.nameEn
                        : trip.fuelTypeId}
                      {' · '}
                      {trip.vehicleVerificationStatus === 'verified'
                        ? t.hero.vehicleStatusVerified
                        : t.hero.vehicleStatusPending}
                    </p>
                    {trip.vehicleRegistrationNumber && (
                      <p className="text-xs text-slate-700">
                        {t.rideFlow.plateLabel}:{' '}
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {trip.vehicleRegistrationNumber}
                        </span>
                      </p>
                    )}
                    <div className="pt-1 flex items-center gap-2 text-xs text-emerald-800 font-semibold tabular-nums">
                      <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {trip.remainingSeats} / {trip.availableSeats}{' '}
                        {t.rideFlow.seatsAvailabilityLabel}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sticky BlaBlaCar Booking Summary Card */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl bg-white border border-slate-200 shadow-sm p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 tabular-nums">
                    {formattedDate} · {trip.departureTime}
                  </p>
                  <p className="font-display text-lg font-bold text-slate-900 truncate">
                    {pickupPoint} → {dropoffPoint}
                  </p>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <p className="font-display text-2xl font-bold text-slate-900">
                    NPR {trip.contributionPerSeatNpr}
                  </p>
                  <p className="text-[11px] text-slate-500">{t.hero.farePerSeatLabel}</p>
                </div>
              </div>

              {/* Seat Stepper (- / +) like BlaBlaCar */}
              <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {t.hero.seatsToRequestLabel}
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    {trip.remainingSeats} {t.hero.seatsLeftLabel}
                  </p>
                </div>
                <div className="inline-flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease seats"
                    disabled={seatsToRequest <= 1}
                    onClick={() => setSeatsToRequest((n) => Math.max(1, n - 1))}
                    className="w-9 h-9 rounded-full border border-slate-300 bg-white text-slate-800 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="font-display text-lg font-bold text-slate-900 tabular-nums w-6 text-center">
                    {seatsToRequest}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase seats"
                    disabled={seatsToRequest >= maxRequestableSeats}
                    onClick={() =>
                      setSeatsToRequest((n) => Math.min(maxRequestableSeats, n + 1))
                    }
                    className="w-9 h-9 rounded-full border border-slate-300 bg-white text-slate-800 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Live Price Breakdown */}
              <div className="space-y-2 text-sm tabular-nums">
                <div className="flex items-center justify-between text-slate-600">
                  <span>
                    {seatsToRequest} × NPR {trip.contributionPerSeatNpr}
                  </span>
                  <span className="font-semibold text-slate-900">
                    NPR {totalSeatFare}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>{t.rideFlow.priceBreakdownFee}</span>
                  <span>
                    {financials.platformFeeNpr > 0
                      ? `NPR ${financials.platformFeeNpr}`
                      : t.rideFlow.freePromoLabel}
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between font-bold text-slate-900">
                  <span>{t.rideFlow.priceBreakdownTotal}</span>
                  <span className="font-display text-xl text-red-700">
                    NPR {totalSeatFare}
                  </span>
                </div>
              </div>

              {submitError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {submitError}
                </p>
              )}

              {/* Primary Action */}
              {!user ? (
                <button
                  type="button"
                  onClick={() => onOpenSignIn?.()}
                  className="w-full h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {t.hero.signInToBookNotice}
                </button>
              ) : needsProfileOnboarding ? (
                <button
                  type="button"
                  onClick={() => onOpenSignIn?.()}
                  className="w-full h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {t.onboarding.title}
                </button>
              ) : isOwnTrip ? (
                <div className="p-3.5 rounded-xl bg-slate-100 text-center text-xs font-semibold text-slate-600">
                  {t.hero.ownTripNotice}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleContinueToCheckout}
                  className="w-full h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <span>{t.rideFlow.continueToBookBtn}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              <p className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.rideFlow.paymentHowItWorks}</span>
              </p>
            </aside>
          </div>
        )}
      </div>

      {/* Vehicle Photo Zoom Modal */}
      {zoomedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedPhoto.caption}
          className="fixed inset-0 z-50 bg-slate-950/80 p-4 flex items-center justify-center"
          onClick={() => setZoomedPhoto(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {zoomedPhoto.caption}
              </p>
              <button
                type="button"
                onClick={() => setZoomedPhoto(null)}
                aria-label={t.nav.menuClose}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-900 flex items-center justify-center max-h-[75vh]">
              <img
                src={zoomedPhoto.src}
                alt={zoomedPhoto.caption}
                decoding="async"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
