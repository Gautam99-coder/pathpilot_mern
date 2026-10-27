import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['broadcast', 'feedback', 'update', 'contact'],
      default: 'update'
    },
    audience: {
      type: String,
      enum: ['all', 'users', 'admins'],
      default: 'all'
    },
    isRead: { type: Boolean, default: false },
    date: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
