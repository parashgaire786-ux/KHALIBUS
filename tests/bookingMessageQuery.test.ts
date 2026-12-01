import test from 'node:test';
import assert from 'node:assert/strict';
import { getBookingMessagesRoleField } from '../src/utils/bookingMessageQuery.ts';

test('getBookingMessagesRoleField selects passengerUid for passenger, driverUid for driver, and null for outsiders', () => {
  const booking = { passengerUid: 'pax-1', driverUid: 'drv-2' };
  assert.equal(getBookingMessagesRoleField(booking, 'pax-1'), 'passengerUid');
  assert.equal(getBookingMessagesRoleField(booking, 'drv-2'), 'driverUid');
  assert.equal(getBookingMessagesRoleField(booking, 'other-3'), null);
  assert.equal(getBookingMessagesRoleField(booking, ''), null);
});
