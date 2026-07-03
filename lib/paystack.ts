// Server-side only — never import this in a client component.

const PAYSTACK_BASE = 'https://api.paystack.co';

function secretKey(): string {
  const k = process.env.PAYSTACK_SECRET_KEY;
  if (!k) throw new Error('PAYSTACK_SECRET_KEY env var is not set.');
  return k;
}

function headers() {
  return {
    Authorization: `Bearer ${secretKey()}`,
    'Content-Type': 'application/json',
  };
}

// ─── Initialize ───────────────────────────────────────────────────────────────

export type InitPaymentResult = {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
};

/**
 * Creates a Paystack checkout session.
 * The buyer is redirected to `authorizationUrl` to complete payment.
 * After paying, Paystack redirects them to `callbackUrl`.
 */
export async function initializePayment({
  email,
  amountNgn,
  reference,
  callbackUrl,
  metadata,
}: {
  email: string;
  amountNgn: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, string>;
}): Promise<InitPaymentResult> {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      email,
      // Paystack amounts are in the smallest currency unit (kobo for NGN)
      amount: Math.round(amountNgn * 100),
      reference,
      callback_url: callbackUrl,
      currency: 'NGN',
      metadata,
    }),
  });

  const data = await res.json();
  if (!data.status) {
    throw new Error(data.message || 'Paystack initialization failed.');
  }

  return {
    authorizationUrl: data.data.authorization_url,
    accessCode: data.data.access_code,
    reference: data.data.reference,
  };
}

// ─── Verify ───────────────────────────────────────────────────────────────────

export type VerifyResult = {
  paid: boolean;
  amountNgn: number;
  reference: string;
  email: string;
  paidAt: string;
};

/**
 * Verify a Paystack transaction by reference.
 * Always call this server-side before treating a payment as successful.
 */
export async function verifyPayment(reference: string): Promise<VerifyResult> {
  const res = await fetch(
    `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: headers() }
  );

  const data = await res.json();
  if (!data.status) {
    throw new Error(data.message || 'Paystack verification failed.');
  }

  return {
    paid: data.data.status === 'success',
    amountNgn: data.data.amount / 100, // kobo → Naira
    reference: data.data.reference,
    email: data.data.customer?.email ?? '',
    paidAt: data.data.paid_at ?? new Date().toISOString(),
  };
}

// ─── Webhook ──────────────────────────────────────────────────────────────────

/**
 * Verify that a webhook request genuinely came from Paystack.
 * Uses HMAC SHA-512 with your secret key.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const { createHmac } = require('crypto');
  const hash = createHmac('sha512', secretKey())
    .update(rawBody)
    .digest('hex');
  return hash === signature;
}

// ─── Refund ───────────────────────────────────────────────────────────────────

/**
 * Initiate a Paystack refund for a previously successful transaction.
 * Called when admin decides to refund the buyer after a dispute.
 */
export async function refundPayment(reference: string): Promise<void> {
  const res = await fetch(`${PAYSTACK_BASE}/refund`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ transaction: reference }),
  });

  const data = await res.json();
  if (!data.status) {
    throw new Error(data.message || 'Paystack refund failed.');
  }
}
