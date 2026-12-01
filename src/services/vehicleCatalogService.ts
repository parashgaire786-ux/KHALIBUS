import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  SEED_FUEL_TYPES,
  SEED_VEHICLE_BRANDS,
  SEED_VEHICLE_CATEGORIES,
  SEED_VEHICLE_MODELS,
} from '../constants/vehicleCatalogSeed';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type {
  FuelTypeDoc,
  VehicleBrandDoc,
  VehicleCategoryDoc,
  VehicleDoc,
  VehicleModelDoc,
} from '../types/domain';
import {
  planCatalogSeedOperations,
  type ExistingCatalogDocRecord,
} from '../utils/catalogSeedPlanner';

export function slugifyCatalogId(raw: string, prefix = ''): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  const base = cleaned || 'item';
  return prefix ? `${prefix}_${base}`.slice(0, 75) : base;
}

async function writeCatalogAuditLog(params: {
  actorUid: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const logId = crypto.randomUUID();
  const path = `auditLogs/${logId}`;
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: params.actorUid,
      action: params.action.slice(0, 80),
      targetCollection: params.targetCollection.slice(0, 60),
      targetId: params.targetId.slice(0, 128),
      summary: params.summary.slice(0, 240),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkIsAdminUser(
  uid: string,
  email: string | null,
): Promise<boolean> {
  if (email === 'parashgaire052@gmail.com') {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export interface DynamicVehicleCatalogData {
  fuelTypes: FuelTypeDoc[];
  categories: VehicleCategoryDoc[];
  brands: VehicleBrandDoc[];
  models: VehicleModelDoc[];
}

export async function fetchDynamicVehicleCatalog(): Promise<DynamicVehicleCatalogData> {
  try {
    const [fuelsSnap, catsSnap, brandsSnap, modelsSnap] = await Promise.all([
      getDocs(collection(db, 'fuelTypes')),
      getDocs(collection(db, 'vehicleCategories')),
      getDocs(collection(db, 'vehicleBrands')),
      getDocs(collection(db, 'vehicleModels')),
    ]);

    const fuelTypes = fuelsSnap.docs
      .map((d) => d.data() as FuelTypeDoc)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const categories = catsSnap.docs
      .map((d) => d.data() as VehicleCategoryDoc)
      .sort((a, b) => a.nameEn.localeCompare(b.nameEn));

    const brands = brandsSnap.docs
      .map((d) => d.data() as VehicleBrandDoc)
      .sort((a, b) => a.name.localeCompare(b.name));

    const models = modelsSnap.docs
      .map((d) => d.data() as VehicleModelDoc)
      .sort((a, b) => a.name.localeCompare(b.name));

    return { fuelTypes, categories, brands, models };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'vehicleCatalog');
  }
}

export interface SeedCatalogResult {
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
}

function toExistingCatalogMap(
  docs: Array<{ id: string; data: () => Record<string, unknown> }>,
): Map<string, ExistingCatalogDocRecord> {
  const map = new Map<string, ExistingCatalogDocRecord>();
  for (const d of docs) {
    const data = d.data();
    map.set(d.id, {
      hasCreatedAt: data.createdAt !== undefined && data.createdAt !== null,
      data,
    });
  }
  return map;
}

export async function seedRfpVehicleCatalog(
  adminUid: string,
): Promise<SeedCatalogResult> {
  try {
    const [fuelsSnap, catsSnap, brandsSnap, modelsSnap] = await Promise.all([
      getDocs(collection(db, 'fuelTypes')),
      getDocs(collection(db, 'vehicleCategories')),
      getDocs(collection(db, 'vehicleBrands')),
      getDocs(collection(db, 'vehicleModels')),
    ]);

    const fuelPlan = planCatalogSeedOperations(
      SEED_FUEL_TYPES,
      toExistingCatalogMap(fuelsSnap.docs),
      ['id', 'nameEn', 'nameNe', 'isActive', 'sortOrder'],
    );
    const catPlan = planCatalogSeedOperations(
      SEED_VEHICLE_CATEGORIES,
      toExistingCatalogMap(catsSnap.docs),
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
    const brandPlan = planCatalogSeedOperations(
      SEED_VEHICLE_BRANDS,
      toExistingCatalogMap(brandsSnap.docs),
      ['id', 'categoryId', 'name', 'isActive'],
    );
    const modelPlan = planCatalogSeedOperations(
      SEED_VEHICLE_MODELS,
      toExistingCatalogMap(modelsSnap.docs),
      [
        'id',
        'categoryId',
        'brandId',
        'name',
        'supportedFuelTypeIds',
        'defaultTotalSeats',
        'isActive',
      ],
    );

    let createdCount = 0;
    let updatedCount = 0;
    const skippedCount =
      fuelPlan.skippedCount +
      catPlan.skippedCount +
      brandPlan.skippedCount +
      modelPlan.skippedCount;

    // Batch 1: fuelTypes + vehicleCategories (referenced by brands & models)
    const batch1Ops =
      fuelPlan.toCreate.length +
      fuelPlan.toRepairWithoutCreatedAtChange.length +
      catPlan.toCreate.length +
      catPlan.toRepairWithoutCreatedAtChange.length;
    if (batch1Ops > 0) {
      const batch1 = writeBatch(db);
      for (const fuel of fuelPlan.toCreate) {
        batch1.set(doc(db, 'fuelTypes', fuel.id), {
          ...fuel,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createdCount += 1;
      }
      for (const repair of fuelPlan.toRepairWithoutCreatedAtChange) {
        batch1.update(doc(db, 'fuelTypes', repair.id), {
          ...repair.patch,
          updatedAt: serverTimestamp(),
        });
        updatedCount += 1;
      }
      for (const cat of catPlan.toCreate) {
        batch1.set(doc(db, 'vehicleCategories', cat.id), {
          ...cat,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createdCount += 1;
      }
      for (const repair of catPlan.toRepairWithoutCreatedAtChange) {
        batch1.update(doc(db, 'vehicleCategories', repair.id), {
          ...repair.patch,
          updatedAt: serverTimestamp(),
        });
        updatedCount += 1;
      }
      await batch1.commit();
    }

    // Batch 2: vehicleBrands
    const batch2Ops =
      brandPlan.toCreate.length +
      brandPlan.toRepairWithoutCreatedAtChange.length;
    if (batch2Ops > 0) {
      const batch2 = writeBatch(db);
      for (const brand of brandPlan.toCreate) {
        batch2.set(doc(db, 'vehicleBrands', brand.id), {
          ...brand,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createdCount += 1;
      }
      for (const repair of brandPlan.toRepairWithoutCreatedAtChange) {
        batch2.update(doc(db, 'vehicleBrands', repair.id), {
          ...repair.patch,
          updatedAt: serverTimestamp(),
        });
        updatedCount += 1;
      }
      await batch2.commit();
    }

    // Batch 3: vehicleModels
    const batch3Ops =
      modelPlan.toCreate.length +
      modelPlan.toRepairWithoutCreatedAtChange.length;
    if (batch3Ops > 0) {
      const batch3 = writeBatch(db);
      for (const model of modelPlan.toCreate) {
        batch3.set(doc(db, 'vehicleModels', model.id), {
          ...model,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createdCount += 1;
      }
      for (const repair of modelPlan.toRepairWithoutCreatedAtChange) {
        batch3.update(doc(db, 'vehicleModels', repair.id), {
          ...repair.patch,
          updatedAt: serverTimestamp(),
        });
        updatedCount += 1;
      }
      await batch3.commit();
    }

    if (createdCount > 0 || updatedCount > 0) {
      await writeCatalogAuditLog({
        actorUid: adminUid,
        action: 'vehicle_catalog_seeded',
        targetCollection: 'vehicleCategories',
        targetId: 'rfp_baseline',
        summary: `Synced catalog: ${createdCount} created, ${updatedCount} updated, ${skippedCount} already active`,
      });
    }

    return { createdCount, updatedCount, skippedCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'vehicleCatalogSeed');
  }
}

export async function saveFuelType(
  adminUid: string,
  input: Omit<FuelTypeDoc, 'createdAt' | 'updatedAt'>,
  isExisting: boolean,
): Promise<void> {
  const path = `fuelTypes/${input.id}`;
  try {
    if (!isExisting) {
      await setDoc(doc(db, 'fuelTypes', input.id), {
        ...input,
        nameEn: input.nameEn.trim().slice(0, 60),
        nameNe: input.nameNe.trim().slice(0, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'fuelTypes', input.id), {
        nameEn: input.nameEn.trim().slice(0, 60),
        nameNe: input.nameNe.trim().slice(0, 80),
        isActive: input.isActive,
        sortOrder: input.sortOrder,
        updatedAt: serverTimestamp(),
      });
    }
    await writeCatalogAuditLog({
      actorUid: adminUid,
      action: isExisting ? 'fuel_type_updated' : 'fuel_type_created',
      targetCollection: 'fuelTypes',
      targetId: input.id,
      summary: `${input.nameEn} (active=${String(input.isActive)})`,
    });
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function saveVehicleCategory(
  adminUid: string,
  input: Omit<VehicleCategoryDoc, 'createdAt' | 'updatedAt'>,
  isExisting: boolean,
): Promise<void> {
  const path = `vehicleCategories/${input.id}`;
  const cleanPayload = {
    nameEn: input.nameEn.trim().slice(0, 80),
    nameNe: input.nameNe.trim().slice(0, 100),
    maxLegalSeatsCap: Math.max(1, Math.min(14, Math.trunc(input.maxLegalSeatsCap))),
    allowedFuelTypeIds: input.allowedFuelTypeIds.slice(0, 10),
    approvedRegions: input.approvedRegions.slice(0, 10),
    legalApproved: input.legalApproved,
    legalNoteEn: input.legalNoteEn.trim().slice(0, 240),
    legalNoteNe: input.legalNoteNe.trim().slice(0, 240),
    isActive: input.isActive,
  };

  try {
    if (!isExisting) {
      await setDoc(doc(db, 'vehicleCategories', input.id), {
        id: input.id,
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'vehicleCategories', input.id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
    await writeCatalogAuditLog({
      actorUid: adminUid,
      action: isExisting ? 'category_updated' : 'category_created',
      targetCollection: 'vehicleCategories',
      targetId: input.id,
      summary: `${cleanPayload.nameEn} · active=${String(cleanPayload.isActive)} · legalApproved=${String(cleanPayload.legalApproved)}`,
    });
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function saveVehicleBrand(
  adminUid: string,
  input: Omit<VehicleBrandDoc, 'createdAt' | 'updatedAt'>,
  isExisting: boolean,
): Promise<void> {
  const path = `vehicleBrands/${input.id}`;
  try {
    if (!isExisting) {
      await setDoc(doc(db, 'vehicleBrands', input.id), {
        ...input,
        name: input.name.trim().slice(0, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'vehicleBrands', input.id), {
        categoryId: input.categoryId,
        name: input.name.trim().slice(0, 80),
        isActive: input.isActive,
        updatedAt: serverTimestamp(),
      });
    }
    await writeCatalogAuditLog({
      actorUid: adminUid,
      action: isExisting ? 'brand_updated' : 'brand_created',
      targetCollection: 'vehicleBrands',
      targetId: input.id,
      summary: `${input.name} (${input.categoryId})`,
    });
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function saveVehicleModel(
  adminUid: string,
  input: Omit<VehicleModelDoc, 'createdAt' | 'updatedAt'>,
  isExisting: boolean,
): Promise<void> {
  const path = `vehicleModels/${input.id}`;
  const cleanSeats = Math.max(2, Math.min(15, Math.trunc(input.defaultTotalSeats)));
  try {
    if (!isExisting) {
      await setDoc(doc(db, 'vehicleModels', input.id), {
        ...input,
        name: input.name.trim().slice(0, 80),
        supportedFuelTypeIds: input.supportedFuelTypeIds.slice(0, 10),
        defaultTotalSeats: cleanSeats,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'vehicleModels', input.id), {
        categoryId: input.categoryId,
        brandId: input.brandId,
        name: input.name.trim().slice(0, 80),
        supportedFuelTypeIds: input.supportedFuelTypeIds.slice(0, 10),
        defaultTotalSeats: cleanSeats,
        isActive: input.isActive,
        updatedAt: serverTimestamp(),
      });
    }
    await writeCatalogAuditLog({
      actorUid: adminUid,
      action: isExisting ? 'model_updated' : 'model_created',
      targetCollection: 'vehicleModels',
      targetId: input.id,
      summary: `${input.name} (${input.brandId})`,
    });
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function getDriverVehicles(ownerUid: string): Promise<VehicleDoc[]> {
  const path = 'vehicles';
  try {
    const q = query(collection(db, 'vehicles'), where('ownerUid', '==', ownerUid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as VehicleDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface RegisterVehicleInput {
  categoryId: string;
  brandId: string;
  modelId: string;
  fuelTypeId: string;
  vehicleName?: string;
  modelYear: number;
  registrationNumber: string;
  color: string;
  totalSeatingCapacity: number;
  availablePassengerSeats: number;
  vehiclePhotoNotes: string;
  vehiclePhotoDataUrl?: string;
  registrationDocRef: string;
  insurancePermitDocRef: string;
  maxCategoryLegalSeats: number;
}

export async function registerDriverVehicle(
  ownerUid: string,
  input: RegisterVehicleInput,
): Promise<VehicleDoc> {
  const vehicleId = crypto.randomUUID();
  const path = `vehicles/${vehicleId}`;

  const totalSeats = Math.trunc(input.totalSeatingCapacity);
  const availSeats = Math.trunc(input.availablePassengerSeats);

  if (availSeats < 1 || availSeats >= totalSeats) {
    throw new Error(
      'Available passenger seats must be at least 1 and strictly less than total seating capacity (driver seat excluded).',
    );
  }
  if (availSeats > input.maxCategoryLegalSeats) {
    throw new Error(
      `Available passenger seats cannot exceed the legal category limit (${input.maxCategoryLegalSeats}).`,
    );
  }

  const cleanReg = input.registrationNumber.trim().slice(0, 32);
  if (cleanReg.length < 4) {
    throw new Error('Vehicle registration number must be at least 4 characters.');
  }

  const cleanPhoto = (input.vehiclePhotoDataUrl ?? '').trim();
  const cleanVehicleName = (input.vehicleName ?? '').trim().slice(0, 80);

  const docPayload: Omit<VehicleDoc, 'createdAt' | 'updatedAt'> = {
    id: vehicleId,
    ownerUid,
    categoryId: input.categoryId,
    brandId: input.brandId,
    modelId: input.modelId,
    fuelTypeId: input.fuelTypeId,
    ...(cleanVehicleName ? { vehicleName: cleanVehicleName } : {}),
    modelYear: Math.max(1990, Math.min(2027, Math.trunc(input.modelYear))),
    registrationNumber: cleanReg,
    color: input.color.trim().slice(0, 40) || 'Standard',
    totalSeatingCapacity: totalSeats,
    availablePassengerSeats: availSeats,
    vehiclePhotoNotes:
      input.vehiclePhotoNotes.trim().slice(0, 240) || 'Vehicle photo with number plate',
    ...(cleanPhoto ? { vehiclePhotoDataUrl: cleanPhoto } : {}),
    registrationDocRef:
      input.registrationDocRef.trim().slice(0, 100) || 'Provided by driver',
    insurancePermitDocRef:
      input.insurancePermitDocRef.trim().slice(0, 100) || 'Provided by driver',
    verificationStatus: 'pending_review',
  };

  try {
    await setDoc(doc(db, 'vehicles', vehicleId), {
      ...docPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await writeCatalogAuditLog({
      actorUid: ownerUid,
      action: 'vehicle_registered',
      targetCollection: 'vehicles',
      targetId: vehicleId,
      summary: `Registered ${cleanReg} (${input.categoryId}) · ${availSeats} seats · pending_review`,
    });

    return docPayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
