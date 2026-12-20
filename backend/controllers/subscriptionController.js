import Subscription from '../models/Subscription.js';
import AiUsage from '../models/AiUsage.js';
import {
  getPaymentMode,
  getRazorpayConfig,
  createRazorpayOrder,
  generateReceipt,
  verifyPaymentSignature,
  verifyWebhookSignature
} from '../utils/razorpayUtils.js';
import { AI_DAILY_LIMITS, getUtcDateKey } from '../middleware/rateLimitMiddleware.js';

export const PRO_PLAN_PRICE_INR = 199;
export const PRO_PLAN_DURATION_DAYS = 30;

export const getPlansCatalog = (req, res) => {
  const paymentMode = getPaymentMode();
  res.json({
    paymentMode,
    testMode: paymentMode === 'test',
    devActivationEnabled:
      process.env.NODE_ENV !== 'production' &&
      paymentMode === 'test' &&
      process.env.ALLOW_DEV_PRO_ACTIVATION === 'true',
    plans: [
      {
        id: 'free',
        name: 'Free',
        priceInr: 0,
        billingNote: 'Free forever',
        features: [
          'Public career exploration across all streams',
          'Student onboarding & career profile',
          'Free curated resource library',
          'Basic personalized roadmap & progress tracking',
          `${AI_DAILY_LIMITS.free['career-discovery']} AI career discoveries/day`,
          `${AI_DAILY_LIMITS.free.assistant} AI assistant messages/day`
        ]
      },
      {
        id: 'pro',
        name: 'Pro (Test Mode)',
        priceInr: PRO_PLAN_PRICE_INR,
        billingNote: `One-time ${PRO_PLAN_DURATION_DAYS}-day access (${paymentMode.toUpperCase()} MODE — no real charge)`,
        features: [
          'Everything in Free',
          `${AI_DAILY_LIMITS.pro['career-discovery']} AI career discoveries/day`,
          `${AI_DAILY_LIMITS.pro.roadmap} personalized roadmaps/day`,
          `${AI_DAILY_LIMITS.pro.assistant} AI assistant messages/day`,
          'Detailed study & milestone guidance'
        ]
      }
    ]
  });
};

export const getMySubscription = async (req, res) => {
  try {
    const dateKey = getUtcDateKey();
    const [subscription, usageRows] = await Promise.all([
      Subscription.findOne({ user: req.user._id }).select('-signature').lean(),
      AiUsage.find({ user: req.user._id, dateKey }).lean()
    ]);

    const effectivePlan =
      subscription?.plan === 'pro' &&
      subscription?.status === 'active' &&
      (!subscription.expiresAt || new Date(subscription.expiresAt) > new Date())
        ? 'pro'
        : 'free';

    const usageToday = usageRows.reduce((acc, row) => {
      acc[row.feature] = row.count;
      return acc;
    }, {});

    res.json({
      plan: effectivePlan,
      paymentMode: getPaymentMode(),
      subscription: subscription || { plan: 'free', status: 'active', paymentMode: getPaymentMode() },
      usageToday,
      dailyLimits: AI_DAILY_LIMITS[effectivePlan]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createProCheckoutOrder = async (req, res) => {
  try {
    const paymentMode = getPaymentMode();
    if (paymentMode !== 'test' && process.env.ALLOW_LIVE_PAYMENTS !== 'true') {
      return res.status(403).json({
        message: 'Live payments are disabled. Keep PAYMENT_MODE=test during development.'
      });
    }

    const amountPaise = PRO_PLAN_PRICE_INR * 100;
    const receipt = generateReceipt('sub', req.user._id);
    const { order, keyId } = await createRazorpayOrder({
      amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        userId: String(req.user._id),
        plan: 'pro',
        purpose: 'pathpilot-pro-test-subscription'
      }
    });

    const subscription = await Subscription.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          orderId: order.id,
          receipt,
          amount: PRO_PLAN_PRICE_INR,
          amountPaise,
          currency: order.currency || 'INR',
          paymentMode,
          status: 'pending'
        },
        $push: {
          history: {
            event: 'order_created',
            status: 'pending',
            orderId: order.id,
            amount: PRO_PLAN_PRICE_INR,
            paymentMode,
            note: 'Razorpay checkout order created'
          }
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({
      keyId,
      paymentMode,
      testMode: paymentMode === 'test',
      subscriptionId: subscription._id,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      planName: 'PathPilot Pro (Test Mode)',
      user: {
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone || ''
      }
    });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

export const verifyProCheckoutPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature
    } = req.body;

    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ message: 'Missing Razorpay payment verification fields.' });
    }

    const subscription = await Subscription.findOne({ user: req.user._id, orderId });
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription order not found for this user.' });
    }

    // Idempotent duplicate protection
    if (subscription.status === 'active' && subscription.plan === 'pro' && subscription.paymentId === paymentId) {
      return res.json({
        message: 'Subscription already activated for this payment.',
        alreadyProcessed: true,
        plan: subscription.plan,
        status: subscription.status,
        paymentMode: subscription.paymentMode,
        expiresAt: subscription.expiresAt
      });
    }

    if (subscription.amountPaise !== PRO_PLAN_PRICE_INR * 100 || subscription.currency !== 'INR') {
      return res.status(400).json({ message: 'Order amount or currency mismatch.' });
    }

    const { keySecret } = getRazorpayConfig();
    const valid = verifyPaymentSignature({ orderId, paymentId, signature, keySecret });

    if (!valid) {
      subscription.status = 'failed';
      subscription.history.push({
        event: 'verification_failed',
        status: 'failed',
        orderId,
        paymentId,
        amount: subscription.amount,
        paymentMode: subscription.paymentMode,
        note: 'Invalid HMAC SHA256 signature'
      });
      await subscription.save();
      return res.status(400).json({ message: 'Payment signature verification failed.' });
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + PRO_PLAN_DURATION_DAYS * 24 * 60 * 60 * 1000);

    subscription.plan = 'pro';
    subscription.status = 'active';
    subscription.paymentId = paymentId;
    subscription.signature = signature;
    subscription.activatedAt = now;
    subscription.expiresAt = expiresAt;
    subscription.isDevGrant = false;
    subscription.history.push({
      event: 'payment_verified',
      status: 'active',
      orderId,
      paymentId,
      amount: subscription.amount,
      paymentMode: subscription.paymentMode,
      note: 'Pro access activated via verified signature'
    });
    await subscription.save();

    res.json({
      message: `Pro plan activated (${subscription.paymentMode.toUpperCase()} MODE).`,
      plan: subscription.plan,
      status: subscription.status,
      paymentMode: subscription.paymentMode,
      expiresAt: subscription.expiresAt
    });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

