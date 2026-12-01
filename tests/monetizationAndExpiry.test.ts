import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { matchTripsToQuery } from '../src/lib/tripMatcher.ts';
import type { PlatformMonetizationDoc, TripDoc } from '../src/types/domain.ts';
import {
  calculateBookingFinancials,
  DEFAULT_MONETIZATION_SETTINGS,
  evaluateLicenceExpiry,
} from '../src/utils/monetizationAndExpiry.ts';

function makeSampleTrip(overrides: Partial<TripDoc>): TripDoc {
  return {
    id: overrides.id ?? 'trip-base',
    driverUid: 'driver-a',
    driverDisplayName: 'Suman Adhikari',
    vehicleId: 'veh-a',
    vehicleLabel: 'Scorpio (Jeep / SUV)',
    vehicleVerificationStatus: 'verified',
    driverVerificationStatus: 'pending_review',
    isFeatured: false,
    categoryId: 'jeep_suv',
    fuelTypeId: 'diesel',
    origin: 'Butwal',
    destination: 'Kathmandu',
    waypoints: ['Mugling'],
    departureDate: '2026-12-05',
    departureTime: '07:30',
    tripType: 'outbound',
    availableSeats: 4,
    remainingSeats: 4,
    contributionPerSeatNpr: 1000,
    status: 'open',
    ...overrides,
  };
}

describe('Monetization Fee Engine, Licence Expiry Guard & Trust Ranking', () => {
  it('returns 0 platform fee during Free Launch Promo mode', () => {
    const fin = calculateBookingFinancials(2000, 2, DEFAULT_MONETIZATION_SETTINGS);
    assert.equal(fin.platformFeeNpr, 0);
    assert.equal(fin.driverPayoutNpr, 2000);
  });

  it('computes percentage commission + per-seat flat fee accurately and caps at total', () => {
    const activeSettings: PlatformMonetizationDoc = {
      ...DEFAULT_MONETIZATION_SETTINGS,
      commissionEnabled: true,
      commissionPercent: 5,
      perSeatFlatFeeNpr: 25,
    };
    const fin = calculateBookingFinancials(2000, 2, activeSettings);
    // 5% of 2000 = 100 + 2 * 25 = 50 -> 150
    assert.equal(fin.platformFeeNpr, 150);
    assert.equal(fin.driverPayoutNpr, 1850);

    const capped = calculateBookingFinancials(40, 2, {
      ...activeSettings,
      commissionPercent: 20,
      perSeatFlatFeeNpr: 100,
    });
    assert.equal(capped.platformFeeNpr, 40);
    assert.equal(capped.driverPayoutNpr, 0);
  });

  it('evaluates driving licence expiry across expired, expiring_soon, valid, and unknown dates', () => {
    const refToday = '2026-11-30';

    const expired = evaluateLicenceExpiry('2026-11-29', refToday);
    assert.equal(expired.status, 'expired');
    assert.equal(expired.daysRemaining, -1);

    const expiringSoon = evaluateLicenceExpiry('2026-12-15', refToday);
    assert.equal(expiringSoon.status, 'expiring_soon');
    assert.equal(expiringSoon.daysRemaining, 15);

    const valid = evaluateLicenceExpiry('2027-06-01', refToday);
    assert.equal(valid.status, 'valid');
    assert.ok((valid.daysRemaining ?? 0) > 30);

    const unknown = evaluateLicenceExpiry('', refToday);
    assert.equal(unknown.status, 'unknown');
    assert.equal(unknown.daysRemaining, null);
  });

  it('ranks featured and verified-driver trips higher for identical routes', () => {
    const unverifiedTrip = makeSampleTrip({
      id: 'trip-regular',
      driverVerificationStatus: 'pending_review',
      isFeatured: false,
    });
    const verifiedTrip = makeSampleTrip({
      id: 'trip-verified',
      driverVerificationStatus: 'verified',
      isFeatured: false,
    });
    const featuredVerifiedTrip = makeSampleTrip({
      id: 'trip-featured',
      driverVerificationStatus: 'verified',
      isFeatured: true,
    });

    const ranked = matchTripsToQuery(
      [unverifiedTrip, verifiedTrip, featuredVerifiedTrip],
      {
        origin: 'Butwal',
        destination: 'Kathmandu',
        travelDate: '2026-12-05',
        passengers: 1,
        category: 'any',
        tripDirection: 'one_way',
      },
    );

    assert.equal(ranked.length, 3);
    assert.equal(ranked[0].trip.id, 'trip-featured');
    assert.equal(ranked[1].trip.id, 'trip-verified');
    assert.equal(ranked[2].trip.id, 'trip-regular');
  });
});
