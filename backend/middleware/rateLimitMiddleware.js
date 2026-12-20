import AiUsage from '../models/AiUsage.js';
import Subscription from '../models/Subscription.js';

const buckets = new Map();

export const createRateLimiter = ({ windowMs = 60_000, max = 30, message = 'Too many requests. Please slow down.' } = {}) => {
  return (req, res, next) => {
    const key = `${req.user?._id || req.ip}:${req.baseUrl}:${req.path}`;
    const now = Date.now();
    const record = buckets.get(key);

    if (!record || now > record.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= max) {
      const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({ message });
    }

    record.count += 1;
    return next();
  };
};

export const AI_DAILY_LIMITS = {
  free: {
    'career-discovery': 5,
    roadmap: 3,
    assistant: 15
  },
  pro: {
    'career-discovery': 40,
    roadmap: 25,
    assistant: 120
  }
};

export const getUtcDateKey = () => new Date().toISOString().slice(0, 10);

export const getUserPlan = async (userId) => {
  const sub = await Subscription.findOne({ user: userId }).lean();
  if (!sub) return 'free';
  if (sub.plan === 'pro' && sub.status === 'active') {
    if (!sub.expiresAt || new Date(sub.expiresAt) > new Date()) {
      return 'pro';
    }
  }
  return 'free';
};

export const checkAndIncrementAiUsage = async (userId, role, feature) => {
  const dateKey = getUtcDateKey();
  if (role === 'admin') {
    await AiUsage.findOneAndUpdate(
      { user: userId, feature, dateKey },
      { $inc: { count: 1 } },
      { upsert: true, new: true }
    );
    return { allowed: true, plan: 'admin', used: 0, limit: null };
  }

  const plan = await getUserPlan(userId);
  const limit = AI_DAILY_LIMITS[plan]?.[feature] ?? 10;
  const existing = await AiUsage.findOne({ user: userId, feature, dateKey }).lean();
  const currentCount = existing?.count || 0;

  if (currentCount >= limit) {
    return { allowed: false, plan, used: currentCount, limit };
  }

  const updated = await AiUsage.findOneAndUpdate(
    { user: userId, feature, dateKey },
    { $inc: { count: 1 } },
    { upsert: true, new: true }
  ).lean();

  return { allowed: true, plan, used: updated.count, limit };
};
