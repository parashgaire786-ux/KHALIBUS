interface PagesContext {
  request: Request;
  env: Record<string, string | undefined>;
  params: { path?: string | string[] };
}

const NEPAL_MOBILE_REGEX = /^(\+977)?9[678][0-9]{8}$/;
const UID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const PLACEHOLDER_CREDENTIAL_PATTERN =
  /^(my_|your_|test_|dummy|fake|placeholder|example|changeme)/i;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function hasValidCredential(value: string | undefined): boolean {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) return false;
  if (PLACEHOLDER_CREDENTIAL_PATTERN.test(trimmed)) return false;
  return true;
}

function normalizeNepalMobile(raw: string): string {
  return raw.replace(/[\s()-]/g, '').trim();
}

function maskMobileNumber(mobile: string): string {
  if (mobile.length < 6) return mobile;
  return `${mobile.slice(0, mobile.length - 4).replace(/\d(?=\d{2})/g, '*')}${mobile.slice(-4)}`;
}

function generateSixDigitOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

function getOtpSigningKey(env: Record<string, string | undefined>): string {
  return (
    env.OTP_SECRET?.trim() ||
    env.AAKASH_SMS_TOKEN?.trim() ||
    env.SPARROW_SMS_TOKEN?.trim() ||
    'khali-bus-cf-otp-fallback-key'
  );
}

