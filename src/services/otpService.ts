import {
  PhoneAuthProvider,
  RecaptchaVerifier,
  updatePhoneNumber,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { maskNepalPhone, toNepalE164 } from '../utils/phoneFormat';

export type OtpDeliveryMethod = 'server_sms' | 'firebase_phone' | 'preview_test';

export type OtpSetupErrorCode =
  | 'firebase_phone_disabled'
  | 'unauthorized_domain'
  | 'billing_required'
  | 'captcha_failed'
  | 'sms_unconfigured';

export class OtpSetupRequiredError extends Error {
  readonly code: OtpSetupErrorCode;

  constructor(code: OtpSetupErrorCode, message: string) {
    super(message);
    this.name = 'OtpSetupRequiredError';
    this.code = code;
  }
}

export interface SendOtpResult {
  sent: true;
  deliveryMethod: OtpDeliveryMethod;
  provider: 'sparrow' | 'aakash' | 'firebase_phone' | 'preview_test';
  maskedMobile: string;
  expiresInSeconds: number;
  verificationId?: string;
  previewOtp?: string;
  challengeToken?: string;
}

export interface OtpVerifyResponse {
  verified: boolean;
  mobileNumber: string;
}

const recaptchaCache = new Map<string, RecaptchaVerifier>();

function clearRecaptcha(containerId: string): void {
  const prev = recaptchaCache.get(containerId);
  if (prev) {
    try {
      prev.clear();
    } catch {
      // Ignore cleanup error on detached DOM nodes
    }
    recaptchaCache.delete(containerId);
  }
  const el = document.getElementById(containerId);
  if (el) {
    el.innerHTML = '';
  }
}

function getFirebaseErrorCode(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    return String((err as { code?: unknown }).code ?? '');
  }
  return '';
}

async function parseJsonIfPresent<T>(response: Response): Promise<T | null> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return null;
  }
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export interface OtpStatusResult {
  smsGatewayConfigured: boolean;
  smsProvider: 'sparrow' | 'aakash' | 'firebase_phone';
}

export async function fetchOtpStatus(): Promise<OtpStatusResult | null> {
  try {
    const res = await fetch('/api/otp/status');
    const data = await parseJsonIfPresent<OtpStatusResult>(res);
    if (!res.ok || !data) return null;
    return data;
  } catch {
    return null;
  }
}

export async function requestPreviewTestOtp(params: {
  uid: string;
  mobileNumber: string;
}): Promise<SendOtpResult> {
  const response = await fetch('/api/otp/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uid: params.uid,
      mobileNumber: params.mobileNumber,
      allowPreviewFallback: true,
    }),
  });

  const data = await parseJsonIfPresent<{
    sent?: boolean;
    maskedMobile?: string;
    expiresInSeconds?: number;
    previewOtp?: string;
    challengeToken?: string;
    error?: string;
  }>(response);

  if (!data || !response.ok || !data.sent) {
    throw new Error(data?.error || 'Could not generate test preview OTP.');
  }

  return {
    sent: true,
    deliveryMethod: 'preview_test',
    provider: 'preview_test',
    maskedMobile: data.maskedMobile ?? maskNepalPhone(params.mobileNumber),
    expiresInSeconds: data.expiresInSeconds ?? 300,
    previewOtp: data.previewOtp,
    challengeToken: data.challengeToken,
  };
}

