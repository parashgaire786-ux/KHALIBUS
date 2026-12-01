import assert from 'node:assert/strict';
import test from 'node:test';
import { maskNepalPhone, toNepalE164 } from '../src/utils/phoneFormat';

test('toNepalE164 formats local 10-digit numbers to +977 E.164', () => {
  assert.equal(toNepalE164('9841234567'), '+9779841234567');
  assert.equal(toNepalE164('984-123-4567'), '+9779841234567');
  assert.equal(toNepalE164('+977 9841234567'), '+9779841234567');
  assert.equal(toNepalE164('9779841234567'), '+9779841234567');
  assert.equal(toNepalE164(''), '');
});

test('maskNepalPhone preserves +977 prefix and hides middle digits while keeping last 4 visible', () => {
  assert.equal(maskNepalPhone('+9779841234567'), '+977 98****4567');
  assert.equal(maskNepalPhone('9841234567'), '98****4567');
});
