import express from 'express';
import { getCareerPaths, getCareerPathById, rateCareerPath } from '../controllers/pathController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCareerPaths);
router.get('/:id', getCareerPathById);
router.post('/:id/rate', protect, rateCareerPath); // Already exists in some form? Checking...

export default router;
