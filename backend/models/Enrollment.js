import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    careerPath: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', required: true },
    progress: { type: Number, default: 0 }, // percentage
    streak: { type: Number, default: 0 },
    learningHours: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now },
    completedPhases: [{ type: String }], // IDs or Indices of phases completed
    quizScores: [{
      phaseIndex: { type: Number, required: true },
      score: { type: Number, required: true }, // percentage (0-100)
      totalQuestions: { type: Number, required: true },
      correctAnswers: { type: Number, required: true },
      completedAt: { type: Date, default: Date.now }
    }],
    certificateAwarded: { type: Boolean, default: false },
    certificateUrl: { type: String, default: '' }
  },
  { timestamps: true }
);

enrollmentSchema.index({ user: 1, careerPath: 1 }, { unique: true });

// Method to calculate average quiz score
enrollmentSchema.methods.getAverageQuizScore = function() {
  if (this.quizScores.length === 0) return 0;
  const totalScore = this.quizScores.reduce((sum, quiz) => sum + quiz.score, 0);
  return totalScore / this.quizScores.length;
};

// Method to check certificate eligibility
enrollmentSchema.methods.isCertificateEligible = function() {
  return this.getAverageQuizScore() >= 60;
};

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

export default Enrollment;
