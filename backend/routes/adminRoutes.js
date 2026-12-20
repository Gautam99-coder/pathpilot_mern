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
import { importCareerPaths, generateCareerPathWithGroq } from '../controllers/adminController.js';
import {
  generateQuizDraft,
  listQuizJobs,
  getQuizJobById,
  updateQuizJob,
  regenerateSingleQuestion,
  publishQuizJob,
  deleteQuizJob,
  getQuestionBank,
  adminCreateCategory,
  adminUpdateCategory,
  adminDeleteCategory,
  getAdminAnalyticsOverview
} from '../controllers/quizAdminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, admin); // Apply to all admin routes

// Dashboard Stats
router.get('/stats', getDashboardStats);

// Career Paths
router.post('/paths', createCareerPath);
router.post('/paths/import', importCareerPaths);
router.post('/paths/generate-ai', generateCareerPathWithGroq);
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

// AI Quiz Generator & Question Bank
router.post('/quizzes/generate', generateQuizDraft);
router.get('/quizzes/jobs', listQuizJobs);
router.get('/quizzes/jobs/:id', getQuizJobById);
router.put('/quizzes/jobs/:id', updateQuizJob);
router.post('/quizzes/jobs/:id/regenerate-question', regenerateSingleQuestion);
router.post('/quizzes/jobs/:id/publish', publishQuizJob);
router.delete('/quizzes/jobs/:id', deleteQuizJob);
router.get('/quizzes/bank', getQuestionBank);

// Career Categories (Multi-stream)
router.post('/categories', adminCreateCategory);
router.put('/categories/:id', adminUpdateCategory);
router.delete('/categories/:id', adminDeleteCategory);

// Analytics Overview (AI usage, test payments, content review)
router.get('/analytics/overview', getAdminAnalyticsOverview);

export default router;
