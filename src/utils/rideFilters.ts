import type {
  BookingDoc,
  DriverPublicStatsDoc,
  MatchedTripResult,
  TripDoc,
} from '../types/domain';

export type RideSortOption =
  | 'recommended'
  | 'earliest'
  | 'lowest_price'
  | 'highest_rated';

export type DepartureTimeWindow =
  | 'before_06'
  | '06_12'
  | '12_18'
  | 'after_18';

export interface RideFilterState {
  sortBy: RideSortOption;
  timeWindows: DepartureTimeWindow[];
  verifiedDriverOnly: boolean;
  verifiedVehicleOnly: boolean;
  returnTripsOnly: boolean;
}

export const DEFAULT_RIDE_FILTER_STATE: RideFilterState = {
  sortBy: 'earliest',
  timeWindows: [],
  verifiedDriverOnly: false,
  verifiedVehicleOnly: false,
  returnTripsOnly: false,
};

export function parseDepartureMinutes(timeStr: string): number {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 12 * 60;
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = Math.min(59, Math.max(0, Number(match[2])));
  return h * 60 + m;
}

export function getDepartureTimeWindow(timeStr: string): DepartureTimeWindow {
  const minutes = parseDepartureMinutes(timeStr);
  if (minutes < 6 * 60) return 'before_06';
  if (minutes < 12 * 60) return '06_12';
  if (minutes < 18 * 60) return '12_18';
  return 'after_18';
}

export function countDepartureWindows(
  items: readonly MatchedTripResult[],
): Record<DepartureTimeWindow, number> {
  const counts: Record<DepartureTimeWindow, number> = {
    before_06: 0,
    '06_12': 0,
    '12_18': 0,
    after_18: 0,
  };
  for (const item of items) {
    const win = getDepartureTimeWindow(item.trip.departureTime);
    counts[win] += 1;
  }
  return counts;
}

export function filterAndSortMatchedTrips(
  items: readonly MatchedTripResult[],
  filters: RideFilterState,
  driverStatsMap: Readonly<Record<string, DriverPublicStatsDoc | undefined>>,
): MatchedTripResult[] {
  const filtered = items.filter(({ trip }) => {
    if (filters.verifiedDriverOnly && trip.driverVerificationStatus !== 'verified') {
      return false;
    }
    if (filters.verifiedVehicleOnly && trip.vehicleVerificationStatus !== 'verified') {
      return false;
    }
    if (filters.returnTripsOnly && trip.tripType !== 'return_trip') {
      return false;
    }
    if (filters.timeWindows.length > 0) {
      const win = getDepartureTimeWindow(trip.departureTime);
      if (!filters.timeWindows.includes(win)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'earliest') {
      const dateCmp = a.trip.departureDate.localeCompare(b.trip.departureDate);
      if (dateCmp !== 0) return dateCmp;
      return (
        parseDepartureMinutes(a.trip.departureTime) -
        parseDepartureMinutes(b.trip.departureTime)
      );
    }

    if (filters.sortBy === 'lowest_price') {
      const priceCmp =
        a.trip.contributionPerSeatNpr - b.trip.contributionPerSeatNpr;
      if (priceCmp !== 0) return priceCmp;
      return (
        parseDepartureMinutes(a.trip.departureTime) -
        parseDepartureMinutes(b.trip.departureTime)
      );
    }

    if (filters.sortBy === 'highest_rated') {
      const statsA = driverStatsMap[a.trip.driverUid];
      const statsB = driverStatsMap[b.trip.driverUid];
      const avgA = statsA && statsA.ratingCount > 0 ? statsA.ratingAverage : 0;
      const avgB = statsB && statsB.ratingCount > 0 ? statsB.ratingAverage : 0;
      if (avgB !== avgA) return avgB - avgA;
      const cntA = statsA?.ratingCount ?? 0;
      const cntB = statsB?.ratingCount ?? 0;
      if (cntB !== cntA) return cntB - cntA;
      return a.trip.contributionPerSeatNpr - b.trip.contributionPerSeatNpr;
    }

    // 'recommended': keep matcher score priority (featured, verified, return)
    if (b.score !== a.score) return b.score - a.score;
    return (
      parseDepartureMinutes(a.trip.departureTime) -
      parseDepartureMinutes(b.trip.departureTime)
    );
  });
}

export function formatRideDateBadge(isoDate: string, language: 'en' | 'ne'): string {
  if (!isoDate) return language === 'ne' ? 'सबै मिति' : 'All upcoming';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(dt.getTime())) return isoDate;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (dt.getTime() === today.getTime()) {
    return language === 'ne' ? 'आज' : 'Today';
  }
  if (dt.getTime() === tomorrow.getTime()) {
    return language === 'ne' ? 'भोलि' : 'Tomorrow';
  }

  return dt.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
  const baseMatch = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const base = baseMatch
    ? new Date(Number(baseMatch[1]), Number(baseMatch[2]) - 1, Number(baseMatch[3]))
    : new Date();
  base.setDate(base.getDate() + deltaDays);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function estimateArrivalTime(
  departureTime: string,
  durationLabel: string | null,
): string | null {
  if (!durationLabel) return null;
  const depMatch = departureTime.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!depMatch) return null;
  const hMatch = durationLabel.match(/(\d+)\s*h/);
  const mMatch = durationLabel.match(/(\d+)\s*m/);
  const addMins = (hMatch ? Number(hMatch[1]) * 60 : 0) + (mMatch ? Number(mMatch[1]) : 0);
  if (addMins <= 0) return null;
  const totalMins = (Number(depMatch[1]) * 60 + Number(depMatch[2]) + addMins) % (24 * 60);
  const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
  const mm = String(totalMins % 60).padStart(2, '0');
  return `~${hh}:${mm}`;
}

const BOOKING_PRIORITY: Readonly<Record<BookingDoc['status'], number>> = {
  confirmed: 5,
  requested: 4,
  completed: 3,
  cancelled_by_driver: 2,
  cancelled_by_passenger: 1,
  rejected: 1,
};

export function getUserBookingMapByTripId(
  bookings: readonly BookingDoc[],
): Record<string, BookingDoc> {
  const result: Record<string, BookingDoc> = {};
  for (const booking of bookings) {
    const existing = result[booking.tripId];
    if (
      !existing ||
      BOOKING_PRIORITY[booking.status] > BOOKING_PRIORITY[existing.status]
    ) {
      result[booking.tripId] = booking;
    }
  }
  return result;
}

export function isTripVisibleInLatestFeed(
  trip: Pick<TripDoc, 'id' | 'status'>,
  userBookingByTripId: Readonly<Record<string, BookingDoc | undefined>>,
): boolean {
  if (trip.status === 'completed' || trip.status === 'cancelled') {
    return false;
  }
  const existingBooking = userBookingByTripId[trip.id];
  if (existingBooking?.status === 'completed') {
    return false;
  }
  return true;
}


