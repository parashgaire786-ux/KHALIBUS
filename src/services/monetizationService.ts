import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type { PlatformMonetizationDoc } from '../types/domain';
import { DEFAULT_MONETIZATION_SETTINGS } from '../utils/monetizationAndExpiry';

const MONETIZATION_DOC_PATH = 'platformSettings/monetization';

export async function fetchPlatformMonetization(): Promise<PlatformMonetizationDoc> {
  try {
    const snap = await getDoc(doc(db, 'platformSettings', 'monetization'));
    if (!snap.exists()) {
      return DEFAULT_MONETIZATION_SETTINGS;
    }
    return snap.data() as PlatformMonetizationDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, MONETIZATION_DOC_PATH);
  }
}

export async function savePlatformMonetization(
  input: Omit<PlatformMonetizationDoc, 'id' | 'updatedAt' | 'updatedByUid'>,
  adminUid: string,
): Promise<PlatformMonetizationDoc> {
  const commissionPercent = Math.max(
    0,
    Math.min(25, Math.trunc(input.commissionPercent)),
  );
  const perSeatFlatFeeNpr = Math.max(
    0,
    Math.min(500, Math.trunc(input.perSeatFlatFeeNpr)),
  );
  const driverMonthlyPassNpr = Math.max(
    0,
    Math.min(5000, Math.trunc(input.driverMonthlyPassNpr)),
  );
  const featuredTripFeeNpr = Math.max(
    0,
    Math.min(2000, Math.trunc(input.featuredTripFeeNpr)),
  );
  const promoNoticeEn =
    input.promoNoticeEn.trim().slice(0, 200) ||
    DEFAULT_MONETIZATION_SETTINGS.promoNoticeEn;
  const promoNoticeNe =
    input.promoNoticeNe.trim().slice(0, 240) ||
    DEFAULT_MONETIZATION_SETTINGS.promoNoticeNe;

  const payload: PlatformMonetizationDoc = {
    id: 'monetization',
    commissionEnabled: Boolean(input.commissionEnabled),
    commissionPercent,
    perSeatFlatFeeNpr,
    driverMonthlyPassNpr,
    featuredTripFeeNpr,
    promoNoticeEn,
    promoNoticeNe,
    updatedByUid: adminUid,
  };

  try {
    await setDoc(doc(db, 'platformSettings', 'monetization'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });

    const logId = crypto.randomUUID();
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: adminUid,
      action: 'monetization_settings_updated',
      targetCollection: 'platformSettings',
      targetId: 'monetization',
      summary: `Commission ${payload.commissionEnabled ? `${commissionPercent}% + NPR ${perSeatFlatFeeNpr}/seat` : '0% Free Launch'}; Pass NPR ${driverMonthlyPassNpr}; Featured NPR ${featuredTripFeeNpr}`.slice(
        0,
        240,
      ),
      createdAt: serverTimestamp(),
    });

    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, MONETIZATION_DOC_PATH);
  }
}
