import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  deleteUser,
  reauthenticateWithPopup,
  type User,
} from 'firebase/auth';
import {
  db,
  facebookAuthProvider,
  googleAuthProvider,
} from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { isValidImageDataUrl } from '../utils/imageUpload';
import type {
  AccountParticipationType,
  DriverProfileDoc,
  Language,
  PassengerProfileDoc,
  PilotInterestDoc,
  PilotInterestFormState,
  UserAccountDoc,
} from '../types/domain';

export const NEPAL_PROVINCES: readonly string[] = [
  'Koshi',
  'Madhesh',
  'Bagmati',
  'Gandaki',
  'Lumbini',
  'Karnali',
  'Sudurpashchim',
];

export const NEPAL_MOBILE_REGEX = /^(\+977)?9[678][0-9]{8}$/;

export function normalizeNepalMobile(raw?: string | null): string {
  return (raw ?? '').replace(/[\s()-]/g, '').trim();
}

export function isValidNepalMobile(raw?: string | null): boolean {
  return NEPAL_MOBILE_REGEX.test(normalizeNepalMobile(raw));
}

async function writeAuditLog(params: {
  actorUid: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const logId = crypto.randomUUID();
  const path = `auditLogs/${logId}`;
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: params.actorUid,
      action: params.action.slice(0, 80),
      targetCollection: params.targetCollection.slice(0, 60),
      targetId: params.targetId.slice(0, 128),
      summary: params.summary.slice(0, 240),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserAccount(uid: string): Promise<UserAccountDoc | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return null;
    }
    return snap.data() as UserAccountDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface SaveUserAccountInput {
  fullName: string;
  dateOfBirth: string;
  mobileNumber: string;
  mobileVerificationStatus: 'unverified_pending_sms' | 'otp_verified';
  preferredLanguage: Language;
  accountType: AccountParticipationType;
  homeCity?: string;
  province: string;
  district: string;
  municipality: string;
  wardNumber: string;
  tole: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  profilePhotoDataUrl: string;
}

export async function saveUserAccount(
  uid: string,
  email: string,
  input: SaveUserAccountInput,
  isExisting: boolean,
): Promise<void> {
  const path = `users/${uid}`;
  const cleanName = input.fullName.trim().slice(0, 100);
  const cleanDob = input.dateOfBirth.trim().slice(0, 16);
  const cleanMobile = normalizeNepalMobile(input.mobileNumber).slice(0, 16);
  const cleanProvince = input.province.trim().slice(0, 60);
  const cleanDistrict = input.district.trim().slice(0, 60);
  const cleanMunicipality = input.municipality.trim().slice(0, 100);
  const cleanWard = input.wardNumber.trim().slice(0, 12);
  const cleanTole = input.tole.trim().slice(0, 100);
  const cleanCity = (
    input.homeCity?.trim() || `${cleanMunicipality}-${cleanWard}, ${cleanDistrict}`
  ).slice(0, 80);
  const cleanEmergencyName = (input.emergencyContactName ?? '').trim().slice(0, 100);
  const cleanEmergencyPhone = normalizeNepalMobile(input.emergencyContactPhone ?? '').slice(0, 16);
  const cleanPhoto = (input.profilePhotoDataUrl ?? '').trim();

  if (cleanName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (cleanDob.length < 8) {
    throw new Error('Please enter a valid date of birth.');
  }
  if (!NEPAL_MOBILE_REGEX.test(cleanMobile)) {
    throw new Error('Please enter a valid Nepal mobile number (e.g., +97798XXXXXXXX).');
  }
  if (cleanDistrict.length < 2 || cleanMunicipality.length < 2 || cleanWard.length < 1 || cleanTole.length < 2) {
    throw new Error('Please complete your full address (district, municipality, ward, and tole).');
  }
  if (!isValidImageDataUrl(cleanPhoto) || cleanPhoto.length > 180000) {
    throw new Error('Profile photo is required (please upload a clear JPG/PNG photo).');
  }

  try {
    if (!isExisting) {
      await setDoc(doc(db, 'users', uid), {
        uid,
        email: email.slice(0, 160),
        fullName: cleanName,
        dateOfBirth: cleanDob,
        mobileNumber: cleanMobile,
        mobileVerificationStatus: input.mobileVerificationStatus,
        preferredLanguage: input.preferredLanguage,
        accountType: input.accountType,
        homeCity: cleanCity,
        province: cleanProvince,
        district: cleanDistrict,
        municipality: cleanMunicipality,
        wardNumber: cleanWard,
        tole: cleanTole,
        emergencyContactName: cleanEmergencyName,
        emergencyContactPhone: cleanEmergencyPhone,
        profilePhotoDataUrl: cleanPhoto,
        accountStatus: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog({
        actorUid: uid,
        action: 'user_account_created',
        targetCollection: 'users',
        targetId: uid,
        summary: `Created user account for ${cleanMunicipality}-${cleanWard}, ${cleanDistrict}`,
      });
    } else {
      await updateDoc(doc(db, 'users', uid), {
        fullName: cleanName,
        dateOfBirth: cleanDob,
        mobileNumber: cleanMobile,
        mobileVerificationStatus: input.mobileVerificationStatus,
        preferredLanguage: input.preferredLanguage,
        accountType: input.accountType,
        homeCity: cleanCity,
        province: cleanProvince,
        district: cleanDistrict,
        municipality: cleanMunicipality,
        wardNumber: cleanWard,
        tole: cleanTole,
        emergencyContactName: cleanEmergencyName,
        emergencyContactPhone: cleanEmergencyPhone,
        profilePhotoDataUrl: cleanPhoto,
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog({
        actorUid: uid,
        action: 'user_account_updated',
        targetCollection: 'users',
        targetId: uid,
        summary: `Updated account profile (${input.accountType})`,
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function getPassengerProfile(
  uid: string,
): Promise<PassengerProfileDoc | null> {
  const path = `passengerProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'passengerProfiles', uid));
    return snap.exists() ? (snap.data() as PassengerProfileDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface SavePassengerProfileInput {
  preferredCorridor: string;
  defaultSeatNeed: number;
  travelNotes?: string;
}

export async function savePassengerProfile(
  uid: string,
  input: SavePassengerProfileInput,
  isExisting: boolean,
): Promise<void> {
  const path = `passengerProfiles/${uid}`;
  const cleanCorridor = input.preferredCorridor.trim().slice(0, 120);
  const seatCount = Math.max(1, Math.min(6, Math.trunc(input.defaultSeatNeed)));
  const cleanNotes = (input.travelNotes ?? '').trim().slice(0, 240);

  if (cleanCorridor.length < 2) {
    throw new Error('Preferred corridor must be at least 2 characters.');
  }

  try {
    if (!isExisting) {
      await setDoc(doc(db, 'passengerProfiles', uid), {
        uid,
        preferredCorridor: cleanCorridor,
        defaultSeatNeed: seatCount,
        travelNotes: cleanNotes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'passengerProfiles', uid), {
        preferredCorridor: cleanCorridor,
        defaultSeatNeed: seatCount,
        travelNotes: cleanNotes,
        updatedAt: serverTimestamp(),
      });
    }

    await writeAuditLog({
      actorUid: uid,
      action: isExisting ? 'passenger_profile_updated' : 'passenger_profile_created',
      targetCollection: 'passengerProfiles',
      targetId: uid,
      summary: `Saved passenger profile for ${cleanCorridor}`,
    });
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function getDriverProfile(uid: string): Promise<DriverProfileDoc | null> {
  const path = `driverProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'driverProfiles', uid));
    return snap.exists() ? (snap.data() as DriverProfileDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface SaveDriverProfileInput {
  licenceNumber: string;
  licenceIssuedDate: string;
  licenceExpiry: string;
  operatingCorridors: string;
  licencePhotoDataUrl: string;
}

export async function saveDriverProfile(
  uid: string,
  input: SaveDriverProfileInput,
  isExisting: boolean,
): Promise<void> {
  const path = `driverProfiles/${uid}`;
  const cleanLicence = input.licenceNumber.trim().slice(0, 40);
  const cleanIssued = input.licenceIssuedDate.trim().slice(0, 20);
  const cleanExpiry = input.licenceExpiry.trim().slice(0, 20);
  const cleanCorridors = input.operatingCorridors.trim().slice(0, 160);
  const cleanLicencePhoto = (input.licencePhotoDataUrl ?? '').trim();

  if (cleanLicence.length < 4) {
    throw new Error('Driving licence number must be at least 4 characters.');
  }
  if (cleanIssued.length < 8) {
    throw new Error('Please provide a valid licence issued date.');
  }
  if (cleanExpiry.length < 8) {
    throw new Error('Please provide a valid licence expiry date.');
  }
  if (cleanCorridors.length < 2) {
    throw new Error('Operating corridors must be at least 2 characters.');
  }
  if (!isValidImageDataUrl(cleanLicencePhoto) || cleanLicencePhoto.length > 240000) {
    throw new Error('Driving licence photo is required (please upload a clear JPG/PNG photo).');
  }

  try {
    if (!isExisting) {
      await setDoc(doc(db, 'driverProfiles', uid), {
        uid,
        licenceNumber: cleanLicence,
        licenceIssuedDate: cleanIssued,
        licenceExpiry: cleanExpiry,
        operatingCorridors: cleanCorridors,
        licencePhotoDataUrl: cleanLicencePhoto,
        verificationStatus: 'pending_review',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'driverProfiles', uid), {
        licenceNumber: cleanLicence,
        licenceIssuedDate: cleanIssued,
        licenceExpiry: cleanExpiry,
        operatingCorridors: cleanCorridors,
        licencePhotoDataUrl: cleanLicencePhoto,
        updatedAt: serverTimestamp(),
      });
    }

    await writeAuditLog({
      actorUid: uid,
      action: isExisting ? 'driver_profile_updated' : 'driver_profile_created',
      targetCollection: 'driverProfiles',
      targetId: uid,
      summary: `Saved driver licence metadata (${cleanCorridors})`,
    });
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function submitPilotInterest(
  uid: string,
  form: PilotInterestFormState,
): Promise<string> {
  const interestId = crypto.randomUUID();
  const path = `pilotInterests/${interestId}`;
  const cleanName = form.fullName.trim().slice(0, 100);
  const cleanMobile = normalizeNepalMobile(form.mobileNumber).slice(0, 16);
  const cleanCorridor = form.cityOrCorridor.trim().slice(0, 120);

  try {
    await setDoc(doc(db, 'pilotInterests', interestId), {
      uid,
      fullName: cleanName,
      mobileNumber: cleanMobile,
      cityOrCorridor: cleanCorridor,
      role: form.role,
      createdAt: serverTimestamp(),
    });

    await writeAuditLog({
      actorUid: uid,
      action: 'pilot_interest_submitted',
      targetCollection: 'pilotInterests',
      targetId: interestId,
      summary: `Submitted ${form.role} pilot interest for ${cleanCorridor}`,
    });

    return interestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserPilotInterests(uid: string): Promise<PilotInterestDoc[]> {
  const path = 'pilotInterests';
  try {
    const q = query(collection(db, 'pilotInterests'), where('uid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PilotInterestDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteOwnAccountAndData(user: User): Promise<void> {
  const uid = user.uid;

  try {
    await writeAuditLog({
      actorUid: uid,
      action: 'user_account_deleted',
      targetCollection: 'users',
      targetId: uid,
      summary: 'User deleted their KHĀLI BUS account and profile records',
    });
  } catch {
    // Proceed with deletion even if audit write fails
  }

  for (const col of ['driverProfiles', 'passengerProfiles', 'users'] as const) {
    const path = `${col}/${uid}`;
    try {
      const ref = doc(db, col, uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await deleteDoc(ref);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  try {
    await deleteUser(user);
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code ?? '')
        : '';

    if (code === 'auth/requires-recent-login') {
      const providerId = user.providerData[0]?.providerId;
      const provider =
        providerId === 'facebook.com' ? facebookAuthProvider : googleAuthProvider;
      await reauthenticateWithPopup(user, provider);
      await deleteUser(user);
      return;
    }
    throw error;
  }
}

