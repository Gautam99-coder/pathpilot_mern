import CareerPath from '../models/CareerPath.js';

export const getCareerPaths = async (req, res) => {
  try {
    const paths = await CareerPath.find({});
    res.json(paths);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCareerPathById = async (req, res) => {
  try {
    const path = await CareerPath.findById(req.params.id);
    if (!path) return res.status(404).json({ message: 'Path not found' });
    res.json(path);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rateCareerPath = async (req, res) => {
  try {
    const { rating, review } = req.body;
    const path = await CareerPath.findById(req.params.id);
    if (!path) return res.status(404).json({ message: 'Path not found' });

    const alreadyRated = path.ratings.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyRated) {
      alreadyRated.rating = rating;
      alreadyRated.review = review;
    } else {
      path.ratings.push({
        user: req.user._id,
        rating,
        review
      });
    }

    await path.save();
    res.status(201).json({ message: 'Rating added' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
