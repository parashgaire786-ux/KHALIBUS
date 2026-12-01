import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const OTP_SECRET =
  process.env.OTP_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const NEPAL_MOBILE_REGEX = /^(\+977)?9[678][0-9]{8}$/;
const UID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

interface OtpChallengeRecord {
  digest: Buffer;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

const otpChallenges = new Map<string, OtpChallengeRecord>();

function normalizeNepalMobile(raw: string): string {
  return raw.replace(/[\s()-]/g, '').trim();
}

function hashOtpChallenge(uid: string, mobileNumber: string, code: string): Buffer {
  return crypto
    .createHmac('sha256', OTP_SECRET)
    .update(`${uid}:${mobileNumber}:${code}`)
    .digest();
}

function buildStatelessChallengeToken(
  uid: string,
  mobileNumber: string,
  code: string,
  expiresAt: number,
): string {
  const sig = crypto
    .createHmac('sha256', OTP_SECRET)
    .update(`${uid}:${mobileNumber}:${code}:${expiresAt}`)
    .digest('base64');
  return `${expiresAt}.${sig}`;
}

function verifyStatelessChallengeToken(params: {
  uid: string;
  mobileNumber: string;
  otp: string;
  challengeToken: string;
}): { ok: true } | { ok: false; error: string } {
  if (!params.challengeToken.includes('.')) {
    return { ok: false, error: 'No active OTP found. Please request a new OTP.' };
  }
  const [expiresStr, providedSig] = params.challengeToken.split('.');
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return { ok: false, error: 'OTP has expired. Please request a new OTP.' };
  }
  const expectedSig = crypto
    .createHmac('sha256', OTP_SECRET)
    .update(`${params.uid}:${params.mobileNumber}:${params.otp}:${expiresAt}`)
    .digest('base64');
  const a = Buffer.from(expectedSig, 'utf8');
  const b = Buffer.from(providedSig ?? '', 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: 'Incorrect OTP code. Please check and try again.' };
  }
  return { ok: true };
}

function maskMobileNumber(mobile: string): string {
  if (mobile.length < 6) return mobile;
  return `${mobile.slice(0, mobile.length - 4).replace(/\d(?=\d{2})/g, '*')}${mobile.slice(-4)}`;
}

export function buildEsewaSignedMessage(params: {
  totalAmount: string;
  transactionUuid: string;
  productCode: string;
}): string {
  return `total_amount=${params.totalAmount},transaction_uuid=${params.transactionUuid},product_code=${params.productCode}`;
}

export function signEsewaMessage(message: string, secretKey: string): string {
  return crypto.createHmac('sha256', secretKey).update(message).digest('base64');
}

const PLACEHOLDER_CREDENTIAL_PATTERN =
  /^(my_|your_|test_|dummy|fake|placeholder|example|changeme)/i;

export function hasValidGatewayCredential(value: string | undefined): boolean {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) return false;
  if (PLACEHOLDER_CREDENTIAL_PATTERN.test(trimmed)) return false;
  return true;
}

