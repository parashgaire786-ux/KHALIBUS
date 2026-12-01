import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  Coins,
  Download,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useVehicleCatalog } from '../../contexts/VehicleCatalogContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  fetchAdminDashboardData,
  updateDriverVerificationStatus,
  updateSafetyReportResolution,
  updateUserAccountStatus,
  updateVehicleVerificationStatus,
  type AdminDashboardSnapshot,
} from '../../services/adminAndSafetyService';
import {
  fetchPlatformMonetization,
  savePlatformMonetization,
} from '../../services/monetizationService';
import {
  fetchPaymentProviders,
  fetchServerHealth,
  type PaymentProvidersResponse,
  type ServerHealthStatus,
} from '../../services/paymentService';
import type {
  DriverVerificationStatus,
  PlatformMonetizationDoc,
  SafetyReportStatus,
} from '../../types/domain';
import {
  DEFAULT_MONETIZATION_SETTINGS,
  evaluateLicenceExpiry,
} from '../../utils/monetizationAndExpiry';

type AdminSubTab =
  | 'verifications'
  | 'safety'
  | 'reports'
  | 'monetization'
  | 'readiness';
type VerificationFilter = 'all' | 'pending_review' | 'verified' | 'flagged';
type SafetyCaseFilter = 'open' | 'closed' | 'all';

function formatTimestamp(ts: unknown): string {
  if (
    ts &&
    typeof ts === 'object' &&
    'toDate' in ts &&
    typeof (ts as { toDate?: () => Date }).toDate === 'function'
  ) {
    const d = (ts as { toDate: () => Date }).toDate();
    return d.toISOString().replace('T', ' ').slice(0, 16);
  }
  return '—';
}

