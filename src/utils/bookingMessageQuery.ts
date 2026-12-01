import type { BookingDoc } from '../types/domain';

export function getBookingMessagesRoleField(
  booking: Pick<BookingDoc, 'passengerUid' | 'driverUid'>,
  currentUid: string,
): 'passengerUid' | 'driverUid' | null {
  if (!currentUid) return null;
  if (currentUid === booking.passengerUid) return 'passengerUid';
  if (currentUid === booking.driverUid) return 'driverUid';
  return null;
}
