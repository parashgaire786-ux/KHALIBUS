import { normalizeNepalMobile } from '../services/profileService';

export function toNepalE164(raw?: string | null): string {
  const cleaned = normalizeNepalMobile(raw);
  if (!cleaned) return '';
  if (cleaned.startsWith('+977')) return cleaned;
  if (cleaned.startsWith('977') && cleaned.length === 13) {
    return `+${cleaned}`;
  }
  if (/^9[678][0-9]{8}$/.test(cleaned)) {
    return `+977${cleaned}`;
  }
  return cleaned;
}

export function maskNepalPhone(raw?: string | null): string {
  const cleaned = normalizeNepalMobile(raw);
  if (cleaned.length < 6) return cleaned;

  const hasCountryCode = cleaned.startsWith('+977');
  const local = hasCountryCode ? cleaned.slice(4) : cleaned;
  if (local.length >= 10) {
    const maskedLocal = `${local.slice(0, 2)}${'*'.repeat(local.length - 6)}${local.slice(-4)}`;
    return hasCountryCode ? `+977 ${maskedLocal}` : maskedLocal;
  }

  return `${cleaned.slice(0, 2)}${'*'.repeat(Math.max(0, cleaned.length - 6))}${cleaned.slice(-4)}`;
}