function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  if (raw.includes(',') || raw.includes('"') || raw.includes('\n')) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function AdminDashboardTab() {
  const { language, t } = useLanguage();
  const { user, refreshProfiles } = useAuth();
  const { categories, brands, models, fuelTypes } = useVehicleCatalog();

  const [snapshot, setSnapshot] = useState<AdminDashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<AdminSubTab>('verifications');

  const [verifFilter, setVerifFilter] = useState<VerificationFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [safetyFilter, setSafetyFilter] = useState<SafetyCaseFilter>('open');
  const [safetyKindFilter, setSafetyKindFilter] = useState<'all' | 'sos' | 'support'>('all');
  const [auditCollectionFilter, setAuditCollectionFilter] = useState<string>('all');

  const [resolutionDrafts, setResolutionDrafts] = useState<Record<string, string>>(
    {},
  );
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [healthStatus, setHealthStatus] = useState<ServerHealthStatus | null>(null);
  const [providersData, setProvidersData] = useState<PaymentProvidersResponse | null>(
    null,
  );
  const [monetizationDraft, setMonetizationDraft] = useState<
    Omit<PlatformMonetizationDoc, 'id' | 'updatedAt' | 'updatedByUid'>
  >({
    commissionEnabled: DEFAULT_MONETIZATION_SETTINGS.commissionEnabled,
    commissionPercent: DEFAULT_MONETIZATION_SETTINGS.commissionPercent,
    perSeatFlatFeeNpr: DEFAULT_MONETIZATION_SETTINGS.perSeatFlatFeeNpr,
    driverMonthlyPassNpr: DEFAULT_MONETIZATION_SETTINGS.driverMonthlyPassNpr,
    featuredTripFeeNpr: DEFAULT_MONETIZATION_SETTINGS.featuredTripFeeNpr,
    promoNoticeEn: DEFAULT_MONETIZATION_SETTINGS.promoNoticeEn,
    promoNoticeNe: DEFAULT_MONETIZATION_SETTINGS.promoNoticeNe,
  });
  const [firestoreLatencyMs, setFirestoreLatencyMs] = useState<number | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const fsStart = performance.now();
    try {
      const [data, health, providers, monetization] = await Promise.all([
        fetchAdminDashboardData().then((res) => {
          setFirestoreLatencyMs(Math.max(1, Math.round(performance.now() - fsStart)));
          return res;
        }),
        fetchServerHealth(),
        fetchPaymentProviders(),
        fetchPlatformMonetization().catch(() => DEFAULT_MONETIZATION_SETTINGS),
      ]);
      setSnapshot(data);
      setHealthStatus(health);
      setProvidersData(providers);
      setMonetizationDraft({
        commissionEnabled: monetization.commissionEnabled,
        commissionPercent: monetization.commissionPercent,
        perSeatFlatFeeNpr: monetization.perSeatFlatFeeNpr,
        driverMonthlyPassNpr: monetization.driverMonthlyPassNpr,
        featuredTripFeeNpr: monetization.featuredTripFeeNpr,
        promoNoticeEn: monetization.promoNoticeEn,
        promoNoticeNe: monetization.promoNoticeNe,
      });
      setLastCheckedAt(new Date().toISOString().replace('T', ' ').slice(0, 19));
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load admin governance snapshot.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const usersByUid = useMemo(() => {
    const map = new Map<string, AdminDashboardSnapshot['users'][number]>();
    for (const u of snapshot?.users ?? []) {
      map.set(u.uid, u);
    }
    return map;
  }, [snapshot]);

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );
  const brandById = useMemo(
    () => new Map(brands.map((b) => [b.id, b])),
    [brands],
  );
  const modelById = useMemo(
    () => new Map(models.map((m) => [m.id, m])),
    [models],
  );
  const fuelById = useMemo(
    () => new Map(fuelTypes.map((f) => [f.id, f])),
    [fuelTypes],
  );

  const matchesVerificationFilter = (status: DriverVerificationStatus) => {
    if (verifFilter === 'all') return true;
    if (verifFilter === 'pending_review') return status === 'pending_review';
    if (verifFilter === 'verified') return status === 'verified';
    return status === 'rejected' || status === 'suspended';
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredDrivers = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.driverProfiles.filter((drv) => {
      if (!matchesVerificationFilter(drv.verificationStatus)) return false;
      if (!q) return true;
      const owner = usersByUid.get(drv.uid);
      return (
        drv.licenceNumber.toLowerCase().includes(q) ||
        drv.operatingCorridors.toLowerCase().includes(q) ||
        (owner?.fullName.toLowerCase().includes(q) ?? false) ||
        (owner?.email.toLowerCase().includes(q) ?? false) ||
        (owner?.homeCity.toLowerCase().includes(q) ?? false)
      );
    });
  }, [snapshot, verifFilter, q, usersByUid]);

  const filteredVehicles = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.vehicles.filter((veh) => {
      if (!matchesVerificationFilter(veh.verificationStatus)) return false;
      if (!q) return true;
      const owner = usersByUid.get(veh.ownerUid);
      const brandName = brandById.get(veh.brandId)?.name.toLowerCase() ?? '';
      const modelName = modelById.get(veh.modelId)?.name.toLowerCase() ?? '';
      return (
        veh.registrationNumber.toLowerCase().includes(q) ||
        veh.registrationDocRef.toLowerCase().includes(q) ||
        brandName.includes(q) ||
        modelName.includes(q) ||
        (owner?.fullName.toLowerCase().includes(q) ?? false)
      );
    });
  }, [snapshot, verifFilter, q, usersByUid, brandById, modelById]);

  const filteredUsers = useMemo(() => {
    if (!snapshot) return [];
    if (!q) return snapshot.users;
    return snapshot.users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.homeCity.toLowerCase().includes(q) ||
        u.mobileNumber.toLowerCase().includes(q),
    );
  }, [snapshot, q]);

  const filteredSafetyReports = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.safetyReports.filter((rep) => {
      const isSupport = rep.description.startsWith('[Support:');
      if (safetyKindFilter === 'support' && !isSupport) return false;
      if (safetyKindFilter === 'sos' && isSupport) return false;

      if (safetyFilter === 'open') {
        return rep.status === 'open' || rep.status === 'investigating';
      }
      if (safetyFilter === 'closed') {
        return rep.status === 'resolved' || rep.status === 'dismissed';
      }
      return true;
    });
  }, [snapshot, safetyFilter, safetyKindFilter]);

  const auditCollections = useMemo(() => {
    const set = new Set<string>();
    for (const log of snapshot?.auditLogs ?? []) {
      set.add(log.targetCollection);
    }
    return Array.from(set).sort();
  }, [snapshot]);

  const filteredAuditLogs = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.auditLogs.filter((log) => {
      if (
        auditCollectionFilter !== 'all' &&
        log.targetCollection !== auditCollectionFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q) ||
        log.targetId.toLowerCase().includes(q) ||
        log.actorUid.toLowerCase().includes(q)
      );
    });
  }, [snapshot, auditCollectionFilter, q]);

  const getVerificationLabel = (status: DriverVerificationStatus): string => {
    switch (status) {
      case 'verified':
        return t.account.statusVerified;
      case 'rejected':
        return t.account.statusRejected;
      case 'suspended':
        return t.account.statusSuspended;
      default:
        return t.account.statusPendingReview;
    }
  };

  const verificationToneClass = (status: DriverVerificationStatus): string => {
    switch (status) {
      case 'verified':
        return 'text-emerald-800';
      case 'pending_review':
        return 'text-amber-800';
      default:
        return 'text-red-700';
    }
  };

  const handleDriverDecision = async (
    driverUid: string,
    status: DriverVerificationStatus,
  ) => {
    if (!user) return;
    setFeedback(null);
    setBusyKey(`drv:${driverUid}`);
    try {
      await updateDriverVerificationStatus(driverUid, status, user.uid);
      await Promise.all([loadSnapshot(), refreshProfiles()]);
      setFeedback({
        type: 'success',
        message: `Driver status updated to ${status}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Driver update failed.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleVehicleDecision = async (
    vehicleId: string,
    status: DriverVerificationStatus,
  ) => {
    if (!user) return;
    setFeedback(null);
    setBusyKey(`veh:${vehicleId}`);
    try {
      await updateVehicleVerificationStatus(vehicleId, status, user.uid);
      await Promise.all([loadSnapshot(), refreshProfiles()]);
      setFeedback({
        type: 'success',
        message: `Vehicle verification updated to ${status}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Vehicle update failed.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleUserAccountToggle = async (
    targetUid: string,
    nextStatus: 'active' | 'suspended',
  ) => {
    if (!user) return;
    setFeedback(null);
    setBusyKey(`usr:${targetUid}`);
    try {
      await updateUserAccountStatus(targetUid, nextStatus, user.uid);
      await loadSnapshot();
      setFeedback({
        type: 'success',
        message: `Account status set to ${nextStatus}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Account update failed.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleSafetyDecision = async (
    reportId: string,
    nextStatus: SafetyReportStatus,
    existingNotes?: string,
  ) => {
    if (!user) return;
    setFeedback(null);
    setBusyKey(`rep:${reportId}`);
    try {
      const notes =
        resolutionDrafts[reportId] !== undefined
          ? resolutionDrafts[reportId]
          : (existingNotes ?? '');
      await updateSafetyReportResolution(reportId, nextStatus, notes, user.uid);
      await Promise.all([loadSnapshot(), refreshProfiles()]);
      setFeedback({
        type: 'success',
        message: `Safety report marked ${nextStatus}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Case update failed.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveMonetization = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);
    setBusyKey('monetization');
    try {
      await savePlatformMonetization(monetizationDraft, user.uid);
      await Promise.all([loadSnapshot(), refreshProfiles()]);
      setFeedback({
        type: 'success',
        message:
          language === 'ne'
            ? 'प्लेटफर्म आम्दानी र शुल्क नीति सुरक्षित भयो।'
            : 'Platform monetization & fee settings saved.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to save monetization settings.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleExportCsv = () => {
    if (!snapshot) return;
    const rows: string[][] = [
      ['SECTION', 'METRIC_OR_TIMESTAMP', 'ACTOR_OR_VALUE', 'TARGET', 'SUMMARY'],
      ['METRICS', 'Total Users', String(snapshot.metrics.totalUsers), 'users', 'Registered accounts'],
      [
        'METRICS',
        'Drivers Verified / Pending',
        `${snapshot.metrics.verifiedDrivers} / ${snapshot.metrics.pendingDrivers}`,
        'driverProfiles',
        `Total drivers: ${snapshot.metrics.totalDrivers}`,
      ],
      [
        'METRICS',
        'Vehicles Verified / Pending',
        `${snapshot.metrics.verifiedVehicles} / ${snapshot.metrics.pendingVehicles}`,
        'vehicles',
        `Total vehicles: ${snapshot.metrics.totalVehicles}`,
      ],
      [
        'METRICS',
        'Open Trips / Return Trips / Featured',
        `${snapshot.metrics.openTrips} / ${snapshot.metrics.openReturnTrips} / ${snapshot.metrics.featuredTripsCount}`,
        'trips',
        `Total trips: ${snapshot.metrics.totalTrips}`,
      ],
      [
        'METRICS',
        'Confirmed+ Bookings / Total',
        `${snapshot.metrics.confirmedBookings} / ${snapshot.metrics.totalBookings}`,
        'bookings',
        'Platform bookings',
      ],
      [
        'METRICS',
        'GMV / Platform Fees / Driver Payouts (NPR)',
        `${snapshot.metrics.totalGmvNpr} / ${snapshot.metrics.totalPlatformFeesNpr} / ${snapshot.metrics.totalDriverPayoutsNpr}`,
        'platformSettings/monetization',
        'Financial booking totals',
      ],
      [
        'METRICS',
        'Open Safety / High SOS',
        `${snapshot.metrics.openSafetyReports} / ${snapshot.metrics.highSosOpenCount}`,
        'safetyReports',
        'Open safety incidents',
      ],
    ];

    for (const log of snapshot.auditLogs) {
      rows.push([
        'AUDIT_LOG',
        formatTimestamp(log.createdAt),
        log.actorUid,
        `${log.targetCollection}/${log.targetId}`,
        `${log.action}: ${log.summary}`,
      ]);
    }

    const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khali-bus-governance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header & Top Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-red-700">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span className="text-xs font-semibold">Phase 6–7 Governance</span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            {t.adminDashboard.heading}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
            {t.adminDashboard.subheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadSnapshot()}
            className="inline-flex items-center gap-1.5 px-4 h-10 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{t.adminDashboard.refreshBtn}</span>
          </button>

          <button
            type="button"
            disabled={!snapshot}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 h-10 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.adminDashboard.exportCsvBtn}</span>
          </button>
        </div>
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

      {loadError && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-900"
        >
          {loadError}
        </div>
      )}

      {/* Sub-tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div
          role="tablist"
          aria-label="Admin governance sections"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          {(
            [
              {
                id: 'verifications',
                label: snapshot
                  ? `${t.adminDashboard.subtabVerifications} (${snapshot.metrics.pendingDrivers + snapshot.metrics.pendingVehicles})`
                  : t.adminDashboard.subtabVerifications,
              },
              {
                id: 'safety',
                label: snapshot
                  ? `${t.adminDashboard.subtabSafety} (${snapshot.metrics.openSafetyReports})`
                  : t.adminDashboard.subtabSafety,
              },
              {
                id: 'reports',
                label: t.adminDashboard.subtabReports,
              },
              {
                id: 'monetization',
                label: language === 'ne' ? 'आम्दानी र शुल्क' : 'Revenue & Fees',
              },
              {
                id: 'readiness',
                label: t.adminDashboard.subtabReadiness,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={subTab === item.id}
              onClick={() => setSubTab(item.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === item.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {subTab !== 'safety' && subTab !== 'readiness' && subTab !== 'monetization' && (
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.adminDashboard.searchPlaceholder}
              className="w-full h-10 pl-9 pr-3 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
            />
          </div>
        )}
      </div>

      {loading && !snapshot ? (
        <div className="space-y-3" aria-busy="true">
          <p className="text-sm text-slate-500">{t.adminDashboard.loadingText}</p>
          <div className="h-12 rounded-lg bg-slate-100 border border-slate-200 animate-pulse" />
          <div className="h-12 rounded-lg bg-slate-100 border border-slate-200 animate-pulse" />
          <div className="h-12 rounded-lg bg-slate-100 border border-slate-200 animate-pulse" />
        </div>
      ) : !snapshot ? null : (
        <>
          {/* SUBTAB 1: Verifications & Users */}
          {subTab === 'verifications' && (
            <div className="space-y-10">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                {(
                  [
                    { id: 'all', label: t.adminDashboard.filterAll },
                    { id: 'pending_review', label: t.adminDashboard.filterPending },
                    { id: 'verified', label: t.adminDashboard.filterVerified },
                    { id: 'flagged', label: t.adminDashboard.filterFlagged },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setVerifFilter(f.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      verifFilter === f.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Driver Verification Queue */}
              <div className="space-y-3">
                <h4 className="font-display text-base font-bold text-slate-900">
                  {t.adminDashboard.driversHeading} ({filteredDrivers.length})
                </h4>

                {filteredDrivers.length === 0 ? (
                  <p className="text-sm text-slate-500">{t.adminDashboard.emptyDrivers}</p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/40">
                    {filteredDrivers.map((drv) => {
                      const owner = usersByUid.get(drv.uid);
                      const isBusy = busyKey === `drv:${drv.uid}`;
                      return (
                        <div
                          key={drv.uid}
                          className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`font-semibold ${verificationToneClass(drv.verificationStatus)}`}
                              >
                                {getVerificationLabel(drv.verificationStatus)}
                              </span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="font-mono text-slate-700">
                                Licence {drv.licenceNumber}
                              </span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="tabular-nums text-slate-600">
                                Exp {drv.licenceExpiry}
                              </span>
                              {(() => {
                                const evalExp = evaluateLicenceExpiry(drv.licenceExpiry);
                                if (evalExp.status === 'expired') {
                                  return (
                                    <span className="font-semibold text-red-700">
                                      · {language === 'ne' ? 'म्याद समाप्त' : 'Expired'}
                                    </span>
                                  );
                                }
                                if (evalExp.status === 'expiring_soon') {
                                  return (
                                    <span className="font-semibold text-amber-800 tabular-nums">
                                      ·{' '}
                                      {language === 'ne'
                                        ? `${evalExp.daysRemaining} दिन बाँकी`
                                        : `Expiring in ${evalExp.daysRemaining}d`}
                                    </span>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                            <p className="font-display text-sm font-bold text-slate-900">
                              {owner?.fullName ?? drv.uid}
                              {owner?.email ? ` · ${owner.email}` : ''}
                            </p>
                            <p className="text-xs text-slate-600">
                              {drv.operatingCorridors}
                              {owner?.homeCity ? ` · ${owner.homeCity}` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={isBusy || drv.verificationStatus === 'verified'}
                              onClick={() => void handleDriverDecision(drv.uid, 'verified')}
                              className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.verifyBtn}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy || drv.verificationStatus === 'rejected'}
                              onClick={() => void handleDriverDecision(drv.uid, 'rejected')}
                              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.rejectBtn}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy || drv.verificationStatus === 'suspended'}
                              onClick={() => void handleDriverDecision(drv.uid, 'suspended')}
                              className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.suspendBtn}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Vehicle Verification Queue */}
              <div className="pt-6 border-t border-slate-200 space-y-3">
                <h4 className="font-display text-base font-bold text-slate-900">
                  {t.adminDashboard.vehiclesHeading} ({filteredVehicles.length})
                </h4>

                {filteredVehicles.length === 0 ? (
                  <p className="text-sm text-slate-500">{t.adminDashboard.emptyVehicles}</p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/40">
                    {filteredVehicles.map((veh) => {
                      const owner = usersByUid.get(veh.ownerUid);
                      const cat = categoryById.get(veh.categoryId);
                      const brand = brandById.get(veh.brandId);
                      const model = modelById.get(veh.modelId);
                      const fuel = fuelById.get(veh.fuelTypeId);
                      const isBusy = busyKey === `veh:${veh.id}`;
                      const catLabel = cat
                        ? language === 'ne'
                          ? cat.nameNe
                          : cat.nameEn
                        : veh.categoryId;
                      const fuelLabel = fuel
                        ? language === 'ne'
                          ? fuel.nameNe
                          : fuel.nameEn
                        : veh.fuelTypeId;

                      return (
                        <div
                          key={veh.id}
                          className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`font-semibold ${verificationToneClass(veh.verificationStatus)}`}
                              >
                                {getVerificationLabel(veh.verificationStatus)}
                              </span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="font-mono font-semibold text-slate-800">
                                {veh.registrationNumber}
                              </span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="text-slate-600">
                                {catLabel} · {fuelLabel}
                              </span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="tabular-nums text-slate-600">
                                {veh.availablePassengerSeats}/{veh.totalSeatingCapacity} seats
                              </span>
                            </div>

                            <p className="font-display text-sm font-bold text-slate-900">
                              {brand?.name ?? veh.brandId} {model?.name ?? veh.modelId} ({veh.modelYear}) ·{' '}
                              {veh.color}
                            </p>

                            <p className="text-xs text-slate-600">
                              Owner: {owner?.fullName ?? veh.ownerUid} · Bluebook:{' '}
                              <span className="font-mono">{veh.registrationDocRef}</span> ·
                              Insurance:{' '}
                              <span className="font-mono">{veh.insurancePermitDocRef}</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={isBusy || veh.verificationStatus === 'verified'}
                              onClick={() => void handleVehicleDecision(veh.id, 'verified')}
                              className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.verifyBtn}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy || veh.verificationStatus === 'rejected'}
                              onClick={() => void handleVehicleDecision(veh.id, 'rejected')}
                              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.rejectBtn}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy || veh.verificationStatus === 'suspended'}
                              onClick={() => void handleVehicleDecision(veh.id, 'suspended')}
                              className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.suspendBtn}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Users List */}
              <div className="pt-6 border-t border-slate-200 space-y-3">
                <h4 className="font-display text-base font-bold text-slate-900">
                  {t.adminDashboard.usersHeading} ({filteredUsers.length})
                </h4>

                {filteredUsers.length === 0 ? (
                  <p className="text-sm text-slate-500">{t.adminDashboard.emptyUsers}</p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/40">
                    {filteredUsers.map((acc) => {
                      const isSelf = acc.uid === user?.uid;
                      const isBusy = busyKey === `usr:${acc.uid}`;
                      return (
                        <div
                          key={acc.uid}
                          className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                        >
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`font-semibold ${
                                  acc.accountStatus === 'active'
                                    ? 'text-emerald-800'
                                    : 'text-red-700'
                                }`}
                              >
                                {acc.accountStatus === 'active'
                                  ? t.adminDashboard.accountActiveLabel
                                  : t.adminDashboard.accountSuspendedLabel}
                              </span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="text-slate-600">{acc.accountType}</span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="tabular-nums text-slate-600">
                                {acc.mobileNumber}
                              </span>
                            </div>
                            <p className="font-display text-sm font-bold text-slate-900">
                              {acc.fullName} · {acc.email}
                            </p>
                            <p className="text-xs text-slate-600">
                              {acc.homeCity}, {acc.province}
                            </p>
                          </div>

                          {!isSelf && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleUserAccountToggle(
                                  acc.uid,
                                  acc.accountStatus === 'active'
                                    ? 'suspended'
                                    : 'active',
                                )
                              }
                              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                                acc.accountStatus === 'active'
                                  ? 'text-red-700 bg-white border-red-200 hover:bg-red-50'
                                  : 'text-emerald-800 bg-white border-emerald-200 hover:bg-emerald-50'
                              }`}
                            >
                              {acc.accountStatus === 'active'
                                ? t.adminDashboard.suspendUserBtn
                                : t.adminDashboard.activateUserBtn}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SUBTAB 2: Safety, SOS & Support Cases */}
          {subTab === 'safety' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {(
                    [
                      { id: 'open', label: t.adminDashboard.safetyOpenFilter },
                      { id: 'closed', label: t.adminDashboard.safetyClosedFilter },
                      { id: 'all', label: t.adminDashboard.filterAll },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSafetyFilter(f.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        safetyFilter === f.id
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {(
                    [
                      {
                        id: 'all',
                        label: language === 'ne' ? 'सबै केस' : 'All Cases',
                      },
                      {
                        id: 'sos',
                        label: language === 'ne' ? 'सुरक्षा र SOS' : 'Safety & SOS',
                      },
                      {
                        id: 'support',
                        label: language === 'ne' ? 'सहयोग अनुरोध (Support)' : 'Support Tickets',
                      },
                    ] as const
                  ).map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => setSafetyKindFilter(k.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        safetyKindFilter === k.id
                          ? 'bg-red-700 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {k.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredSafetyReports.length === 0 ? (
                <p className="text-sm text-slate-500">
                  {t.adminDashboard.emptySafetyCases}
                </p>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/40">
                  {filteredSafetyReports.map((rep) => {
                    const isBusy = busyKey === `rep:${rep.id}`;
                    const isSupportTicket = rep.description.startsWith('[Support:');
                    const draftValue =
                      resolutionDrafts[rep.id] !== undefined
                        ? resolutionDrafts[rep.id]
                        : (rep.adminResolutionNotes ?? '');

                    return (
                      <div key={rep.id} className="p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={`font-semibold ${
                                rep.severity === 'high_sos'
                                  ? 'text-red-700'
                                  : isSupportTicket
                                    ? 'text-red-800'
                                    : 'text-slate-700'
                              }`}
                            >
                              {rep.severity === 'high_sos'
                                ? t.safetyReports.severityHighSos
                                : isSupportTicket
                                  ? language === 'ne'
                                    ? 'सहयोग अनुरोध (Support)'
                                    : 'Support Ticket'
                                  : t.safetyReports.severityStandard}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span className="font-semibold text-slate-900">
                              {rep.reporterName} ({rep.reporterRole})
                            </span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span className="text-slate-600">{rep.category}</span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span className="font-semibold text-amber-800">
                              {rep.status}
                            </span>
                          </div>

                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            {formatTimestamp(rep.createdAt)}
                          </span>
                        </div>

                        <p className="text-sm text-slate-900 leading-relaxed">
                          {rep.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                          {rep.locationNote && <span>Location: {rep.locationNote}</span>}
                          {rep.emergencyContactNote && (
                            <span className="tabular-nums">
                              Emergency Contact: {rep.emergencyContactNote}
                            </span>
                          )}
                          {rep.relatedTripId && (
                            <span className="font-mono">Trip: {rep.relatedTripId}</span>
                          )}
                          {rep.relatedBookingId && (
                            <span className="font-mono">
                              Booking: {rep.relatedBookingId}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end pt-2 border-t border-slate-200">
                          <div className="lg:col-span-7">
                            <label
                              htmlFor={`res-notes-${rep.id}`}
                              className="block text-xs font-semibold text-slate-700 mb-1"
                            >
                              {t.adminDashboard.resolutionNotesLabel}
                            </label>
                            <input
                              id={`res-notes-${rep.id}`}
                              type="text"
                              maxLength={300}
                              placeholder={t.adminDashboard.resolutionNotesPlaceholder}
                              value={draftValue}
                              onChange={(e) =>
                                setResolutionDrafts((prev) => ({
                                  ...prev,
                                  [rep.id]: e.target.value,
                                }))
                              }
                              className="w-full h-10 px-3 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                            />
                          </div>

                          <div className="lg:col-span-5 flex flex-wrap items-center gap-2 lg:justify-end">
                            <button
                              type="button"
                              disabled={isBusy || rep.status === 'investigating'}
                              onClick={() =>
                                void handleSafetyDecision(
                                  rep.id,
                                  'investigating',
                                  rep.adminResolutionNotes,
                                )
                              }
                              className="px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.markInvestigatingBtn}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy || rep.status === 'resolved'}
                              onClick={() =>
                                void handleSafetyDecision(
                                  rep.id,
                                  'resolved',
                                  rep.adminResolutionNotes,
                                )
                              }
                              className="px-3 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.markResolvedBtn}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy || rep.status === 'dismissed'}
                              onClick={() =>
                                void handleSafetyDecision(
                                  rep.id,
                                  'dismissed',
                                  rep.adminResolutionNotes,
                                )
                              }
                              className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.adminDashboard.markDismissedBtn}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUBTAB 3: Platform Reports & Audit Logs */}
          {subTab === 'reports' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <p className="text-xs text-slate-600">{t.adminDashboard.kpiUsers}</p>
                  <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {snapshot.metrics.totalUsers}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <p className="text-xs text-slate-600">{t.adminDashboard.kpiDrivers}</p>
                  <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {snapshot.metrics.verifiedDrivers} / {snapshot.metrics.pendingDrivers}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <p className="text-xs text-slate-600">{t.adminDashboard.kpiVehicles}</p>
                  <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {snapshot.metrics.verifiedVehicles} / {snapshot.metrics.pendingVehicles}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <p className="text-xs text-slate-600">{t.adminDashboard.kpiTrips}</p>
                  <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {snapshot.metrics.openTrips} ({snapshot.metrics.openReturnTrips})
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <p className="text-xs text-slate-600">{t.adminDashboard.kpiBookings}</p>
                  <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {snapshot.metrics.totalBookings} ({snapshot.metrics.confirmedBookings})
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <p className="text-xs text-slate-600">{t.adminDashboard.kpiSafety}</p>
                  <p
                    className={`font-display text-xl font-bold tabular-nums ${
                      snapshot.metrics.highSosOpenCount > 0
                        ? 'text-red-700'
                        : 'text-slate-900'
                    }`}
                  >
                    {snapshot.metrics.openSafetyReports} ({snapshot.metrics.highSosOpenCount} SOS)
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-display text-base font-bold text-slate-900">
                    {t.adminDashboard.auditHeading} ({filteredAuditLogs.length})
                  </h4>

                  <select
                    aria-label="Filter audit logs by collection"
                    value={auditCollectionFilter}
                    onChange={(e) => setAuditCollectionFilter(e.target.value)}
                    className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                  >
                    <option value="all">{t.adminDashboard.auditCollectionAll}</option>
                    {auditCollections.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredAuditLogs.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    {t.adminDashboard.emptyAuditLogs}
                  </p>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-3 px-4 font-semibold whitespace-nowrap">
                            {t.adminDashboard.colTimestamp}
                          </th>
                          <th className="py-3 px-4 font-semibold whitespace-nowrap">
                            {t.adminDashboard.colAction}
                          </th>
                          <th className="py-3 px-4 font-semibold whitespace-nowrap">
                            {t.adminDashboard.colTarget}
                          </th>
                          <th className="py-3 px-4 font-semibold">
                            {t.adminDashboard.colSummary}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {filteredAuditLogs.slice(0, 100).map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {formatTimestamp(log.createdAt)}
                            </td>
                            <td className="py-2.5 px-4 font-mono text-slate-900 whitespace-nowrap">
                              {log.action}
                            </td>
                            <td className="py-2.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                              {log.targetCollection}/{log.targetId.slice(0, 12)}
                            </td>
                            <td className="py-2.5 px-4 text-slate-700">
                              {log.summary}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SUBTAB 3.5: Revenue & Monetization Governance */}
          {subTab === 'monetization' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Coins className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                    <span>
                      {language === 'ne'
                        ? 'कुल बुकिङ कारोबार (GMV)'
                        : 'Total Booking Volume (GMV)'}
                    </span>
                  </div>
                  <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    NPR {snapshot.metrics.totalGmvNpr.toLocaleString()}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Wallet className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>
                      {language === 'ne'
                        ? 'प्लेटफर्म सेवा शुल्क (आम्दानी)'
                        : 'Platform Fee Revenue'}
                    </span>
                  </div>
                  <p className="font-display text-xl font-bold text-emerald-800 tabular-nums">
                    NPR {snapshot.metrics.totalPlatformFeesNpr.toLocaleString()}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <p className="text-xs text-slate-600">
                    {language === 'ne'
                      ? 'चालक खुद प्राप्त रकम'
                      : 'Net Driver Payouts'}
                  </p>
                  <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    NPR {snapshot.metrics.totalDriverPayoutsNpr.toLocaleString()}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Award className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    <span>
                      {language === 'ne'
                        ? 'शीर्ष प्राथमिकता (Featured) यात्रा'
                        : 'Priority / Featured Trips'}
                    </span>
                  </div>
                  <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {snapshot.metrics.featuredTripsCount}
                  </p>
                </div>
              </div>

              <form
                onSubmit={(e) => void handleSaveMonetization(e)}
                className="p-6 rounded-2xl border border-slate-200 bg-white space-y-5"
              >
                <div className="space-y-1">
                  <h4 className="font-display text-base font-bold text-slate-900">
                    {language === 'ne'
                      ? 'कमिसन, ड्राइभर पास र प्रचार शुल्क सेटिङ'
                      : 'Commission, Driver Pass & Featured Fee Governance'}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {language === 'ne'
                      ? 'यो सेटिङ तुरुन्तै यात्रु बुकिङ र चालक यात्रा पोस्टिङमा लागू हुन्छ।'
                      : 'Changes take effect immediately on new passenger bookings and driver trip posts.'}
                  </p>
                </div>

                <label className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={monetizationDraft.commissionEnabled}
                    onChange={(e) =>
                      setMonetizationDraft((prev) => ({
                        ...prev,
                        commissionEnabled: e.target.checked,
                      }))
                    }
                    className="mt-1 h-4 w-4 accent-red-700 rounded border-slate-300"
                  />
                  <span className="space-y-0.5">
                    <span className="block text-sm font-semibold text-slate-900">
                      {language === 'ne'
                        ? 'प्लेटफर्म सेवा शुल्क (Commission) सक्रिय गर्नुहोस्'
                        : 'Enable Platform Commission & Fees'}
                    </span>
                    <span className="block text-xs text-slate-600">
                      {language === 'ne'
                        ? 'बन्द राखेमा ०% निःशुल्क सुरुवाती अफर (Free Launch Promo) लागू हुन्छ।'
                        : 'When unchecked, 0% Free Launch Promo applies across all bookings.'}
                    </span>
                  </span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label
                      htmlFor="mon-pct"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {language === 'ne' ? 'कमिसन प्रतिशत (०–२५%)' : 'Commission % (0–25)'}
                    </label>
                    <input
                      id="mon-pct"
                      type="number"
                      min={0}
                      max={25}
                      value={monetizationDraft.commissionPercent}
                      onChange={(e) =>
                        setMonetizationDraft((prev) => ({
                          ...prev,
                          commissionPercent: Number(e.target.value),
                        }))
                      }
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mon-flat"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {language === 'ne'
                        ? 'प्रति सिट निश्चित शुल्क (NPR)'
                        : 'Per-Seat Flat Fee (NPR)'}
                    </label>
                    <input
                      id="mon-flat"
                      type="number"
                      min={0}
                      max={500}
                      value={monetizationDraft.perSeatFlatFeeNpr}
                      onChange={(e) =>
                        setMonetizationDraft((prev) => ({
                          ...prev,
                          perSeatFlatFeeNpr: Number(e.target.value),
                        }))
                      }
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mon-pass"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {language === 'ne'
                        ? 'मासिक चालक पास (NPR)'
                        : 'Driver Monthly Pass (NPR)'}
                    </label>
                    <input
                      id="mon-pass"
                      type="number"
                      min={0}
                      max={5000}
                      value={monetizationDraft.driverMonthlyPassNpr}
                      onChange={(e) =>
                        setMonetizationDraft((prev) => ({
                          ...prev,
                          driverMonthlyPassNpr: Number(e.target.value),
                        }))
                      }
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mon-feat"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {language === 'ne'
                        ? 'शीर्ष यात्रा शुल्क (NPR)'
                        : 'Featured Trip Fee (NPR)'}
                    </label>
                    <input
                      id="mon-feat"
                      type="number"
                      min={0}
                      max={2000}
                      value={monetizationDraft.featuredTripFeeNpr}
                      onChange={(e) =>
                        setMonetizationDraft((prev) => ({
                          ...prev,
                          featuredTripFeeNpr: Number(e.target.value),
                        }))
                      }
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="mon-notice-en"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Public Notice (English)
                    </label>
                    <input
                      id="mon-notice-en"
                      type="text"
                      required
                      minLength={5}
                      maxLength={200}
                      value={monetizationDraft.promoNoticeEn}
                      onChange={(e) =>
                        setMonetizationDraft((prev) => ({
                          ...prev,
                          promoNoticeEn: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mon-notice-ne"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      सार्वजनिक सूचना (नेपाली)
                    </label>
                    <input
                      id="mon-notice-ne"
                      type="text"
                      required
                      minLength={5}
                      maxLength={240}
                      value={monetizationDraft.promoNoticeNe}
                      onChange={(e) =>
                        setMonetizationDraft((prev) => ({
                          ...prev,
                          promoNoticeNe: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={busyKey === 'monetization'}
                    className="px-6 h-10 text-xs sm:text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {busyKey === 'monetization'
                      ? '...'
                      : language === 'ne'
                        ? 'शुल्क नीति सुरक्षित गर्नुहोस्'
                        : 'Save Monetization Policy'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SUBTAB 4: Phase 7 System Readiness & Integrations */}
          {subTab === 'readiness' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-display text-base font-bold text-slate-900">
                    {t.adminDashboard.readinessHeading}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                    {t.adminDashboard.readinessSubheading}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {lastCheckedAt && (
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {lastCheckedAt} UTC
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void loadSnapshot()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.adminDashboard.runDiagnosticsBtn}</span>
                  </button>
                </div>
              </div>

              {/* Live Health, Firestore Latency & Maps Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-600">
                    {t.adminDashboard.apiHealthLabel}
                  </p>
                  <p
                    className={`font-display text-lg font-bold ${
                      healthStatus?.ok ? 'text-emerald-800' : 'text-red-700'
                    }`}
                  >
                    {healthStatus?.ok
                      ? `OK · ${healthStatus.nodeEnv}`
                      : 'Unavailable'}
                  </p>
                  <p className="text-xs font-mono text-slate-500 truncate">
                    {healthStatus?.timestamp ?? '—'}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-600">
                    {t.adminDashboard.firestoreLatencyLabel}
                  </p>
                  <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                    {firestoreLatencyMs !== null ? `${firestoreLatencyMs} ms` : '—'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Live read across 6 collections
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                    <span>{t.adminDashboard.mapsConfigLabel}</span>
                  </div>
                  {(() => {
                    const mapsReady =
                      Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY) ||
                      Boolean(providersData?.googleMapsConfigured);
                    return (
                      <>
                        <p
                          className={`font-display text-lg font-bold ${
                            mapsReady ? 'text-emerald-800' : 'text-amber-800'
                          }`}
                        >
                          {mapsReady
                            ? t.adminDashboard.configuredStatus
                            : t.adminDashboard.pendingCredentialsStatus}
                        </p>
                        <p className="text-xs text-slate-500">
                          Nepal Highway Corridor Map active (25 hubs)
                        </p>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Approved Nepal Payment Providers */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-red-700" aria-hidden="true" />
                  <h5 className="font-display text-sm font-bold text-slate-900">
                    {t.adminDashboard.paymentsConfigHeading}
                  </h5>
                </div>

                {providersData?.policy && (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {providersData.policy}
                  </p>
                )}

                {!providersData ? (
                  <p className="text-xs text-red-700">
                    Unable to fetch payment provider configuration from Express backend.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {providersData.providers.map((prov) => (
                      <div
                        key={prov.id}
                        className="p-4 rounded-xl border border-slate-200 bg-white flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="font-display text-sm font-bold text-slate-900">
                            {prov.name}
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {prov.integrationModel}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                            prov.configured ? 'text-emerald-800' : 'text-slate-600'
                          }`}
                        >
                          {prov.configured
                            ? t.adminDashboard.configuredStatus
                            : t.adminDashboard.disabledOptionalStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Production & UAT Readiness Summary */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h5 className="font-display text-sm font-bold text-slate-900">
                  {t.adminDashboard.uatChecklistHeading}
                </h5>
                <ul className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/40 text-xs">
                  <li className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-800 font-medium">
                      Phases 1–6: Bilingual EN/NE UI, Google Auth, Vehicle Catalog, Return Matching, Bookings & Safety SOS
                    </span>
                    <span className="font-semibold text-emerald-800 whitespace-nowrap shrink-0">
                      Operational
                    </span>
                  </li>
                  <li className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-800 font-medium">
                      Phase 7: Nepal Highway Corridor Geo-Map & Haversine Distance Estimator
                    </span>
                    <span className="font-semibold text-emerald-800 whitespace-nowrap shrink-0">
                      Operational
                    </span>
                  </li>
                  <li className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-800 font-medium">
                      Phase 7: No-Payment Test Bookings Active; eSewa / Khalti / ConnectIPS Disabled Until Sandbox Credentials
                    </span>
                    <span className="font-semibold text-emerald-800 whitespace-nowrap shrink-0">
                      Operational
                    </span>
                  </li>
                  <li className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-800 font-medium">
                      Mobile SMS OTP Delivery (
                      {providersData?.smsGatewayConfigured
                        ? `Server SMS: ${providersData.smsProvider}`
                        : 'Firebase Phone Auth + Optional Sparrow / Aakash Token'}
                      )
                    </span>
                    <span
                      className={`font-semibold whitespace-nowrap shrink-0 ${
                        providersData?.smsGatewayConfigured
                          ? 'text-emerald-800'
                          : 'text-amber-800'
                      }`}
                    >
                      {providersData?.smsGatewayConfigured
                        ? 'Gateway Active'
                        : 'Firebase Phone Mode'}
                    </span>
                  </li>
                  <li className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-800 font-medium">
                      Automated Core Test Suite (<span className="font-mono">npm test</span>) & Production Entry (<span className="font-mono">node server.ts</span>)
                    </span>
                    <span className="font-semibold text-emerald-800 whitespace-nowrap shrink-0">
                      Ready
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
