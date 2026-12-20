import mongoose from 'mongoose';

const storySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  role: { type: String, required: true, trim: true, maxlength: 100 },
  stream: { type: String, required: true, trim: true, maxlength: 80 },
  quote: { type: String, required: true, trim: true, maxlength: 600 },
  outcome: { type: String, trim: true, maxlength: 80, default: '' },
  isPublished: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Story', storySchema);
