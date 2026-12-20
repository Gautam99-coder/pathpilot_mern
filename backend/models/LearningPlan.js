import mongoose from 'mongoose';

const planPhaseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  topics: [{ type: String, trim: true }],
  resources: [
    {
      title: { type: String, required: true, trim: true },
      url: { type: String, required: true, trim: true },
      type: { type: String, default: 'link' },
      source: { type: String, default: '' }
    }
  ],
  activities: [{ type: String, trim: true }],
  milestones: [{ type: String, trim: true }],
  estimatedHours: { type: Number, default: 6, min: 1 },
  completionCriteria: { type: String, default: '' },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
});

const learningPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    careerPath: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', default: null },
    title: { type: String, required: true, trim: true },
    careerGoal: { type: String, required: true, trim: true },
    stream: { type: String, trim: true, default: 'General' },
    summary: { type: String, default: '' },
    targetTimeline: { type: String, default: '' },
    sourceType: {
      type: String,
      enum: ['template-ai', 'template', 'custom'],
      default: 'template-ai'
    },
    phases: [planPhaseSchema],
    progress: { type: Number, default: 0, min: 0, max: 100 },
    isActive: { type: Boolean, default: true },
    generationMeta: {
      model: { type: String, default: '' },
      templateId: { type: String, default: '' },
      generatedAt: { type: Date, default: null }
    }
  },
  { timestamps: true }
);

learningPlanSchema.index({ user: 1, isActive: 1, updatedAt: -1 });

learningPlanSchema.methods.recalculateProgress = function () {
  if (!this.phases || this.phases.length === 0) {
    this.progress = 0;
    return 0;
  }
  const done = this.phases.filter((phase) => phase.completed).length;
  this.progress = Math.round((done / this.phases.length) * 100);
  return this.progress;
};

export default mongoose.model('LearningPlan', learningPlanSchema);
