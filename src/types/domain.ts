export type Language = 'en' | 'ne';

export type UserRole = 'passenger' | 'driver' | 'admin';

export type AppMode = 'passenger' | 'driver';

export type FuelPowerType = 'petrol' | 'diesel' | 'ev' | 'hybrid' | 'other';

export type VehicleCategorySlug =
  | 'car'
  | 'motorcycle'
  | 'scooter'
  | 'jeep_suv'
  | 'van_hiace'
  | 'small_passenger'
  | 'small_pickup'
  | 'three_wheeler'
  | 'electric_three_wheeler'
  | 'other_small';

export type PlatformClientTarget = 'android' | 'ios' | 'web_admin';

export interface LocalizedText {
  en: string;
  ne: string;
}

export interface VehicleBrandReference {
  name: string;
  sampleModels: string[];
}

export interface VehicleCategorySpec {
  id: VehicleCategorySlug;
  name: LocalizedText;
  maxTypicalSeats: string;
  fuelTypes: FuelPowerType[];
  legalNote: LocalizedText;
  brands: VehicleBrandReference[];
}

export interface ReturnTripStage {
  stepNumber: string;
  title: LocalizedText;
  description: LocalizedText;
  routeSegment: LocalizedText;
}

export interface PlatformFeatureGroup {
  role: UserRole;
  title: LocalizedText;
  subtitle: LocalizedText;
  platforms: string;
  capabilities: LocalizedText[];
}

export interface ComplianceRequirement {
  id: string;
  area: LocalizedText;
  requirement: LocalizedText;
}

export interface PaymentProviderSpec {
  id: string;
  name: string;
  type: LocalizedText;
  complianceNote: LocalizedText;
}

export interface DevelopmentPhaseSpec {
  phaseNumber: number;
  title: LocalizedText;
  scope: LocalizedText;
  status: 'completed' | 'active' | 'upcoming';
}

export interface RoutePreviewQuery {
  origin: string;
  destination: string;
  travelDate: string;
  passengers: number;
  category: VehicleCategorySlug | 'any';
  tripDirection: 'one_way' | 'return_match';
}

export interface PilotInterestFormState {
  fullName: string;
  mobileNumber: string;
  cityOrCorridor: string;
  role: 'passenger' | 'driver' | 'fleet_partner';
}

export type AccountParticipationType = 'passenger' | 'driver' | 'both';
export type MobileVerificationStatus = 'unverified_pending_sms' | 'otp_verified';
export type DriverVerificationStatus =
  | 'pending_review'
  | 'verified'
  | 'rejected'
  | 'suspended';