export function getProviderStatuses(env: NodeJS.ProcessEnv = process.env) {
  const esewaConfigured =
    hasValidGatewayCredential(env.ESEWA_PRODUCT_CODE) &&
    hasValidGatewayCredential(env.ESEWA_SECRET_KEY);
  const khaltiConfigured = hasValidGatewayCredential(env.KHALTI_SECRET_KEY);
  const connectIpsConfigured =
    hasValidGatewayCredential(env.CONNECTIPS_MERCHANT_ID) &&
    hasValidGatewayCredential(env.CONNECTIPS_APP_ID);

  const sparrowConfigured =
    hasValidGatewayCredential(env.SPARROW_SMS_TOKEN) &&
    hasValidGatewayCredential(env.SPARROW_SMS_FROM);
  const aakashConfigured = hasValidGatewayCredential(env.AAKASH_SMS_TOKEN);
  const smsProvider = sparrowConfigured
    ? 'sparrow'
    : aakashConfigured
      ? 'aakash'
      : 'firebase_phone';

  return {
    directCashConfigured: true,
    esewaConfigured,
    khaltiConfigured,
    connectIpsConfigured,
    onlinePaymentsEnabled:
      esewaConfigured || khaltiConfigured || connectIpsConfigured,
    googleMapsConfigured: hasValidGatewayCredential(env.VITE_GOOGLE_MAPS_API_KEY),
    smsGatewayConfigured: sparrowConfigured || aakashConfigured,
    smsProvider,
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'khali-bus-platform',
      nodeEnv: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/otp/status', (_req: Request, res: Response) => {
    const status = getProviderStatuses();
    res.json({
      smsGatewayConfigured: status.smsGatewayConfigured,
      smsProvider: status.smsProvider,
    });
  });

  app.post('/api/otp/request', async (req: Request, res: Response) => {
    const body = req.body as {
      uid?: string;
      mobileNumber?: string;
      allowPreviewFallback?: boolean;
    };
    const uid = String(body.uid ?? '').trim();
    const mobileNumber = normalizeNepalMobile(String(body.mobileNumber ?? ''));

    if (!UID_REGEX.test(uid)) {
      res.status(400).json({ error: 'Valid signed-in user ID is required.' });
      return;
    }
    if (!NEPAL_MOBILE_REGEX.test(mobileNumber)) {
      res.status(400).json({
        error: 'Please enter a valid Nepal mobile number (e.g., 98XXXXXXXX or +97798XXXXXXXX).',
      });
      return;
    }

    const challengeKey = `${uid}:${mobileNumber}`;
    const existing = otpChallenges.get(challengeKey);
    const now = Date.now();
    if (existing && now - existing.lastSentAt < 10_000) {
      res.status(429).json({
        error: 'Please wait a few seconds before requesting another OTP.',
      });
      return;
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const expiresAt = now + 5 * 60 * 1000;
    const digest = hashOtpChallenge(uid, mobileNumber, code);
    const challengeToken = buildStatelessChallengeToken(uid, mobileNumber, code, expiresAt);
    otpChallenges.set(challengeKey, {
      digest,
      expiresAt,
      attempts: 0,
      lastSentAt: now,
    });

    const localTenDigit = mobileNumber.replace(/^\+977/, '');
    const sparrowToken = process.env.SPARROW_SMS_TOKEN?.trim();
    const sparrowFrom = process.env.SPARROW_SMS_FROM?.trim();
    if (
      hasValidGatewayCredential(sparrowToken) &&
      hasValidGatewayCredential(sparrowFrom) &&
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
          otpChallenges.delete(challengeKey);
          res.status(502).json({
            error:
              smsData?.response ||
              'Sparrow SMS gateway failed to send OTP. Please check token/sender ID and mobile number.',
          });
          return;
        }
        res.json({
          sent: true,
          deliveryMode: 'sms',
          provider: 'sparrow',
          maskedMobile: maskMobileNumber(mobileNumber),
          expiresInSeconds: 300,
          challengeToken,
        });
        return;
      } catch {
        otpChallenges.delete(challengeKey);
        res.status(502).json({ error: 'Unable to reach Sparrow SMS gateway right now.' });
        return;
      }
    }

    const aakashToken = process.env.AAKASH_SMS_TOKEN?.trim();
    if (hasValidGatewayCredential(aakashToken) && aakashToken) {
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
          otpChallenges.delete(challengeKey);
          res.status(502).json({
            error:
              smsData?.message ||
              'Aakash SMS gateway failed to send OTP. Please check token/balance and mobile number.',
          });
          return;
        }
        res.json({
          sent: true,
          deliveryMode: 'sms',
          provider: 'aakash',
          maskedMobile: maskMobileNumber(mobileNumber),
          expiresInSeconds: 300,
          challengeToken,
        });
        return;
      } catch {
        otpChallenges.delete(challengeKey);
        res.status(502).json({ error: 'Unable to reach Aakash SMS gateway right now.' });
        return;
      }
    }

    if (body.allowPreviewFallback === true) {
      res.json({
        sent: true,
        deliveryMode: 'preview_test',
        maskedMobile: maskMobileNumber(mobileNumber),
        expiresInSeconds: 300,
        previewOtp: code,
        challengeToken,
      });
      return;
    }

    otpChallenges.delete(challengeKey);
    res.json({
      sent: false,
      deliveryMode: 'unconfigured',
      smsGatewayConfigured: false,
      maskedMobile: maskMobileNumber(mobileNumber),
      expiresInSeconds: 0,
    });
  });

  app.post('/api/otp/verify', (req: Request, res: Response) => {
    const body = req.body as {
      uid?: string;
      mobileNumber?: string;
      otp?: string;
      challengeToken?: string;
    };
    const uid = String(body.uid ?? '').trim();
    const mobileNumber = normalizeNepalMobile(String(body.mobileNumber ?? ''));
    const otp = String(body.otp ?? '').trim();
    const challengeToken = String(body.challengeToken ?? '').trim();

    if (!UID_REGEX.test(uid) || !NEPAL_MOBILE_REGEX.test(mobileNumber)) {
      res.status(400).json({ error: 'Valid user and Nepal mobile number are required.' });
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      res.status(400).json({ error: 'Please enter the 6-digit OTP code.' });
      return;
    }

    const challengeKey = `${uid}:${mobileNumber}`;
    const record = otpChallenges.get(challengeKey);
    if (!record) {
      if (challengeToken) {
        const stateless = verifyStatelessChallengeToken({
          uid,
          mobileNumber,
          otp,
          challengeToken,
        });
        if (!stateless.ok) {
          res.status(400).json({ error: stateless.error });
          return;
        }
        res.json({ verified: true, mobileNumber });
        return;
      }
      res.status(400).json({ error: 'No active OTP found. Please request a new OTP.' });
      return;
    }
    if (Date.now() > record.expiresAt) {
      otpChallenges.delete(challengeKey);
      res.status(400).json({ error: 'OTP has expired. Please request a new OTP.' });
      return;
    }
    if (record.attempts >= 5) {
      otpChallenges.delete(challengeKey);
      res.status(429).json({ error: 'Too many invalid attempts. Please request a new OTP.' });
      return;
    }

    record.attempts += 1;
    const candidateDigest = hashOtpChallenge(uid, mobileNumber, otp);
    if (!crypto.timingSafeEqual(candidateDigest, record.digest)) {
      res.status(400).json({ error: 'Incorrect OTP code. Please check and try again.' });
      return;
    }

    otpChallenges.delete(challengeKey);
    res.json({
      verified: true,
      mobileNumber,
    });
  });

  app.get('/api/payments/providers', (_req: Request, res: Response) => {
    const status = getProviderStatuses();
    res.json({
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
          integrationModel: 'NCHL Merchant Direct Settlement Gateway',
        },
        {
          id: 'direct_cash',
          name: 'Direct Cost-Share Settlement',
          configured: true,
          integrationModel: 'Direct passenger-to-driver settlement at boarding/completion',
        },
      ],
      onlinePaymentsEnabled: status.onlinePaymentsEnabled,
      testBookingWithoutPaymentEnabled: true,
      googleMapsConfigured: status.googleMapsConfigured,
      smsGatewayConfigured: status.smsGatewayConfigured,
      smsProvider: status.smsProvider,
    });
  });

  app.post('/api/payments/esewa/sign', (req: Request, res: Response) => {
    const productCode = process.env.ESEWA_PRODUCT_CODE?.trim();
    const secretKey = process.env.ESEWA_SECRET_KEY?.trim();
    if (
      !hasValidGatewayCredential(productCode) ||
      !hasValidGatewayCredential(secretKey) ||
      !productCode ||
      !secretKey
    ) {
      res.status(503).json({
        error:
          'Online eSewa payments are disabled until valid sandbox or live merchant credentials (ESEWA_PRODUCT_CODE, ESEWA_SECRET_KEY) are provided. You can complete bookings without online payment.',
      });
      return;
    }

    const body = req.body as {
      bookingId?: string;
      totalAmountNpr?: number;
      successUrl?: string;
      failureUrl?: string;
    };

    const amount = Number(body.totalAmountNpr);
    const bookingId = String(body.bookingId ?? '').trim();
    if (!bookingId || !Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Valid bookingId and positive totalAmountNpr are required.' });
      return;
    }

    const totalAmount = String(Math.round(amount));
    const transactionUuid = `kb-${bookingId.slice(0, 12)}-${Date.now()}`;
    const signedMessage = buildEsewaSignedMessage({
      totalAmount,
      transactionUuid,
      productCode,
    });
    const signature = signEsewaMessage(signedMessage, secretKey);

    const origin = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    const successUrl = body.successUrl?.trim() || `${origin}/?payment=esewa_success`;
    const failureUrl = body.failureUrl?.trim() || `${origin}/?payment=esewa_failed`;
    const gatewayUrl =
      process.env.ESEWA_GATEWAY_URL?.trim() ||
      'https://epay.esewa.com.np/api/epay/main/v2/form';

    res.json({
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
        success_url: successUrl,
        failure_url: failureUrl,
        signed_field_names: 'total_amount,transaction_uuid,product_code',
        signature,
      },
    });
  });

  app.post('/api/payments/khalti/initiate', async (req: Request, res: Response) => {
    const khaltiSecret = process.env.KHALTI_SECRET_KEY?.trim();
    if (!hasValidGatewayCredential(khaltiSecret) || !khaltiSecret) {
      res.status(503).json({
        error:
          'Online Khalti payments are disabled until a valid KHALTI_SECRET_KEY (sandbox or live) is provided. You can complete bookings without online payment.',
      });
      return;
    }

    const body = req.body as {
      bookingId?: string;
      totalAmountNpr?: number;
      tripSummary?: string;
      customerName?: string;
    };

    const amountNpr = Number(body.totalAmountNpr);
    const bookingId = String(body.bookingId ?? '').trim();
    if (!bookingId || !Number.isFinite(amountNpr) || amountNpr < 10) {
      res.status(400).json({
        error: 'Valid bookingId and amount >= NPR 10 are required for Khalti initiation.',
      });
      return;
    }

    const baseUrl =
      process.env.KHALTI_BASE_URL?.trim() || 'https://khalti.com/api/v2';
    const origin = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;

    try {
      const response = await fetch(`${baseUrl}/epayment/initiate/`, {
        method: 'POST',
        headers: {
          Authorization: `Key ${khaltiSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          return_url: `${origin}/?payment=khalti_return&bookingId=${encodeURIComponent(bookingId)}`,
          website_url: origin,
          amount: Math.round(amountNpr * 100),
          purchase_order_id: bookingId,
          purchase_order_name: String(body.tripSummary || 'KHĀLI BUS Seat Contribution').slice(0, 100),
          customer_info: {
            name: String(body.customerName || 'KHĀLI BUS Passenger').slice(0, 80),
          },
        }),
      });

      const payload = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        res.status(response.status).json({
          error: 'Khalti API rejected initiation request.',
          details: payload,
        });
        return;
      }

      res.json(payload);
    } catch (err) {
      res.status(502).json({
        error:
          err instanceof Error
            ? `Unable to reach Khalti gateway: ${err.message}`
            : 'Unable to reach Khalti gateway.',
      });
    }
  });

  app.post('/api/payments/khalti/lookup', async (req: Request, res: Response) => {
    const khaltiSecret = process.env.KHALTI_SECRET_KEY?.trim();
    if (!hasValidGatewayCredential(khaltiSecret) || !khaltiSecret) {
      res.status(503).json({
        error:
          'Online Khalti payments are disabled until a valid KHALTI_SECRET_KEY is configured.',
      });
      return;
    }

    const pidx = String((req.body as { pidx?: string }).pidx ?? '').trim();
    if (!pidx) {
      res.status(400).json({ error: 'pidx is required for Khalti verification lookup.' });
      return;
    }

    const baseUrl =
      process.env.KHALTI_BASE_URL?.trim() || 'https://khalti.com/api/v2';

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
      res.status(response.status).json(payload);
    } catch (err) {
      res.status(502).json({
        error:
          err instanceof Error
            ? `Khalti lookup error: ${err.message}`
            : 'Khalti lookup failed.',
      });
    }
  });

  app.post('/api/payments/connectips/payload', (req: Request, res: Response) => {
    const merchantId = process.env.CONNECTIPS_MERCHANT_ID?.trim();
    const appId = process.env.CONNECTIPS_APP_ID?.trim();
    if (
      !hasValidGatewayCredential(merchantId) ||
      !hasValidGatewayCredential(appId) ||
      !merchantId ||
      !appId
    ) {
      res.status(503).json({
        error:
          'Online ConnectIPS payments are disabled until valid sandbox or live merchant credentials are provided. You can complete bookings without online payment.',
      });
      return;
    }

    const body = req.body as { bookingId?: string; totalAmountNpr?: number };
    const amount = Number(body.totalAmountNpr);
    const bookingId = String(body.bookingId ?? '').trim();
    if (!bookingId || !Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Valid bookingId and amount are required.' });
      return;
    }

    res.json({
      merchantId,
      appId,
      appName: process.env.CONNECTIPS_APP_NAME?.trim() || 'KHALI BUS',
      txnId: `CIPS-${bookingId.slice(0, 10)}-${Date.now()}`,
      txnAmt: Math.round(amount * 100),
      txnCurrency: 'NPR',
    });
  });

  const httpServer = createHttpServer(app);

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`KHĀLI BUS full-stack server listening on port ${PORT}`);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  void createApp();
}
