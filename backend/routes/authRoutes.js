import express from 'express';
import {
  registerUser,
  verifyEmail,
  loginUser,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  seedAdmin,
  submitContactMessage
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/verify-email', verifyEmail);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/contact', submitContactMessage);

// Profile
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

// Seed admin
router.post('/seed-admin', seedAdmin);

export default router;
