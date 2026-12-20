import express from 'express';
import {
  getPlansCatalog,
  getMySubscription,
  createProCheckoutOrder,
  verifyProCheckoutPayment,
  devActivateProPlan
} from '../controllers/subscriptionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

const paymentLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 15,
  message: 'Too many payment requests. Please wait a minute.'
});

router.get('/plans', getPlansCatalog);

router.use(protect);
router.get('/me', getMySubscription);
router.post('/checkout/order', paymentLimiter, createProCheckoutOrder);
router.post('/checkout/verify', paymentLimiter, verifyProCheckoutPayment);
router.post('/dev-activate', devActivateProPlan);

export default router;
