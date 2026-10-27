import express from 'express';
import {
  getDashboardStats,
  createCareerPath,
  updateCareerPath,
  deleteCareerPath,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  sendNotification,
  getContacts,
  getUserEnrollments,
  updateContactStatus,
  getNotifications,
  markNotificationRead,
  replyToContact
} from '../controllers/adminController.js';
import { importCareerPaths } from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, admin); // Apply to all admin routes

// Dashboard Stats
router.get('/stats', getDashboardStats);

// Career Paths
router.post('/paths', createCareerPath);
router.post('/paths/import', importCareerPaths);
router.put('/paths/:id', updateCareerPath);
router.delete('/paths/:id', deleteCareerPath);

// Users
router.get('/users', getUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/user-enrollments/:userId', getUserEnrollments);

// Notifications & Messages
router.post('/notifications', sendNotification);
router.get('/notifications', getNotifications);
router.patch('/notifications/:id/read', markNotificationRead);
router.get('/contacts', getContacts);
router.patch('/contacts/:id', updateContactStatus);
router.post('/contacts/:id/reply', replyToContact);

export default router;
