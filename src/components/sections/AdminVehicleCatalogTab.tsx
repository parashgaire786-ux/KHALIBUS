import { useState, type FormEvent } from 'react';
import { CheckCircle2, Database } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useVehicleCatalog } from '../../contexts/VehicleCatalogContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { NEPAL_PROVINCES } from '../../services/profileService';
import {
  saveFuelType,
  saveVehicleBrand,
  saveVehicleCategory,
  saveVehicleModel,
  seedRfpVehicleCatalog,
  slugifyCatalogId,
} from '../../services/vehicleCatalogService';

type AdminSubTab = 'categories' | 'brands' | 'models' | 'fuels';

export function AdminVehicleCatalogTab() {
  const { language, t } = useLanguage();
  const { user, isAdmin } = useAuth();
  const {
    categories,
    brands,
    models,
    fuelTypes,
    isDatabaseSeeded,
    refreshCatalog,
  } = useVehicleCatalog();

  const [subTab, setSubTab] = useState<AdminSubTab>('categories');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add Category state
  const [catNameEn, setCatNameEn] = useState('');
  const [catNameNe, setCatNameNe] = useState('');
  const [catMaxSeats, setCatMaxSeats] = useState(4);
  const [catNoteEn, setCatNoteEn] = useState('');
  const [catNoteNe, setCatNoteNe] = useState('');
  const [catFuels, setCatFuels] = useState<string[]>(['petrol', 'ev']);
  const [catRegions, setCatRegions] = useState<string[]>(['Bagmati', 'Lumbini']);

  // Add Brand state
  const [brandCategoryId, setBrandCategoryId] = useState('car');
  const [brandName, setBrandName] = useState('');

  // Add Model state
  const [modelCategoryId, setModelCategoryId] = useState('car');
  const [modelBrandId, setModelBrandId] = useState('car_toyota');
  const [modelName, setModelName] = useState('');
  const [modelSeats, setModelSeats] = useState(5);
  const [modelFuels, setModelFuels] = useState<string[]>(['petrol']);

  // Add Fuel state
  const [fuelNameEn, setFuelNameEn] = useState('');
  const [fuelNameNe, setFuelNameNe] = useState('');

  if (!user || !isAdmin) {
    return null;
  }

  const handleSeed = async () => {
    setBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const result = await seedRfpVehicleCatalog(user.uid);
      await refreshCatalog();
      if (result.createdCount === 0 && result.updatedCount === 0) {
        setStatusMsg(
          language === 'ne'
            ? `सवारी सूची पहिले नै Firestore मा अद्यावधिक छ (${result.skippedCount} वस्तु सक्रिय)।`
            : `Firestore catalog is already up to date (${result.skippedCount} items active).`,
        );
      } else {
        setStatusMsg(
          `${t.adminCatalog.seedSuccess} (+${result.createdCount} / ~${result.updatedCount})`,
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to initialize catalog.');
    } finally {
      setBusy(false);
    }
  };

  const toggleCategoryActive = async (categoryId: string) => {
    const target = categories.find((c) => c.id === categoryId);
    if (!target) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveVehicleCategory(
        user.uid,
        { ...target, isActive: !target.isActive },
        isDatabaseSeeded,
      );
      await refreshCatalog();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const toggleCategoryLegal = async (categoryId: string) => {
    const target = categories.find((c) => c.id === categoryId);
    if (!target) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveVehicleCategory(
        user.uid,
        { ...target, legalApproved: !target.legalApproved },
        isDatabaseSeeded,
      );
      await refreshCatalog();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!isDatabaseSeeded) {
      setErrorMsg(t.vehicleMgmt.needSeedNotice);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const id = slugifyCatalogId(catNameEn);
      await saveVehicleCategory(
        user.uid,
        {
          id,
          nameEn: catNameEn,
          nameNe: catNameNe || catNameEn,
          maxLegalSeatsCap: catMaxSeats,
          allowedFuelTypeIds: catFuels.length > 0 ? catFuels : ['petrol'],
          approvedRegions: catRegions,
          legalApproved: false,
          legalNoteEn: catNoteEn || 'Subject to legal and regional verification.',
          legalNoteNe: catNoteNe || 'कानूनी तथा प्रादेशिक जाँच आवश्यक।',
          isActive: true,
        },
        false,
      );
      await refreshCatalog();
      setCatNameEn('');
      setCatNameNe('');
      setCatNoteEn('');
      setCatNoteNe('');
      setStatusMsg(`Added category: ${catNameEn}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add category.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddBrand = async (e: FormEvent) => {
    e.preventDefault();
    if (!isDatabaseSeeded) {
      setErrorMsg(t.vehicleMgmt.needSeedNotice);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const id = slugifyCatalogId(brandName, brandCategoryId);
      await saveVehicleBrand(
        user.uid,
        {
          id,
          categoryId: brandCategoryId,
          name: brandName,
          isActive: true,
        },
        false,
      );
      await refreshCatalog();
      setBrandName('');
      setStatusMsg(`Added brand: ${brandName}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add brand.');
    } finally {
      setBusy(false);
    }
  };

  const toggleBrandActive = async (brandId: string) => {
    const target = brands.find((b) => b.id === brandId);
    if (!target) return;
    setBusy(true);
    try {
      await saveVehicleBrand(
        user.uid,
        { ...target, isActive: !target.isActive },
        true,
      );
      await refreshCatalog();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddModel = async (e: FormEvent) => {
    e.preventDefault();
    if (!isDatabaseSeeded) {
      setErrorMsg(t.vehicleMgmt.needSeedNotice);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const id = slugifyCatalogId(modelName, modelBrandId);
      await saveVehicleModel(
        user.uid,
        {
          id,
          categoryId: modelCategoryId,
          brandId: modelBrandId,
          name: modelName,
          supportedFuelTypeIds: modelFuels.length > 0 ? modelFuels : ['petrol'],
          defaultTotalSeats: modelSeats,
          isActive: true,
        },
        false,
      );
      await refreshCatalog();
      setModelName('');
      setStatusMsg(`Added model: ${modelName}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add model.');
    } finally {
      setBusy(false);
    }
  };

  const toggleModelActive = async (modelId: string) => {
    const target = models.find((m) => m.id === modelId);
    if (!target) return;
    setBusy(true);
    try {
      await saveVehicleModel(
        user.uid,
        { ...target, isActive: !target.isActive },
        true,
      );
      await refreshCatalog();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddFuel = async (e: FormEvent) => {
    e.preventDefault();
    if (!isDatabaseSeeded) {
      setErrorMsg(t.vehicleMgmt.needSeedNotice);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const id = slugifyCatalogId(fuelNameEn);
      await saveFuelType(
        user.uid,
        {
          id,
          nameEn: fuelNameEn,
          nameNe: fuelNameNe || fuelNameEn,
          isActive: true,
          sortOrder: fuelTypes.length + 1,
        },
        false,
      );
      await refreshCatalog();
      setFuelNameEn('');
      setFuelNameNe('');
      setStatusMsg(`Added fuel type: ${fuelNameEn}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add fuel type.');
    } finally {
      setBusy(false);
    }
  };

  const toggleFuelActive = async (fuelId: string) => {
    const target = fuelTypes.find((f) => f.id === fuelId);
    if (!target) return;
    setBusy(true);
    try {
      await saveFuelType(
        user.uid,
        { ...target, isActive: !target.isActive },
        true,
      );
      await refreshCatalog();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const filteredBrandsForModelForm = brands.filter(
    (b) => b.categoryId === modelCategoryId,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {t.adminCatalog.heading}
          </h3>
          <p className="text-sm text-slate-600">{t.adminCatalog.subheading}</p>
          <p className="text-xs font-medium text-slate-500 pt-1">
            {isDatabaseSeeded
              ? `${t.adminCatalog.seededStatus} · ${categories.length} categories · ${brands.length} brands · ${models.length} models`
              : t.adminCatalog.notSeededStatus}
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleSeed()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          <Database className="w-4 h-4" aria-hidden="true" />
          <span>{t.adminCatalog.seedBtn}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900">
          {errorMsg}
        </div>
      )}

      <div
        role="tablist"
        aria-label="Admin catalog entities"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
      >
        {(
          [
            { id: 'categories', label: t.adminCatalog.subtabCategories },
            { id: 'brands', label: t.adminCatalog.subtabBrands },
            { id: 'models', label: t.adminCatalog.subtabModels },
            { id: 'fuels', label: t.adminCatalog.subtabFuels },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {language === 'ne' ? cat.nameNe : cat.nameEn}{' '}
                    <span className="font-mono text-xs text-slate-500">
                      (max {cat.maxLegalSeatsCap} pax)
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {cat.isActive ? t.adminCatalog.activeLabel : t.adminCatalog.inactiveLabel} ·{' '}
                    {cat.legalApproved
                      ? t.adminCatalog.legalApprovedLabel
                      : t.adminCatalog.legalPendingLabel}{' '}
                    · {cat.approvedRegions.length > 0 ? cat.approvedRegions.join(', ') : 'No regions'}
                  </p>
                </div>

                {isDatabaseSeeded && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void toggleCategoryActive(cat.id)}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                    >
                      {t.adminCatalog.toggleActiveBtn}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void toggleCategoryLegal(cat.id)}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                    >
                      {t.adminCatalog.toggleLegalBtn}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => void handleAddCategory(e)}
            className="lg:col-span-5 p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
          >
            <h4 className="font-display text-sm font-bold text-slate-900">
              {t.adminCatalog.addCategoryHeading}
            </h4>
            <input
              type="text"
              required
              placeholder="Category Name (English)"
              value={catNameEn}
              onChange={(e) => setCatNameEn(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Category Name (नेपाली)"
              value={catNameNe}
              onChange={(e) => setCatNameNe(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="number"
              min={1}
              max={14}
              required
              value={catMaxSeats}
              onChange={(e) => setCatMaxSeats(Number(e.target.value))}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
            />
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">
                Allowed Fuels
              </span>
              <div className="flex flex-wrap gap-2">
                {fuelTypes.map((f) => {
                  const checked = catFuels.includes(f.id);
                  return (
                    <label key={f.id} className="inline-flex items-center gap-1.5 text-xs">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCatFuels((prev) =>
                            checked ? prev.filter((id) => id !== f.id) : [...prev, f.id],
                          )
                        }
                      />
                      <span>{f.nameEn}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">
                Approved Regions
              </span>
              <div className="flex flex-wrap gap-2">
                {NEPAL_PROVINCES.map((prov) => {
                  const checked = catRegions.includes(prov);
                  return (
                    <label key={prov} className="inline-flex items-center gap-1.5 text-xs">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCatRegions((prev) =>
                            checked ? prev.filter((p) => p !== prov) : [...prev, prov],
                          )
                        }
                      />
                      <span>{prov}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full h-10 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 cursor-pointer"
            >
              {t.adminCatalog.saveItemBtn}
            </button>
          </form>
        </div>
      )}

      {subTab === 'brands' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden max-h-[420px] overflow-y-auto">
            {brands.map((brand) => (
              <div
                key={brand.id}
                className="p-3.5 bg-white flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{brand.name}</p>
                  <p className="text-xs text-slate-500">
                    {brand.categoryId} ·{' '}
                    {brand.isActive ? t.adminCatalog.activeLabel : t.adminCatalog.inactiveLabel}
                  </p>
                </div>
                {isDatabaseSeeded && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void toggleBrandActive(brand.id)}
                    className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                  >
                    {t.adminCatalog.toggleActiveBtn}
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => void handleAddBrand(e)}
            className="lg:col-span-5 p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
          >
            <h4 className="font-display text-sm font-bold text-slate-900">
              {t.adminCatalog.addBrandHeading}
            </h4>
            <select
              value={brandCategoryId}
              onChange={(e) => setBrandCategoryId(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Brand Name (e.g., Changan)"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full h-10 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 cursor-pointer"
            >
              {t.adminCatalog.saveItemBtn}
            </button>
          </form>
        </div>
      )}

      {subTab === 'models' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden max-h-[420px] overflow-y-auto">
            {models.map((model) => (
              <div
                key={model.id}
                className="p-3.5 bg-white flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{model.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {model.brandId} · {model.supportedFuelTypeIds.join(', ')} ·{' '}
                    {model.defaultTotalSeats} seats ·{' '}
                    {model.isActive ? t.adminCatalog.activeLabel : t.adminCatalog.inactiveLabel}
                  </p>
                </div>
                {isDatabaseSeeded && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void toggleModelActive(model.id)}
                    className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                  >
                    {t.adminCatalog.toggleActiveBtn}
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => void handleAddModel(e)}
            className="lg:col-span-5 p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
          >
            <h4 className="font-display text-sm font-bold text-slate-900">
              {t.adminCatalog.addModelHeading}
            </h4>
            <select
              value={modelCategoryId}
              onChange={(e) => {
                const nextCat = e.target.value;
                setModelCategoryId(nextCat);
                const firstBrand = brands.find((b) => b.categoryId === nextCat);
                setModelBrandId(firstBrand?.id ?? '');
              }}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
            <select
              value={modelBrandId}
              onChange={(e) => setModelBrandId(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            >
              {filteredBrandsForModelForm.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Model Name (e.g., Omoda E5)"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="number"
              min={2}
              max={15}
              required
              value={modelSeats}
              onChange={(e) => setModelSeats(Number(e.target.value))}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
            />
            <div className="flex flex-wrap gap-2">
              {fuelTypes.map((f) => {
                const checked = modelFuels.includes(f.id);
                return (
                  <label key={f.id} className="inline-flex items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setModelFuels((prev) =>
                          checked ? prev.filter((id) => id !== f.id) : [...prev, f.id],
                        )
                      }
                    />
                    <span>{f.nameEn}</span>
                  </label>
                );
              })}
            </div>
            <button
              type="submit"
              disabled={busy || !modelBrandId}
              className="w-full h-10 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 cursor-pointer"
            >
              {t.adminCatalog.saveItemBtn}
            </button>
          </form>
        </div>
      )}

      {subTab === 'fuels' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
            {fuelTypes.map((fuel) => (
              <div
                key={fuel.id}
                className="p-3.5 bg-white flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {fuel.nameEn} / {fuel.nameNe}
                  </p>
                  <p className="text-xs text-slate-500">
                    {fuel.isActive ? t.adminCatalog.activeLabel : t.adminCatalog.inactiveLabel}
                  </p>
                </div>
                {isDatabaseSeeded && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void toggleFuelActive(fuel.id)}
                    className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                  >
                    {t.adminCatalog.toggleActiveBtn}
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => void handleAddFuel(e)}
            className="lg:col-span-5 p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
          >
            <h4 className="font-display text-sm font-bold text-slate-900">
              {t.adminCatalog.addFuelHeading}
            </h4>
            <input
              type="text"
              required
              placeholder="Fuel Name (English)"
              value={fuelNameEn}
              onChange={(e) => setFuelNameEn(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Fuel Name (नेपाली)"
              value={fuelNameNe}
              onChange={(e) => setFuelNameNe(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full h-10 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 cursor-pointer"
            >
              {t.adminCatalog.saveItemBtn}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
