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
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type {
  AdminPlatformMetrics,
  AuditLogDoc,
  BookingDoc,
  DriverProfileDoc,
  DriverVerificationStatus,
  SafetyReportCategory,
  SafetyReportDoc,
  SafetyReportStatus,
  TripDoc,
  UserAccountDoc,
  VehicleDoc,
} from '../types/domain';
import { getTimestampMillis } from '../utils/timestamp';

async function writeGovernanceAuditLog(params: {
  actorUid: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const logId = crypto.randomUUID();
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
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${logId}`);
  }
}

export interface SubmitSafetyReportInput {
  reporterUid: string;
  reporterName: string;
  reporterRole: 'passenger' | 'driver';
  category: SafetyReportCategory;
  relatedTripId?: string;
  relatedBookingId?: string;
  locationNote?: string;
  description: string;
  emergencyContactNote?: string;
}

export async function submitSafetyReport(
  input: SubmitSafetyReportInput,
): Promise<string> {
  const cleanDescription = input.description.trim().slice(0, 500);
  if (cleanDescription.length < 10) {
    throw new Error(
      'Please describe the safety concern or SOS context (at least 10 characters).',
    );
  }

  const reportId = crypto.randomUUID();
  const cleanReporterName = input.reporterName.trim().slice(0, 100) || 'User';
  const safeName = cleanReporterName.length >= 2 ? cleanReporterName : 'User';
  const cleanLocation = (input.locationNote ?? '').trim().slice(0, 140);
  const cleanEmergency = (input.emergencyContactNote ?? '').trim().slice(0, 140);
  const severity =
    input.category === 'sos_emergency' ? 'high_sos' : 'standard';

  try {
    await setDoc(doc(db, 'safetyReports', reportId), {
      id: reportId,
      reporterUid: input.reporterUid,
      reporterName: safeName,
      reporterRole: input.reporterRole,
      category: input.category,
      severity,
      ...(input.relatedTripId ? { relatedTripId: input.relatedTripId } : {}),
      ...(input.relatedBookingId
        ? { relatedBookingId: input.relatedBookingId }
        : {}),
      ...(cleanLocation ? { locationNote: cleanLocation } : {}),
      description: cleanDescription,
      ...(cleanEmergency ? { emergencyContactNote: cleanEmergency } : {}),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await writeGovernanceAuditLog({
      actorUid: input.reporterUid,
      action:
        severity === 'high_sos' ? 'sos_alert_triggered' : 'safety_report_filed',
      targetCollection: 'safetyReports',
      targetId: reportId,
      summary: `${input.category} filed by ${safeName}`,
    });

    return reportId;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `safetyReports/${reportId}`,
    );
  }
}

export async function getUserSafetyReports(
  reporterUid: string,
): Promise<SafetyReportDoc[]> {
  try {
    const q = query(
      collection(db, 'safetyReports'),
      where('reporterUid', '==', reporterUid),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as SafetyReportDoc)
      .sort(
        (a, b) =>
          getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'safetyReports');
  }
}

export interface AdminDashboardSnapshot {
  users: UserAccountDoc[];
  driverProfiles: DriverProfileDoc[];
  vehicles: VehicleDoc[];
  trips: TripDoc[];
  bookings: BookingDoc[];
  safetyReports: SafetyReportDoc[];
  auditLogs: AuditLogDoc[];
  metrics: AdminPlatformMetrics;
}

export async function fetchAdminDashboardData(): Promise<AdminDashboardSnapshot> {
  try {
    const [
      usersSnap,
      driversSnap,
      vehiclesSnap,
      tripsSnap,
      bookingsSnap,
      reportsSnap,
      logsSnap,
    ] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'driverProfiles')),
      getDocs(collection(db, 'vehicles')),
      getDocs(collection(db, 'trips')),
      getDocs(collection(db, 'bookings')),
      getDocs(collection(db, 'safetyReports')),
      getDocs(collection(db, 'auditLogs')),
    ]);

    const users = usersSnap.docs.map((d) => d.data() as UserAccountDoc);
    const driverProfiles = driversSnap.docs.map(
      (d) => d.data() as DriverProfileDoc,
    );
    const vehicles = vehiclesSnap.docs.map((d) => d.data() as VehicleDoc);
    const trips = tripsSnap.docs.map((d) => d.data() as TripDoc);
    const bookings = bookingsSnap.docs.map((d) => d.data() as BookingDoc);
    const safetyReports = reportsSnap.docs
      .map((d) => d.data() as SafetyReportDoc)
      .sort((a, b) => {
        if (a.severity !== b.severity) {
          return a.severity === 'high_sos' ? -1 : 1;
        }
        return getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
      });
    const auditLogs = logsSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogDoc, 'id'>) }))
      .sort(
        (a, b) =>
          getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt),
      );

    const openTripsList = trips.filter((t) => t.status === 'open');
    const openReportsList = safetyReports.filter(
      (r) => r.status === 'open' || r.status === 'investigating',
    );

    const activeRevenueBookings = bookings.filter(
      (b) => b.status === 'confirmed' || b.status === 'completed',
    );
    const totalGmvNpr = activeRevenueBookings.reduce(
      (acc, b) => acc + (b.totalContributionNpr || 0),
      0,
    );
    const totalPlatformFeesNpr = activeRevenueBookings.reduce(
      (acc, b) => acc + (b.platformFeeNpr || 0),
      0,
    );
    const totalDriverPayoutsNpr = activeRevenueBookings.reduce(
      (acc, b) =>
        acc +
        (typeof b.driverPayoutNpr === 'number'
          ? b.driverPayoutNpr
          : b.totalContributionNpr || 0),
      0,
    );

    const metrics: AdminPlatformMetrics = {
      totalUsers: users.length,
      totalDrivers: driverProfiles.length,
      verifiedDrivers: driverProfiles.filter(
        (d) => d.verificationStatus === 'verified',
      ).length,
      pendingDrivers: driverProfiles.filter(
        (d) => d.verificationStatus === 'pending_review',
      ).length,
      totalVehicles: vehicles.length,
      verifiedVehicles: vehicles.filter(
        (v) => v.verificationStatus === 'verified',
      ).length,
      pendingVehicles: vehicles.filter(
        (v) => v.verificationStatus === 'pending_review',
      ).length,
      totalTrips: trips.length,
      openTrips: openTripsList.length,
      openReturnTrips: openTripsList.filter((t) => t.tripType === 'return_trip')
        .length,
      totalBookings: bookings.length,
      confirmedBookings: activeRevenueBookings.length,
      openSafetyReports: openReportsList.length,
      highSosOpenCount: openReportsList.filter((r) => r.severity === 'high_sos')
        .length,
      totalGmvNpr,
      totalPlatformFeesNpr,
      totalDriverPayoutsNpr,
      featuredTripsCount: openTripsList.filter((t) => t.isFeatured === true).length,
    };

    return {
      users,
      driverProfiles,
      vehicles,
      trips,
      bookings,
      safetyReports,
      auditLogs,
      metrics,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
  }
}

export async function updateDriverVerificationStatus(
  driverUid: string,
  nextStatus: DriverVerificationStatus,
  adminUid: string,
): Promise<void> {
  const path = `driverProfiles/${driverUid}`;
  try {
    const tripsSnap = await getDocs(
      query(collection(db, 'trips'), where('driverUid', '==', driverUid)),
    );
    const notifId = crypto.randomUUID();
    const batch = writeBatch(db);

    batch.update(doc(db, 'driverProfiles', driverUid), {
      verificationStatus: nextStatus,
      updatedAt: serverTimestamp(),
    });

    tripsSnap.docs.forEach((tripDoc) => {
      const t = tripDoc.data() as TripDoc;
      if (t.status === 'open' || t.status === 'full' || t.status === 'in_progress') {
        batch.update(tripDoc.ref, {
          driverVerificationStatus: nextStatus,
          updatedAt: serverTimestamp(),
        });
      }
    });

    const isVerified = nextStatus === 'verified';
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      recipientUid: driverUid,
      actorUid: adminUid,
      actorName: 'KHĀLI BUS Admin',
      type: 'driver_verified',
      titleEn: isVerified
        ? 'Driver Licence Verified'
        : `Driver Profile Status: ${nextStatus}`,
      titleNe: isVerified
        ? 'तपाईंको चालक लाइसेन्स प्रमाणित भयो'
        : `चालक प्रोफाइल अवस्था: ${nextStatus}`,
      bodyEn: isVerified
        ? 'Your driver licence is verified! Your rides now show the Verified badge in search results.'
        : `An administrator updated your driver profile verification status to ${nextStatus}.`,
      bodyNe: isVerified
        ? 'तपाईंको चालक लाइसेन्स प्रमाणित भएको छ! अब यात्रुको खोजीमा तपाईंको यात्रामा प्रमाणित चिन्ह देखिनेछ।'
        : `एडमिनले तपाईंको चालक प्रमाणीकरण अवस्था अद्यावधिक गर्नुभएको छ (${nextStatus})।`,
      relatedTripId: 'verification',
      relatedBookingId: driverUid,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    await writeGovernanceAuditLog({
      actorUid: adminUid,
      action: `driver_verification_${nextStatus}`,
      targetCollection: 'driverProfiles',
      targetId: driverUid,
      summary: `Admin set driver verification to ${nextStatus} and notified driver`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateVehicleVerificationStatus(
  vehicleId: string,
  nextStatus: DriverVerificationStatus,
  adminUid: string,
): Promise<void> {
  const path = `vehicles/${vehicleId}`;
  try {
    const tripsSnap = await getDocs(
      query(collection(db, 'trips'), where('vehicleId', '==', vehicleId)),
    );

    const batch = writeBatch(db);
    batch.update(doc(db, 'vehicles', vehicleId), {
      verificationStatus: nextStatus,
      updatedAt: serverTimestamp(),
    });

    tripsSnap.docs.forEach((tripDoc) => {
      const t = tripDoc.data() as TripDoc;
      if (t.status === 'open' || t.status === 'full' || t.status === 'in_progress') {
        batch.update(tripDoc.ref, {
          vehicleVerificationStatus: nextStatus,
          updatedAt: serverTimestamp(),
        });
      }
    });

    await batch.commit();

    await writeGovernanceAuditLog({
      actorUid: adminUid,
      action: `vehicle_verification_${nextStatus}`,
      targetCollection: 'vehicles',
      targetId: vehicleId,
      summary: `Admin set vehicle verification to ${nextStatus} and synced active trips`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateSafetyReportResolution(
  reportId: string,
  nextStatus: SafetyReportStatus,
  resolutionNotes: string,
  adminUid: string,
): Promise<void> {
  const path = `safetyReports/${reportId}`;
  const cleanNotes = resolutionNotes.trim().slice(0, 300);

  try {
    const reportSnap = await getDoc(doc(db, 'safetyReports', reportId));
    const reportData = reportSnap.exists()
      ? (reportSnap.data() as SafetyReportDoc)
      : null;

    const batch = writeBatch(db);
    batch.update(doc(db, 'safetyReports', reportId), {
      status: nextStatus,
      ...(cleanNotes ? { adminResolutionNotes: cleanNotes } : {}),
      resolvedByUid: adminUid,
      updatedAt: serverTimestamp(),
    });

    if (reportData?.reporterUid) {
      const notifId = crypto.randomUUID();
      const isSupport = reportData.description.startsWith('[Support:');
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        recipientUid: reportData.reporterUid,
        actorUid: adminUid,
        actorName: 'KHĀLI BUS Support',
        type: 'support_reply',
        titleEn: isSupport
          ? `Support Ticket Update (${nextStatus})`
          : `Safety Report Update (${nextStatus})`,
        titleNe: isSupport
          ? `सहयोग अनुरोध अद्यावधिक (${nextStatus})`
          : `सुरक्षा रिपोर्ट अद्यावधिक (${nextStatus})`,
        bodyEn: (cleanNotes
          ? `Admin reply: ${cleanNotes}`
          : `Your ${isSupport ? 'support ticket' : 'safety report'} status is now ${nextStatus}.`
        ).slice(0, 240),
        bodyNe: (cleanNotes
          ? `एडमिनको जवाफ: ${cleanNotes}`
          : `तपाईंको ${isSupport ? 'सहयोग अनुरोध' : 'सुरक्षा रिपोर्ट'} अवस्था अहिले ${nextStatus} भएको छ।`
        ).slice(0, 240),
        relatedTripId: reportData.relatedTripId || 'support',
        relatedBookingId: reportId,
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();

    await writeGovernanceAuditLog({
      actorUid: adminUid,
      action: `safety_report_${nextStatus}`,
      targetCollection: 'safetyReports',
      targetId: reportId,
      summary: `Admin marked safety report ${nextStatus} and notified reporter`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserAccountStatus(
  targetUid: string,
  nextStatus: 'active' | 'suspended',
  adminUid: string,
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      accountStatus: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await writeGovernanceAuditLog({
      actorUid: adminUid,
      action: `user_account_${nextStatus}`,
      targetCollection: 'users',
      targetId: targetUid,
      summary: `Admin set account status to ${nextStatus}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
