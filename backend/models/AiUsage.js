import mongoose from 'mongoose';

const aiUsageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    feature: {
      type: String,
      enum: ['career-discovery', 'roadmap', 'assistant', 'admin-quiz', 'admin-course'],
      required: true
    },
    dateKey: { type: String, required: true }, // YYYY-MM-DD (UTC)
    count: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

aiUsageSchema.index({ user: 1, feature: 1, dateKey: 1 }, { unique: true });
aiUsageSchema.index({ dateKey: 1 });

export default mongoose.model('AiUsage', aiUsageSchema);
