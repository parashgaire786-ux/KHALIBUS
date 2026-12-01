import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  Calendar,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coins,
  Info,
  MapPin,
  Minus,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { estimateNepalCorridorRoute } from '../../constants/nepalCorridors';
import { NEPAL_CORRIDORS } from '../../constants/rfpData';
import { SEED_VEHICLE_CATEGORIES } from '../../constants/vehicleCatalogSeed';
import { useAuth } from '../../contexts/AuthContext';
import { useVehicleCatalog } from '../../contexts/VehicleCatalogContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { fetchDriverPublicStatsMap } from '../../services/ratingService';
import { fetchOpenTrips, matchTripsToQuery } from '../../services/tripService';
import type {
  BookingDoc,
  DriverPublicStatsDoc,
  MatchedTripResult,
  RoutePreviewQuery,
  TripDoc,
  TripMatchKind,
  VehicleCategorySlug,
} from '../../types/domain';
import { isValidImageDataUrl } from '../../utils/imageUpload';
import {
  addDaysToIsoDate,
  countDepartureWindows,
  DEFAULT_RIDE_FILTER_STATE,
  estimateArrivalTime,
  filterAndSortMatchedTrips,
  formatRideDateBadge,
  getUserBookingMapByTripId,
  isTripVisibleInLatestFeed,
  type DepartureTimeWindow,
  type RideFilterState,
  type RideSortOption,
} from '../../utils/rideFilters';
import { CityDropdownInput } from '../common/CityDropdownInput';
import { ResilientImage } from '../ui/ResilientImage';
import { RideDetailsBookingView } from './RideDetailsBookingView';

const HERO_IMAGE_PATH = '/src/assets/images/hero_nepal_highway_1794849074054.jpg';
const DRIVER_BANNER_IMAGE_PATH =
  '/src/assets/images/butwal_kathmandu_corridor_1794849074683.jpg';

