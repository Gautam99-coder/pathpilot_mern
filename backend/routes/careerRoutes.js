import express from 'express';
import {
  getCareerCategories,
  getMyCareerProfile,
  saveMyCareerProfile,
  discoverCareersWithAi,
  generatePersonalizedRoadmap,
  getMyLearningPlans,
  getMyLearningPlanById,
  toggleLearningPlanPhase,
  deleteMyLearningPlan,
  askAiCareerAssistant,
  saveResourceToProfile,
  removeSavedResource,
  getStudentOverviewDashboard
} from '../controllers/careerController.js';
import { protect } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

const aiLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 12,
  message: 'AI rate limit reached. Please wait a minute before sending another request.'
});

// Public multi-stream categories
router.get('/categories', getCareerCategories);

// Protected student endpoints
router.use(protect);

router.get('/profile', getMyCareerProfile);
router.put('/profile', saveMyCareerProfile);
router.get('/dashboard', getStudentOverviewDashboard);

router.post('/discover', aiLimiter, discoverCareersWithAi);
router.post('/roadmap/generate', aiLimiter, generatePersonalizedRoadmap);
router.get('/roadmaps', getMyLearningPlans);
router.get('/roadmaps/:id', getMyLearningPlanById);
router.patch('/roadmaps/:id/phase', toggleLearningPlanPhase);
router.delete('/roadmaps/:id', deleteMyLearningPlan);

router.post('/assistant', aiLimiter, askAiCareerAssistant);

router.post('/saved-resources', saveResourceToProfile);
router.delete('/saved-resources/:resourceId', removeSavedResource);

export default router;
