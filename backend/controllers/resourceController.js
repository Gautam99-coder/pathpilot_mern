import Resource from '../models/Resource.js';

const isSafeHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const listResources = async (req, res) => {
  try {
    const {
      search = '',
      stream = '',
      category = '',
      type = '',
      verificationStatus = '',
      includeUnpublished = '',
      page = 1,
      limit = 20
    } = req.query;

    const filter = {};
    const isAdmin = req.user?.role === 'admin';
    if (!(isAdmin && includeUnpublished === 'true')) {
      filter.isPublished = true;
    }

    if (stream && stream !== 'All') filter.stream = stream;
    if (category && category !== 'All') filter.category = category;
    if (type && type !== 'All') filter.type = type;
    if (verificationStatus && ['pending', 'verified', 'rejected'].includes(verificationStatus)) {
      filter.verificationStatus = verificationStatus;
    }

    const searchTrim = String(search).trim();
    if (searchTrim) {
      filter.$or = [
        { title: { $regex: searchTrim, $options: 'i' } },
        { description: { $regex: searchTrim, $options: 'i' } },
        { source: { $regex: searchTrim, $options: 'i' } },
        { tags: { $elemMatch: { $regex: searchTrim, $options: 'i' } } }
      ];
    }

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Resource.find(filter).sort({ verificationStatus: -1, createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Resource.countDocuments(filter)
    ]);

    res.json({
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(Math.ceil(total / limitNum), 1)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createResource = async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const description = String(req.body.description || '').trim();
    const category = String(req.body.category || '').trim();
    const stream = String(req.body.stream || 'General').trim();
    const type = String(req.body.type || 'course').trim();
    const url = String(req.body.url || '').trim();
    const source = String(req.body.source || '').trim();

    if (!title || !description || !category || !url || !source) {
      return res.status(400).json({ message: 'title, description, category, url, and source are required.' });
    }
    if (!isSafeHttpUrl(url)) {
      return res.status(400).json({ message: 'Resource URL must be a valid HTTP(S) URL.' });
    }

    const tags = Array.isArray(req.body.tags)
      ? req.body.tags.map((t) => String(t).trim()).filter(Boolean)
      : String(req.body.tags || '').split(',').map((t) => t.trim()).filter(Boolean);

    const resource = await Resource.create({
      title,
      description,
      category,
      stream,
      type,
      url,
      source,
      tags,
      verificationStatus: req.body.verificationStatus === 'verified' ? 'verified' : 'pending',
      isPublished: req.body.isPublished !== false,
      createdBy: req.user._id,
      ...(req.body.verificationStatus === 'verified' ? { verifiedBy: req.user._id, verifiedAt: new Date() } : {})
    });

    res.status(201).json(resource);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found.' });

    if (typeof req.body.url === 'string' && !isSafeHttpUrl(req.body.url.trim())) {
      return res.status(400).json({ message: 'Resource URL must be a valid HTTP(S) URL.' });
    }

    const fields = ['title', 'description', 'category', 'stream', 'type', 'url', 'source'];
    fields.forEach((field) => {
      if (typeof req.body[field] === 'string' && req.body[field].trim()) {
        resource[field] = req.body[field].trim();
      }
    });

    if (req.body.tags !== undefined) {
      resource.tags = Array.isArray(req.body.tags)
        ? req.body.tags.map((t) => String(t).trim()).filter(Boolean)
        : String(req.body.tags).split(',').map((t) => t.trim()).filter(Boolean);
    }

    if (typeof req.body.isPublished === 'boolean') {
      resource.isPublished = req.body.isPublished;
    }

    if (['pending', 'verified', 'rejected'].includes(req.body.verificationStatus)) {
      resource.verificationStatus = req.body.verificationStatus;
      if (req.body.verificationStatus === 'verified') {
        resource.verifiedBy = req.user._id;
        resource.verifiedAt = new Date();
      }
    }

    await resource.save();
    res.json(resource);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyResource = async (req, res) => {
  try {
    const status = req.body.verificationStatus;
    if (!['pending', 'verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid verificationStatus.' });
    }

    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          verificationStatus: status,
          verifiedBy: status === 'verified' ? req.user._id : null,
          verifiedAt: status === 'verified' ? new Date() : null
        }
      },
      { new: true }
    );

    if (!resource) return res.status(404).json({ message: 'Resource not found.' });
    res.json(resource);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found.' });
    res.json({ message: 'Resource deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