const POPULAR_ROUTES: ReadonlyArray<{
  origin: string;
  destination: string;
  originNe: string;
  destinationNe: string;
  via: string;
  viaNe: string;
}> = [
  {
    origin: 'Butwal',
    destination: 'Kathmandu',
    originNe: 'बुटवल',
    destinationNe: 'काठमाडौँ',
    via: 'via Mugling · ~260 km',
    viaNe: 'मुग्लिन हुँदै · ~२६० कि.मी.',
  },
  {
    origin: 'Pokhara',
    destination: 'Kathmandu',
    originNe: 'पोखरा',
    destinationNe: 'काठमाडौँ',
    via: 'Prithvi Highway · ~200 km',
    viaNe: 'पृथ्वी राजमार्ग · ~२०० कि.मी.',
  },
  {
    origin: 'Chitwan',
    destination: 'Kathmandu',
    originNe: 'चितवन',
    destinationNe: 'काठमाडौँ',
    via: 'Narayangadh · ~155 km',
    viaNe: 'नारायणगढ · ~१५५ कि.मी.',
  },
  {
    origin: 'Butwal',
    destination: 'Pokhara',
    originNe: 'बुटवल',
    destinationNe: 'पोखरा',
    via: 'Siddhartha Hwy · ~160 km',
    viaNe: 'सिद्धार्थ राजमार्ग · ~१६० कि.मी.',
  },
];

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function HeroSection({
  onOpenPostTrip,
  onOpenSignIn,
  onOpenMyRides,
  onOpenSafety,
  onRateBooking,
}: {
  onOpenPostTrip?: () => void;
  onOpenSignIn?: () => void;
  onOpenMyRides?: () => void;
  onOpenSafety?: () => void;
  onRateBooking?: (booking: BookingDoc) => void;
} = {}) {
  const { language, setLanguage, t } = useLanguage();
  const {
    user,
    appMode,
    userAccount,
    passengerBookings,
    driverTrips,
    profileLoading,
  } = useAuth();
  const { categories } = useVehicleCatalog();

  const userBookingByTripId = useMemo(
    () => getUserBookingMapByTripId(passengerBookings),
    [passengerBookings],
  );

  const unratedCompletedBooking = useMemo(
    () =>
      passengerBookings.find(
        (b) => b.status === 'completed' && typeof b.ratingStars !== 'number',
      ) ?? null,
    [passengerBookings],
  );

  const needsProfileOnboarding = Boolean(
    user &&
      !profileLoading &&
      (!userAccount || !isValidImageDataUrl(userAccount.profilePhotoDataUrl)),
  );

  const activeCategories = useMemo(() => {
    const source = categories.length > 0 ? categories : SEED_VEHICLE_CATEGORIES;
    return source.filter((c) => c.isActive);
  }, [categories]);

  const [query, setQuery] = useState<RoutePreviewQuery>({
    origin: 'Butwal',
    destination: 'Kathmandu',
    travelDate: '',
    passengers: 1,
    category: 'any',
    tripDirection: 'return_match',
  });

  const [paxPopoverOpen, setPaxPopoverOpen] = useState(false);
  const paxRef = useRef<HTMLDivElement | null>(null);

  const [openTripsPreview, setOpenTripsPreview] = useState<TripDoc[]>([]);
  const [driverStatsMap, setDriverStatsMap] = useState<
    Record<string, DriverPublicStatsDoc>
  >({});
  const [previewLoading, setPreviewLoading] = useState(true);

  const [hasSearched, setHasSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [matchedResults, setMatchedResults] = useState<MatchedTripResult[]>([]);
  const [lastSearchedQuery, setLastSearchedQuery] =
    useState<RoutePreviewQuery | null>(null);

  const [filters, setFilters] = useState<RideFilterState>(DEFAULT_RIDE_FILTER_STATE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<MatchedTripResult | null>(null);
  const [expandedPhoto, setExpandedPhoto] = useState<{
    src: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (paxRef.current && !paxRef.current.contains(e.target as Node)) {
        setPaxPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const loadDriverStatsForTrips = async (trips: TripDoc[]) => {
    const uids = trips.map((item) => item.driverUid);
    if (uids.length === 0) return;
    try {
      const statsMap = await fetchDriverPublicStatsMap(uids);
      setDriverStatsMap((prev) => ({ ...prev, ...statsMap }));
    } catch {
      // Non-critical fallback
    }
  };

  const refreshOpenTrips = async () => {
    try {
      const trips = await fetchOpenTrips();
      const preview = trips.slice(0, 12);
      setOpenTripsPreview(preview);
      void loadDriverStatsForTrips(preview);
    } catch {
      // Keep current list on transient error
    }
  };

  useEffect(() => {
    let cancelled = false;
    void fetchOpenTrips()
      .then((trips) => {
        if (!cancelled) {
          const preview = trips.slice(0, 12);
          setOpenTripsPreview(preview);
          void loadDriverStatsForTrips(preview);
        }
      })
      .catch(() => {
        if (!cancelled) setOpenTripsPreview([]);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [passengerBookings, driverTrips]);

  const executeSearch = async (targetQuery: RoutePreviewQuery) => {
    setSearching(true);
    setSearchError(null);
    setHasSearched(true);
    setSelectedMatch(null);
    setLastSearchedQuery({ ...targetQuery });

    try {
      const openTrips = await fetchOpenTrips();
      setOpenTripsPreview(openTrips.slice(0, 12));
      const matched = matchTripsToQuery(openTrips, targetQuery);
      setMatchedResults(matched);
      void loadDriverStatsForTrips(matched.map((m) => m.trip));
    } catch (err) {
      console.error('Live trip search error:', err);
      setSearchError(t.hero.searchErrorText);
      setMatchedResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSwap = () => {
    setQuery((prev) => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
  };

  const handleSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPaxPopoverOpen(false);
    await executeSearch(query);
  };

  const handleQuickRouteSearch = (origin: string, destination: string) => {
    const nextQuery: RoutePreviewQuery = {
      ...query,
      origin,
      destination,
      travelDate: '',
    };
    setQuery(nextQuery);
    setFilters(DEFAULT_RIDE_FILTER_STATE);
    const searchAnchor = document.getElementById('ride-search');
    searchAnchor?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    void executeSearch(nextQuery);
  };

  const handleShiftSearchDate = (nextDate: string) => {
    const baseQuery = lastSearchedQuery ?? query;
    const updated = { ...baseQuery, travelDate: nextDate };
    setQuery(updated);
    void executeSearch(updated);
  };

  const handleClearResults = () => {
    setHasSearched(false);
    setMatchedResults([]);
    setSearchError(null);
    setLastSearchedQuery(null);
    setFilters(DEFAULT_RIDE_FILTER_STATE);
    setSelectedMatch(null);
  };

  const getMatchKindLabel = (kind: TripMatchKind): string => {
    switch (kind) {
      case 'exact_return':
        return t.hero.matchExactReturn;
      case 'corridor_return':
        return t.hero.matchCorridorReturn;
      case 'exact_outbound':
        return t.hero.matchExactOutbound;
      case 'corridor_outbound':
        return t.hero.matchCorridorOutbound;
      case 'reverse_return_opportunity':
        return t.hero.matchReverseOpportunity;
    }
  };

  const baseItems: MatchedTripResult[] = useMemo(() => {
    const raw: MatchedTripResult[] = hasSearched
      ? matchedResults
      : openTripsPreview.map((trip) => ({
          trip,
          matchKind:
            trip.tripType === 'return_trip' ? 'exact_return' : 'exact_outbound',
          matchedSegmentLabel: `${trip.origin} → ${trip.destination}`,
          score: 100,
        }));
    return raw.filter((item) =>
      isTripVisibleInLatestFeed(item.trip, userBookingByTripId),
    );
  }, [hasSearched, matchedResults, openTripsPreview, userBookingByTripId]);

  const windowCounts = useMemo(() => countDepartureWindows(baseItems), [baseItems]);

  const filteredItems = useMemo(
    () => filterAndSortMatchedTrips(baseItems, filters, driverStatsMap),
    [baseItems, filters, driverStatsMap],
  );

  const toggleTimeWindow = (win: DepartureTimeWindow) => {
    setFilters((prev) => {
      const exists = prev.timeWindows.includes(win);
      return {
        ...prev,
        timeWindows: exists
          ? prev.timeWindows.filter((w) => w !== win)
          : [...prev.timeWindows, win],
      };
    });
  };

  const hasActiveFilters =
    filters.timeWindows.length > 0 ||
    filters.verifiedDriverOnly ||
    filters.verifiedVehicleOnly ||
    filters.returnTripsOnly ||
    filters.sortBy !== 'earliest';

  const openRideDetails = (item: MatchedTripResult) => {
    setSelectedMatch(item);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  if (selectedMatch) {
    const segments = selectedMatch.matchedSegmentLabel
      .split('→')
      .map((s) => s.trim());
    return (
      <RideDetailsBookingView
        matched={selectedMatch}
        initialPickup={lastSearchedQuery?.origin || segments[0] || selectedMatch.trip.origin}
        initialDropoff={
          lastSearchedQuery?.destination || segments[1] || selectedMatch.trip.destination
        }
        initialSeats={lastSearchedQuery?.passengers ?? query.passengers ?? 1}
        driverStats={driverStatsMap[selectedMatch.trip.driverUid] ?? null}
        existingBooking={userBookingByTripId[selectedMatch.trip.id] ?? null}
        needsProfileOnboarding={needsProfileOnboarding}
        onBack={() => {
          setSelectedMatch(null);
          void refreshOpenTrips();
        }}
        onOpenSignIn={onOpenSignIn}
        onGoToMyRides={() => {
          setSelectedMatch(null);
          onOpenMyRides?.();
        }}
        onBookedTripSuccess={() => {
          void refreshOpenTrips();
        }}
      />
    );
  }

  const activeDateForPager = lastSearchedQuery?.travelDate || query.travelDate || todayIsoDate();

  return (
    <div id="top" className="bg-white">
      {/* Scenic Full-Bleed Crimson Brand Hero Banner (Compact when viewing search results) */}
      <section
        className={`relative flex flex-col justify-between overflow-hidden bg-red-950 ${
          hasSearched ? 'min-h-[190px] sm:min-h-[220px]' : 'min-h-[320px] sm:min-h-[370px]'
        }`}
      >
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_IMAGE_PATH}
            alt={t.hero.imageAlt}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover"
            fallbackLabel="Khalibus · Nepal Ride Sharing"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-red-950/85 via-red-900/70 to-red-950/90" />
        </div>

        <div className="relative z-10 max-w-6xl w-full mx-auto px-6 pt-5 flex items-center justify-between gap-4">
          <p className="text-xs sm:text-sm font-medium text-slate-100">
            {t.hero.regionalContext}
          </p>

          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex items-center p-1 bg-white/95 rounded-lg shadow-sm"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'en'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ne')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'ne'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              नेपाली
            </button>
          </div>
        </div>

        {!hasSearched ? (
          <div className="relative z-10 max-w-4xl mx-auto px-6 pb-16 sm:pb-20 pt-8 text-center space-y-3">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance leading-tight">
              {t.hero.visionTitle}
            </h1>
            <p className="text-sm sm:text-lg text-slate-100 max-w-2xl mx-auto leading-relaxed">
              {t.hero.visionSubtitle}
            </p>
          </div>
        ) : (
          <div className="relative z-10 max-w-5xl w-full mx-auto px-6 pb-14 pt-4">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              {lastSearchedQuery
                ? `${lastSearchedQuery.origin} → ${lastSearchedQuery.destination}`
                : t.hero.resultsHeading}
            </h1>
          </div>
        )}
      </section>

      {/* Unified Floating BlaBlaCar-Style Horizontal Search Bar */}
      <section
        id="ride-search"
        className="relative z-30 max-w-6xl mx-auto px-4 sm:px-6 -mt-10 scroll-mt-20"
      >
        <form
          onSubmit={(e) => void handleSearchSubmit(e)}
          className="bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200 p-2 flex flex-col md:flex-row md:items-center gap-1 md:gap-0"
        >
          {/* Leaving from + circular swap */}
          <div className="flex-1 min-w-0 px-3 min-h-[48px] flex items-center border-b md:border-b-0 md:border-r border-slate-200">
            <CityDropdownInput
              id="hero-origin"
              variant="inline"
              cities={NEPAL_CORRIDORS}
              required
              minLength={2}
              maxLength={80}
              ariaLabel={t.hero.originLabel}
              placeholder={t.hero.leavingFromPlaceholder}
              value={query.origin}
              onChange={(origin) => setQuery((p) => ({ ...p, origin }))}
              leftIcon={
                <span
                  className="w-3 h-3 rounded-full border-2 border-slate-500 shrink-0"
                  aria-hidden="true"
                />
              }
              rightSlot={
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label={t.hero.swapLocations}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-full text-red-700 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              }
            />
          </div>

          {/* Going to */}
          <div className="flex-1 min-w-0 px-3 min-h-[48px] flex items-center border-b md:border-b-0 md:border-r border-slate-200">
            <CityDropdownInput
              id="hero-destination"
              variant="inline"
              cities={NEPAL_CORRIDORS}
              required
              minLength={2}
              maxLength={80}
              ariaLabel={t.hero.destinationLabel}
              placeholder={t.hero.goingToPlaceholder}
              value={query.destination}
              onChange={(destination) => setQuery((p) => ({ ...p, destination }))}
              leftIcon={
                <span
                  className="w-3 h-3 rounded-full bg-red-600 shrink-0"
                  aria-hidden="true"
                />
              }
            />
          </div>

          {/* Travel date */}
          <div className="w-full md:w-[190px] shrink-0 px-3 min-h-[48px] flex items-center gap-2 border-b md:border-b-0 md:border-r border-slate-200">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              id="hero-date"
              type="date"
              aria-label={t.hero.dateLabel}
              value={query.travelDate}
              onChange={(e) =>
                setQuery((p) => ({ ...p, travelDate: e.target.value }))
              }
              className="flex-1 min-w-0 h-11 text-sm font-medium text-slate-900 tabular-nums bg-transparent focus:outline-none cursor-pointer"
            />
            {query.travelDate && (
              <button
                type="button"
                aria-label={t.rideFlow.allDatesBtn}
                onClick={() => setQuery((p) => ({ ...p, travelDate: '' }))}
                className="w-6 h-6 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* BlaBlaCar Interactive Passenger Stepper Popover */}
          <div
            ref={paxRef}
            className="w-full md:w-[155px] shrink-0 relative px-3 min-h-[48px] flex items-center"
          >
            <button
              type="button"
              onClick={() => setPaxPopoverOpen((o) => !o)}
              aria-expanded={paxPopoverOpen}
              className="w-full h-11 flex items-center gap-2 text-sm font-medium text-slate-900 tabular-nums bg-transparent cursor-pointer text-left"
            >
              <Users className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {query.passengers}{' '}
                {query.passengers === 1
                  ? t.hero.passengerUnitSingular
                  : t.hero.passengerUnitPlural}
              </span>
            </button>

            {paxPopoverOpen && (
              <div className="absolute left-0 right-0 md:left-auto md:w-64 top-full mt-2 z-40 rounded-2xl bg-white border border-slate-200 shadow-xl p-4 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-800">
                  {t.hero.passengersLabel}
                </span>
                <div className="inline-flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Decrease passengers"
                    disabled={query.passengers <= 1}
                    onClick={() =>
                      setQuery((p) => ({
                        ...p,
                        passengers: Math.max(1, p.passengers - 1),
                      }))
                    }
                    className="w-8 h-8 rounded-full border border-slate-300 text-slate-700 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="font-display text-base font-bold text-slate-900 tabular-nums w-5 text-center">
                    {query.passengers}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase passengers"
                    disabled={query.passengers >= 6}
                    onClick={() =>
                      setQuery((p) => ({
                        ...p,
                        passengers: Math.min(6, p.passengers + 1),
                      }))
                    }
                    className="w-8 h-8 rounded-full border border-slate-300 text-slate-700 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Search button */}
          <div className="w-full md:w-auto shrink-0 pt-1 md:pt-0 md:pl-2">
            <button
              type="submit"
              disabled={searching}
              className="w-full md:w-auto h-12 inline-flex items-center justify-center gap-2 px-6 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{searching ? t.hero.searchingText : t.hero.searchBtn}</span>
            </button>
          </div>
        </form>

        {/* Quiet 1-line secondary controls below search bar */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Trip matching direction"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() =>
                setQuery((p) => ({ ...p, tripDirection: 'return_match' }))
              }
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                query.tripDirection === 'return_match'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.hero.directionReturn}
            </button>
            <button
              type="button"
              onClick={() =>
                setQuery((p) => ({ ...p, tripDirection: 'one_way' }))
              }
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                query.tripDirection === 'one_way'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.hero.directionOneWay}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <select
              id="hero-vehicle"
              aria-label={t.hero.vehicleLabel}
              value={query.category}
              onChange={(e) =>
                setQuery((p) => ({
                  ...p,
                  category: e.target.value as VehicleCategorySlug | 'any',
                }))
              }
              className="h-9 px-3 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg border border-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="any">{t.hero.anyVehicle}</option>
              {activeCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {language === 'ne' ? cat.nameNe : cat.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Actionable Arrival & Star Rating Banner when a completed trip awaits passenger rating */}
      {unratedCompletedBooking && onRateBooking && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
          <div className="rounded-2xl bg-gradient-to-r from-red-700 to-red-800 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-md">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                <Star className="w-4 h-4 fill-amber-300 text-amber-300" aria-hidden="true" />
                <span>
                  {unratedCompletedBooking.driverDisplayName} ·{' '}
                  {unratedCompletedBooking.tripSummary}
                </span>
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold">
                {t.rating.arrivalBannerTitle}
              </h2>
              <p className="text-xs sm:text-sm text-red-100">
                {t.rating.arrivalBannerSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onRateBooking(unratedCompletedBooking)}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-red-50 text-red-800 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.rating.arrivalBannerBtn}
            </button>
          </div>
        </section>
      )}

      {/* BlaBlaCar 2-Column Ride Feed & Filters Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-14">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {hasSearched
                ? `${t.hero.resultsHeading}${
                    lastSearchedQuery
                      ? `: ${lastSearchedQuery.origin} → ${lastSearchedQuery.destination}`
                      : ''
                  }`
                : t.hero.browseOpenTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 tabular-nums">
              {filteredItems.length}{' '}
              {filteredItems.length === 1
                ? t.rideFlow.ridesAvailableSingular
                : t.rideFlow.ridesAvailablePlural}
              {hasSearched && lastSearchedQuery
                ? ` · ${formatRideDateBadge(lastSearchedQuery.travelDate, language)} · ${lastSearchedQuery.passengers} ${
                    lastSearchedQuery.passengers === 1
                      ? t.hero.passengerUnitSingular
                      : t.hero.passengerUnitPlural
                  }`
                : ''}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-xl cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
              <span>{t.rideFlow.sortByHeading}</span>
            </button>

            {hasSearched && (
              <button
                type="button"
                onClick={handleClearResults}
                className="text-xs font-semibold text-red-700 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.hero.clearSearchBtn}
              </button>
            )}
          </div>
        </div>

        {/* BlaBlaCar Quick Date Navigation Strip when searching */}
        {hasSearched && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleShiftSearchDate(addDaysToIsoDate(activeDateForPager, -1))
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.rideFlow.prevDayBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => handleShiftSearchDate(todayIsoDate())}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                lastSearchedQuery?.travelDate === todayIsoDate()
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.rideFlow.todayLabel}
            </button>

            <button
              type="button"
              onClick={() =>
                handleShiftSearchDate(addDaysToIsoDate(todayIsoDate(), 1))
              }
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                lastSearchedQuery?.travelDate === addDaysToIsoDate(todayIsoDate(), 1)
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.rideFlow.tomorrowLabel}
            </button>

            <button
              type="button"
              onClick={() => handleShiftSearchDate('')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                !lastSearchedQuery?.travelDate
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.rideFlow.allDatesBtn}
            </button>

            <button
              type="button"
              onClick={() =>
                handleShiftSearchDate(addDaysToIsoDate(activeDateForPager, 1))
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <span>{t.rideFlow.nextDayBtn}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left BlaBlaCar Filter Sidebar */}
          <aside
            className={`lg:col-span-4 rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-6 ${
              mobileFiltersOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                {t.rideFlow.sortByHeading}
              </h3>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_RIDE_FILTER_STATE)}
                  className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  {t.rideFlow.clearFiltersBtn}
                </button>
              )}
            </div>

            {/* Sort Radio Group */}
            <div className="space-y-2.5">
              {(
                [
                  { id: 'earliest', label: t.rideFlow.sortEarliest },
                  { id: 'lowest_price', label: t.rideFlow.sortLowestPrice },
                  { id: 'highest_rated', label: t.rideFlow.sortHighestRated },
                  { id: 'recommended', label: t.rideFlow.sortRecommended },
                ] as ReadonlyArray<{ id: RideSortOption; label: string }>
              ).map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center justify-between gap-2 text-sm text-slate-700 cursor-pointer"
                >
                  <span>{opt.label}</span>
                  <input
                    type="radio"
                    name="ride-sort"
                    checked={filters.sortBy === opt.id}
                    onChange={() =>
                      setFilters((prev) => ({ ...prev, sortBy: opt.id }))
                    }
                    className="accent-red-600 w-4 h-4 cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h4 className="font-display text-sm font-bold text-slate-900">
                {t.rideFlow.departureTimeHeading}
              </h4>
              <div className="space-y-2.5">
                {(
                  [
                    { id: 'before_06', label: t.rideFlow.timeBefore06 },
                    { id: '06_12', label: t.rideFlow.time06to12 },
                    { id: '12_18', label: t.rideFlow.time12to18 },
                    { id: 'after_18', label: t.rideFlow.timeAfter18 },
                  ] as ReadonlyArray<{ id: DepartureTimeWindow; label: string }>
                ).map((win) => (
                  <label
                    key={win.id}
                    className="flex items-center justify-between gap-2 text-sm text-slate-700 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={filters.timeWindows.includes(win.id)}
                        onChange={() => toggleTimeWindow(win.id)}
                        className="accent-red-600 w-4 h-4 rounded cursor-pointer"
                      />
                      <span>{win.label}</span>
                    </span>
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {windowCounts[win.id]}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h4 className="font-display text-sm font-bold text-slate-900">
                {t.rideFlow.trustFiltersHeading}
              </h4>
              <div className="space-y-2.5">
                <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.verifiedDriverOnly}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        verifiedDriverOnly: e.target.checked,
                      }))
                    }
                    className="accent-red-600 w-4 h-4 rounded cursor-pointer"
                  />
                  <span>{t.rideFlow.filterVerifiedDriver}</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.verifiedVehicleOnly}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        verifiedVehicleOnly: e.target.checked,
                      }))
                    }
                    className="accent-red-600 w-4 h-4 rounded cursor-pointer"
                  />
                  <span>{t.rideFlow.filterVerifiedVehicle}</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.returnTripsOnly}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        returnTripsOnly: e.target.checked,
                      }))
                    }
                    className="accent-red-600 w-4 h-4 rounded cursor-pointer"
                  />
                  <span>{t.rideFlow.filterReturnTrips}</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Right BlaBlaCar Ride Cards Feed */}
          <div className="lg:col-span-8 space-y-4">
            {searching || (!hasSearched && previewLoading) ? (
              <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                {t.hero.searchingText}
              </div>
            ) : searchError ? (
              <div
                role="alert"
                className="p-5 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900"
              >
                {searchError}
              </div>
            ) : filteredItems.length === 0 ? (
              <div
                role="status"
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <Info
                    className="w-5 h-5 text-slate-500 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {hasSearched ? t.hero.noMatchesText : t.hero.browseEmptyText}
                  </p>
                </div>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_RIDE_FILTER_STATE)}
                    className="px-4 py-2.5 text-xs font-semibold text-white bg-red-700 rounded-xl hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.rideFlow.clearFiltersBtn}
                  </button>
                ) : hasSearched ? (
                  <button
                    type="button"
                    onClick={handleClearResults}
                    className="px-4 py-2.5 text-xs font-semibold text-white bg-red-700 rounded-xl hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.hero.clearSearchBtn}
                  </button>
                ) : (
                  appMode === 'driver' &&
                  onOpenPostTrip && (
                    <button
                      type="button"
                      onClick={onOpenPostTrip}
                      className="px-4 py-2.5 text-xs font-semibold text-white bg-red-700 rounded-xl hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.hero.postFirstTripBtn}
                    </button>
                  )
                )}
              </div>
            ) : (
              filteredItems.map((matched) => {
                const { trip, matchKind, matchedSegmentLabel } = matched;
                const isReturnHighlight =
                  matchKind === 'exact_return' ||
                  matchKind === 'corridor_return' ||
                  matchKind === 'reverse_return_opportunity';

                const segments = matchedSegmentLabel.split('→').map((s) => s.trim());
                const fromLabel = segments[0] || trip.origin;
                const toLabel = segments[1] || trip.destination;

                const estimate = estimateNepalCorridorRoute(
                  fromLabel,
                  toLabel,
                  trip.waypoints,
                );
                const estArrival = estimateArrivalTime(
                  trip.departureTime,
                  estimate.estimatedDurationLabel,
                );
                const drvStats = driverStatsMap[trip.driverUid];
                const existingTripBooking = userBookingByTripId[trip.id];
                const isAlreadyBooked =
                  existingTripBooking?.status === 'requested' ||
                  existingTripBooking?.status === 'confirmed';

                return (
                  <article
                    key={trip.id}
                    onClick={() => openRideDetails(matched)}
                    className="group rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-md transition-all p-5 sm:p-6 space-y-4 cursor-pointer"
                  >
                    {/* Top Vertical Timeline + Price */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                          <span
                            className={`font-semibold ${
                              isReturnHighlight ? 'text-red-700' : 'text-slate-700'
                            }`}
                          >
                            {getMatchKindLabel(matchKind)}
                          </span>
                          {isAlreadyBooked && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
                                <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>{t.rideFlow.alreadyBookedBadge}</span>
                              </span>
                            </>
                          )}
                          {trip.isFeatured && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>{language === 'ne' ? 'शीर्ष यात्रा' : 'Priority'}</span>
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>
                            {formatRideDateBadge(trip.departureDate, language)} ({trip.departureDate})
                          </span>
                        </div>

                        {/* BlaBlaCar Vertical Route Timeline */}
                        <div className="pt-1 space-y-0">
                          <div className="flex items-start gap-3">
                            <span className="w-12 text-sm font-bold text-slate-900 tabular-nums shrink-0">
                              {trip.departureTime}
                            </span>
                            <div className="flex flex-col items-center shrink-0 pt-1.5">
                              <span className="w-2.5 h-2.5 rounded-full border-2 border-slate-900 bg-white" />
                              <span className="w-0.5 h-6 bg-slate-300" />
                            </div>
                            <span className="font-display text-base font-bold text-slate-900 truncate">
                              {fromLabel}
                            </span>
                          </div>

                          <div className="flex items-start gap-3">
                            <span className="w-12 text-[11px] font-medium text-slate-400 tabular-nums shrink-0">
                              {estimate.estimatedDurationLabel || '—'}
                            </span>
                            <div className="flex flex-col items-center shrink-0 pt-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                            </div>
                            <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
                              <span className="font-display text-base font-bold text-slate-900">
                                {toLabel}
                              </span>
                              {estArrival && (
                                <span className="text-xs text-slate-400 tabular-nums">
                                  ({estArrival})
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {trip.waypoints.length > 0 && (
                          <p className="text-xs text-slate-500 truncate">
                            {t.hero.waypointsLabel}: {trip.waypoints.join(' → ')}
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0 space-y-1">
                        <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                          NPR {trip.contributionPerSeatNpr}
                        </p>
                        <p className="text-xs font-semibold text-emerald-800 tabular-nums">
                          {trip.remainingSeats} {t.hero.seatsLeftLabel}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Driver, Vehicle Photo + Plate & Book CTA */}
                    <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {trip.vehiclePhotoDataUrl ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedPhoto({
                                src: trip.vehiclePhotoDataUrl || '',
                                caption: `${trip.vehicleLabel}${
                                  trip.vehicleRegistrationNumber
                                    ? ` · ${trip.vehicleRegistrationNumber}`
                                    : ''
                                }`,
                              });
                            }}
                            className="w-20 h-14 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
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
                          <div className="w-14 h-11 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
                            <Car className="w-5 h-5 text-slate-400" aria-hidden="true" />
                          </div>
                        )}

                        <div className="relative shrink-0">
                          {trip.driverPhotoDataUrl ? (
                            <img
                              src={trip.driverPhotoDataUrl}
                              alt={`${trip.driverDisplayName} — ${
                                language === 'ne' ? 'चालक फोटो' : 'Driver photo'
                              }`}
                              width={40}
                              height={40}
                              loading="lazy"
                              decoding="async"
                              className="w-10 h-10 rounded-full object-cover border border-slate-300"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                              {getInitials(trip.driverDisplayName)}
                            </div>
                          )}
                          {trip.driverVerificationStatus === 'verified' && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center ring-2 ring-white">
                              <ShieldCheck className="w-2.5 h-2.5" aria-hidden="true" />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {trip.driverDisplayName}
                            </p>
                            {drvStats && drvStats.ratingCount > 0 ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 tabular-nums">
                                <Star
                                  className="w-3.5 h-3.5 fill-amber-400 text-amber-500 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  {drvStats.ratingAverage.toFixed(1)} ({drvStats.ratingCount})
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                                <Star className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                                <span>{t.profileDrawer.ratingNew}</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 truncate">
                            {trip.vehicleLabel}
                            {trip.vehicleRegistrationNumber && (
                              <span className="font-mono font-semibold text-slate-900">
                                {' · '}
                                {trip.vehicleRegistrationNumber}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      {isAlreadyBooked ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onOpenMyRides) {
                              onOpenMyRides();
                            } else {
                              openRideDetails(matched);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.rideFlow.viewBookingBtn}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openRideDetails(matched);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-red-600 group-hover:bg-red-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{t.rideFlow.viewRideBtn}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Airy 3-Pillar Value Strip */}
      <section className="border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
              <Coins className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.hero.trust1Title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.hero.trust1Body}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.hero.trust2Title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.hero.trust2Body}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
              <Zap className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.hero.trust3Title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.hero.trust3Body}
            </p>
          </div>
        </div>
      </section>

      {/* Full-Red Signature Driver Promo Split Banner */}
      <section className="bg-red-50/50 border-t border-red-100">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-red-700 via-red-800 to-red-950 text-white grid grid-cols-1 md:grid-cols-12 items-stretch shadow-lg">
            <div className="md:col-span-6 h-56 md:h-auto relative">
              <ResilientImage
                src={DRIVER_BANNER_IMAGE_PATH}
                alt={
                  language === 'ne'
                    ? 'नेपालको राजमार्गमा सवारी यात्रा — Khalibus बाट खाली सिट सेयर गर्नुहोस्'
                    : 'Vehicle driving on a Nepal highway — share empty seats with Khalibus'
                }
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
                fallbackLabel="Share your empty seats"
              />
            </div>

            <div className="md:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                {t.hero.driverBannerTitle}
              </h2>
              <p className="text-sm sm:text-base text-red-100 leading-relaxed">
                {t.hero.driverBannerBody}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenPostTrip?.()}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-red-800 bg-white rounded-xl hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.hero.driverBannerBtn}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Nepal Routes ("Where do you want to go?") */}
      <section className="bg-red-900 text-white border-t border-red-800">
        <div className="max-w-6xl mx-auto px-6 py-14 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {t.hero.popularRoutesTitle}
            </h2>
            <p className="text-sm text-red-100">{t.hero.popularRoutesSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {POPULAR_ROUTES.map((route) => {
              const fromText = language === 'ne' ? route.originNe : route.origin;
              const toText =
                language === 'ne' ? route.destinationNe : route.destination;
              return (
                <button
                  key={`${route.origin}-${route.destination}`}
                  type="button"
                  onClick={() =>
                    handleQuickRouteSearch(route.origin, route.destination)
                  }
                  className="text-left p-5 rounded-xl bg-red-950/60 border border-red-800 hover:border-white/50 hover:bg-red-950 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="font-display text-sm sm:text-base font-semibold text-white truncate">
                      {fromText} → {toText}
                    </p>
                    <p className="text-xs text-red-200 truncate">
                      {language === 'ne' ? route.viaNe : route.via}
                    </p>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-red-200 shrink-0"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* BlaBlaCar-Style Scam Prevention Banner */}
      <section className="bg-slate-50 border-t border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                {t.rideFlow.scamBannerTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                {t.rideFlow.scamBannerBody}
              </p>
            </div>
          </div>

          {onOpenSafety && (
            <button
              type="button"
              onClick={onOpenSafety}
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.rideFlow.scamBannerCta}
            </button>
          )}
        </div>
      </section>

      {expandedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={expandedPhoto.caption}
          className="fixed inset-0 z-50 bg-slate-950/80 p-4 flex items-center justify-center"
          onClick={() => setExpandedPhoto(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {expandedPhoto.caption}
              </p>
              <button
                type="button"
                onClick={() => setExpandedPhoto(null)}
                aria-label={t.nav.menuClose}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-900 flex items-center justify-center max-h-[75vh]">
              <img
                src={expandedPhoto.src}
                alt={expandedPhoto.caption}
                decoding="async"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
