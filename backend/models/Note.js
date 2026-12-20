import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, trim: true, maxlength: 120, default: 'Untitled note' },
  content: { type: String, maxlength: 30000, default: '' },
  tag: { type: String, enum: ['General', 'YouTube', 'Roadmap', 'Idea'], default: 'General' },
  courseTitle: { type: String, trim: true, maxlength: 120, default: '' },
  color: { type: String, enum: ['paper', 'peach', 'lavender', 'mint', 'cobalt', 'lime'], default: 'paper' },
  pinned: { type: Boolean, default: false }
}, { timestamps: true });

noteSchema.index({ user: 1, updatedAt: -1 });

export default mongoose.model('Note', noteSchema);
