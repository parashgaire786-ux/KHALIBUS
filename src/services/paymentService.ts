import type { PaymentProviderStatus } from '../types/domain';

export interface ServerHealthStatus {
  ok: boolean;
  service: string;
  nodeEnv: string;
  timestamp: string;
}

export interface PaymentProvidersResponse {
  policy: string;
  providers: PaymentProviderStatus[];
  onlinePaymentsEnabled: boolean;
  testBookingWithoutPaymentEnabled: boolean;
  googleMapsConfigured: boolean;
  smsGatewayConfigured?: boolean;
  smsProvider?: string;
}

async function parseJsonIfPresent<T>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchServerHealth(): Promise<ServerHealthStatus | null> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return null;
    return await parseJsonIfPresent<ServerHealthStatus>(res);
  } catch {
    return null;
  }
}

export async function fetchPaymentProviders(): Promise<PaymentProvidersResponse | null> {
  try {
    const res = await fetch('/api/payments/providers');
    if (!res.ok) return null;
    return await parseJsonIfPresent<PaymentProvidersResponse>(res);
  } catch {
    return null;
  }
}

export async function initiateEsewaPayment(params: {
  bookingId: string;
  totalAmountNpr: number;
}): Promise<
  | { ok: true; gatewayUrl: string; transactionUuid: string; formFields: Record<string, string> }
  | { ok: false; error: string }
> {
  const res = await fetch('/api/payments/esewa/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await parseJsonIfPresent<Record<string, unknown>>(res)) ?? {};
  if (!res.ok || !data.gatewayUrl) {
    return {
      ok: false,
      error: String(data.error ?? 'Unable to initialize eSewa payment.'),
    };
  }
  return {
    ok: true,
    gatewayUrl: String(data.gatewayUrl),
    transactionUuid: String(data.transactionUuid),
    formFields: data.formFields as Record<string, string>,
  };
}

export async function initiateKhaltiPayment(params: {
  bookingId: string;
  totalAmountNpr: number;
  tripSummary: string;
  customerName: string;
}): Promise<
  | { ok: true; pidx: string; paymentUrl: string }
  | { ok: false; error: string }
> {
  const res = await fetch('/api/payments/khalti/initiate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await parseJsonIfPresent<Record<string, unknown>>(res)) ?? {};
  if (!res.ok || !data.payment_url) {
    return {
      ok: false,
      error: String(data.error ?? 'Unable to initialize Khalti payment.'),
    };
  }
  return {
    ok: true,
    pidx: String(data.pidx ?? ''),
    paymentUrl: String(data.payment_url),
  };
}

export async function initiateConnectIpsPayload(params: {
  bookingId: string;
  totalAmountNpr: number;
}): Promise<{ ok: true; txnId: string } | { ok: false; error: string }> {
  const res = await fetch('/api/payments/connectips/payload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await parseJsonIfPresent<Record<string, unknown>>(res)) ?? {};
  if (!res.ok || !data.txnId) {
    return {
      ok: false,
      error: String(data.error ?? 'Unable to initialize ConnectIPS payment.'),
    };
  }
  return { ok: true, txnId: String(data.txnId ?? '') };
}