export const devActivateProPlan = async (req, res) => {
  if (
    process.env.NODE_ENV === 'production' ||
    getPaymentMode() !== 'test' ||
    process.env.ALLOW_DEV_PRO_ACTIVATION !== 'true'
  ) {
    return res.status(403).json({
      message: 'Dev Pro activation is disabled. It is only available in non-production test mode with ALLOW_DEV_PRO_ACTIVATION=true.'
    });
  }

  try {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + PRO_PLAN_DURATION_DAYS * 24 * 60 * 60 * 1000);

    const subscription = await Subscription.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          plan: 'pro',
          status: 'active',
          paymentMode: 'test',
          amount: 0,
          amountPaise: 0,
          currency: 'INR',
          activatedAt: now,
          expiresAt,
          isDevGrant: true
        },
        $push: {
          history: {
            event: 'dev_grant',
            status: 'active',
            paymentMode: 'test',
            note: 'Development-only test activation'
          }
        }
      },
      { upsert: true, new: true }
    ).select('-signature');

    res.json({
      message: 'Development test Pro access activated.',
      subscription
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
    const signature = req.headers['x-razorpay-signature'];

    if (!webhookSecret) {
      return res.status(503).json({ message: 'RAZORPAY_WEBHOOK_SECRET is not configured.' });
    }

    const rawBody = req.rawBody || '';
    if (!verifyWebhookSignature({ rawBody, signature, webhookSecret })) {
      return res.status(400).json({ message: 'Invalid webhook signature.' });
    }

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;

    if (event === 'payment.captured' && orderId && paymentId) {
      const subscription = await Subscription.findOne({ orderId });
      if (subscription && subscription.paymentId !== paymentId) {
        const now = new Date();
        subscription.plan = 'pro';
        subscription.status = 'active';
        subscription.paymentId = paymentId;
        subscription.activatedAt = subscription.activatedAt || now;
        subscription.expiresAt = subscription.expiresAt || new Date(now.getTime() + PRO_PLAN_DURATION_DAYS * 24 * 60 * 60 * 1000);
        subscription.history.push({
          event: 'webhook_captured',
          status: 'active',
          orderId,
          paymentId,
          amount: subscription.amount,
          paymentMode: subscription.paymentMode,
          note: 'Confirmed via Razorpay webhook'
        });
        await subscription.save();
      }
    }

    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
