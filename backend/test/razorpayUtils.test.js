import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import {
  computePaymentSignature,
  verifyPaymentSignature,
  verifyWebhookSignature,
  getPaymentMode,
  getRazorpayConfig
} from '../utils/razorpayUtils.js';

test('verifyPaymentSignature validates genuine HMAC SHA256 signature and rejects tampered', () => {
  const secret = 'test_secret_123456';
  const orderId = 'order_test_001';
  const paymentId = 'pay_test_001';
  const signature = computePaymentSignature(orderId, paymentId, secret);

  assert.equal(verifyPaymentSignature({ orderId, paymentId, signature, keySecret: secret }), true);
  assert.equal(verifyPaymentSignature({ orderId, paymentId, signature: 'deadbeef', keySecret: secret }), false);
  assert.equal(verifyPaymentSignature({ orderId, paymentId: 'pay_other', signature, keySecret: secret }), false);
  assert.equal(verifyPaymentSignature({ orderId, paymentId, signature, keySecret: 'wrong_secret' }), false);
});

test('verifyWebhookSignature validates raw payload HMAC and rejects altered body', () => {
  const webhookSecret = 'whsec_test_999';
  const rawBody = JSON.stringify({ event: 'payment.captured', id: 'evt_1' });
  const signature = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

  assert.equal(verifyWebhookSignature({ rawBody, signature, webhookSecret }), true);
  assert.equal(verifyWebhookSignature({ rawBody: rawBody + ' ', signature, webhookSecret }), false);
  assert.equal(verifyWebhookSignature({ rawBody, signature: 'invalid', webhookSecret }), false);
});

test('getRazorpayConfig blocks live keys while PAYMENT_MODE=test', () => {
  const prevMode = process.env.PAYMENT_MODE;
  const prevKey = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;

  try {
    process.env.PAYMENT_MODE = 'test';
    process.env.RAZORPAY_KEY_ID = 'rzp_live_shouldfail';
    process.env.RAZORPAY_KEY_SECRET = 'dummy_secret';
    assert.equal(getPaymentMode(), 'test');
    assert.throws(() => getRazorpayConfig(), /live Razorpay key/);
  } finally {
    process.env.PAYMENT_MODE = prevMode;
    process.env.RAZORPAY_KEY_ID = prevKey;
    process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});
