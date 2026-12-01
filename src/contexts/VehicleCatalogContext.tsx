import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  SEED_FUEL_TYPES,
  SEED_VEHICLE_BRANDS,
  SEED_VEHICLE_CATEGORIES,
  SEED_VEHICLE_MODELS,
} from '../constants/vehicleCatalogSeed';
import { fetchDynamicVehicleCatalog } from '../services/vehicleCatalogService';
import type {
  FuelTypeDoc,
  VehicleBrandDoc,
  VehicleCategoryDoc,
  VehicleModelDoc,
} from '../types/domain';

interface VehicleCatalogContextValue {
  fuelTypes: FuelTypeDoc[];
  categories: VehicleCategoryDoc[];
  brands: VehicleBrandDoc[];
  models: VehicleModelDoc[];
  isDatabaseSeeded: boolean;
  loading: boolean;
  error: string | null;
  refreshCatalog: () => Promise<void>;
}

const VehicleCatalogContext = createContext<VehicleCatalogContextValue | null>(null);

export function VehicleCatalogProvider({ children }: { children: ReactNode }) {
  const [fuelTypes, setFuelTypes] = useState<FuelTypeDoc[]>(SEED_FUEL_TYPES);
  const [categories, setCategories] = useState<VehicleCategoryDoc[]>(
    SEED_VEHICLE_CATEGORIES,
  );
  const [brands, setBrands] = useState<VehicleBrandDoc[]>(SEED_VEHICLE_BRANDS);
  const [models, setModels] = useState<VehicleModelDoc[]>(SEED_VEHICLE_MODELS);
  const [isDatabaseSeeded, setIsDatabaseSeeded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDynamicVehicleCatalog();
      if (data.categories.length > 0 && data.fuelTypes.length > 0) {
        setFuelTypes(data.fuelTypes);
        setCategories(data.categories);
        setBrands(data.brands);
        setModels(data.models);
        setIsDatabaseSeeded(true);
      } else {
        setFuelTypes(SEED_FUEL_TYPES);
        setCategories(SEED_VEHICLE_CATEGORIES);
        setBrands(SEED_VEHICLE_BRANDS);
        setModels(SEED_VEHICLE_MODELS);
        setIsDatabaseSeeded(false);
      }
    } catch (err) {
      console.error('Error loading dynamic vehicle catalog:', err);
      setError('Unable to load live catalog; showing RFP reference baseline.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  return (
    <VehicleCatalogContext.Provider
      value={{
        fuelTypes,
        categories,
        brands,
        models,
        isDatabaseSeeded,
        loading,
        error,
        refreshCatalog,
      }}
    >
      {children}
    </VehicleCatalogContext.Provider>
  );
}

export function useVehicleCatalog(): VehicleCatalogContextValue {
  const ctx = useContext(VehicleCatalogContext);
  if (!ctx) {
    throw new Error('useVehicleCatalog must be used within VehicleCatalogProvider');
  }
  return ctx;
}