export interface UserAccountDoc {
  uid: string;
  email: string;
  fullName: string;
  dateOfBirth: string;
  mobileNumber: string;
  mobileVerificationStatus: MobileVerificationStatus;
  preferredLanguage: Language;
  accountType: AccountParticipationType;
  homeCity: string;
  province: string;
  district: string;
  municipality: string;
  wardNumber: string;
  tole: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  profilePhotoDataUrl?: string;
  accountStatus: 'active' | 'suspended';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PassengerProfileDoc {
  uid: string;
  preferredCorridor: string;
  defaultSeatNeed: number;
  travelNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DriverProfileDoc {
  uid: string;
  licenceNumber: string;
  licenceIssuedDate?: string;
  licenceExpiry: string;
  operatingCorridors: string;
  licencePhotoDataUrl?: string;
  verificationStatus: DriverVerificationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PilotInterestDoc {
  id: string;
  uid: string;
  fullName: string;
  mobileNumber: string;
  cityOrCorridor: string;
  role: 'passenger' | 'driver' | 'fleet_partner';
  createdAt?: unknown;
}

export interface FuelTypeDoc {
  id: string;
  nameEn: string;
  nameNe: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VehicleCategoryDoc {
  id: string;
  nameEn: string;
  nameNe: string;
  maxLegalSeatsCap: number;
  allowedFuelTypeIds: string[];
  approvedRegions: string[];
  legalApproved: boolean;
  legalNoteEn: string;
  legalNoteNe: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VehicleBrandDoc {
  id: string;
  categoryId: string;
  name: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VehicleModelDoc {
  id: string;
  categoryId: string;
  brandId: string;
  name: string;
  supportedFuelTypeIds: string[];
  defaultTotalSeats: number;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VehicleDoc {
  id: string;
  ownerUid: string;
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
  verificationStatus: DriverVerificationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TripType = 'outbound' | 'return_trip';
export type TripStatus = 'open' | 'full' | 'in_progress' | 'completed' | 'cancelled';

export interface TripDoc {
  id: string;
  driverUid: string;
  driverDisplayName: string;
  driverPhotoDataUrl?: string;
  vehicleId: string;
  vehicleLabel: string;
  vehicleRegistrationNumber?: string;
  vehiclePhotoDataUrl?: string;
  vehicleVerificationStatus: DriverVerificationStatus;
  driverVerificationStatus?: DriverVerificationStatus;
  isFeatured?: boolean;
  categoryId: string;
  fuelTypeId: string;
  origin: string;
  destination: string;
  waypoints: string[];
  departureDate: string;
  departureTime: string;
  tripType: TripType;
  linkedTripId?: string;
  lastBookingId?: string;
  availableSeats: number;
  remainingSeats: number;
  contributionPerSeatNpr: number;
  notes?: string;
  status: TripStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TripMatchKind =
  | 'exact_return'
  | 'corridor_return'
  | 'exact_outbound'
  | 'corridor_outbound'
  | 'reverse_return_opportunity';

export interface MatchedTripResult {
  trip: TripDoc;
  matchKind: TripMatchKind;
  matchedSegmentLabel: string;
  score: number;
}

export type BookingStatus =
  | 'requested'
  | 'confirmed'
  | 'rejected'
  | 'cancelled_by_passenger'
  | 'cancelled_by_driver'
  | 'completed';

export type BookingPaymentStatus =
  | 'pending_phase7_payment'
  | 'direct_cash_agreed'
  | 'gateway_initiated'
  | 'settled_verified';

export type BookingPaymentMethod =
  | 'direct_cash'
  | 'esewa'
  | 'khalti'
  | 'connectips';

export interface PaymentProviderStatus {
  id: BookingPaymentMethod;
  name: string;
  configured: boolean;
  integrationModel: string;
}

export interface TripContactDoc {
  tripId: string;
  driverUid: string;
  driverPhone: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingDoc {
  id: string;
  tripId: string;
  driverUid: string;
  driverDisplayName: string;
  driverPhone?: string;
  passengerUid: string;
  passengerDisplayName: string;
  passengerPhone?: string;
  pickupPoint: string;
  dropoffPoint: string;
  seatsRequested: number;
  contributionPerSeatNpr: number;
  totalContributionNpr: number;
  platformFeeNpr?: number;
  driverPayoutNpr?: number;
  tripSummary: string;
  tripType: TripType;
  passengerNotes?: string;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
  paymentMethod?: BookingPaymentMethod;
  paymentReference?: string;
  arrivedSafely?: boolean;
  ratingStars?: number;
  ratingComment?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DriverRatingDoc {
  id: string;
  bookingId: string;
  tripId: string;
  driverUid: string;
  passengerUid: string;
  passengerDisplayName: string;
  arrivedSafely: boolean;
  stars: number;
  comment?: string;
  createdAt?: unknown;
}

export interface DriverPublicStatsDoc {
  uid: string;
  ratingTotal: number;
  ratingCount: number;
  ratingAverage: number;
  completedRidesCount: number;
  lastRatingBookingId?: string;
  updatedAt?: unknown;
}

export interface BookingMessageDoc {
  id: string;
  bookingId: string;
  passengerUid: string;
  driverUid: string;
  senderUid: string;
  senderName: string;
  text: string;
  createdAt?: unknown;
}

export type NotificationType =
  | 'booking_requested'
  | 'booking_confirmed'
  | 'booking_rejected'
  | 'booking_cancelled'
  | 'trip_updated'
  | 'trip_completed_rate'
  | 'driver_rated'
  | 'support_reply'
  | 'driver_verified';

export interface NotificationDoc {
  id: string;
  recipientUid: string;
  actorUid: string;
  actorName: string;
  type: NotificationType;
  titleEn: string;
  titleNe: string;
  bodyEn: string;
  bodyNe: string;
  relatedTripId: string;
  relatedBookingId: string;
  isRead: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SafetyReportCategory =
  | 'sos_emergency'
  | 'driver_conduct'
  | 'passenger_conduct'
  | 'vehicle_safety'
  | 'route_deviation'
  | 'other';

export type SafetyReportSeverity = 'high_sos' | 'standard';

export type SafetyReportStatus = 'open' | 'investigating' | 'resolved' | 'dismissed';

export interface SafetyReportDoc {
  id: string;
  reporterUid: string;
  reporterName: string;
  reporterRole: 'passenger' | 'driver';
  category: SafetyReportCategory;
  severity: SafetyReportSeverity;
  relatedTripId?: string;
  relatedBookingId?: string;
  locationNote?: string;
  description: string;
  emergencyContactNote?: string;
  status: SafetyReportStatus;
  adminResolutionNotes?: string;
  resolvedByUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLogDoc {
  id: string;
  actorUid: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

export interface AdminPlatformMetrics {
  totalUsers: number;
  totalDrivers: number;
  verifiedDrivers: number;
  pendingDrivers: number;
  totalVehicles: number;
  verifiedVehicles: number;
  pendingVehicles: number;
  totalTrips: number;
  openTrips: number;
  openReturnTrips: number;
  totalBookings: number;
  confirmedBookings: number;
  openSafetyReports: number;
  highSosOpenCount: number;
  totalGmvNpr: number;
  totalPlatformFeesNpr: number;
  totalDriverPayoutsNpr: number;
  featuredTripsCount: number;
}

export interface PlatformMonetizationDoc {
  id: 'monetization';
  commissionEnabled: boolean;
  commissionPercent: number;
  perSeatFlatFeeNpr: number;
  driverMonthlyPassNpr: number;
  featuredTripFeeNpr: number;
  promoNoticeEn: string;
  promoNoticeNe: string;
  updatedByUid?: string;
  updatedAt?: unknown;
}

