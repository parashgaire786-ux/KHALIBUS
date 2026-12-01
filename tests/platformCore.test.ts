import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { describe, it } from 'node:test';
import {
  buildEsewaSignedMessage,
  getProviderStatuses,
  hasValidGatewayCredential,
  signEsewaMessage,
} from '../server.ts';
import {
  estimateNepalCorridorRoute,
  findNepalHub,
  haversineDistanceKm,
} from '../src/constants/nepalCorridors.ts';
import {
  matchTripsToQuery,
  validateTripSeatLimit,
} from '../src/lib/tripMatcher.ts';
import type { RoutePreviewQuery, TripDoc } from '../src/types/domain.ts';

function makeTrip(overrides: Partial<TripDoc>): TripDoc {
  return {
    id: overrides.id ?? 'trip-1',
    driverUid: 'driver-1',
    driverDisplayName: 'Ramesh Thapa',
    vehicleId: 'veh-1',
    vehicleLabel: 'Hyundai Creta (Car)',
    vehicleVerificationStatus: 'verified',
    categoryId: 'car',
    fuelTypeId: 'petrol',
    origin: 'Kathmandu',
    destination: 'Butwal',
    waypoints: ['Malekhu', 'Mugling', 'Narayanghat', 'Bardaghat'],
    departureDate: '2026-12-01',
    departureTime: '07:00',
    tripType: 'outbound',
    availableSeats: 3,
    remainingSeats: 3,
    contributionPerSeatNpr: 1200,
    status: 'open',
    ...overrides,
  };
}

describe('KHĀLI BUS Matching Engine & Seat Governance', () => {
  it('prioritizes exact Return Trips above outbound trips when return_match is active', () => {
    const outbound = makeTrip({
      id: 'trip-out',
      tripType: 'outbound',
    });
    const returnTrip = makeTrip({
      id: 'trip-ret',
      tripType: 'return_trip',
    });

    const query: RoutePreviewQuery = {
      origin: 'Kathmandu',
      destination: 'Butwal',
      travelDate: '2026-12-01',
      passengers: 2,
      category: 'any',
      tripDirection: 'return_match',
    };

    const matches = matchTripsToQuery([outbound, returnTrip], query);
    assert.equal(matches.length, 2);
    assert.equal(matches[0].trip.id, 'trip-ret');
    assert.equal(matches[0].matchKind, 'exact_return');
    assert.equal(matches[1].trip.id, 'trip-out');
    assert.equal(matches[1].matchKind, 'exact_outbound');
  });

  it('matches intermediate corridor waypoints in forward travel order only', () => {
    const ktmToButwal = makeTrip({
      id: 'trip-corridor',
      origin: 'Kathmandu',
      waypoints: ['Malekhu', 'Mugling', 'Narayanghat'],
      destination: 'Butwal',
    });

    const forwardSegment = matchTripsToQuery([ktmToButwal], {
      origin: 'Mugling',
      destination: 'Narayanghat',
      travelDate: '2026-12-01',
      passengers: 1,
      category: 'any',
      tripDirection: 'one_way',
    });
    assert.equal(forwardSegment.length, 1);
    assert.equal(forwardSegment[0].matchKind, 'corridor_outbound');

    const backwardSegment = matchTripsToQuery([ktmToButwal], {
      origin: 'Narayanghat',
      destination: 'Mugling',
      travelDate: '2026-12-01',
      passengers: 1,
      category: 'any',
      tripDirection: 'one_way',
    });
    assert.equal(backwardSegment.length, 0);
  });

  it('enforces vehicle category filtering and remaining seat limits', () => {
    const carTrip = makeTrip({ id: 'car-1', categoryId: 'car', remainingSeats: 2 });
    const suvTrip = makeTrip({ id: 'suv-1', categoryId: 'jeep_suv', remainingSeats: 5 });

    const suvMatches = matchTripsToQuery([carTrip, suvTrip], {
      origin: 'Kathmandu',
      destination: 'Butwal',
      travelDate: '2026-12-01',
      passengers: 3,
      category: 'jeep_suv',
      tripDirection: 'one_way',
    });
    assert.equal(suvMatches.length, 1);
    assert.equal(suvMatches[0].trip.id, 'suv-1');

    assert.equal(validateTripSeatLimit(4, 4).valid, true);
    assert.equal(validateTripSeatLimit(5, 4).valid, false);
    assert.equal(validateTripSeatLimit(0, 4).valid, false);
  });
});

describe('Nepal Highway Corridor Geo-Estimator', () => {
  it('resolves aliases and estimates realistic Nepal highway distance via Mugling', () => {
    const ktm = findNepalHub('Kalanki (Kathmandu)');
    const butwal = findNepalHub('Butwal');
    assert.ok(ktm && butwal);
    assert.equal(ktm.id, 'kathmandu');
    assert.equal(butwal.id, 'butwal');

    const straight = haversineDistanceKm(ktm, butwal);
    assert.ok(straight > 170 && straight < 210);

    const route = estimateNepalCorridorRoute('Butwal', 'Kathmandu', ['Mugling']);
    assert.equal(route.originHub?.id, 'butwal');
    assert.equal(route.destinationHub?.id, 'kathmandu');
    assert.equal(route.waypointHubs.length, 1);
    assert.ok(route.estimatedHighwayKm !== null && route.estimatedHighwayKm >= 240);
    assert.ok(route.estimatedDurationLabel !== null && route.estimatedDurationLabel.includes('h'));
  });
});

describe('Approved Nepal Payment Provider Cryptographic Signing (eSewa ePay v2)', () => {
  it('builds deterministic signed message and matches HMAC-SHA256 Base64 digest', () => {
    const message = buildEsewaSignedMessage({
      totalAmount: '1200',
      transactionUuid: 'kb-test-001',
      productCode: 'EPAYTEST',
    });
    assert.equal(
      message,
      'total_amount=1200,transaction_uuid=kb-test-001,product_code=EPAYTEST',
    );

    const secret = '8gBm/:&EnhH.1/q';
    const sig = signEsewaMessage(message, secret);
    const expected = crypto
      .createHmac('sha256', secret)
      .update(message)
      .digest('base64');
    assert.equal(sig, expected);
  });

  it('keeps online payments disabled without KHALTI_SECRET_KEY, CONNECTIPS, or eSewa credentials and rejects placeholders', () => {
    const emptyEnvStatus = getProviderStatuses({});
    assert.equal(emptyEnvStatus.directCashConfigured, true);
    assert.equal(emptyEnvStatus.esewaConfigured, false);
    assert.equal(emptyEnvStatus.khaltiConfigured, false);
    assert.equal(emptyEnvStatus.connectIpsConfigured, false);
    assert.equal(emptyEnvStatus.onlinePaymentsEnabled, false);

    assert.equal(hasValidGatewayCredential(''), false);
    assert.equal(hasValidGatewayCredential('MY_KHALTI_KEY'), false);
    assert.equal(hasValidGatewayCredential('YOUR_MERCHANT_ID'), false);
    assert.equal(hasValidGatewayCredential('placeholder_secret'), false);
    assert.equal(hasValidGatewayCredential('live_or_sandbox_secret_123'), true);

    const sandboxReadyStatus = getProviderStatuses({
      KHALTI_SECRET_KEY: 'sandbox_khalti_key_abc',
    });
    assert.equal(sandboxReadyStatus.khaltiConfigured, true);
    assert.equal(sandboxReadyStatus.onlinePaymentsEnabled, true);
    assert.equal(sandboxReadyStatus.connectIpsConfigured, false);
    assert.equal(sandboxReadyStatus.esewaConfigured, false);
  });
});
