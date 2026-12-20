import mongoose from 'mongoose';

const phaseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  content: { type: String },
  files: [{ title: String, url: String }],
  links: [{ title: String, url: String }],
  quizzes: [{
    question: String,
    options: [String],
    correctAnswer: String, // Exact option text is the persisted answer format.
    explanation: { type: String, default: '' },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    topicTags: [{ type: String, trim: true }]
  }]
});

const careerPathSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      set(value) { return typeof value === 'string' ? value.trim() : value; }
    },
    titleKey: { type: String, unique: true, sparse: true, select: false },
    description: { type: String, required: true },
    image: { type: String, default: '' },
    category: { type: String, default: '' },
    stream: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: undefined },
    phases: [phaseSchema],
    ratings: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        review: String
      }
    ]
  },
  { timestamps: true }
);

careerPathSchema.pre('validate', function setTitleKey() {
  if (this.isNew || this.isModified('title')) this.titleKey = this.title.trim().toLocaleLowerCase('en-US');
});

export default mongoose.model('CareerPath', careerPathSchema);