export async function sendRealMobileOtp(params: {
  uid: string;
  mobileNumber: string;
  recaptchaContainerId: string;
}): Promise<SendOtpResult> {
  const e164Phone = toNepalE164(params.mobileNumber);

  // 1. Try Express or Cloudflare Pages Function real SMS gateway first (Sparrow SMS / Aakash SMS)
  try {
    const response = await fetch('/api/otp/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uid: params.uid,
        mobileNumber: params.mobileNumber,
        allowPreviewFallback: false,
      }),
    });

    const data = await parseJsonIfPresent<{
      sent?: boolean;
      deliveryMode?: 'sms' | 'unconfigured' | 'preview_test';
      provider?: 'sparrow' | 'aakash';
      maskedMobile?: string;
      expiresInSeconds?: number;
      challengeToken?: string;
      error?: string;
    }>(response);

    if (data && !response.ok && data.error) {
      throw new Error(data.error);
    }

    if (data?.sent && data.deliveryMode === 'sms') {
      return {
        sent: true,
        deliveryMethod: 'server_sms',
        provider: data.provider ?? 'sparrow',
        maskedMobile: data.maskedMobile ?? maskNepalPhone(e164Phone),
        expiresInSeconds: data.expiresInSeconds ?? 300,
        challengeToken: data.challengeToken,
      };
    }
  } catch (serverErr) {
    if (
      serverErr instanceof Error &&
      !/Failed to fetch|NetworkError|unconfigured/i.test(serverErr.message)
    ) {
      throw serverErr;
    }
  }

  // 2. Real SMS via Firebase Phone Authentication (sends SMS directly to user's +977 mobile)
  const containerEl = document.getElementById(params.recaptchaContainerId);
  if (!containerEl) {
    throw new Error('OTP verification widget container is not ready. Please try again.');
  }

  clearRecaptcha(params.recaptchaContainerId);
  const verifier = new RecaptchaVerifier(auth, params.recaptchaContainerId, {
    size: 'invisible',
  });
  recaptchaCache.set(params.recaptchaContainerId, verifier);

  try {
    await verifier.render();
    const phoneProvider = new PhoneAuthProvider(auth);
    const verificationId = await phoneProvider.verifyPhoneNumber(e164Phone, verifier);
    return {
      sent: true,
      deliveryMethod: 'firebase_phone',
      provider: 'firebase_phone',
      maskedMobile: maskNepalPhone(e164Phone),
      expiresInSeconds: 300,
      verificationId,
    };
  } catch (err) {
    clearRecaptcha(params.recaptchaContainerId);
    const code = getFirebaseErrorCode(err);

    if (code === 'auth/operation-not-allowed') {
      throw new OtpSetupRequiredError(
        'firebase_phone_disabled',
        'Live SMS OTP requires enabling "Phone" Sign-in in Firebase Console (Authentication → Sign-in method → Phone) or configuring Sparrow/Aakash SMS token (SPARROW_SMS_TOKEN / AAKASH_SMS_TOKEN) in Cloudflare Pages / .env.',
      );
    }
    if (code === 'auth/unauthorized-domain') {
      throw new OtpSetupRequiredError(
        'unauthorized_domain',
        'Add this app domain to Firebase Console → Authentication → Settings → Authorized domains to send live SMS OTP.',
      );
    }
    if (code === 'auth/billing-not-enabled' || code === 'auth/quota-exceeded') {
      throw new OtpSetupRequiredError(
        'billing_required',
        'Firebase SMS requires Blaze plan billing enabled for real Nepal (+977) SMS delivery, OR add SPARROW_SMS_TOKEN / AAKASH_SMS_TOKEN in Cloudflare Pages Environment Variables.',
      );
    }
    if (
      code === 'auth/captcha-check-failed' ||
      code === 'auth/invalid-app-credential' ||
      code === 'auth/internal-error'
    ) {
      throw new OtpSetupRequiredError(
        'captcha_failed',
        'Firebase Phone reCAPTCHA verification could not complete on this domain. Verify Authorized Domains & Phone Sign-in in Firebase Console, or configure Sparrow / Aakash SMS token.',
      );
    }
    if (code === 'auth/too-many-requests') {
      throw new Error(
        'Too many SMS requests from this device/number. Please wait a few minutes before retrying.',
      );
    }
    if (code === 'auth/invalid-phone-number') {
      throw new Error(
        'Please enter a valid Nepal mobile number (e.g., 98XXXXXXXX or +97798XXXXXXXX).',
      );
    }

    throw new Error(
      err instanceof Error
        ? err.message
        : 'Could not send SMS OTP. Please try again.',
    );
  }
}

export async function verifyMobileOtpCode(params: {
  uid: string;
  mobileNumber: string;
  otp: string;
  deliveryMethod: OtpDeliveryMethod;
  verificationId?: string;
  challengeToken?: string;
}): Promise<OtpVerifyResponse> {
  const cleanOtp = params.otp.trim();

  if (params.deliveryMethod === 'firebase_phone') {
    if (!params.verificationId) {
      throw new Error('Please request an SMS OTP code first.');
    }
    if (!auth.currentUser) {
      throw new Error('Please sign in before verifying your phone number.');
    }
    try {
      const credential = PhoneAuthProvider.credential(
        params.verificationId,
        cleanOtp,
      );
      await updatePhoneNumber(auth.currentUser, credential);
      return {
        verified: true,
        mobileNumber: toNepalE164(params.mobileNumber),
      };
    } catch (err) {
      const code = getFirebaseErrorCode(err);
      if (code === 'auth/invalid-verification-code') {
        throw new Error('Invalid 6-digit SMS OTP code. Please check your SMS and retry.');
      }
      if (code === 'auth/code-expired') {
        throw new Error('OTP code expired. Please request a new SMS code.');
      }
      if (
        code === 'auth/credential-already-in-use' ||
        code === 'auth/account-exists-with-different-credential'
      ) {
        throw new Error(
          'This mobile number is already linked to another KHĀLI BUS account.',
        );
      }
      throw new Error(
        err instanceof Error ? err.message : 'Unable to verify SMS OTP code.',
      );
    }
  }

  const response = await fetch('/api/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uid: params.uid,
      mobileNumber: params.mobileNumber,
      otp: cleanOtp,
      challengeToken: params.challengeToken,
    }),
  });

  const data = await parseJsonIfPresent<
    Partial<OtpVerifyResponse> & { error?: string }
  >(response);
  if (!data || !response.ok || !data.verified) {
    throw new Error(data?.error || 'Invalid or expired OTP code.');
  }

  return {
    verified: true,
    mobileNumber: data.mobileNumber ?? params.mobileNumber,
  };
}
