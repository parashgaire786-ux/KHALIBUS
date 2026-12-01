import test from 'node:test';
import assert from 'node:assert/strict';
import type {
  BookingDoc,
  DriverPublicStatsDoc,
  MatchedTripResult,
  TripDoc,
} from '../src/types/domain';
import {
  countDepartureWindows,
  DEFAULT_RIDE_FILTER_STATE,
  estimateArrivalTime,
  filterAndSortMatchedTrips,
  getUserBookingMapByTripId,
  isTripVisibleInLatestFeed,
} from '../src/utils/rideFilters';

function makeTrip(overrides: Partial<TripDoc>): TripDoc {
  return {
    id: 'trip-1',
    driverUid: 'drv-1',
    driverDisplayName: 'Ram Thapa',
    vehicleId: 'veh-1',
    vehicleLabel: 'Toyota Corolla',
    vehicleVerificationStatus: 'verified',
    driverVerificationStatus: 'verified',
    categoryId: 'car',
    fuelTypeId: 'petrol',
    origin: 'Butwal',
    destination: 'Kathmandu',
    waypoints: ['Mugling'],
    departureDate: '2026-12-01',
    departureTime: '08:00',
    tripType: 'return_trip',
    availableSeats: 4,
    remainingSeats: 3,
    contributionPerSeatNpr: 900,
    status: 'open',
    ...overrides,
  };
}

function makeMatched(trip: TripDoc, score = 100): MatchedTripResult {
  return {
    trip,
    matchKind: trip.tripType === 'return_trip' ? 'exact_return' : 'exact_outbound',
    matchedSegmentLabel: `${trip.origin} → ${trip.destination}`,
    score,
  };
}

function makeBooking(overrides: Partial<BookingDoc>): BookingDoc {
  return {
    id: 'bk-1',
    tripId: 'trip-1',
    driverUid: 'drv-1',
    driverDisplayName: 'Ram Thapa',
    passengerUid: 'pax-1',
    passengerDisplayName: 'Sita Sharma',
    pickupPoint: 'Butwal',
    dropoffPoint: 'Kathmandu',
    seatsRequested: 1,
    contributionPerSeatNpr: 900,
    totalContributionNpr: 900,
    tripSummary: 'Butwal → Kathmandu',
    tripType: 'return_trip',
    status: 'requested',
    paymentStatus: 'direct_cash_agreed',
    ...overrides,
  };
}

test('countDepartureWindows buckets rides accurately across time windows', () => {
  const items: MatchedTripResult[] = [
    makeMatched(makeTrip({ id: 't1', departureTime: '05:30' })),
    makeMatched(makeTrip({ id: 't2', departureTime: '07:00' })),
    makeMatched(makeTrip({ id: 't3', departureTime: '11:45' })),
    makeMatched(makeTrip({ id: 't4', departureTime: '14:15' })),
    makeMatched(makeTrip({ id: 't5', departureTime: '19:00' })),
  ];

  const counts = countDepartureWindows(items);
  assert.deepEqual(counts, {
    before_06: 1,
    '06_12': 2,
    '12_18': 1,
    after_18: 1,
  });
});

test('filterAndSortMatchedTrips filters by trust/return flags and sorts by lowest price & highest rated', () => {
  const t1 = makeTrip({
    id: 't1',
    driverUid: 'd1',
    departureTime: '09:00',
    contributionPerSeatNpr: 1200,
    driverVerificationStatus: 'verified',
  });
  const t2 = makeTrip({
    id: 't2',
    driverUid: 'd2',
    departureTime: '07:00',
    contributionPerSeatNpr: 750,
    driverVerificationStatus: 'pending_review',
    tripType: 'outbound',
  });
  const t3 = makeTrip({
    id: 't3',
    driverUid: 'd3',
    departureTime: '13:00',
    contributionPerSeatNpr: 850,
    driverVerificationStatus: 'verified',
  });

  const stats: Record<string, DriverPublicStatsDoc> = {
    d1: { uid: 'd1', ratingTotal: 25, ratingCount: 5, ratingAverage: 5.0, completedRidesCount: 5 },
    d3: { uid: 'd3', ratingTotal: 16, ratingCount: 4, ratingAverage: 4.0, completedRidesCount: 4 },
  };

  const items = [makeMatched(t1), makeMatched(t2), makeMatched(t3)];

  const cheapest = filterAndSortMatchedTrips(
    items,
    { ...DEFAULT_RIDE_FILTER_STATE, sortBy: 'lowest_price' },
    stats,
  );
  assert.deepEqual(cheapest.map((x) => x.trip.id), ['t2', 't3', 't1']);

  const verifiedHighestRated = filterAndSortMatchedTrips(
    items,
    {
      ...DEFAULT_RIDE_FILTER_STATE,
      sortBy: 'highest_rated',
      verifiedDriverOnly: true,
    },
    stats,
  );
  assert.deepEqual(verifiedHighestRated.map((x) => x.trip.id), ['t1', 't3']);
});

test('estimateArrivalTime adds corridor duration to departure time cleanly', () => {
  assert.equal(estimateArrivalTime('07:30', '6h 50m'), '~14:20');
  assert.equal(estimateArrivalTime('22:00', '3h 30m'), '~01:30');
  assert.equal(estimateArrivalTime('07:30', null), null);
});

test('getUserBookingMapByTripId prioritizes confirmed > requested > completed > cancelled', () => {
  const map = getUserBookingMapByTripId([
    makeBooking({ id: 'b-old', tripId: 't1', status: 'cancelled_by_passenger' }),
    makeBooking({ id: 'b-req', tripId: 't1', status: 'requested' }),
    makeBooking({ id: 'b-conf', tripId: 't1', status: 'confirmed' }),
    makeBooking({ id: 'b-done', tripId: 't2', status: 'completed' }),
    makeBooking({ id: 'b-rej', tripId: 't2', status: 'rejected' }),
  ]);

  assert.equal(map.t1?.id, 'b-conf');
  assert.equal(map.t2?.id, 'b-done');
});

test('isTripVisibleInLatestFeed hides completed/cancelled trips and user-completed bookings while keeping active booked trips visible', () => {
  const userMap = getUserBookingMapByTripId([
    makeBooking({ id: 'b-req', tripId: 't-open-booked', status: 'requested' }),
    makeBooking({ id: 'b-conf', tripId: 't-full-booked', status: 'confirmed' }),
    makeBooking({ id: 'b-done', tripId: 't-user-done', status: 'completed' }),
  ]);

  assert.equal(isTripVisibleInLatestFeed(makeTrip({ id: 't-open', status: 'open' }), userMap), true);
  assert.equal(
    isTripVisibleInLatestFeed(makeTrip({ id: 't-open-booked', status: 'open' }), userMap),
    true,
  );
  assert.equal(
    isTripVisibleInLatestFeed(makeTrip({ id: 't-full-booked', status: 'full' }), userMap),
    true,
  );
  assert.equal(
    isTripVisibleInLatestFeed(makeTrip({ id: 't-user-done', status: 'open' }), userMap),
    false,
  );
  assert.equal(
    isTripVisibleInLatestFeed(makeTrip({ id: 't-done', status: 'completed' }), userMap),
    false,
  );
  assert.equal(
    isTripVisibleInLatestFeed(makeTrip({ id: 't-canc', status: 'cancelled' }), userMap),
    false,
  );
});
