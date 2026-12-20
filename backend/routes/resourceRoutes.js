import express from 'express';
import {
  listResources,
  createResource,
  updateResource,
  verifyResource,
  deleteResource
} from '../controllers/resourceController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public free resource catalog (published only)
router.get('/', listResources);

// Admin resource management
router.get('/admin/all', protect, admin, (req, res, next) => {
  req.query.includeUnpublished = 'true';
  return listResources(req, res, next);
});
router.post('/', protect, admin, createResource);
router.put('/:id', protect, admin, updateResource);
router.patch('/:id/verify', protect, admin, verifyResource);
router.delete('/:id', protect, admin, deleteResource);

export default router;
