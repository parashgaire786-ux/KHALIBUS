import type { PlatformMonetizationDoc } from '../types/domain';

export const DEFAULT_MONETIZATION_SETTINGS: PlatformMonetizationDoc = {
  id: 'monetization',
  commissionEnabled: false,
  commissionPercent: 5,
  perSeatFlatFeeNpr: 0,
  driverMonthlyPassNpr: 399,
  featuredTripFeeNpr: 50,
  promoNoticeEn:
    'Free Launch Promo active: 0% platform fee for drivers and passengers.',
  promoNoticeNe:
    'सुरुवाती निःशुल्क अफर सक्रिय छ: चालक र यात्रु दुवैका लागि ०% प्लेटफर्म शुल्क।',
};

export function calculateBookingFinancials(
  totalContributionNpr: number,
  seatsRequested: number,
  settings?: PlatformMonetizationDoc | null,
): { platformFeeNpr: number; driverPayoutNpr: number } {
  const safeTotal = Math.max(0, Math.trunc(totalContributionNpr));
  const safeSeats = Math.max(1, Math.trunc(seatsRequested));

  if (!settings || !settings.commissionEnabled) {
    return {
      platformFeeNpr: 0,
      driverPayoutNpr: safeTotal,
    };
  }

  const pct = Math.max(0, Math.min(25, Math.trunc(settings.commissionPercent)));
  const flatPerSeat = Math.max(
    0,
    Math.min(500, Math.trunc(settings.perSeatFlatFeeNpr)),
  );

  const rawFee =
    Math.round((safeTotal * pct) / 100) + safeSeats * flatPerSeat;
  const platformFeeNpr = Math.max(0, Math.min(safeTotal, rawFee));
  const driverPayoutNpr = Math.max(0, safeTotal - platformFeeNpr);

  return { platformFeeNpr, driverPayoutNpr };
}

export type LicenceExpiryStatus =
  | 'valid'
  | 'expiring_soon'
  | 'expired'
  | 'unknown';

export interface LicenceExpiryEvaluation {
  status: LicenceExpiryStatus;
  daysRemaining: number | null;
}

function parseIsoUtcMidnight(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return Date.UTC(year, month - 1, day);
}

export function evaluateLicenceExpiry(
  licenceExpiry?: string | null,
  referenceDateIso?: string,
): LicenceExpiryEvaluation {
  if (!licenceExpiry) {
    return { status: 'unknown', daysRemaining: null };
  }
  const expiryMs = parseIsoUtcMidnight(licenceExpiry);
  if (expiryMs === null) {
    return { status: 'unknown', daysRemaining: null };
  }

  const now = new Date();
  const fallbackToday = `${now.getUTCFullYear()}-${String(
    now.getUTCMonth() + 1,
  ).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
  const todayMs = parseIsoUtcMidnight(referenceDateIso ?? fallbackToday);
  if (todayMs === null) {
    return { status: 'unknown', daysRemaining: null };
  }

  const daysRemaining = Math.floor((expiryMs - todayMs) / 86400000);
  if (daysRemaining < 0) {
    return { status: 'expired', daysRemaining };
  }
  if (daysRemaining <= 30) {
    return { status: 'expiring_soon', daysRemaining };
  }
  return { status: 'valid', daysRemaining };
}
