import Note from '../models/Note.js';

export const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ pinned: -1, updatedAt: -1 }).lean();
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createNote = async (req, res) => {
  try {
    const note = await Note.create({
      user: req.user._id,
      title: req.body.title,
      content: req.body.content,
      tag: req.body.tag || 'General',
      courseTitle: req.body.courseTitle || '',
      color: req.body.color || 'paper',
      pinned: Boolean(req.body.pinned)
    });
    res.status(201).json(note);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateNote = async (req, res) => {
  try {
    const updates = {};
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.content !== undefined) updates.content = req.body.content;
    if (req.body.tag !== undefined) updates.tag = req.body.tag;
    if (req.body.courseTitle !== undefined) updates.courseTitle = req.body.courseTitle;
    if (req.body.color !== undefined) updates.color = req.body.color;
    if (req.body.pinned !== undefined) updates.pinned = Boolean(req.body.pinned);

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!note) return res.status(404).json({ message: 'Note not found.' });
    res.json(note);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found.' });
    res.json({ message: 'Note deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
