export interface CatalogSeedDocLike {
  id: string;
}

export interface ExistingCatalogDocRecord {
  hasCreatedAt: boolean;
  data: Record<string, unknown>;
}

export interface PlannedCatalogSeedOperations<T extends CatalogSeedDocLike> {
  toCreate: T[];
  toRepairWithoutCreatedAtChange: Array<{
    id: string;
    patch: Record<string, unknown>;
  }>;
  skippedCount: number;
}

/**
 * Computes idempotent Firestore write operations for vehicle catalog baseline seeding.
 * - Missing IDs are scheduled for `create` (`setDoc` with `createdAt` and `updatedAt`).
 * - Existing IDs are NEVER overwritten with a new `createdAt` (which Firestore rules reject
 *   via `incoming().createdAt == existing().createdAt`) and preserve admin toggles
 *   such as `isActive` and `legalApproved`.
 * - If an existing document already has `createdAt` and is missing any required schema key,
 *   only the missing fields are scheduled via `updateDoc` (without touching `createdAt`).
 */
export function planCatalogSeedOperations<T extends CatalogSeedDocLike>(
  seedItems: readonly T[],
  existingMap: ReadonlyMap<string, ExistingCatalogDocRecord>,
  requiredKeys: readonly string[],
): PlannedCatalogSeedOperations<T> {
  const toCreate: T[] = [];
  const toRepairWithoutCreatedAtChange: Array<{
    id: string;
    patch: Record<string, unknown>;
  }> = [];
  let skippedCount = 0;

  for (const item of seedItems) {
    const existing = existingMap.get(item.id);
    if (!existing) {
      toCreate.push(item);
      continue;
    }

    if (!existing.hasCreatedAt) {
      // Cannot safely run `updateDoc` under rules requiring `incoming().createdAt == existing().createdAt`
      // when `createdAt` is absent; skip rather than triggering permission denial.
      skippedCount += 1;
      continue;
    }

    const patch: Record<string, unknown> = {};
    const itemRecord = item as unknown as Record<string, unknown>;
    for (const key of requiredKeys) {
      if (existing.data[key] === undefined && itemRecord[key] !== undefined) {
        patch[key] = itemRecord[key];
      }
    }

    if (Object.keys(patch).length > 0) {
      toRepairWithoutCreatedAtChange.push({ id: item.id, patch });
    } else {
      skippedCount += 1;
    }
  }

  return {
    toCreate,
    toRepairWithoutCreatedAtChange,
    skippedCount,
  };
}
