import type {
  MatchedTripResult,
  RoutePreviewQuery,
  TripDoc,
} from '../types/domain';

export function normalizeLocationLabel(value: string): string {
  return value.trim().toLowerCase().replace(/\s*\(.*?\)\s*/g, '').trim();
}

export function validateTripSeatLimit(
  postedSeats: number,
  vehicleLegalPassengerCap: number,
): { valid: boolean; reason?: string } {
  const seats = Math.trunc(postedSeats);
  if (!Number.isFinite(postedSeats) || seats < 1) {
    return { valid: false, reason: 'Posted seats must be at least 1.' };
  }
  if (seats > vehicleLegalPassengerCap) {
    return {
      valid: false,
      reason: `Posted seats (${seats}) exceed legal vehicle capacity (${vehicleLegalPassengerCap}).`,
    };
  }
  return { valid: true };
}

/**
 * Pure Corridor & Return Trip Matching Engine
 * Matches exact origin -> destination routes, intermediate waypoint segments
 * along the ordered route [origin, ...waypoints, destination], and prioritizes
 * planned Return Trips when return_match mode is active.
 */
export function matchTripsToQuery(
  trips: TripDoc[],
  search: RoutePreviewQuery,
): MatchedTripResult[] {
  const qOrigin = normalizeLocationLabel(search.origin);
  const qDest = normalizeLocationLabel(search.destination);
  const results: MatchedTripResult[] = [];

  for (const trip of trips) {
    if (trip.status !== 'open' || trip.remainingSeats < search.passengers) {
      continue;
    }
    if (search.category !== 'any' && trip.categoryId !== search.category) {
      continue;
    }
    if (search.travelDate && trip.departureDate < search.travelDate) {
      continue;
    }

    const orderedStops = [
      trip.origin,
      ...(trip.waypoints ?? []),
      trip.destination,
    ].map(normalizeLocationLabel);

    const originIdx = orderedStops.findIndex(
      (stop) => stop === qOrigin || stop.includes(qOrigin) || qOrigin.includes(stop),
    );
    const destIdx = orderedStops.findIndex(
      (stop) => stop === qDest || stop.includes(qDest) || qDest.includes(stop),
    );

    const exactRoute =
      originIdx === 0 && destIdx === orderedStops.length - 1;
    const segmentRoute = originIdx !== -1 && destIdx !== -1 && originIdx < destIdx;

    const trustBoost =
      (trip.isFeatured ? 8 : 0) +
      (trip.driverVerificationStatus === 'verified' ? 5 : 0);

    if (exactRoute) {
      const isReturn = trip.tripType === 'return_trip';
      const dateBonus = trip.departureDate === search.travelDate ? 25 : 0;
      const returnBoost =
        search.tripDirection === 'return_match' && isReturn ? 40 : 0;
      results.push({
        trip,
        matchKind: isReturn ? 'exact_return' : 'exact_outbound',
        matchedSegmentLabel: `${trip.origin} → ${trip.destination}`,
        score: 100 + dateBonus + returnBoost + trustBoost,
      });
    } else if (segmentRoute) {
      const isReturn = trip.tripType === 'return_trip';
      const dateBonus = trip.departureDate === search.travelDate ? 20 : 0;
      const returnBoost =
        search.tripDirection === 'return_match' && isReturn ? 35 : 0;
      results.push({
        trip,
        matchKind: isReturn ? 'corridor_return' : 'corridor_outbound',
        matchedSegmentLabel: `${search.origin} → ${search.destination} (via ${trip.origin}–${trip.destination})`,
        score: 75 + dateBonus + returnBoost + trustBoost,
      });
    } else if (
      search.tripDirection === 'return_match' &&
      trip.tripType === 'return_trip' &&
      normalizeLocationLabel(trip.origin) === qDest &&
      normalizeLocationLabel(trip.destination) === qOrigin
    ) {
      results.push({
        trip,
        matchKind: 'reverse_return_opportunity',
        matchedSegmentLabel: `${trip.origin} → ${trip.destination} (Return Leg)`,
        score: 55 + trustBoost,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}
