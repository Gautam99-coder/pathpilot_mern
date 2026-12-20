import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    stream: { type: String, trim: true, default: 'General' },
    type: {
      type: String,
      enum: ['course', 'video', 'official-site', 'documentation', 'book', 'exam-resource'],
      default: 'course'
    },
    url: { type: String, required: true, trim: true },
    source: { type: String, required: true, trim: true },
    tags: [{ type: String, trim: true }],
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending'
    },
    isPublished: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

resourceSchema.index({ stream: 1, category: 1, type: 1 });
resourceSchema.index({ verificationStatus: 1, isPublished: 1 });
resourceSchema.index({ title: 'text', description: 'text', source: 'text', tags: 'text' });

export default mongoose.model('Resource', resourceSchema);
