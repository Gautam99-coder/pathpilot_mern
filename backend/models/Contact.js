import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String },
    message: { type: String, required: true },
    source: { type: String, enum: ['guest', 'user'], default: 'guest' },
    status: { type: String, enum: ['new', 'reviewed', 'resolved'], default: 'new' },
    adminNotes: { type: String, default: '' },
    adminReply: { type: String, default: '' },
    repliedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export default mongoose.model('Contact', contactSchema);