async function hmacSha256Base64(message: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  const bytes = new Uint8Array(sig);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getProviderStatuses(env: Record<string, string | undefined>) {
  const esewaConfigured =
    hasValidCredential(env.ESEWA_PRODUCT_CODE) &&
    hasValidCredential(env.ESEWA_SECRET_KEY);
  const khaltiConfigured = hasValidCredential(env.KHALTI_SECRET_KEY);
  const connectIpsConfigured =
    hasValidCredential(env.CONNECTIPS_MERCHANT_ID) &&
    hasValidCredential(env.CONNECTIPS_APP_ID);
  const sparrowConfigured =
    hasValidCredential(env.SPARROW_SMS_TOKEN) &&
    hasValidCredential(env.SPARROW_SMS_FROM);
  const aakashConfigured = hasValidCredential(env.AAKASH_SMS_TOKEN);

  return {
    directCashConfigured: true,
    esewaConfigured,
    khaltiConfigured,
    connectIpsConfigured,
    onlinePaymentsEnabled:
      esewaConfigured || khaltiConfigured || connectIpsConfigured,
    googleMapsConfigured: hasValidCredential(env.VITE_GOOGLE_MAPS_API_KEY),
    smsGatewayConfigured: sparrowConfigured || aakashConfigured,
    smsProvider: sparrowConfigured
      ? 'sparrow'
      : aakashConfigured
        ? 'aakash'
        : 'firebase_phone',
  };
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  const method = request.method.toUpperCase();

  if (method === 'GET' && path === '/api/health') {
    return json({
      ok: true,
      service: 'khali-bus-platform-cloudflare',
      nodeEnv: 'production',
      timestamp: new Date().toISOString(),
    });
  }

  if (method === 'GET' && path === '/api/otp/status') {
    const status = getProviderStatuses(env);
    return json({
      smsGatewayConfigured: status.smsGatewayConfigured,
      smsProvider: status.smsProvider,
    });
  }

  if (method === 'POST' && path === '/api/otp/request') {
    let body: { uid?: string; mobileNumber?: string; allowPreviewFallback?: boolean } = {};
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return json({ error: 'Invalid JSON payload.' }, 400);
    }

    const uid = String(body.uid ?? '').trim();
    const mobileNumber = normalizeNepalMobile(String(body.mobileNumber ?? ''));

    if (!UID_REGEX.test(uid)) {
      return json({ error: 'Valid signed-in user ID is required.' }, 400);
    }
    if (!NEPAL_MOBILE_REGEX.test(mobileNumber)) {
      return json(
        {
          error:
            'Please enter a valid Nepal mobile number (e.g., 98XXXXXXXX or +97798XXXXXXXX).',
        },
        400,
      );
    }

    const code = generateSixDigitOtp();
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const signature = await hmacSha256Base64(
      `${uid}:${mobileNumber}:${code}:${expiresAt}`,
      getOtpSigningKey(env),
    );
    const challengeToken = `${expiresAt}.${signature}`;
    const localTenDigit = mobileNumber.replace(/^\+977/, '');

    const sparrowToken = env.SPARROW_SMS_TOKEN?.trim();
    const sparrowFrom = env.SPARROW_SMS_FROM?.trim();
    if (
      hasValidCredential(sparrowToken) &&
      hasValidCredential(sparrowFrom) &&
      sparrowToken &&
      sparrowFrom
    ) {
      try {
        const smsRes = await fetch('https://api.sparrowsms.com/v2/sms/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: sparrowToken,
            from: sparrowFrom,
            to: localTenDigit,
            text: `KHALI BUS verification OTP: ${code}. Valid for 5 minutes.`,
          }),
        });
        const smsData = (await smsRes.json().catch(() => null)) as {
          response_code?: number;
          response?: string;
        } | null;
        if (
          !smsRes.ok ||
          (smsData?.response_code !== undefined && smsData.response_code !== 200)
        ) {
          return json(
            {
              error:
                smsData?.response ||
                'Sparrow SMS gateway failed to send OTP. Please check token/sender ID and mobile number.',
            },
            502,
          );
        }
        return json({
          sent: true,
          deliveryMode: 'sms',
          provider: 'sparrow',
          maskedMobile: maskMobileNumber(mobileNumber),
          expiresInSeconds: 300,
          challengeToken,
        });
      } catch {
        return json({ error: 'Unable to reach Sparrow SMS gateway right now.' }, 502);
      }
    }

    const aakashToken = env.AAKASH_SMS_TOKEN?.trim();
    if (hasValidCredential(aakashToken) && aakashToken) {
      try {
        const smsRes = await fetch('https://sms.aakashsms.com/sms/v3/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            auth_token: aakashToken,
            to: localTenDigit,
            text: `KHALI BUS verification OTP: ${code}. Valid for 5 minutes.`,
          }),
        });
        const smsData = (await smsRes.json().catch(() => null)) as {
          error?: boolean;
          message?: string;
          response_code?: number;
        } | null;
        if (
          !smsRes.ok ||
          smsData?.error === true ||
          (smsData?.response_code !== undefined && smsData.response_code !== 200)
        ) {
          return json(
            {
              error:
                smsData?.message ||
                'Aakash SMS gateway failed to send OTP. Please check token/balance and mobile number.',
            },
            502,
          );
        }
        return json({
          sent: true,
          deliveryMode: 'sms',
          provider: 'aakash',
          maskedMobile: maskMobileNumber(mobileNumber),
          expiresInSeconds: 300,
          challengeToken,
        });
      } catch {
        return json({ error: 'Unable to reach Aakash SMS gateway right now.' }, 502);
      }
    }

    if (body.allowPreviewFallback === true) {
      return json({
        sent: true,
        deliveryMode: 'preview_test',
        maskedMobile: maskMobileNumber(mobileNumber),
        expiresInSeconds: 300,
        previewOtp: code,
        challengeToken,
      });
    }

    return json({
      sent: false,
      deliveryMode: 'unconfigured',
      smsGatewayConfigured: false,
      maskedMobile: maskMobileNumber(mobileNumber),
      expiresInSeconds: 0,
    });
  }

  if (method === 'POST' && path === '/api/otp/verify') {
    let body: {
      uid?: string;
      mobileNumber?: string;
      otp?: string;
      challengeToken?: string;
    } = {};
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return json({ error: 'Invalid JSON payload.' }, 400);
    }

    const uid = String(body.uid ?? '').trim();
    const mobileNumber = normalizeNepalMobile(String(body.mobileNumber ?? ''));
    const otp = String(body.otp ?? '').trim();
    const challengeToken = String(body.challengeToken ?? '').trim();

    if (!UID_REGEX.test(uid) || !NEPAL_MOBILE_REGEX.test(mobileNumber)) {
      return json({ error: 'Valid user and Nepal mobile number are required.' }, 400);
    }
    if (!/^\d{6}$/.test(otp)) {
      return json({ error: 'Please enter the 6-digit OTP code.' }, 400);
    }
    if (!challengeToken.includes('.')) {
      return json({ error: 'No active OTP found. Please request a new OTP.' }, 400);
    }

    const [expiresStr, providedSig] = challengeToken.split('.');
    const expiresAt = Number(expiresStr);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      return json({ error: 'OTP has expired. Please request a new OTP.' }, 400);
    }

    const expectedSig = await hmacSha256Base64(
      `${uid}:${mobileNumber}:${otp}:${expiresAt}`,
      getOtpSigningKey(env),
    );
    if (!constantTimeEqual(expectedSig, providedSig)) {
      return json({ error: 'Incorrect OTP code. Please check and try again.' }, 400);
    }

    return json({ verified: true, mobileNumber });
  }

  if (method === 'GET' && path === '/api/payments/providers') {
    const status = getProviderStatuses(env);
    return json({
      policy:
        'KHĀLI BUS integrates only with approved Nepal payment providers upon merchant onboarding and operates zero platform wallets or unregulated escrow.',
      providers: [
        {
          id: 'esewa',
          name: 'eSewa',
          configured: status.esewaConfigured,
          integrationModel: 'Server-signed ePay v2 HMAC-SHA256 Merchant Redirect',
        },
        {
          id: 'khalti',
          name: 'Khalti',
          configured: status.khaltiConfigured,
          integrationModel: 'Server-authenticated ePayment v2 Initiate & Lookup',
        },
        {
          id: 'connectips',
          name: 'ConnectIPS',
          configured: status.connectIpsConfigured,
          integrationModel: 'Merchant Gateway Payload Signing',
        },
        {
          id: 'direct_cash',
          name: 'Direct Cash / Cost-Share Agreement',
          configured: true,
          integrationModel: 'No online payment required — direct driver settlement',
        },
      ],
      onlinePaymentsEnabled: status.onlinePaymentsEnabled,
      testBookingWithoutPaymentEnabled: true,
      googleMapsConfigured: status.googleMapsConfigured,
      smsGatewayConfigured: status.smsGatewayConfigured,
      smsProvider: status.smsProvider,
    });
  }

  if (method === 'POST' && path === '/api/payments/esewa/sign') {
    const productCode = env.ESEWA_PRODUCT_CODE?.trim();
    const secretKey = env.ESEWA_SECRET_KEY?.trim();
    if (
      !hasValidCredential(productCode) ||
      !hasValidCredential(secretKey) ||
      !productCode ||
      !secretKey
    ) {
      return json(
        {
          error:
            'Online eSewa payments are disabled until valid sandbox or live merchant credentials are provided. You can complete bookings without online payment.',
        },
        503,
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      bookingId?: string;
      totalAmountNpr?: number;
    };
    const totalAmountNum = Number(body.totalAmountNpr);
    const bookingId = String(body.bookingId ?? '').trim();
    if (!bookingId || !Number.isFinite(totalAmountNum) || totalAmountNum <= 0) {
      return json({ error: 'Valid bookingId and positive totalAmountNpr are required.' }, 400);
    }

    const totalAmount = totalAmountNum.toFixed(2);
    const transactionUuid = `KB-${bookingId.slice(0, 12)}-${Date.now()}`;
    const signedMessage = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    const signature = await hmacSha256Base64(signedMessage, secretKey);

    const origin = url.origin;
    const gatewayUrl =
      env.ESEWA_FORM_URL?.trim() ||
      'https://rc-epay.esewa.com.np/api/epay/main/v2/form';

    return json({
      gatewayUrl,
      transactionUuid,
      formFields: {
        amount: totalAmount,
        tax_amount: '0',
        total_amount: totalAmount,
        transaction_uuid: transactionUuid,
        product_code: productCode,
        product_service_charge: '0',
        product_delivery_charge: '0',
        success_url: `${origin}/?payment=esewa_success&bookingId=${encodeURIComponent(bookingId)}`,
        failure_url: `${origin}/?payment=esewa_failure&bookingId=${encodeURIComponent(bookingId)}`,
        signed_field_names: 'total_amount,transaction_uuid,product_code',
        signature,
      },
    });
  }

  if (method === 'POST' && path === '/api/payments/khalti/initiate') {
    const khaltiSecret = env.KHALTI_SECRET_KEY?.trim();
    if (!hasValidCredential(khaltiSecret) || !khaltiSecret) {
      return json(
        {
          error:
            'Online Khalti payments are disabled until a valid KHALTI_SECRET_KEY is configured. You can complete bookings without online payment.',
        },
        503,
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      bookingId?: string;
      totalAmountNpr?: number;
      tripSummary?: string;
      customerName?: string;
    };
    const amountNpr = Number(body.totalAmountNpr);
    const bookingId = String(body.bookingId ?? '').trim();
    if (!bookingId || !Number.isFinite(amountNpr) || amountNpr < 10) {
      return json({ error: 'Valid bookingId and minimum NPR 10 amount required.' }, 400);
    }

    const baseUrl = env.KHALTI_BASE_URL?.trim() || 'https://khalti.com/api/v2';
    try {
      const response = await fetch(`${baseUrl}/epayment/initiate/`, {
        method: 'POST',
        headers: {
          Authorization: `Key ${khaltiSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          return_url: `${url.origin}/?payment=khalti_return&bookingId=${encodeURIComponent(bookingId)}`,
          website_url: url.origin,
          amount: Math.round(amountNpr * 100),
          purchase_order_id: bookingId,
          purchase_order_name: String(body.tripSummary ?? 'KHĀLI BUS Ride').slice(0, 80),
          customer_info: {
            name: String(body.customerName ?? 'KHĀLI BUS Passenger').slice(0, 80),
          },
        }),
      });
      const payload = (await response.json()) as Record<string, unknown>;
      return json(payload, response.status);
    } catch (err) {
      return json(
        {
          error:
            err instanceof Error
              ? `Khalti request error: ${err.message}`
              : 'Khalti initiation failed.',
        },
        502,
      );
    }
  }

  if (method === 'POST' && path === '/api/payments/khalti/lookup') {
    const khaltiSecret = env.KHALTI_SECRET_KEY?.trim();
    if (!hasValidCredential(khaltiSecret) || !khaltiSecret) {
      return json(
        {
          error:
            'Online Khalti payments are disabled until a valid KHALTI_SECRET_KEY is configured.',
        },
        503,
      );
    }

    const body = (await request.json().catch(() => ({}))) as { pidx?: string };
    const pidx = String(body.pidx ?? '').trim();
    if (!pidx) {
      return json({ error: 'pidx is required for Khalti verification lookup.' }, 400);
    }

    const baseUrl = env.KHALTI_BASE_URL?.trim() || 'https://khalti.com/api/v2';
    try {
      const response = await fetch(`${baseUrl}/epayment/lookup/`, {
        method: 'POST',
        headers: {
          Authorization: `Key ${khaltiSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pidx }),
      });
      const payload = (await response.json()) as Record<string, unknown>;
      return json(payload, response.status);
    } catch (err) {
      return json(
        {
          error:
            err instanceof Error
              ? `Khalti lookup error: ${err.message}`
              : 'Khalti lookup failed.',
        },
        502,
      );
    }
  }

  if (method === 'POST' && path === '/api/payments/connectips/payload') {
    const merchantId = env.CONNECTIPS_MERCHANT_ID?.trim();
    const appId = env.CONNECTIPS_APP_ID?.trim();
    if (
      !hasValidCredential(merchantId) ||
      !hasValidCredential(appId) ||
      !merchantId ||
      !appId
    ) {
      return json(
        {
          error:
            'Online ConnectIPS payments are disabled until valid sandbox or live merchant credentials are provided. You can complete bookings without online payment.',
        },
        503,
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      bookingId?: string;
      totalAmountNpr?: number;
    };
    const amount = Number(body.totalAmountNpr);
    const bookingId = String(body.bookingId ?? '').trim();
    if (!bookingId || !Number.isFinite(amount) || amount <= 0) {
      return json({ error: 'Valid bookingId and amount are required.' }, 400);
    }

    return json({
      merchantId,
      appId,
      appName: env.CONNECTIPS_APP_NAME?.trim() || 'KHALI BUS',
      txnId: `CIPS-${bookingId.slice(0, 10)}-${Date.now()}`,
      txnAmt: Math.round(amount * 100),
      txnCurrency: 'NPR',
    });
  }

  return json({ error: 'API route not found.' }, 404);
}
