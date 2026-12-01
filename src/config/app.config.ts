import type { Language, PlatformClientTarget } from '../types/domain';

export interface PlatformConfig {
  brandName: string;
  nepaliSlogan: string;
  englishTagline: string;
  defaultLanguage: Language;
  supportedLanguages: readonly Language[];
  targetMarket: string;
  apiReadiness: {
    protocol: 'REST';
    apiVersion: string;
    supportedClients: readonly PlatformClientTarget[];
    authStrategy: string;
  };
  vehiclePolicy: {
    excludedClasses: readonly string[];
    approvalGateRequired: boolean;
  };
}

export const APP_CONFIG: PlatformConfig = {
  brandName: 'KHĀLI BUS',
  nepaliSlogan: 'खाली सिटलाई आम्दानीमा बदलौँ!',
  englishTagline: 'Your Journey. Your Empty Seats. Your Earnings.',
  defaultLanguage: 'en',
  supportedLanguages: ['en', 'ne'],
  targetMarket: 'Nepal',
  apiReadiness: {
    protocol: 'REST',
    apiVersion: 'v1-planned',
    supportedClients: ['android', 'ios', 'web_admin'],
    authStrategy: 'Mobile OTP + Token RBAC (Phase 2)',
  },
  vehiclePolicy: {
    excludedClasses: ['Large Buses', 'Heavy Trucks', 'Heavy Commercial Vehicles'],
    approvalGateRequired: true,
  },
};
