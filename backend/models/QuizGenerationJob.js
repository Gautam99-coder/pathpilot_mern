import mongoose from 'mongoose';

const generatedQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true },
  options: [{ type: String, required: true, trim: true }],
  correctAnswer: { type: String, required: true, trim: true },
  explanation: { type: String, default: '', trim: true },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  topicTags: [{ type: String, trim: true }],
  status: {
    type: String,
    enum: ['draft', 'approved', 'rejected'],
    default: 'draft'
  }
});

const quizGenerationJobSchema = new mongoose.Schema(
  {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, trim: true, default: '' },
    careerPath: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', default: null },
    careerPathTitle: { type: String, trim: true, default: '' },
    phaseIndex: { type: Number, default: 0, min: 0 },
    phaseTitle: { type: String, trim: true, default: '' },
    topic: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium'
    },
    questionType: { type: String, enum: ['mcq'], default: 'mcq' },
    requestedCount: { type: Number, required: true, min: 1, max: 25 },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft'
    },
    questions: [generatedQuestionSchema],
    generationMeta: {
      provider: { type: String, default: 'groq' },
      model: { type: String, default: '' },
      duplicatesRemoved: { type: Number, default: 0 },
      invalidRemoved: { type: Number, default: 0 },
      generatedAt: { type: Date, default: Date.now }
    },
    publishedAt: { type: Date, default: null },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

quizGenerationJobSchema.index({ status: 1, createdAt: -1 });
quizGenerationJobSchema.index({ careerPath: 1, phaseIndex: 1 });
quizGenerationJobSchema.index({ category: 1, difficulty: 1 });

export default mongoose.model('QuizGenerationJob', quizGenerationJobSchema);
