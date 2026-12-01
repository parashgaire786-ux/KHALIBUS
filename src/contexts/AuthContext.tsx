import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { auth, facebookAuthProvider, googleAuthProvider } from '../lib/firebase';
import {
  subscribeToDriverBookings,
  subscribeToNotifications,
  subscribeToPassengerBookings,
} from '../services/bookingService';
import {
  getDriverProfile,
  getPassengerProfile,
  getUserAccount,
  getUserPilotInterests,
} from '../services/profileService';
import { getUserSafetyReports } from '../services/adminAndSafetyService';
import {
  checkIsAdminUser,
  getDriverVehicles,
} from '../services/vehicleCatalogService';
import { getDriverTrips } from '../services/tripService';
import {
  getDriverPublicStats,
  getDriverRatingsList,
} from '../services/ratingService';
import { fetchPlatformMonetization } from '../services/monetizationService';
import { DEFAULT_MONETIZATION_SETTINGS } from '../utils/monetizationAndExpiry';
import type {
  AppMode,
  BookingDoc,
  DriverProfileDoc,
  DriverPublicStatsDoc,
  DriverRatingDoc,
  NotificationDoc,
  PassengerProfileDoc,
  PilotInterestDoc,
  PlatformMonetizationDoc,
  SafetyReportDoc,
  TripDoc,
  UserAccountDoc,
  VehicleDoc,
} from '../types/domain';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  userAccount: UserAccountDoc | null;
  passengerProfile: PassengerProfileDoc | null;
  driverProfile: DriverProfileDoc | null;
  driverPublicStats: DriverPublicStatsDoc | null;
  driverRatings: DriverRatingDoc[];
  driverVehicles: VehicleDoc[];
  driverTrips: TripDoc[];
  passengerBookings: BookingDoc[];
  driverBookings: BookingDoc[];
  notifications: NotificationDoc[];
  unreadNotificationsCount: number;
  pilotInterests: PilotInterestDoc[];
  userSafetyReports: SafetyReportDoc[];
  monetizationSettings: PlatformMonetizationDoc;
  profileLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithFacebook: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfiles: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  // Always open in Passenger Mode by default (like inDrive)
  const [appMode, setAppMode] = useState<AppMode>('passenger');
  const [userAccount, setUserAccount] = useState<UserAccountDoc | null>(null);
  const [passengerProfile, setPassengerProfile] =
    useState<PassengerProfileDoc | null>(null);
  const [driverProfile, setDriverProfile] = useState<DriverProfileDoc | null>(null);
  const [driverPublicStats, setDriverPublicStats] =
    useState<DriverPublicStatsDoc | null>(null);
  const [driverRatings, setDriverRatings] = useState<DriverRatingDoc[]>([]);
  const [driverVehicles, setDriverVehicles] = useState<VehicleDoc[]>([]);
  const [driverTrips, setDriverTrips] = useState<TripDoc[]>([]);
  const [passengerBookings, setPassengerBookings] = useState<BookingDoc[]>([]);
  const [driverBookings, setDriverBookings] = useState<BookingDoc[]>([]);
  const [notifications, setNotifications] = useState<NotificationDoc[]>([]);
  const [pilotInterests, setPilotInterests] = useState<PilotInterestDoc[]>([]);
  const [userSafetyReports, setUserSafetyReports] = useState<SafetyReportDoc[]>([]);
  const [monetizationSettings, setMonetizationSettings] =
    useState<PlatformMonetizationDoc>(DEFAULT_MONETIZATION_SETTINGS);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const notifInitializedRef = useRef(false);

  useEffect(() => {
    void fetchPlatformMonetization()
      .then((settings) => setMonetizationSettings(settings))
      .catch(() => {
        // Keep default monetization settings if offline/unloaded
      });
  }, []);

  const loadUserProfiles = useCallback(async (uid: string, email: string | null) => {
    setProfileLoading(true);
    setAuthError(null);
    try {
      const [
        adminFlag,
        account,
        passenger,
        driver,
        stats,
        ratings,
        vehicles,
        trips,
        interests,
        safetyReports,
        monetization,
      ] = await Promise.all([
        checkIsAdminUser(uid, email),
        getUserAccount(uid),
        getPassengerProfile(uid),
        getDriverProfile(uid),
        getDriverPublicStats(uid).catch(() => null),
        getDriverRatingsList(uid).catch(() => [] as DriverRatingDoc[]),
        getDriverVehicles(uid),
        getDriverTrips(uid),
        getUserPilotInterests(uid),
        getUserSafetyReports(uid),
        fetchPlatformMonetization().catch(() => DEFAULT_MONETIZATION_SETTINGS),
      ]);
      setIsAdmin(adminFlag);
      setUserAccount(account);
      setPassengerProfile(passenger);
      setDriverProfile(driver);
      setDriverPublicStats(stats);
      setDriverRatings(ratings);
      setDriverVehicles(vehicles);
      setDriverTrips(trips);
      setPilotInterests(interests);
      setUserSafetyReports(safetyReports);
      setMonetizationSettings(monetization);
    } catch (error) {
      console.error('Failed to load profile records:', error);
      setAuthError('Unable to load account records. Please try again.');
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    let unsubPaxBookings: (() => void) | undefined;
    let unsubDrvBookings: (() => void) | undefined;
    let unsubNotifs: (() => void) | undefined;

    const cleanupRealtime = () => {
      unsubPaxBookings?.();
      unsubDrvBookings?.();
      unsubNotifs?.();
      unsubPaxBookings = undefined;
      unsubDrvBookings = undefined;
      unsubNotifs = undefined;
      notifInitializedRef.current = false;
      seenNotifIdsRef.current.clear();
    };

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      cleanupRealtime();
      setUser(firebaseUser);
      setAuthReady(true);

      if (firebaseUser) {
        void loadUserProfiles(firebaseUser.uid, firebaseUser.email);

        const isVerifiedProvider =
          firebaseUser.emailVerified ||
          firebaseUser.providerData.some((p) => p.providerId === 'facebook.com');

        if (isVerifiedProvider) {
          unsubPaxBookings = subscribeToPassengerBookings(
            firebaseUser.uid,
            setPassengerBookings,
          );
          unsubDrvBookings = subscribeToDriverBookings(
            firebaseUser.uid,
            setDriverBookings,
          );
          unsubNotifs = subscribeToNotifications(firebaseUser.uid, (items) => {
            setNotifications(items);

            if (!notifInitializedRef.current) {
              items.forEach((n) => seenNotifIdsRef.current.add(n.id));
              notifInitializedRef.current = true;
              return;
            }

            for (const n of items) {
              if (!seenNotifIdsRef.current.has(n.id)) {
                seenNotifIdsRef.current.add(n.id);
                if (
                  !n.isRead &&
                  typeof window !== 'undefined' &&
                  'Notification' in window &&
                  window.Notification.permission === 'granted'
                ) {
                  new window.Notification(n.titleEn, { body: n.bodyEn });
                }
              }
            }
          });
        }
      } else {
        setIsAdmin(false);
        setAppMode('passenger');
        setUserAccount(null);
        setPassengerProfile(null);
        setDriverProfile(null);
        setDriverPublicStats(null);
        setDriverRatings([]);
        setDriverVehicles([]);
        setDriverTrips([]);
        setPassengerBookings([]);
        setDriverBookings([]);
        setNotifications([]);
        setPilotInterests([]);
        setUserSafetyReports([]);
      }
    });

    return () => {
      cleanupRealtime();
      unsubscribeAuth();
    };
  }, [loadUserProfiles]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (error) {
      console.error('Google Sign-In failed:', error);
      setAuthError(
        error instanceof Error ? error.message : 'Sign-in could not be completed.',
      );
    }
  };

  const signInWithFacebook = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, facebookAuthProvider);
    } catch (error) {
      console.error('Facebook Sign-In failed:', error);
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Facebook login is not enabled yet in Firebase Console (Authentication → Sign-in method → Facebook). Please use Gmail login right now or enable Facebook in Firebase Console.',
        );
      } else if (code === 'auth/account-exists-with-different-credential') {
        setAuthError(
          'An account with this email already exists using Gmail. Please sign in with Gmail.',
        );
      } else {
        setAuthError(
          error instanceof Error
            ? error.message
            : 'Facebook sign-in could not be completed.',
        );
      }
    }
  };

  const signOut = async () => {
    setAuthError(null);
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Sign-out failed:', error);
      setAuthError('Sign-out failed. Please retry.');
    }
  };

  const refreshProfiles = async () => {
    if (user) {
      await loadUserProfiles(user.uid, user.email);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        appMode,
        setAppMode,
        userAccount,
        passengerProfile,
        driverProfile,
        driverPublicStats,
        driverRatings,
        driverVehicles,
        driverTrips,
        passengerBookings,
        driverBookings,
        notifications,
        unreadNotificationsCount,
        pilotInterests,
        userSafetyReports,
        monetizationSettings,
        profileLoading,
        authError,
        signInWithGoogle,
        signInWithFacebook,
        signOut,
        refreshProfiles,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
