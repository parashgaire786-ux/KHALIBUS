export function getTimestampMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') {
    return Number.isFinite(ts) ? ts : 0;
  }
  if (ts instanceof Date) {
    const ms = ts.getTime();
    return Number.isFinite(ms) ? ms : 0;
  }
  if (typeof ts === 'string') {
    const ms = Date.parse(ts);
    return Number.isFinite(ms) ? ms : 0;
  }
  if (typeof ts === 'object') {
    const record = ts as {
      toMillis?: () => number;
      seconds?: unknown;
      nanoseconds?: unknown;
    };
    if (typeof record.toMillis === 'function') {
      return record.toMillis();
    }
    if (typeof record.seconds === 'number' && Number.isFinite(record.seconds)) {
      const nanos =
        typeof record.nanoseconds === 'number' &&
        Number.isFinite(record.nanoseconds)
          ? record.nanoseconds
          : 0;
      return record.seconds * 1000 + Math.floor(nanos / 1_000_000);
    }
  }
  return 0;
}
