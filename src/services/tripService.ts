import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  matchTripsToQuery,
  normalizeLocationLabel,
  validateTripSeatLimit,
} from '../lib/tripMatcher';
import { isValidNepalMobile, normalizeNepalMobile } from './profileService';
import type {
  BookingDoc,
  DriverVerificationStatus,
  TripDoc,
  TripStatus,
  TripType,
  VehicleDoc,
} from '../types/domain';

export { matchTripsToQuery };

async function writeTripAuditLog(params: {
  actorUid: string;
  action: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const logId = crypto.randomUUID();
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: params.actorUid,
      action: params.action.slice(0, 80),
      targetCollection: 'trips',
      targetId: params.targetId.slice(0, 128),
      summary: params.summary.slice(0, 240),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${logId}`);
  }
}

export interface PostTripInput {
  driverUid: string;
  driverDisplayName: string;
  driverPhone?: string;
  driverPhotoDataUrl?: string;
  driverVerificationStatus?: DriverVerificationStatus;
  isFeatured?: boolean;
  vehicle: VehicleDoc;
  vehicleLabel: string;
  vehicleRegistrationNumber?: string;
  vehiclePhotoDataUrl?: string;
  origin: string;
  destination: string;
  waypoints: string[];
  departureDate: string;
  departureTime: string;
  tripType: TripType;
  availableSeats: number;
  contributionPerSeatNpr: number;
  notes?: string;
  includeReturnTrip?: boolean;
  returnDate?: string;
  returnTime?: string;
}

export async function postDriverTrip(input: PostTripInput): Promise<string[]> {
  const cleanOrigin = input.origin.trim().slice(0, 80);
  const cleanDest = input.destination.trim().slice(0, 80);

  if (cleanOrigin.length < 2 || cleanDest.length < 2) {
    throw new Error('Origin and destination must each be at least 2 characters.');
  }
  if (normalizeLocationLabel(cleanOrigin) === normalizeLocationLabel(cleanDest)) {
    throw new Error('Origin and destination cannot be the same location.');
  }

  const seats = Math.trunc(input.availableSeats);
  const seatCheck = validateTripSeatLimit(seats, input.vehicle.availablePassengerSeats);
  if (!seatCheck.valid) {
    throw new Error(
      `Posted seats (${seats}) cannot exceed your vehicle's legal limit (${input.vehicle.availablePassengerSeats}).`,
    );
  }

  const cleanWaypoints = input.waypoints
    .map((w) => w.trim().slice(0, 60))
    .filter((w) => w.length >= 2)
    .slice(0, 8);

  const cleanContribution = Math.max(
    0,
    Math.min(50000, Math.trunc(input.contributionPerSeatNpr)),
  );
  const cleanNotes = (input.notes ?? '').trim().slice(0, 240);
  const cleanDriverName = input.driverDisplayName.trim().slice(0, 100) || 'Driver';

  const outboundId = crypto.randomUUID();
  const returnId = input.includeReturnTrip ? crypto.randomUUID() : undefined;

  if (input.includeReturnTrip && (!input.returnDate || !input.returnTime)) {
    throw new Error('Please provide both return date and return departure time.');
  }

  const cleanDriverPhoto = (input.driverPhotoDataUrl ?? '').trim();
  const cleanVehicleReg = (
    input.vehicleRegistrationNumber ??
    input.vehicle.registrationNumber ??
    ''
  )
    .trim()
    .slice(0, 32);
  const cleanVehiclePhoto = (
    input.vehiclePhotoDataUrl ??
    input.vehicle.vehiclePhotoDataUrl ??
    ''
  ).trim();

  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'trips', outboundId), {
      id: outboundId,
      driverUid: input.driverUid,
      driverDisplayName: cleanDriverName,
      ...(cleanDriverPhoto ? { driverPhotoDataUrl: cleanDriverPhoto } : {}),
      vehicleId: input.vehicle.id,
      vehicleLabel: input.vehicleLabel.slice(0, 120),
      ...(cleanVehicleReg ? { vehicleRegistrationNumber: cleanVehicleReg } : {}),
      ...(cleanVehiclePhoto ? { vehiclePhotoDataUrl: cleanVehiclePhoto } : {}),
      vehicleVerificationStatus: input.vehicle.verificationStatus,
      ...(input.driverVerificationStatus
        ? { driverVerificationStatus: input.driverVerificationStatus }
        : {}),
      isFeatured: Boolean(input.isFeatured),
      categoryId: input.vehicle.categoryId,
      fuelTypeId: input.vehicle.fuelTypeId,
      origin: cleanOrigin,
      destination: cleanDest,
      waypoints: cleanWaypoints,
      departureDate: input.departureDate.slice(0, 16),
      departureTime: input.departureTime.slice(0, 10),
      tripType: input.tripType,
      ...(returnId ? { linkedTripId: returnId } : {}),
      availableSeats: seats,
      remainingSeats: seats,
      contributionPerSeatNpr: cleanContribution,
      ...(cleanNotes ? { notes: cleanNotes } : {}),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const cleanDriverPhone = normalizeNepalMobile(input.driverPhone ?? '');
    const hasValidDriverPhone = isValidNepalMobile(cleanDriverPhone);

    if (hasValidDriverPhone) {
      batch.set(doc(db, 'tripContacts', outboundId), {
        tripId: outboundId,
        driverUid: input.driverUid,
        driverPhone: cleanDriverPhone,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (returnId && input.returnDate && input.returnTime) {
      batch.set(doc(db, 'trips', returnId), {
        id: returnId,
        driverUid: input.driverUid,
        driverDisplayName: cleanDriverName,
        ...(cleanDriverPhoto ? { driverPhotoDataUrl: cleanDriverPhoto } : {}),
        vehicleId: input.vehicle.id,
        vehicleLabel: input.vehicleLabel.slice(0, 120),
        ...(cleanVehicleReg ? { vehicleRegistrationNumber: cleanVehicleReg } : {}),
        ...(cleanVehiclePhoto ? { vehiclePhotoDataUrl: cleanVehiclePhoto } : {}),
        vehicleVerificationStatus: input.vehicle.verificationStatus,
        ...(input.driverVerificationStatus
          ? { driverVerificationStatus: input.driverVerificationStatus }
          : {}),
        isFeatured: Boolean(input.isFeatured),
        categoryId: input.vehicle.categoryId,
        fuelTypeId: input.vehicle.fuelTypeId,
        origin: cleanDest,
        destination: cleanOrigin,
        waypoints: [...cleanWaypoints].reverse(),
        departureDate: input.returnDate.slice(0, 16),
        departureTime: input.returnTime.slice(0, 10),
        tripType: 'return_trip',
        linkedTripId: outboundId,
        availableSeats: seats,
        remainingSeats: seats,
        contributionPerSeatNpr: cleanContribution,
        ...(cleanNotes ? { notes: cleanNotes } : {}),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (hasValidDriverPhone) {
        batch.set(doc(db, 'tripContacts', returnId), {
          tripId: returnId,
          driverUid: input.driverUid,
          driverPhone: cleanDriverPhone,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();

    await writeTripAuditLog({
      actorUid: input.driverUid,
      action: returnId ? 'trip_and_return_posted' : 'trip_posted',
      targetId: outboundId,
      summary: `${cleanOrigin} -> ${cleanDest} (${seats} seats)${returnId ? ' + linked Return Trip' : ''}`,
    });

    return returnId ? [outboundId, returnId] : [outboundId];
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `trips/${outboundId}`);
  }
}

export async function getDriverTrips(driverUid: string): Promise<TripDoc[]> {
  try {
    const q = query(collection(db, 'trips'), where('driverUid', '==', driverUid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as TripDoc)
      .sort((a, b) => a.departureDate.localeCompare(b.departureDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'trips');
  }
}

export async function updateDriverTripStatus(
  driverUid: string,
  tripId: string,
  nextStatus: TripStatus,
  driverDisplayName?: string,
): Promise<void> {
  const path = `trips/${tripId}`;
  try {
    if (nextStatus === 'completed') {
      const bookingsSnap = await getDocs(
        query(
          collection(db, 'bookings'),
          where('driverUid', '==', driverUid),
          where('tripId', '==', tripId),
          where('status', '==', 'confirmed'),
        ),
      );
      const batch = writeBatch(db);
      batch.update(doc(db, 'trips', tripId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });

      const cleanDriverName =
        (driverDisplayName ?? '').trim().slice(0, 100) || 'Driver';

      for (const bSnap of bookingsSnap.docs) {
        const booking = bSnap.data() as BookingDoc;
        const notifId = crypto.randomUUID();
        const resolvedDriverName =
          cleanDriverName.length >= 2
            ? cleanDriverName
            : booking.driverDisplayName || 'Driver';

        batch.update(doc(db, 'bookings', booking.id), {
          status: 'completed',
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'notifications', notifId), {
          id: notifId,
          recipientUid: booking.passengerUid,
          actorUid: driverUid,
          actorName: resolvedDriverName,
          type: 'trip_completed_rate',
          titleEn: 'Trip Completed — Did You Arrive Safely?',
          titleNe: 'यात्रा पूरा भयो — के तपाईं राम्ररी पुग्नुभयो?',
          bodyEn: `Your ride (${booking.tripSummary}) with ${resolvedDriverName} is complete. Confirm your safe arrival and rate the driver!`.slice(
            0,
            240,
          ),
          bodyNe: `${resolvedDriverName} सँगको यात्रा (${booking.tripSummary}) पूरा भयो। राम्ररी पुग्नुभयो कि भएन पुष्टि गरी चालकलाई स्टार दिनुहोस्!`.slice(
            0,
            240,
          ),
          relatedTripId: booking.tripId,
          relatedBookingId: booking.id,
          isRead: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
    } else {
      await updateDoc(doc(db, 'trips', tripId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    }

    await writeTripAuditLog({
      actorUid: driverUid,
      action: `trip_status_${nextStatus}`,
      targetId: tripId,
      summary: `Updated trip status to ${nextStatus}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getTripContactPhone(
  tripId: string,
): Promise<string | null> {
  if (!tripId) return null;
  try {
    const snap = await getDoc(doc(db, 'tripContacts', tripId));
    if (!snap.exists()) return null;
    const data = snap.data() as { driverPhone?: unknown };
    return typeof data.driverPhone === 'string' && data.driverPhone.trim().length >= 10
      ? data.driverPhone.trim()
      : null;
  } catch {
    return null;
  }
}

export async function fetchOpenTrips(): Promise<TripDoc[]> {
  try {
    const q = query(collection(db, 'trips'), where('status', '==', 'open'));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as TripDoc)
      .sort((a, b) => a.departureDate.localeCompare(b.departureDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'trips');
  }
}
