export function roundRatingAverage(total: number, count: number): number {
  if (!Number.isFinite(total) || !Number.isFinite(count) || count <= 0 || total <= 0) {
    return 0;
  }
  return Math.round((total / count) * 10) / 10;
}

export function isValidStarRating(stars: number): boolean {
  return Number.isInteger(stars) && stars >= 1 && stars <= 5;
}

export function formatDriverRatingBadge(
  average: number | undefined,
  count: number | undefined,
  newDriverLabel: string,
): string {
  if (!count || count <= 0 || typeof average !== 'number' || average <= 0) {
    return newDriverLabel;
  }
  return `${average.toFixed(1)} (${count})`;
}
