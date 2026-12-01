import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateAgeFromDob,
  isDriverSetupComplete,
  isUserAccountComplete,
} from '../src/utils/profileCompleteness';
import type { DriverProfileDoc, UserAccountDoc } from '../src/types/domain';

test('Profile Completeness Guards', async (t) => {
  await t.test('returns false without throwing when legacy userAccount fields are undefined', () => {
    const legacyAccount = {
      uid: 'u1',
      email: 'test@example.com',
      fullName: 'Parash Gaire',
      mobileNumber: '9841234567',
      mobileVerificationStatus: 'unverified_pending_sms',
      preferredLanguage: 'en',
      accountType: 'driver',
      homeCity: 'Butwal',
      province: 'Lumbini',
      accountStatus: 'active',
    } as unknown as UserAccountDoc;

    assert.equal(isUserAccountComplete(legacyAccount), false);
    assert.equal(calculateAgeFromDob(undefined), null);
  });

  await t.test('returns false cleanly when driverProfile lacks licenceIssuedDate or photo', () => {
    const completeUser: UserAccountDoc = {
      uid: 'u1',
      email: 'test@example.com',
      fullName: 'Parash Gaire',
      dateOfBirth: '1996-05-12',
      mobileNumber: '9841234567',
      mobileVerificationStatus: 'otp_verified',
      preferredLanguage: 'ne',
      accountType: 'driver',
      homeCity: 'Butwal-11, Rupandehi',
      province: 'Lumbini',
      district: 'Rupandehi',
      municipality: 'Butwal Sub-Metropolitan',
      wardNumber: '11',
      tole: 'Kalikanagar',
      emergencyContactName: 'Suman Gaire',
      emergencyContactPhone: '9841111111',
      profilePhotoDataUrl: 'data:image/jpeg;base64,AAAA',
      accountStatus: 'active',
    };

    const legacyDriver = {
      uid: 'u1',
      licenceNumber: '04-06-12345',
      licenceExpiry: '2030-01-01',
      operatingCorridors: 'Butwal - Kathmandu',
      verificationStatus: 'pending_review',
    } as unknown as DriverProfileDoc;

    assert.equal(isUserAccountComplete(completeUser), true);
    assert.equal(isDriverSetupComplete(completeUser, legacyDriver), false);
  });
});
