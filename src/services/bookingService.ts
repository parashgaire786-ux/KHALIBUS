import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type {
  BookingDoc,
  BookingMessageDoc,
  BookingPaymentMethod,
  NotificationDoc,
  PlatformMonetizationDoc,
  TripDoc,
} from '../types/domain';
import { isValidNepalMobile, normalizeNepalMobile } from './profileService';
import { calculateBookingFinancials } from '../utils/monetizationAndExpiry';
import { getBookingMessagesRoleField } from '../utils/bookingMessageQuery';
import { getTimestampMillis } from '../utils/timestamp';

export class BookingValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BookingValidationError';
  }
}

function toSafeDisplayName(name: string | undefined | null, fallback: string): string {
  const cleaned = (name ?? '').trim().slice(0, 100);
  return cleaned.length >= 2 ? cleaned : fallback;
}

async function writeBookingAuditLog(params: {
  actorUid: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const logId = crypto.randomUUID();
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
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${logId}`);
  }
}

export interface CreateBookingInput {
  trip: TripDoc;
  passengerUid: string;
  passengerDisplayName: string;
  passengerPhone?: string;
  driverPhone?: string;
  pickupPoint: string;
  dropoffPoint: string;
  seatsRequested: number;
  passengerNotes?: string;
  monetizationSettings?: PlatformMonetizationDoc | null;
}

export async function createBookingRequest(input: CreateBookingInput): Promise<string> {
  const { trip } = input;
  if (input.passengerUid === trip.driverUid) {
    throw new Error('Drivers cannot request seats on their own trip.');
  }
  if (trip.status !== 'open') {
    throw new Error('This trip is no longer open for new seat requests.');
  }

  const seats = Math.trunc(input.seatsRequested);
  if (seats < 1 || seats > 6 || seats > trip.remainingSeats) {
    throw new Error(
      `Requested seats (${seats}) exceed available seats (${trip.remainingSeats}).`,
    );
  }

  const cleanPickup = input.pickupPoint.trim().slice(0, 100);
  const cleanDropoff = input.dropoffPoint.trim().slice(0, 100);
  if (cleanPickup.length < 2 || cleanDropoff.length < 2) {
    throw new Error('Pickup and dropoff points must each be at least 2 characters.');
  }

  const cleanPassengerName = toSafeDisplayName(input.passengerDisplayName, 'Passenger');
  const cleanDriverName = toSafeDisplayName(trip.driverDisplayName, 'Driver');
  const cleanNotes = (input.passengerNotes ?? '').trim().slice(0, 240);
  const cleanPassengerPhone = normalizeNepalMobile(input.passengerPhone ?? '');
  const cleanDriverPhone = normalizeNepalMobile(input.driverPhone ?? '');
  const hasPassengerPhone = isValidNepalMobile(cleanPassengerPhone);
  const hasDriverPhone = isValidNepalMobile(cleanDriverPhone);

  const bookingId = crypto.randomUUID();
  const notifId = crypto.randomUUID();
  const totalContributionNpr = seats * trip.contributionPerSeatNpr;
  const { platformFeeNpr, driverPayoutNpr } = calculateBookingFinancials(
    totalContributionNpr,
    seats,
    input.monetizationSettings,
  );
  const tripSummary = `${trip.origin} → ${trip.destination} · ${trip.departureDate} ${trip.departureTime}`.slice(
    0,
    140,
  );

  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'bookings', bookingId), {
      id: bookingId,
      tripId: trip.id,
      driverUid: trip.driverUid,
      driverDisplayName: cleanDriverName,
      ...(hasDriverPhone ? { driverPhone: cleanDriverPhone } : {}),
      passengerUid: input.passengerUid,
      passengerDisplayName: cleanPassengerName,
      ...(hasPassengerPhone ? { passengerPhone: cleanPassengerPhone } : {}),
      pickupPoint: cleanPickup,
      dropoffPoint: cleanDropoff,
      seatsRequested: seats,
      contributionPerSeatNpr: trip.contributionPerSeatNpr,
      totalContributionNpr,
      platformFeeNpr,
      driverPayoutNpr,
      tripSummary,
      tripType: trip.tripType,
      ...(cleanNotes ? { passengerNotes: cleanNotes } : {}),
      status: 'requested',
      paymentStatus: 'pending_phase7_payment',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      recipientUid: trip.driverUid,
      actorUid: input.passengerUid,
      actorName: cleanPassengerName,
      type: 'booking_requested',
      titleEn: `New Seat Request (${seats} seat${seats > 1 ? 's' : ''})`,
      titleNe: `नयाँ सिट अनुरोध (${seats} सिट)`,
      bodyEn: `${cleanPassengerName} requested ${seats} seat(s) from ${cleanPickup} to ${cleanDropoff} on ${trip.origin} → ${trip.destination}.`.slice(
        0,
        240,
      ),
      bodyNe: `${cleanPassengerName} ले ${trip.origin} → ${trip.destination} यात्रामा ${cleanPickup} बाट ${cleanDropoff} का लागि ${seats} सिट अनुरोध गर्नुभएको छ।`.slice(
        0,
        240,
      ),
      relatedTripId: trip.id,
      relatedBookingId: bookingId,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    await writeBookingAuditLog({
      actorUid: input.passengerUid,
      action: 'booking_requested',
      targetCollection: 'bookings',
      targetId: bookingId,
      summary: `Requested ${seats} seat(s) on trip ${trip.id}`,
    });

    return bookingId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `bookings/${bookingId}`);
  }
}

export async function confirmBookingRequest(
  booking: BookingDoc,
  driverUid: string,
  driverDisplayName: string,
): Promise<void> {
  if (booking.driverUid !== driverUid) {
    throw new Error('Only the trip driver can confirm this booking.');
  }

  const notifId = crypto.randomUUID();
  const cleanDriverName = toSafeDisplayName(driverDisplayName, booking.driverDisplayName);

  try {
    await runTransaction(db, async (tx) => {
      const tripRef = doc(db, 'trips', booking.tripId);
      const bookingRef = doc(db, 'bookings', booking.id);
      const notifRef = doc(db, 'notifications', notifId);

      const [tripSnap, bookingSnap] = await Promise.all([
        tx.get(tripRef),
        tx.get(bookingRef),
      ]);

      if (!tripSnap.exists() || !bookingSnap.exists()) {
        throw new BookingValidationError('Trip or booking record could not be found.');
      }

      const freshTrip = tripSnap.data() as TripDoc;
      const freshBooking = bookingSnap.data() as BookingDoc;

      if (freshBooking.status !== 'requested') {
        throw new BookingValidationError('This booking request has already been processed.');
      }
      if (freshTrip.status !== 'open') {
        throw new BookingValidationError('This trip is no longer open for confirmation.');
      }
      if (freshTrip.remainingSeats < freshBooking.seatsRequested) {
        throw new BookingValidationError(
          `Only ${freshTrip.remainingSeats} seat(s) left on this trip; cannot confirm ${freshBooking.seatsRequested}.`,
        );
      }

      const nextRemaining = freshTrip.remainingSeats - freshBooking.seatsRequested;
      const nextTripStatus = nextRemaining === 0 ? 'full' : 'open';

      tx.update(tripRef, {
        remainingSeats: nextRemaining,
        status: nextTripStatus,
        lastBookingId: booking.id,
        updatedAt: serverTimestamp(),
      });

      tx.update(bookingRef, {
        status: 'confirmed',
        updatedAt: serverTimestamp(),
      });

      tx.set(notifRef, {
        id: notifId,
        recipientUid: freshBooking.passengerUid,
        actorUid: driverUid,
        actorName: cleanDriverName,
        type: 'booking_confirmed',
        titleEn: 'Seat Booking Confirmed',
        titleNe: 'सिट बुकिङ स्वीकृत भयो',
        bodyEn: `${cleanDriverName} confirmed your ${freshBooking.seatsRequested} seat(s) for ${freshBooking.tripSummary}. Use pickup messaging to coordinate boarding.`.slice(
          0,
          240,
        ),
        bodyNe: `${cleanDriverName} ले ${freshBooking.tripSummary} का लागि तपाईंको ${freshBooking.seatsRequested} सिट स्वीकृत गर्नुभएको छ। पिकअप समन्वयका लागि मेसेज प्रयोग गर्नुहोस्।`.slice(
          0,
          240,
        ),
        relatedTripId: freshBooking.tripId,
        relatedBookingId: freshBooking.id,
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await writeBookingAuditLog({
      actorUid: driverUid,
      action: 'booking_confirmed',
      targetCollection: 'bookings',
      targetId: booking.id,
      summary: `Confirmed ${booking.seatsRequested} seat(s) on trip ${booking.tripId}`,
    });
  } catch (error) {
    if (error instanceof BookingValidationError) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
  }
}

export async function rejectBookingRequest(
  booking: BookingDoc,
  driverUid: string,
  driverDisplayName: string,
): Promise<void> {
  if (booking.driverUid !== driverUid) {
    throw new Error('Only the trip driver can decline this booking.');
  }

  const notifId = crypto.randomUUID();
  const cleanDriverName = toSafeDisplayName(driverDisplayName, booking.driverDisplayName);

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'bookings', booking.id), {
      status: 'rejected',
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      recipientUid: booking.passengerUid,
      actorUid: driverUid,
      actorName: cleanDriverName,
      type: 'booking_rejected',
      titleEn: 'Seat Request Declined',
      titleNe: 'सिट अनुरोध अस्वीकार गरियो',
      bodyEn: `${cleanDriverName} could not accommodate your ${booking.seatsRequested} seat request on ${booking.tripSummary}.`.slice(
        0,
        240,
      ),
      bodyNe: `${cleanDriverName} ले ${booking.tripSummary} को ${booking.seatsRequested} सिट अनुरोध स्वीकार गर्न सक्नुभएन।`.slice(
        0,
        240,
      ),
      relatedTripId: booking.tripId,
      relatedBookingId: booking.id,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    await writeBookingAuditLog({
      actorUid: driverUid,
      action: 'booking_rejected',
      targetCollection: 'bookings',
      targetId: booking.id,
      summary: `Declined booking request ${booking.id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
  }
}

export async function cancelBooking(
  booking: BookingDoc,
  actorRole: 'passenger' | 'driver',
  actorUid: string,
  actorName: string,
): Promise<void> {
  const nextStatus =
    actorRole === 'passenger' ? 'cancelled_by_passenger' : 'cancelled_by_driver';
  const recipientUid =
    actorRole === 'passenger' ? booking.driverUid : booking.passengerUid;
  const cleanActorName = toSafeDisplayName(
    actorName,
    actorRole === 'passenger' ? booking.passengerDisplayName : booking.driverDisplayName,
  );
  const notifId = crypto.randomUUID();

  try {
    if (booking.status === 'confirmed') {
      await runTransaction(db, async (tx) => {
        const tripRef = doc(db, 'trips', booking.tripId);
        const bookingRef = doc(db, 'bookings', booking.id);
        const notifRef = doc(db, 'notifications', notifId);

        const [tripSnap, bookingSnap] = await Promise.all([
          tx.get(tripRef),
          tx.get(bookingRef),
        ]);

        if (!tripSnap.exists() || !bookingSnap.exists()) {
          throw new BookingValidationError('Trip or booking document not found.');
        }

        const freshTrip = tripSnap.data() as TripDoc;
        const freshBooking = bookingSnap.data() as BookingDoc;

        if (freshBooking.status !== 'confirmed') {
          throw new BookingValidationError('Booking state changed before cancellation.');
        }

        const restoredSeats = freshTrip.remainingSeats + freshBooking.seatsRequested;
        if (restoredSeats > freshTrip.availableSeats) {
          throw new BookingValidationError('Restored seat count exceeds trip capacity.');
        }

        const nextTripStatus =
          freshTrip.status === 'full' ? 'open' : freshTrip.status;

        tx.update(tripRef, {
          remainingSeats: restoredSeats,
          status: nextTripStatus,
          lastBookingId: booking.id,
          updatedAt: serverTimestamp(),
        });

        tx.update(bookingRef, {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });

        tx.set(notifRef, {
          id: notifId,
          recipientUid,
          actorUid,
          actorName: cleanActorName,
          type: 'booking_cancelled',
          titleEn: 'Confirmed Booking Cancelled',
          titleNe: 'स्वीकृत बुकिङ रद्द गरियो',
          bodyEn: `${cleanActorName} cancelled the confirmed ${freshBooking.seatsRequested}-seat booking on ${freshBooking.tripSummary}. Seats have been updated.`.slice(
            0,
            240,
          ),
          bodyNe: `${cleanActorName} ले ${freshBooking.tripSummary} को ${freshBooking.seatsRequested} सिटको स्वीकृत बुकिङ रद्द गर्नुभएको छ। खाली सिट संख्या पुनः अद्यावधिक गरिएको छ।`.slice(
            0,
            240,
          ),
          relatedTripId: freshBooking.tripId,
          relatedBookingId: freshBooking.id,
          isRead: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    } else if (booking.status === 'requested') {
      const batch = writeBatch(db);
      batch.update(doc(db, 'bookings', booking.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        recipientUid,
        actorUid,
        actorName: cleanActorName,
        type: 'booking_cancelled',
        titleEn: 'Seat Request Withdrawn',
        titleNe: 'सिट अनुरोध फिर्ता लिइयो',
        bodyEn: `${cleanActorName} withdrew their pending ${booking.seatsRequested}-seat request on ${booking.tripSummary}.`.slice(
          0,
          240,
        ),
        bodyNe: `${cleanActorName} ले ${booking.tripSummary} को ${booking.seatsRequested} सिटको प्रतीक्षारत अनुरोध फिर्ता लिनुभएको छ।`.slice(
          0,
          240,
        ),
        relatedTripId: booking.tripId,
        relatedBookingId: booking.id,
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } else {
      throw new BookingValidationError('This booking can no longer be cancelled.');
    }

    await writeBookingAuditLog({
      actorUid,
      action: nextStatus,
      targetCollection: 'bookings',
      targetId: booking.id,
      summary: `Booking ${booking.id} transitioned to ${nextStatus}`,
    });
  } catch (error) {
    if (error instanceof BookingValidationError) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
  }
}

export async function completeBooking(
  booking: BookingDoc,
  driverUid: string,
  driverDisplayName?: string,
): Promise<void> {
  if (booking.driverUid !== driverUid) {
    throw new Error('Only the trip driver can complete this booking.');
  }
  const path = `bookings/${booking.id}`;
  const notifId = crypto.randomUUID();
  const cleanDriverName = toSafeDisplayName(
    driverDisplayName,
    booking.driverDisplayName || 'Driver',
  );
  try {
    const [tripBookingsSnap, tripSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, 'bookings'),
          where('driverUid', '==', driverUid),
          where('tripId', '==', booking.tripId),
        ),
      ),
      getDoc(doc(db, 'trips', booking.tripId)),
    ]);

    const hasOtherActiveBookings = tripBookingsSnap.docs.some((snap) => {
      if (snap.id === booking.id) return false;
      const other = snap.data() as BookingDoc;
      return other.status === 'requested' || other.status === 'confirmed';
    });

    const tripStatus = tripSnap.exists()
      ? (tripSnap.data() as TripDoc).status
      : undefined;
    const shouldCompleteTrip =
      !hasOtherActiveBookings &&
      tripSnap.exists() &&
      tripStatus !== 'completed' &&
      tripStatus !== 'cancelled';

    const batch = writeBatch(db);
    batch.update(doc(db, 'bookings', booking.id), {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
    if (shouldCompleteTrip) {
      batch.update(doc(db, 'trips', booking.tripId), {
        status: 'completed',
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      recipientUid: booking.passengerUid,
      actorUid: driverUid,
      actorName: cleanDriverName,
      type: 'trip_completed_rate',
      titleEn: 'Trip Completed — Did You Arrive Safely?',
      titleNe: 'यात्रा पूरा भयो — के तपाईं राम्ररी पुग्नुभयो?',
      bodyEn: `Your ride (${booking.tripSummary}) with ${cleanDriverName} is complete. Confirm your safe arrival and rate the driver!`.slice(
        0,
        240,
      ),
      bodyNe: `${cleanDriverName} सँगको यात्रा (${booking.tripSummary}) पूरा भयो। राम्ररी पुग्नुभयो कि भएन पुष्टि गरी चालकलाई स्टार दिनुहोस्!`.slice(
        0,
        240,
      ),
      relatedTripId: booking.tripId,
      relatedBookingId: booking.id,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    await writeBookingAuditLog({
      actorUid: driverUid,
      action: 'booking_completed',
      targetCollection: 'bookings',
      targetId: booking.id,
      summary: `Marked booking ${booking.id} completed and notified passenger to rate`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function agreeDirectCashSettlement(
  booking: BookingDoc,
  passengerUid: string,
): Promise<void> {
  if (booking.passengerUid !== passengerUid) {
    throw new Error('Only the booking passenger can set settlement preference.');
  }
  if (booking.status !== 'confirmed') {
    throw new Error('Booking must be confirmed before choosing settlement.');
  }

  const path = `bookings/${booking.id}`;
  try {
    await updateDoc(doc(db, 'bookings', booking.id), {
      paymentStatus: 'direct_cash_agreed',
      paymentMethod: 'direct_cash',
      paymentReference: 'direct-cost-share-at-boarding',
      updatedAt: serverTimestamp(),
    });
    await writeBookingAuditLog({
      actorUid: passengerUid,
      action: 'booking_direct_cash_agreed',
      targetCollection: 'bookings',
      targetId: booking.id,
      summary: `Passenger selected direct cost-share settlement for booking ${booking.id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordGatewayInitiation(
  booking: BookingDoc,
  passengerUid: string,
  method: Exclude<BookingPaymentMethod, 'direct_cash'>,
  referenceId: string,
): Promise<void> {
  if (booking.passengerUid !== passengerUid) {
    throw new Error('Only the booking passenger can initiate payment.');
  }
  const path = `bookings/${booking.id}`;
  try {
    await updateDoc(doc(db, 'bookings', booking.id), {
      paymentStatus: 'gateway_initiated',
      paymentMethod: method,
      paymentReference: referenceId.slice(0, 128),
      updatedAt: serverTimestamp(),
    });
    await writeBookingAuditLog({
      actorUid: passengerUid,
      action: `booking_gateway_${method}_initiated`,
      targetCollection: 'bookings',
      targetId: booking.id,
      summary: `Initiated ${method} settlement ref ${referenceId.slice(0, 60)}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function confirmDirectCashSettled(
  booking: BookingDoc,
  driverUid: string,
): Promise<void> {
  if (booking.driverUid !== driverUid) {
    throw new Error('Only the trip driver can confirm direct cash receipt.');
  }
  if (booking.paymentMethod !== 'direct_cash') {
    throw new Error('Driver direct confirmation applies only to direct cash settlements.');
  }
  const path = `bookings/${booking.id}`;
  try {
    await updateDoc(doc(db, 'bookings', booking.id), {
      paymentStatus: 'settled_verified',
      updatedAt: serverTimestamp(),
    });
    await writeBookingAuditLog({
      actorUid: driverUid,
      action: 'booking_direct_cash_settled',
      targetCollection: 'bookings',
      targetId: booking.id,
      summary: `Driver confirmed direct cost-share receipt for booking ${booking.id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToPassengerBookings(
  passengerUid: string,
  onData: (bookings: BookingDoc[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'bookings'),
    where('passengerUid', '==', passengerUid),
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as BookingDoc)
        .sort(
          (a, b) =>
            getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt),
        );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    },
  );
}

export function subscribeToDriverBookings(
  driverUid: string,
  onData: (bookings: BookingDoc[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'bookings'),
    where('driverUid', '==', driverUid),
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as BookingDoc)
        .sort(
          (a, b) =>
            getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt),
        );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    },
  );
}

export function subscribeToNotifications(
  recipientUid: string,
  onData: (notifications: NotificationDoc[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', recipientUid),
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as NotificationDoc)
        .sort(
          (a, b) =>
            getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt),
        );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
    },
  );
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(
  notifications: NotificationDoc[],
): Promise<void> {
  const unread = notifications.filter((n) => !n.isRead);
  if (unread.length === 0) return;

  try {
    const batch = writeBatch(db);
    for (const item of unread.slice(0, 400)) {
      batch.update(doc(db, 'notifications', item.id), {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

export { getBookingMessagesRoleField };

export function subscribeToBookingMessages(
  booking: Pick<BookingDoc, 'id' | 'passengerUid' | 'driverUid'>,
  currentUid: string,
  onData: (messages: BookingMessageDoc[]) => void,
  options?: { isAdmin?: boolean },
): Unsubscribe {
  const path = `bookings/${booking.id}/messages`;
  const roleField = getBookingMessagesRoleField(booking, currentUid);
  if (!roleField && !options?.isAdmin) {
    onData([]);
    return () => {};
  }

  const colRef = collection(db, 'bookings', booking.id, 'messages');
  const q = roleField
    ? query(colRef, where(roleField, '==', currentUid))
    : query(colRef);

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as BookingMessageDoc)
        .sort(
          (a, b) =>
            getTimestampMillis(a.createdAt) - getTimestampMillis(b.createdAt),
        );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function sendBookingMessage(params: {
  booking: BookingDoc;
  senderUid: string;
  senderName: string;
  text: string;
}): Promise<void> {
  const cleanText = params.text.trim().slice(0, 300);
  if (cleanText.length < 1) {
    throw new Error('Message cannot be empty.');
  }

  const messageId = crypto.randomUUID();
  const path = `bookings/${params.booking.id}/messages/${messageId}`;
  const cleanSenderName = toSafeDisplayName(params.senderName, 'User');

  try {
    await setDoc(doc(db, 'bookings', params.booking.id, 'messages', messageId), {
      id: messageId,
      bookingId: params.booking.id,
      passengerUid: params.booking.passengerUid,
      driverUid: params.booking.driverUid,
      senderUid: params.senderUid,
      senderName: cleanSenderName,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
