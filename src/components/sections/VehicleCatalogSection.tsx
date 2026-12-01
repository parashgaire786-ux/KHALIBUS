import { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useVehicleCatalog } from '../../contexts/VehicleCatalogContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { ResilientImage } from '../ui/ResilientImage';

const VEHICLES_IMAGE_PATH =
  '/src/assets/images/nepal_small_vehicles_1794849074922.jpg';

export function VehicleCatalogSection() {
  const { language, t } = useLanguage();
  const { categories, brands, models, fuelTypes } = useVehicleCatalog();

  const [fuelFilter, setFuelFilter] = useState<string>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('car');

  const activeFuelTypes = useMemo(
    () => fuelTypes.filter((f) => f.isActive),
    [fuelTypes],
  );

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive),
    [categories],
  );

  const filteredCategories = useMemo(() => {
    if (fuelFilter === 'all') {
      return activeCategories;
    }
    return activeCategories.filter((cat) =>
      cat.allowedFuelTypeIds.includes(fuelFilter),
    );
  }, [activeCategories, fuelFilter]);

  const activeCategory =
    filteredCategories.find((cat) => cat.id === selectedCategoryId) ??
    filteredCategories[0] ??
    activeCategories[0];

  const categoryBrandsWithModels = useMemo(() => {
    if (!activeCategory) return [];
    return brands
      .filter((b) => b.isActive && b.categoryId === activeCategory.id)
      .map((brand) => ({
        brand,
        models: models.filter(
          (m) =>
            m.isActive &&
            m.categoryId === activeCategory.id &&
            m.brandId === brand.id,
        ),
      }));
  }, [activeCategory, brands, models]);

  const getFuelLabel = (fuelId: string) => {
    const found = fuelTypes.find((f) => f.id === fuelId);
    if (!found) return fuelId;
    return language === 'ne' ? found.nameNe : found.nameEn;
  };

  return (
    <section id="vehicles" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-3xl space-y-3 pb-8">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            {t.vehicles.sectionTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.vehicles.sectionLead}
          </p>
          <p className="text-sm font-medium text-red-700 pt-1">
            {t.vehicles.exclusionNotice}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pb-8">
          <span className="text-xs font-semibold text-slate-600">
            {t.vehicles.fuelFilterLabel}
          </span>
          <div
            role="group"
            aria-label={t.vehicles.fuelFilterLabel}
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            <button
              type="button"
              onClick={() => setFuelFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                fuelFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.vehicles.allFuels}
            </button>
            {activeFuelTypes.map((fuel) => (
              <button
                key={fuel.id}
                type="button"
                onClick={() => setFuelFilter(fuel.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  fuelFilter === fuel.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'ne' ? fuel.nameNe : fuel.nameEn}
              </button>
            ))}
          </div>
        </div>

        {activeCategory && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 border border-slate-200 rounded-2xl divide-y divide-slate-200 bg-slate-50/50 overflow-hidden">
              {filteredCategories.map((category, index) => {
                const isSelected = category.id === activeCategory.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(category.id)}
                    className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'hover:bg-slate-100 text-slate-900'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm sm:text-base font-semibold truncate">
                        {String(index + 1).padStart(2, '0')}.{' '}
                        {language === 'ne' ? category.nameNe : category.nameEn}
                      </p>
                      <p
                        className={`text-xs mt-0.5 truncate ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {category.allowedFuelTypeIds.map(getFuelLabel).join(' · ')}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-xs tabular-nums whitespace-nowrap shrink-0 ${
                        isSelected ? 'text-slate-200' : 'text-slate-500'
                      }`}
                    >
                      1–{category.maxLegalSeatsCap} pax
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 bg-slate-100 min-h-[220px]">
                  <ResilientImage
                    src={VEHICLES_IMAGE_PATH}
                    alt={t.vehicles.imageAlt}
                    className="w-full h-full object-cover"
                    fallbackLabel="Small Vehicles · Nepal"
                  />
                </div>

                <div className="sm:col-span-7 p-6 sm:p-8 space-y-5">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-slate-900">
                      {language === 'ne'
                        ? activeCategory.nameNe
                        : activeCategory.nameEn}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-1 tabular-nums">
                      {t.vehicles.capacityLabel}: 1–{activeCategory.maxLegalSeatsCap}{' '}
                      passenger seats
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-200">
                    <p className="text-xs font-semibold text-slate-500">
                      {t.vehicles.supportedFuelsLabel}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {activeCategory.allowedFuelTypeIds
                        .map(getFuelLabel)
                        .join(' · ')}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-200">
                    <p className="text-xs font-semibold text-slate-500">
                      {t.vehicles.legalGateLabel}
                    </p>
                    <div className="flex items-start gap-2 text-sm text-slate-700 leading-relaxed">
                      <ShieldCheck
                        className="w-4 h-4 text-red-700 shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>
                        {language === 'ne'
                          ? activeCategory.legalNoteNe
                          : activeCategory.legalNoteEn}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 bg-white border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-500 mb-4">
                  {t.vehicles.sampleBrandsLabel}
                </p>
                {categoryBrandsWithModels.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No active brands configured in this category yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {categoryBrandsWithModels.map(({ brand, models: brandModels }) => (
                      <div key={brand.id} className="py-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {brand.name}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {brandModels.length > 0
                            ? brandModels.map((m) => m.name).join(', ')
                            : 'Dynamic models pending'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
