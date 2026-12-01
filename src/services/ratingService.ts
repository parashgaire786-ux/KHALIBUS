import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { roundRatingAverage } from '../utils/ratingHelpers';
import type {
  BookingDoc,
  DriverPublicStatsDoc,
  DriverRatingDoc,
} from '../types/domain';
import { getTimestampMillis } from '../utils/timestamp';

function toSafeDisplayName(name: string | undefined | null, fallback: string): string {
  const cleaned = (name ?? '').trim().slice(0, 100);
  return cleaned.length >= 2 ? cleaned : fallback;
}

export { roundRatingAverage };

export async function getDriverPublicStats(
  driverUid: string,
): Promise<DriverPublicStatsDoc | null> {
  const path = `driverPublicStats/${driverUid}`;
  try {
    const snap = await getDoc(doc(db, 'driverPublicStats', driverUid));
    return snap.exists() ? (snap.data() as DriverPublicStatsDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeToDriverPublicStats(
  driverUid: string,
  onData: (stats: DriverPublicStatsDoc | null) => void,
): Unsubscribe {
  const path = `driverPublicStats/${driverUid}`;
  return onSnapshot(
    doc(db, 'driverPublicStats', driverUid),
    (snap) => {
      onData(snap.exists() ? (snap.data() as DriverPublicStatsDoc) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export async function fetchDriverPublicStatsMap(
  driverUids: string[],
): Promise<Record<string, DriverPublicStatsDoc>> {
  const uniqueUids = Array.from(
    new Set(driverUids.map((u) => u.trim()).filter((u) => u.length >= 1)),
  );
  if (uniqueUids.length === 0) return {};

  const result: Record<string, DriverPublicStatsDoc> = {};
  try {
    for (let i = 0; i < uniqueUids.length; i += 10) {
      const chunk = uniqueUids.slice(i, i + 10);
      const q = query(
        collection(db, 'driverPublicStats'),
        where(documentId(), 'in', chunk),
      );
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        const stats = d.data() as DriverPublicStatsDoc;
        result[stats.uid || d.id] = stats;
      }
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'driverPublicStats');
  }
}

export async function getDriverRatingsList(
  driverUid: string,
): Promise<DriverRatingDoc[]> {
  try {
    const q = query(
      collection(db, 'driverRatings'),
      where('driverUid', '==', driverUid),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as DriverRatingDoc)
      .sort(
        (a, b) =>
          getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'driverRatings');
  }
}

export interface SubmitDriverRatingInput {
  booking: BookingDoc;
  passengerUid: string;
  passengerDisplayName: string;
  arrivedSafely: boolean;
  stars: number;
  comment?: string;
}

export async function submitDriverRating(
  input: SubmitDriverRatingInput,
): Promise<void> {
  const { booking } = input;
  if (booking.passengerUid !== input.passengerUid) {
    throw new Error('Only the passenger on this booking can rate this trip.');
  }

  const stars = Math.trunc(input.stars);
  if (stars < 1 || stars > 5) {
    throw new Error('Please choose a star rating from 1 to 5.');
  }

  const cleanPassengerName = toSafeDisplayName(
    input.passengerDisplayName,
    booking.passengerDisplayName || 'Passenger',
  );
  const cleanComment = (input.comment ?? '').trim().slice(0, 240);
  const notifId = crypto.randomUUID();
  const path = `driverRatings/${booking.id}`;

  try {
    await runTransaction(db, async (tx) => {
      const bookingRef = doc(db, 'bookings', booking.id);
      const ratingRef = doc(db, 'driverRatings', booking.id);
      const statsRef = doc(db, 'driverPublicStats', booking.driverUid);
      const notifRef = doc(db, 'notifications', notifId);

      const [bookingSnap, ratingSnap, statsSnap] = await Promise.all([
        tx.get(bookingRef),
        tx.get(ratingRef),
        tx.get(statsRef),
      ]);

      if (!bookingSnap.exists()) {
        throw new Error('Booking record was not found.');
      }
      const freshBooking = bookingSnap.data() as BookingDoc;
      if (freshBooking.status !== 'completed') {
        throw new Error('You can rate the driver once the ride is completed.');
      }
      if (ratingSnap.exists() || typeof freshBooking.ratingStars === 'number') {
        throw new Error('You have already rated this completed ride.');
      }

      const prevStats = statsSnap.exists()
        ? (statsSnap.data() as DriverPublicStatsDoc)
        : null;
      const nextTotal = (prevStats?.ratingTotal ?? 0) + stars;
      const nextCount = (prevStats?.ratingCount ?? 0) + 1;
      const nextCompleted = (prevStats?.completedRidesCount ?? 0) + 1;
      const nextAverage = roundRatingAverage(nextTotal, nextCount);

      tx.set(ratingRef, {
        id: booking.id,
        bookingId: booking.id,
        tripId: freshBooking.tripId,
        driverUid: freshBooking.driverUid,
        passengerUid: input.passengerUid,
        passengerDisplayName: cleanPassengerName,
        arrivedSafely: input.arrivedSafely,
        stars,
        ...(cleanComment ? { comment: cleanComment } : {}),
        createdAt: serverTimestamp(),
      });

      if (statsSnap.exists()) {
        tx.update(statsRef, {
          ratingTotal: nextTotal,
          ratingCount: nextCount,
          ratingAverage: nextAverage,
          completedRidesCount: nextCompleted,
          lastRatingBookingId: booking.id,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(statsRef, {
          uid: freshBooking.driverUid,
          ratingTotal: stars,
          ratingCount: 1,
          ratingAverage: stars,
          completedRidesCount: 1,
          lastRatingBookingId: booking.id,
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(bookingRef, {
        arrivedSafely: input.arrivedSafely,
        ratingStars: stars,
        ...(cleanComment ? { ratingComment: cleanComment } : {}),
        updatedAt: serverTimestamp(),
      });

      tx.set(notifRef, {
        id: notifId,
        recipientUid: freshBooking.driverUid,
        actorUid: input.passengerUid,
        actorName: cleanPassengerName,
        type: 'driver_rated',
        titleEn: `New ${stars}-Star Driver Rating`,
        titleNe: `नयाँ ${stars}-स्टार चालक मूल्याङ्कन`,
        bodyEn: `${cleanPassengerName} confirmed arrival and rated you ${stars}/5 on ${freshBooking.tripSummary}.`.slice(
          0,
          240,
        ),
        bodyNe: `${cleanPassengerName} ले गन्तव्य पुगेको पुष्टि गर्दै ${freshBooking.tripSummary} मा तपाईंलाई ${stars}/५ स्टार दिनुभयो।`.slice(
          0,
          240,
        ),
        relatedTripId: freshBooking.tripId,
        relatedBookingId: booking.id,
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    const logId = crypto.randomUUID();
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: input.passengerUid,
      action: 'driver_rated',
      targetCollection: 'driverRatings',
      targetId: booking.id,
      summary: `Rated driver ${booking.driverUid} ${stars} stars (arrivedSafely=${input.arrivedSafely})`,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
