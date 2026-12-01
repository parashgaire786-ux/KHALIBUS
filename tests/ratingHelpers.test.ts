import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatDriverRatingBadge,
  isValidStarRating,
  roundRatingAverage,
} from '../src/utils/ratingHelpers';

test('roundRatingAverage computes accurate 1-decimal averages and handles zero', () => {
  assert.equal(roundRatingAverage(0, 0), 0);
  assert.equal(roundRatingAverage(10, 0), 0);
  assert.equal(roundRatingAverage(14, 3), 4.7);
  assert.equal(roundRatingAverage(25, 5), 5);
  assert.equal(roundRatingAverage(9, 2), 4.5);
});

test('isValidStarRating enforces integers 1 through 5', () => {
  for (let s = 1; s <= 5; s++) {
    assert.equal(isValidStarRating(s), true);
  }
  assert.equal(isValidStarRating(0), false);
  assert.equal(isValidStarRating(6), false);
  assert.equal(isValidStarRating(4.5), false);
  assert.equal(isValidStarRating(Number.NaN), false);
});

test('formatDriverRatingBadge returns new label when unrated and formatted score when rated', () => {
  assert.equal(formatDriverRatingBadge(undefined, 0, 'New Driver'), 'New Driver');
  assert.equal(formatDriverRatingBadge(0, 0, 'नयाँ चालक'), 'नयाँ चालक');
  assert.equal(formatDriverRatingBadge(4.8, 12, 'New Driver'), '4.8 (12)');
});
