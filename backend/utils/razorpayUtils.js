import crypto from 'crypto';

export const getPaymentMode = () => {
  const mode = String(process.env.PAYMENT_MODE || 'test').trim().toLowerCase();
  return mode === 'live' ? 'live' : 'test';
};

export const getRazorpayConfig = () => {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
  const paymentMode = getPaymentMode();

  if (!keyId || !keySecret) {
    const error = new Error('Razorpay keys are not configured on the server.');
    error.status = 503;
    error.code = 'RAZORPAY_NOT_CONFIGURED';
    throw error;
  }

  if (paymentMode === 'test' && keyId.startsWith('rzp_live_')) {
    const error = new Error('PAYMENT_MODE is set to test, but a live Razorpay key was provided. Use a rzp_test_ key.');
    error.status = 500;
    error.code = 'RAZORPAY_MODE_MISMATCH';
    throw error;
  }

  return { keyId, keySecret, webhookSecret, paymentMode };
};

export const generateReceipt = (prefix, userId) => {
  const userSuffix = String(userId).slice(-6);
  const timestamp = Date.now().toString(36);
  const randomSuffix = crypto.randomBytes(3).toString('hex');
  return `${prefix}_${userSuffix}_${timestamp}_${randomSuffix}`;
};

export const computePaymentSignature = (orderId, paymentId, keySecret) =>
  crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

export const timingSafeHexEqual = (expectedHex, actualHex) => {
  if (typeof expectedHex !== 'string' || typeof actualHex !== 'string') return false;
  if (expectedHex.length !== actualHex.length || expectedHex.length === 0) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expectedHex, 'hex'), Buffer.from(actualHex, 'hex'));
  } catch {
    return false;
  }
};

export const verifyPaymentSignature = ({ orderId, paymentId, signature, keySecret }) => {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expected = computePaymentSignature(orderId, paymentId, keySecret);
  return timingSafeHexEqual(expected, signature);
};

export const verifyWebhookSignature = ({ rawBody, signature, webhookSecret }) => {
  if (!rawBody || !signature || !webhookSecret) return false;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  return timingSafeHexEqual(expected, signature);
};

export const createRazorpayOrder = async ({ amountPaise, currency = 'INR', receipt, notes = {} }) => {
  const { keyId, keySecret, paymentMode } = getRazorpayConfig();
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${auth}`
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency,
      receipt,
      notes: { ...notes, paymentMode }
    }),
    signal: AbortSignal.timeout(15000)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMessage = response.status === 401
      ? 'Razorpay authentication failed. Verify your test key ID and key secret.'
      : data?.error?.description || 'Failed to create Razorpay order.';
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return { order: data, keyId, paymentMode };
};
