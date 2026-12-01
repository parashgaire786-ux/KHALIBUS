import test from 'node:test';
import assert from 'node:assert/strict';
import { getTimestampMillis } from '../src/utils/timestamp.ts';

class MockFirestoreTimestamp {
  readonly seconds: number;
  readonly nanoseconds: number;

  constructor(seconds: number, nanoseconds = 0) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }

  toMillis(): number {
    return this.seconds * 1000 + Math.floor(this.nanoseconds / 1_000_000);
  }
}

test('getTimestampMillis preserves `this` binding when calling Firestore Timestamp.toMillis()', () => {
  const ts = new MockFirestoreTimestamp(1700000000, 500_000_000);
  assert.equal(getTimestampMillis(ts), 1700000000500);
});

test('getTimestampMillis handles plain { seconds, nanoseconds }, Date, strings, numbers, and null/undefined', () => {
  assert.equal(getTimestampMillis({ seconds: 1700000000, nanoseconds: 250_000_000 }), 1700000000250);
  assert.equal(getTimestampMillis(new Date('2026-01-01T00:00:00.000Z')), 1767225600000);
  assert.equal(getTimestampMillis('2026-01-01T00:00:00.000Z'), 1767225600000);
  assert.equal(getTimestampMillis(123456), 123456);
  assert.equal(getTimestampMillis(null), 0);
  assert.equal(getTimestampMillis(undefined), 0);
});
