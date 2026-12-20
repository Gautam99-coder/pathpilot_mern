import mongoose from 'mongoose';

const careerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    educationLevel: { type: String, trim: true, default: '' }, // e.g., High School, Undergraduate, Postgraduate, Working Professional
    currentQualification: { type: String, trim: true, default: '' },
    stream: { type: String, trim: true, default: '' }, // Multi-stream: Technology, Medical, Commerce, Science, Arts, Design, Business, Govt Exams, Other
    subjects: [{ type: String, trim: true }],
    interests: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    experienceLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    careerGoal: { type: String, trim: true, default: '' },
    preferredLearningTime: { type: String, trim: true, default: '' }, // e.g., "1-2 hours/day"
    targetTimeline: { type: String, trim: true, default: '' }, // e.g., "6 months"
    onboardingCompleted: { type: Boolean, default: false },
    savedResources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }]
  },
  { timestamps: true }
);

careerProfileSchema.index({ stream: 1 });

export default mongoose.model('CareerProfile', careerProfileSchema);
