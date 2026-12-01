import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_FUEL_TYPES,
  SEED_VEHICLE_BRANDS,
  SEED_VEHICLE_CATEGORIES,
  SEED_VEHICLE_MODELS,
} from '../src/constants/vehicleCatalogSeed';
import {
  planCatalogSeedOperations,
  type ExistingCatalogDocRecord,
} from '../src/utils/catalogSeedPlanner';

test('planCatalogSeedOperations schedules all items for create on empty collection', () => {
  const plan = planCatalogSeedOperations(
    SEED_FUEL_TYPES,
    new Map<string, ExistingCatalogDocRecord>(),
    ['id', 'nameEn', 'nameNe', 'isActive', 'sortOrder'],
  );

  assert.equal(plan.toCreate.length, SEED_FUEL_TYPES.length);
  assert.equal(plan.toRepairWithoutCreatedAtChange.length, 0);
  assert.equal(plan.skippedCount, 0);
});

test('planCatalogSeedOperations skips existing docs with createdAt and preserves admin toggles', () => {
  const existing = new Map<string, ExistingCatalogDocRecord>([
    [
      'car',
      {
        hasCreatedAt: true,
        data: {
          ...SEED_VEHICLE_CATEGORIES[0],
          legalApproved: true, // admin toggled!
          isActive: false, // admin toggled!
          createdAt: { seconds: 1700000000 },
        },
      },
    ],
  ]);

  const plan = planCatalogSeedOperations(
    SEED_VEHICLE_CATEGORIES,
    existing,
    [
      'id',
      'nameEn',
      'nameNe',
      'maxLegalSeatsCap',
      'allowedFuelTypeIds',
      'approvedRegions',
      'legalApproved',
      'legalNoteEn',
      'legalNoteNe',
      'isActive',
    ],
  );

  assert.equal(plan.toCreate.length, SEED_VEHICLE_CATEGORIES.length - 1);
  assert.equal(plan.toCreate.some((c) => c.id === 'car'), false);
  assert.equal(plan.toRepairWithoutCreatedAtChange.length, 0);
  assert.equal(plan.skippedCount, 1);
});

test('planCatalogSeedOperations repairs missing non-createdAt fields without touching createdAt', () => {
  const existing = new Map<string, ExistingCatalogDocRecord>([
    [
      'petrol',
      {
        hasCreatedAt: true,
        data: {
          id: 'petrol',
          nameEn: 'Petrol',
          // nameNe missing
          isActive: true,
          sortOrder: 1,
          createdAt: { seconds: 1700000000 },
        },
      },
    ],
  ]);

  const plan = planCatalogSeedOperations(
    SEED_FUEL_TYPES,
    existing,
    ['id', 'nameEn', 'nameNe', 'isActive', 'sortOrder'],
  );

  assert.equal(plan.toCreate.length, SEED_FUEL_TYPES.length - 1);
  assert.equal(plan.toRepairWithoutCreatedAtChange.length, 1);
  assert.equal(plan.toRepairWithoutCreatedAtChange[0]?.id, 'petrol');
  assert.deepEqual(plan.toRepairWithoutCreatedAtChange[0]?.patch, {
    nameNe: 'पेट्रोल',
  });
  assert.equal('createdAt' in (plan.toRepairWithoutCreatedAtChange[0]?.patch ?? {}), false);
});

test('all vehicle catalog seed items satisfy Firestore rule bounds and foreign keys', () => {
  const idRegex = /^[a-zA-Z0-9_-]+$/;
  const fuelIds = new Set(SEED_FUEL_TYPES.map((f) => f.id));
  const categoryIds = new Set(SEED_VEHICLE_CATEGORIES.map((c) => c.id));
  const brandIds = new Set(SEED_VEHICLE_BRANDS.map((b) => b.id));

  for (const fuel of SEED_FUEL_TYPES) {
    assert.match(fuel.id, idRegex);
    assert.ok(fuel.nameEn.length >= 2 && fuel.nameEn.length <= 60);
    assert.ok(fuel.nameNe.length >= 2 && fuel.nameNe.length <= 80);
    assert.ok(Number.isInteger(fuel.sortOrder) && fuel.sortOrder >= 0 && fuel.sortOrder <= 100);
  }

  for (const cat of SEED_VEHICLE_CATEGORIES) {
    assert.match(cat.id, idRegex);
    assert.ok(cat.nameEn.length >= 2 && cat.nameEn.length <= 80);
    assert.ok(cat.nameNe.length >= 2 && cat.nameNe.length <= 100);
    assert.ok(Number.isInteger(cat.maxLegalSeatsCap) && cat.maxLegalSeatsCap >= 1 && cat.maxLegalSeatsCap <= 14);
    assert.ok(cat.allowedFuelTypeIds.length >= 1 && cat.allowedFuelTypeIds.length <= 10);
    for (const fid of cat.allowedFuelTypeIds) {
      assert.ok(fuelIds.has(fid), `Unknown fuel ID ${fid} in category ${cat.id}`);
    }
    assert.ok(cat.approvedRegions.length <= 10);
    assert.ok(cat.legalNoteEn.length >= 2 && cat.legalNoteEn.length <= 240);
    assert.ok(cat.legalNoteNe.length >= 2 && cat.legalNoteNe.length <= 240);
  }

  for (const brand of SEED_VEHICLE_BRANDS) {
    assert.match(brand.id, idRegex);
    assert.ok(categoryIds.has(brand.categoryId), `Missing category ${brand.categoryId} for brand ${brand.id}`);
    assert.ok(brand.name.length >= 1 && brand.name.length <= 80);
  }

  for (const model of SEED_VEHICLE_MODELS) {
    assert.match(model.id, idRegex);
    assert.ok(categoryIds.has(model.categoryId), `Missing category ${model.categoryId} for model ${model.id}`);
    assert.ok(brandIds.has(model.brandId), `Missing brand ${model.brandId} for model ${model.id}`);
    assert.ok(model.supportedFuelTypeIds.length >= 1 && model.supportedFuelTypeIds.length <= 10);
    assert.ok(Number.isInteger(model.defaultTotalSeats) && model.defaultTotalSeats >= 2 && model.defaultTotalSeats <= 15);
  }
});
