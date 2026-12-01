import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useVehicleCatalog } from '../../contexts/VehicleCatalogContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { registerDriverVehicle } from '../../services/vehicleCatalogService';

export function DriverVehiclesTab() {
  const { language, t } = useLanguage();
  const { user, driverVehicles, refreshProfiles } = useAuth();
  const { categories, brands, models, fuelTypes, isDatabaseSeeded } =
    useVehicleCatalog();

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive),
    [categories],
  );

  const [categoryId, setCategoryId] = useState<string>('');
  const [brandId, setBrandId] = useState<string>('');
  const [modelId, setModelId] = useState<string>('');
  const [fuelTypeId, setFuelTypeId] = useState<string>('');
  const [modelYear, setModelYear] = useState<number>(2023);
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [color, setColor] = useState('');
  const [totalSeatingCapacity, setTotalSeatingCapacity] = useState<number>(5);
  const [availablePassengerSeats, setAvailablePassengerSeats] = useState<number>(3);
  const [vehiclePhotoNotes, setVehiclePhotoNotes] = useState('');
  const [registrationDocRef, setRegistrationDocRef] = useState('');
  const [insurancePermitDocRef, setInsurancePermitDocRef] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (activeCategories.length > 0 && !activeCategories.some((c) => c.id === categoryId)) {
      setCategoryId(activeCategories[0].id);
    }
  }, [activeCategories, categoryId]);

  const selectedCategory = useMemo(
    () => activeCategories.find((c) => c.id === categoryId) ?? activeCategories[0],
    [activeCategories, categoryId],
  );

  const categoryBrands = useMemo(
    () => brands.filter((b) => b.isActive && b.categoryId === selectedCategory?.id),
    [brands, selectedCategory],
  );

  useEffect(() => {
    if (categoryBrands.length > 0 && !categoryBrands.some((b) => b.id === brandId)) {
      setBrandId(categoryBrands[0].id);
    } else if (categoryBrands.length === 0) {
      setBrandId('');
    }
  }, [categoryBrands, brandId]);

  const brandModels = useMemo(
    () =>
      models.filter(
        (m) =>
          m.isActive &&
          m.categoryId === selectedCategory?.id &&
          m.brandId === brandId,
      ),
    [models, selectedCategory, brandId],
  );

  useEffect(() => {
    if (brandModels.length > 0 && !brandModels.some((m) => m.id === modelId)) {
      const first = brandModels[0];
      setModelId(first.id);
      setTotalSeatingCapacity(first.defaultTotalSeats);
      setAvailablePassengerSeats(
        Math.max(1, Math.min(first.defaultTotalSeats - 1, selectedCategory?.maxLegalSeatsCap ?? 4)),
      );
    } else if (brandModels.length === 0) {
      setModelId('');
    }
  }, [brandModels, modelId, selectedCategory]);

  const selectedModel = useMemo(
    () => brandModels.find((m) => m.id === modelId),
    [brandModels, modelId],
  );

  const availableFuelOptions = useMemo(() => {
    if (!selectedCategory) return [];
    const allowedByCategory = new Set(selectedCategory.allowedFuelTypeIds);
    const allowedByModel = selectedModel
      ? new Set(selectedModel.supportedFuelTypeIds)
      : allowedByCategory;

    return fuelTypes.filter(
      (f) => f.isActive && allowedByCategory.has(f.id) && allowedByModel.has(f.id),
    );
  }, [fuelTypes, selectedCategory, selectedModel]);

  useEffect(() => {
    if (
      availableFuelOptions.length > 0 &&
      !availableFuelOptions.some((f) => f.id === fuelTypeId)
    ) {
      setFuelTypeId(availableFuelOptions[0].id);
    } else if (availableFuelOptions.length === 0) {
      setFuelTypeId('');
    }
  }, [availableFuelOptions, fuelTypeId]);

  const handleModelChange = (nextModelId: string) => {
    setModelId(nextModelId);
    const matched = brandModels.find((m) => m.id === nextModelId);
    if (matched && selectedCategory) {
      setTotalSeatingCapacity(matched.defaultTotalSeats);
      setAvailablePassengerSeats(
        Math.max(1, Math.min(matched.defaultTotalSeats - 1, selectedCategory.maxLegalSeatsCap)),
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !selectedCategory || !brandId || !modelId || !fuelTypeId) return;
    setFeedback(null);
    setSubmitting(true);

    try {
      await registerDriverVehicle(user.uid, {
        categoryId: selectedCategory.id,
        brandId,
        modelId,
        fuelTypeId,
        modelYear,
        registrationNumber,
        color,
        totalSeatingCapacity,
        availablePassengerSeats,
        vehiclePhotoNotes,
        registrationDocRef,
        insurancePermitDocRef,
        maxCategoryLegalSeats: selectedCategory.maxLegalSeatsCap,
      });
      await refreshProfiles();
      setRegistrationNumber('');
      setColor('');
      setVehiclePhotoNotes('');
      setRegistrationDocRef('');
      setInsurancePermitDocRef('');
      setFeedback({ type: 'success', message: t.vehicleMgmt.savedMsg });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to register vehicle.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryLabel = (id: string) => {
    const found = categories.find((c) => c.id === id);
    if (!found) return id;
    return language === 'ne' ? found.nameNe : found.nameEn;
  };

  const getBrandName = (id: string) => brands.find((b) => b.id === id)?.name ?? id;
  const getModelName = (id: string) => models.find((m) => m.id === id)?.name ?? id;
  const getFuelLabel = (id: string) => {
    const found = fuelTypes.find((f) => f.id === id);
    if (!found) return id;
    return language === 'ne' ? found.nameNe : found.nameEn;
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h3 className="font-display text-lg font-bold text-slate-900">
          {t.vehicleMgmt.heading}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {t.vehicleMgmt.subheading}
        </p>
      </div>

      {!isDatabaseSeeded ? (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{t.vehicleMgmt.needSeedNotice}</span>
        </div>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`md:col-span-2 lg:col-span-3 p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {feedback.type === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {selectedCategory && !selectedCategory.legalApproved && (
            <div className="md:col-span-2 lg:col-span-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              {t.vehicleMgmt.legalNotApprovedWarn}
            </div>
          )}

          <div>
            <label
              htmlFor="veh-category"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.categoryLabel}
            </label>
            <select
              id="veh-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
            >
              {activeCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'ne' ? c.nameNe : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="veh-brand"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.brandLabel}
            </label>
            <select
              id="veh-brand"
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              disabled={categoryBrands.length === 0}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 disabled:bg-slate-100"
            >
              {categoryBrands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="veh-model"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.modelLabel}
            </label>
            <select
              id="veh-model"
              value={modelId}
              onChange={(e) => handleModelChange(e.target.value)}
              disabled={brandModels.length === 0}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 disabled:bg-slate-100"
            >
              {brandModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="veh-fuel"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.fuelLabel}
            </label>
            <select
              id="veh-fuel"
              value={fuelTypeId}
              onChange={(e) => setFuelTypeId(e.target.value)}
              disabled={availableFuelOptions.length === 0}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 disabled:bg-slate-100"
            >
              {availableFuelOptions.map((f) => (
                <option key={f.id} value={f.id}>
                  {language === 'ne' ? f.nameNe : f.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="veh-year"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.yearLabel}
            </label>
            <input
              id="veh-year"
              type="number"
              min={1990}
              max={2027}
              required
              value={modelYear}
              onChange={(e) => setModelYear(Number(e.target.value))}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="veh-reg"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.regNumberLabel}
            </label>
            <input
              id="veh-reg"
              type="text"
              required
              maxLength={32}
              placeholder="Lu 2 Cha 1234"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono"
            />
          </div>

          <div>
            <label
              htmlFor="veh-color"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.colorLabel}
            </label>
            <input
              id="veh-color"
              type="text"
              required
              maxLength={40}
              placeholder="Silver"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="veh-total-seats"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.totalSeatsLabel}
            </label>
            <input
              id="veh-total-seats"
              type="number"
              min={2}
              max={15}
              required
              value={totalSeatingCapacity}
              onChange={(e) => setTotalSeatingCapacity(Number(e.target.value))}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="veh-avail-seats"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.availSeatsLabel}
            </label>
            <input
              id="veh-avail-seats"
              type="number"
              min={1}
              max={Math.min(
                totalSeatingCapacity - 1,
                selectedCategory?.maxLegalSeatsCap ?? 14,
              )}
              required
              value={availablePassengerSeats}
              onChange={(e) => setAvailablePassengerSeats(Number(e.target.value))}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="veh-reg-doc"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.regDocLabel}
            </label>
            <input
              id="veh-reg-doc"
              type="text"
              required
              maxLength={100}
              placeholder="Bluebook #BB-2081-442"
              value={registrationDocRef}
              onChange={(e) => setRegistrationDocRef(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="veh-ins-doc"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.insuranceDocLabel}
            </label>
            <input
              id="veh-ins-doc"
              type="text"
              required
              maxLength={100}
              placeholder="Third-party / Comprehensive #INS-991"
              value={insurancePermitDocRef}
              onChange={(e) => setInsurancePermitDocRef(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="veh-photos"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.vehicleMgmt.photoNotesLabel}
            </label>
            <input
              id="veh-photos"
              type="text"
              required
              maxLength={240}
              placeholder="Front plate + interior seat view"
              value={vehiclePhotoNotes}
              onChange={(e) => setVehiclePhotoNotes(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3 pt-2">
            <button
              type="submit"
              disabled={submitting || !brandId || !modelId || !fuelTypeId}
              className="px-6 h-11 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {t.vehicleMgmt.submitVehicleBtn}
            </button>
          </div>
        </form>
      )}

      <div className="pt-6 border-t border-slate-200 space-y-4">
        <h4 className="text-xs font-semibold text-slate-500">
          {t.vehicleMgmt.registeredListHeading}
        </h4>
        {driverVehicles.length === 0 ? (
          <p className="text-sm text-slate-500">{t.vehicleMgmt.emptyVehicles}</p>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/50">
            {driverVehicles.map((v) => (
              <div
                key={v.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {getBrandName(v.brandId)} {getModelName(v.modelId)} ·{' '}
                    <span className="font-mono">{v.registrationNumber}</span>
                  </p>
                  <p className="text-xs text-slate-600 tabular-nums">
                    {getCategoryLabel(v.categoryId)} · {getFuelLabel(v.fuelTypeId)} ·{' '}
                    {v.modelYear} · {v.color} · {v.availablePassengerSeats}/
                    {v.totalSeatingCapacity} seats
                  </p>
                </div>
                <span className="text-xs font-semibold text-amber-800 whitespace-nowrap shrink-0">
                  {v.verificationStatus === 'verified'
                    ? t.account.statusVerified
                    : t.account.statusPendingReview}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
