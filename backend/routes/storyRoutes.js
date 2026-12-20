import express from 'express';
import Story from '../models/Story.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const stories = await Story.find({ isPublished: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .limit(12)
      .lean();
    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
