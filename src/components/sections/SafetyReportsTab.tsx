import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { submitSafetyReport } from '../../services/adminAndSafetyService';
import type {
  SafetyReportCategory,
  SafetyReportStatus,
} from '../../types/domain';

export interface SafetyPrefillContext {
  tripId?: string;
  bookingId?: string;
  defaultRole?: 'passenger' | 'driver';
}

interface SafetyReportsTabProps {
  prefillContext?: SafetyPrefillContext | null;
  onClearPrefill?: () => void;
}

function formatFirestoreDate(ts: unknown): string {
  if (
    ts &&
    typeof ts === 'object' &&
    'toDate' in ts &&
    typeof (ts as { toDate?: () => Date }).toDate === 'function'
  ) {
    const d = (ts as { toDate: () => Date }).toDate();
    return d.toLocaleString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Just now';
}

export function SafetyReportsTab({
  prefillContext,
  onClearPrefill,
}: SafetyReportsTabProps) {
  const { t } = useLanguage();
  const {
    user,
    userAccount,
    passengerBookings,
    driverBookings,
    driverTrips,
    userSafetyReports,
    refreshProfiles,
  } = useAuth();

  const [reporterRole, setReporterRole] = useState<'passenger' | 'driver'>(
    prefillContext?.defaultRole ?? 'passenger',
  );
  const [category, setCategory] = useState<SafetyReportCategory>('sos_emergency');
  const [selectedContextKey, setSelectedContextKey] = useState<string>('');
  const [locationNote, setLocationNote] = useState('');
  const [description, setDescription] = useState('');
  const [includeEmergencyContact, setIncludeEmergencyContact] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const contextOptions = useMemo(() => {
    const items: Array<{ key: string; label: string; tripId: string; bookingId?: string }> = [];

    for (const b of passengerBookings) {
      items.push({
        key: `booking:${b.id}`,
        label: `Booking: ${b.tripSummary} (${b.pickupPoint} → ${b.dropoffPoint})`,
        tripId: b.tripId,
        bookingId: b.id,
      });
    }
    for (const b of driverBookings) {
      if (!items.some((x) => x.bookingId === b.id)) {
        items.push({
          key: `booking:${b.id}`,
          label: `Driver Booking: ${b.passengerDisplayName} · ${b.tripSummary}`,
          tripId: b.tripId,
          bookingId: b.id,
        });
      }
    }
    for (const tr of driverTrips) {
      items.push({
        key: `trip:${tr.id}`,
        label: `Trip: ${tr.origin} → ${tr.destination} (${tr.departureDate})`,
        tripId: tr.id,
      });
    }
    return items;
  }, [passengerBookings, driverBookings, driverTrips]);

  useEffect(() => {
    if (!prefillContext) return;
    if (prefillContext.defaultRole) {
      setReporterRole(prefillContext.defaultRole);
    }
    if (prefillContext.bookingId) {
      setSelectedContextKey(`booking:${prefillContext.bookingId}`);
    } else if (prefillContext.tripId) {
      setSelectedContextKey(`trip:${prefillContext.tripId}`);
    }
  }, [prefillContext]);

  const emergencyContactSummary = useMemo(() => {
    const name = userAccount?.emergencyContactName?.trim() ?? '';
    const phone = userAccount?.emergencyContactPhone?.trim() ?? '';
    if (!name && !phone) return '';
    return [name, phone].filter(Boolean).join(' · ').slice(0, 140);
  }, [userAccount]);

  const getCategoryLabel = (cat: SafetyReportCategory): string => {
    switch (cat) {
      case 'sos_emergency':
        return t.safetyReports.catSosEmergency;
      case 'driver_conduct':
        return t.safetyReports.catDriverConduct;
      case 'passenger_conduct':
        return t.safetyReports.catPassengerConduct;
      case 'vehicle_safety':
        return t.safetyReports.catVehicleSafety;
      case 'route_deviation':
        return t.safetyReports.catRouteDeviation;
      case 'other':
        return t.safetyReports.catOther;
    }
  };

  const getStatusLabel = (status: SafetyReportStatus): string => {
    switch (status) {
      case 'open':
        return t.safetyReports.statusOpen;
      case 'investigating':
        return t.safetyReports.statusInvestigating;
      case 'resolved':
        return t.safetyReports.statusResolved;
      case 'dismissed':
        return t.safetyReports.statusDismissed;
    }
  };

  const getStatusToneClass = (status: SafetyReportStatus): string => {
    switch (status) {
      case 'resolved':
        return 'text-emerald-800';
      case 'investigating':
        return 'text-amber-800';
      case 'open':
        return 'text-red-700';
      case 'dismissed':
        return 'text-slate-500';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    if (description.trim().length < 10) {
      setFeedback({
        type: 'error',
        message: 'Please enter at least 10 characters describing the incident or SOS situation.',
      });
      return;
    }

    const matchedOption = contextOptions.find((x) => x.key === selectedContextKey);
    const resolvedTripId = matchedOption?.tripId ?? prefillContext?.tripId;
    const resolvedBookingId = matchedOption?.bookingId ?? prefillContext?.bookingId;

    const reporterName =
      userAccount?.fullName?.trim() || user.displayName?.trim() || 'User';

    setSubmitting(true);
    try {
      await submitSafetyReport({
        reporterUid: user.uid,
        reporterName,
        reporterRole,
        category,
        relatedTripId: resolvedTripId,
        relatedBookingId: resolvedBookingId,
        locationNote,
        description,
        emergencyContactNote: includeEmergencyContact
          ? emergencyContactSummary
          : undefined,
      });

      setLocationNote('');
      setDescription('');
      setSelectedContextKey('');
      onClearPrefill?.();
      await refreshProfiles();
      setFeedback({ type: 'success', message: t.safetyReports.submittedMsg });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Could not record safety report.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-red-700">
          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          <span className="text-xs font-semibold">SOS & Safety Escalation</span>
        </div>
        <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
          {t.safetyReports.heading}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
          {t.safetyReports.subheading}
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.type === 'success' && (
            <CheckCircle2
              className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {prefillContext && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-medium text-amber-900">
            {t.safetyReports.prefillBanner}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedContextKey('');
              onClearPrefill?.();
            }}
            className="text-xs font-semibold text-amber-900 underline hover:text-amber-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.safetyReports.clearPrefillBtn}
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">
            {t.safetyReports.reporterRoleLabel}
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            {(
              [
                { id: 'passenger', label: t.safetyReports.rolePassenger },
                { id: 'driver', label: t.safetyReports.roleDriver },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReporterRole(opt.id)}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  reporterRole === opt.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="safety-category"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.safetyReports.categoryLabel}
          </label>
          <select
            id="safety-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as SafetyReportCategory)}
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          >
            <option value="sos_emergency">{t.safetyReports.catSosEmergency}</option>
            <option value="driver_conduct">{t.safetyReports.catDriverConduct}</option>
            <option value="passenger_conduct">{t.safetyReports.catPassengerConduct}</option>
            <option value="vehicle_safety">{t.safetyReports.catVehicleSafety}</option>
            <option value="route_deviation">{t.safetyReports.catRouteDeviation}</option>
            <option value="other">{t.safetyReports.catOther}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="safety-context"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.safetyReports.relatedContextLabel}
          </label>
          <select
            id="safety-context"
            value={selectedContextKey}
            onChange={(e) => setSelectedContextKey(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          >
            <option value="">{t.safetyReports.relatedContextNone}</option>
            {contextOptions.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="safety-location"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.safetyReports.locationLabel}
          </label>
          <input
            id="safety-location"
            type="text"
            maxLength={140}
            placeholder={t.safetyReports.locationPlaceholder}
            value={locationNote}
            onChange={(e) => setLocationNote(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          />
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="safety-description"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            {t.safetyReports.descriptionLabel}
          </label>
          <textarea
            id="safety-description"
            required
            minLength={10}
            maxLength={500}
            rows={3}
            placeholder={t.safetyReports.descriptionPlaceholder}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          />
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {description.trim().length} / 500
          </p>
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeEmergencyContact}
              disabled={!emergencyContactSummary}
              onChange={(e) => setIncludeEmergencyContact(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-red-700 focus:ring-red-700"
            />
            <span>{t.safetyReports.includeEmergencyLabel}</span>
          </label>
          <p className="text-xs text-slate-500">
            {emergencyContactSummary
              ? emergencyContactSummary
              : t.safetyReports.noEmergencySavedHint}
          </p>
        </div>

        <div className="md:col-span-2 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className={`inline-flex items-center gap-2 px-6 h-11 text-sm font-semibold text-white rounded-lg disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === 'sos_emergency'
                ? 'bg-red-700 hover:bg-red-800'
                : 'bg-slate-900 hover:bg-slate-800'
            }`}
          >
            {category === 'sos_emergency' && (
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {category === 'sos_emergency'
                ? t.safetyReports.submitSosBtn
                : t.safetyReports.submitBtn}
            </span>
          </button>
        </div>
      </form>

      <div className="pt-8 border-t border-slate-200 space-y-4">
        <h4 className="font-display text-base sm:text-lg font-bold text-slate-900">
          {t.safetyReports.listHeading}
        </h4>

        {userSafetyReports.length === 0 ? (
          <p className="text-sm text-slate-500">{t.safetyReports.emptyReports}</p>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/50">
            {userSafetyReports.map((rep) => (
              <div key={rep.id} className="p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        rep.severity === 'high_sos'
                          ? 'text-red-700'
                          : 'text-slate-700'
                      }`}
                    >
                      {rep.severity === 'high_sos'
                        ? t.safetyReports.severityHighSos
                        : t.safetyReports.severityStandard}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="font-medium text-slate-800">
                      {getCategoryLabel(rep.category)}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className={`font-semibold ${getStatusToneClass(rep.status)}`}>
                      {getStatusLabel(rep.status)}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {formatFirestoreDate(rep.createdAt)}
                  </span>
                </div>

                <p className="text-sm text-slate-900 leading-relaxed">
                  {rep.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                  {rep.locationNote && <span>{rep.locationNote}</span>}
                  {rep.locationNote && rep.emergencyContactNote && (
                    <span aria-hidden="true">·</span>
                  )}
                  {rep.emergencyContactNote && (
                    <span className="tabular-nums">{rep.emergencyContactNote}</span>
                  )}
                </div>

                {rep.adminResolutionNotes && (
                  <div className="pt-2 border-t border-slate-200 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">
                      {t.safetyReports.adminNotesLabel}:{' '}
                    </span>
                    <span>{rep.adminResolutionNotes}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
