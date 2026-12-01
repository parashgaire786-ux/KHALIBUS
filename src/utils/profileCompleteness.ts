import { isValidNepalMobile } from '../services/profileService';
import type { DriverProfileDoc, UserAccountDoc } from '../types/domain';
import { isValidImageDataUrl } from './imageUpload';

export function calculateAgeFromDob(dobIso?: string): number | null {
  const trimmed = (dobIso ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const [yStr, mStr, dStr] = trimmed.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return null;
  }
  const dob = new Date(year, month - 1, day);
  if (
    dob.getFullYear() !== year ||
    dob.getMonth() !== month - 1 ||
    dob.getDate() !== day
  ) {
    return null;
  }
  const now = new Date();
  let age = now.getFullYear() - year;
  const monthDiff = now.getMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < day)) {
    age -= 1;
  }
  return age;
}

export function isUserAccountComplete(
  userAccount: UserAccountDoc | null,
): boolean {
  if (!userAccount) return false;
  return (
    (userAccount.fullName ?? '').trim().length >= 2 &&
    (userAccount.dateOfBirth ?? '').trim().length >= 8 &&
    isValidNepalMobile(userAccount.mobileNumber ?? '') &&
    userAccount.mobileVerificationStatus === 'otp_verified' &&
    (userAccount.province ?? '').trim().length >= 2 &&
    (userAccount.district ?? '').trim().length >= 2 &&
    (userAccount.municipality ?? '').trim().length >= 2 &&
    (userAccount.wardNumber ?? '').trim().length >= 1 &&
    (userAccount.tole ?? '').trim().length >= 2 &&
    (userAccount.emergencyContactName ?? '').trim().length >= 2 &&
    isValidNepalMobile(userAccount.emergencyContactPhone ?? '') &&
    isValidImageDataUrl(userAccount.profilePhotoDataUrl)
  );
}

export function isDriverSetupComplete(
  userAccount: UserAccountDoc | null,
  driverProfile: DriverProfileDoc | null,
): boolean {
  if (!userAccount) return false;
  if (userAccount.accountType === 'passenger') return true;
  if (!driverProfile) return false;
  return (
    (driverProfile.licenceNumber ?? '').trim().length >= 4 &&
    (driverProfile.licenceIssuedDate ?? '').trim().length >= 8 &&
    (driverProfile.licenceExpiry ?? '').trim().length >= 8 &&
    (driverProfile.operatingCorridors ?? '').trim().length >= 2 &&
    isValidImageDataUrl(driverProfile.licencePhotoDataUrl)
  );
}
